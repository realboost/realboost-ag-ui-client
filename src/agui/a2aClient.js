/**
 * A2A Client
 *
 * Client for communicating with A2A agents using the A2A Protocol.
 * Supports JSON-RPC 2.0 over HTTP with SSE streaming.
 *
 * @see https://a2a-protocol.org/latest/specification/
 */

import { v4 as uuidv4 } from 'uuid';
import { EventType, createEvent } from './types';

/**
 * A2A Client class for communicating with real A2A agents
 */
export class A2AClient {
  constructor(config = {}) {
    this.endpoint = config.endpoint || null;
    this.agentCard = config.agentCard || null;
    this.onEvent = config.onEvent || (() => {});
    this.onStatus = config.onStatus || (() => {});
    this.threadId = uuidv4();
    this.currentTaskId = null;
    this.abortController = null;
  }

  /**
   * Set the agent endpoint and card
   */
  configure(endpoint, agentCard) {
    this.endpoint = endpoint;
    this.agentCard = agentCard;
  }

  /**
   * Check if client is configured
   */
  isConfigured() {
    return !!this.endpoint;
  }

  /**
   * Generate a unique task ID
   */
  generateTaskId() {
    return `task_${uuidv4()}`;
  }

  /**
   * Emit a status update
   */
  emitStatus(status, details = {}) {
    this.onStatus({
      type: status,
      timestamp: new Date().toISOString(),
      ...details,
    });
  }

  /**
   * Emit an AG-UI event
   */
  emitEvent(type, payload = {}) {
    const event = createEvent(type, payload, this.currentTaskId, this.threadId);
    this.onEvent(event);
    return event;
  }

  /**
   * Send a message to the A2A agent
   * @param {string} message - The message to send
   * @param {object} options - Additional options
   */
  async sendMessage(message, options = {}) {
    if (!this.endpoint) {
      throw new Error('A2A client not configured. Call configure() first.');
    }

    this.currentTaskId = this.generateTaskId();
    this.abortController = new AbortController();

    // Emit RUN_STARTED
    this.emitEvent(EventType.RUN_STARTED);
    this.emitStatus('connecting', { message: 'Connecting to A2A agent...' });

    try {
      // Build JSON-RPC 2.0 request
      const rpcRequest = {
        jsonrpc: '2.0',
        method: 'tasks/send',
        id: this.currentTaskId,
        params: {
          id: this.currentTaskId,
          message: {
            role: 'user',
            parts: [{ type: 'text', text: message }],
          },
          ...(options.sessionId && { sessionId: options.sessionId }),
        },
      };

      this.emitStatus('sending', { message: 'Sending request to agent...' });

      // Check if agent supports streaming
      const supportsStreaming = this.agentCard?.capabilities?.streaming !== false;

      if (supportsStreaming) {
        await this.sendStreamingRequest(rpcRequest);
      } else {
        await this.sendSyncRequest(rpcRequest);
      }

      this.emitStatus('completed', { message: 'Request completed' });
    } catch (error) {
      this.emitEvent(EventType.RUN_ERROR, {
        error: error.message,
        errorType: error.name || 'Error',
        stack: error.stack || null,
        details: error.cause || error.details || null,
        httpStatus: error.httpStatus || null,
        responseBody: error.responseBody || null,
      });
      this.emitStatus('error', {
        message: error.message,
        errorType: error.name,
      });
      throw error;
    } finally {
      this.emitEvent(EventType.RUN_FINISHED);
      this.abortController = null;
    }
  }

  /**
   * Send a streaming request using SSE
   */
  async sendStreamingRequest(rpcRequest) {
    const streamEndpoint = `${this.endpoint}/tasks/sendSubscribe`;

    this.emitStatus('streaming', { message: 'Establishing stream connection...' });
    this.emitEvent(EventType.STEP_STARTED, { stepName: 'stream_connect' });

    const response = await fetch(streamEndpoint, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Accept': 'text/event-stream',
      },
      body: JSON.stringify(rpcRequest),
      signal: this.abortController?.signal,
    });

    if (!response.ok) {
      let responseBody = null;
      try {
        responseBody = await response.text();
      } catch (e) {
        // Ignore if we can't read body
      }
      const error = new Error(`HTTP ${response.status}: ${response.statusText}`);
      error.httpStatus = response.status;
      error.responseBody = responseBody;
      throw error;
    }

    this.emitEvent(EventType.STEP_FINISHED, { stepName: 'stream_connect' });

    // Process SSE stream
    const reader = response.body.getReader();
    const decoder = new TextDecoder();
    let buffer = '';
    let messageId = `msg_${uuidv4().slice(0, 8)}`;
    let textBuffer = '';
    let messageStarted = false;

    this.emitStatus('receiving', { message: 'Receiving response...' });

    let parseFailureCount = 0;
    const MAX_PARSE_FAILURES = 5;

    while (true) {
      const { done, value } = await reader.read();

      if (done) break;

      buffer += decoder.decode(value, { stream: true });
      const lines = buffer.split('\n');
      buffer = lines.pop() || '';

      for (const line of lines) {
        if (line.startsWith('data:')) {
          const jsonStr = line.slice(5).trim();
          if (jsonStr && jsonStr !== '[DONE]') {
            try {
              const event = JSON.parse(jsonStr);
              this.processStreamEvent(event, messageId, textBuffer, messageStarted);

              // Track message state
              if (event.type === 'TEXT_MESSAGE_START') {
                messageStarted = true;
              }
              if (event.type === 'TEXT_MESSAGE_CONTENT' && event.delta) {
                textBuffer += event.delta;
              }
            } catch (e) {
              parseFailureCount++;
              console.warn(`[A2A] Parse failure ${parseFailureCount}:`, e.message, 'Data:', jsonStr.slice(0, 100));

              if (parseFailureCount >= MAX_PARSE_FAILURES) {
                this.emitStatus('error', {
                  message: `Multiple parse failures (${parseFailureCount}). Stream may be corrupted.`,
                });
              }
            }
          }
        }
      }
    }

    // Warn if there were parse failures
    if (parseFailureCount > 0) {
      console.warn(`[A2A] Completed with ${parseFailureCount} parse failure(s)`);
    }

    // Ensure message is closed if started
    if (messageStarted) {
      this.emitEvent(EventType.TEXT_MESSAGE_END, { messageId });
    }
  }

  /**
   * Process a stream event and emit corresponding AG-UI events
   */
  processStreamEvent(event, messageId) {
    // Defensive check - ensure event is valid
    if (!event || typeof event !== 'object') {
      console.warn('[A2A] Invalid event received:', event);
      return;
    }

    // Handle A2A task status updates
    const status = event.result?.status;
    if (status) {
      const state = status.state;

      if (state === 'working') {
        const workingMessage = status.message?.parts?.[0]?.text || 'Agent is working...';
        this.emitStatus('working', { message: workingMessage });
      } else if (state === 'failed') {
        // Handle failed state from agent
        const errorMessage = status.message?.parts?.[0]?.text || 'Agent task failed';
        this.emitStatus('error', { message: errorMessage });
        this.emitEvent(EventType.RUN_ERROR, {
          error: errorMessage,
          errorType: 'AgentTaskFailed',
          details: status,
        });
      } else if (state === 'completed') {
        this.emitStatus('completed', { message: 'Agent completed task' });
      }

      // Extract message content from status
      const parts = status.message?.parts;
      if (Array.isArray(parts)) {
        for (const part of parts) {
          if (part?.type === 'text' && part?.text) {
            this.emitEvent(EventType.TEXT_MESSAGE_START, { messageId, role: 'assistant' });
            this.emitEvent(EventType.TEXT_MESSAGE_CONTENT, { messageId, delta: part.text });
            this.emitEvent(EventType.TEXT_MESSAGE_END, { messageId });
          }
        }
      }
    }

    // Handle A2A error in response
    if (event.error) {
      const errorMsg = event.error.message || event.error.data || 'Unknown error from agent';
      this.emitStatus('error', { message: errorMsg });
      this.emitEvent(EventType.RUN_ERROR, {
        error: errorMsg,
        errorType: 'A2AError',
        errorCode: event.error.code,
        details: event.error,
      });
    }

    // Handle A2A artifacts (widget data, files, etc.)
    const artifacts = event.result?.artifacts;
    if (Array.isArray(artifacts)) {
      for (const artifact of artifacts) {
        if (artifact) {
          this.processArtifact(artifact);
        }
      }
    }

    // Handle direct AG-UI events if the agent emits them
    if (event.type && typeof event.type === 'string' && event.type.startsWith('TEXT_MESSAGE')) {
      this.emitEvent(event.type, event);
    }

    if (event.type === 'STATE_SNAPSHOT') {
      this.emitEvent(EventType.STATE_SNAPSHOT, event);
    }
  }

  /**
   * Process an artifact from the A2A response
   */
  processArtifact(artifact) {
    // Check for widget data in artifact
    if (artifact.parts) {
      for (const part of artifact.parts) {
        // Handle inline data (could be widget JSON)
        if (part.type === 'data' || part.inlineData) {
          try {
            const data = part.data || part.inlineData?.data;
            if (data) {
              const parsed = typeof data === 'string' ? JSON.parse(data) : data;
              if (parsed.widget || parsed.type) {
                this.emitEvent(EventType.STATE_SNAPSHOT, {
                  state: { widget: parsed.widget || parsed },
                });
              }
            }
          } catch (e) {
            console.warn('Failed to parse artifact data:', e);
          }
        }

        // Handle text content
        if (part.type === 'text' && part.text) {
          const messageId = `msg_${uuidv4().slice(0, 8)}`;
          this.emitEvent(EventType.TEXT_MESSAGE_START, { messageId, role: 'assistant' });
          this.emitEvent(EventType.TEXT_MESSAGE_CONTENT, { messageId, delta: part.text });
          this.emitEvent(EventType.TEXT_MESSAGE_END, { messageId });
        }
      }
    }
  }

  /**
   * Send a synchronous (non-streaming) request
   */
  async sendSyncRequest(rpcRequest) {
    const response = await fetch(`${this.endpoint}/tasks/send`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Accept': 'application/json',
      },
      body: JSON.stringify(rpcRequest),
      signal: this.abortController?.signal,
    });

    if (!response.ok) {
      let responseBody = null;
      try {
        responseBody = await response.text();
      } catch (e) {
        // Ignore if we can't read body
      }
      const error = new Error(`HTTP ${response.status}: ${response.statusText}`);
      error.httpStatus = response.status;
      error.responseBody = responseBody;
      throw error;
    }

    const result = await response.json();

    // Process the response
    if (result.result) {
      const messageId = `msg_${uuidv4().slice(0, 8)}`;

      // Extract text from response
      if (result.result.status?.message?.parts) {
        this.emitEvent(EventType.TEXT_MESSAGE_START, { messageId, role: 'assistant' });

        for (const part of result.result.status.message.parts) {
          if (part.type === 'text') {
            this.emitEvent(EventType.TEXT_MESSAGE_CONTENT, { messageId, delta: part.text });
          }
        }

        this.emitEvent(EventType.TEXT_MESSAGE_END, { messageId });
      }

      // Process artifacts
      if (result.result.artifacts) {
        for (const artifact of result.result.artifacts) {
          this.processArtifact(artifact);
        }
      }
    }

    return result;
  }

  /**
   * Cancel the current request
   */
  cancel() {
    if (this.abortController) {
      this.abortController.abort();
      this.emitStatus('cancelled', { message: 'Request cancelled' });
    }
  }
}

export default A2AClient;
