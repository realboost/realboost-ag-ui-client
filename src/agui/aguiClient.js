/**
 * AG-UI Client
 *
 * Client for communicating with AG-UI protocol endpoints.
 * Uses Server-Sent Events (SSE) for streaming responses.
 *
 * @see https://docs.ag-ui.com
 */

import { v4 as uuidv4 } from 'uuid';
import { EventType, createEvent } from './types';

/**
 * AG-UI Client class for communicating with AG-UI protocol endpoints
 */
export class AGUIClient {
  constructor(config = {}) {
    this.endpoint = config.endpoint || null;
    this.agentCard = config.agentCard || null;
    this.onEvent = config.onEvent || (() => { });
    this.onStatus = config.onStatus || (() => { });
    this.threadId = config.threadId || uuidv4();
    this.currentRunId = null;
    this.abortController = null;
    this.tokenProvider = config.tokenProvider || async function () { return null; };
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
   * Generate a unique run ID
   */
  generateRunId() {
    return `run_${uuidv4()}`;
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
    const event = createEvent(type, payload, this.currentRunId, this.threadId);
    this.onEvent(event);
    return event;
  }

  /**
   * Send a message to the AG-UI endpoint
   * @param {string} message - The message to send
   * @param {object} options - Additional options
   */
  async sendMessage(message, options = {}) {
    if (!this.endpoint) {
      throw new Error('AG-UI client not configured. Call configure() first.');
    }

    this.currentRunId = this.generateRunId();
    this.abortController = new AbortController();

    this.emitStatus('connecting', { message: 'Connecting to AG-UI agent...' });

    try {
      // Get auth token if provider exists
      const token = await this.tokenProvider();
      const headers = {
        'Content-Type': 'application/json',
        'Accept': 'text/event-stream',
      };

      if (token) {
        headers['Authorization'] = `Bearer ${token}`;
      }

      // Build AG-UI request
      const aguiRequest = {
        messages: [
          ...(options.history || []),
          { role: 'user', content: message }
        ],
        threadId: this.threadId,
        runId: this.currentRunId,
      };

      this.emitStatus('sending', { message: 'Sending request to agent...' });

      // Ensure endpoint has /agui path
      const aguiEndpoint = this.endpoint.endsWith('/agui') 
        ? this.endpoint 
        : `${this.endpoint}/agui`;

      console.log('[AG-UI] Sending to:', aguiEndpoint);

      // Direct, non-proxied request to the configured endpoint
      const response = await fetch(aguiEndpoint, {
        method: 'POST',
        headers,
        body: JSON.stringify(aguiRequest),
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

      this.emitStatus('streaming', { message: 'Receiving streaming response...' });

      // Process SSE stream
      await this.processSSEStream(response);

      this.emitStatus('completed', { message: 'Request completed' });
    } catch (error) {
      if (error.name === 'AbortError') {
        this.emitStatus('cancelled', { message: 'Request cancelled' });
        return;
      }

      this.emitEvent(EventType.RUN_ERROR, {
        error: error.message,
        errorType: error.name || 'Error',
        stack: error.stack || null,
        httpStatus: error.httpStatus || null,
        responseBody: error.responseBody || null,
      });
      this.emitStatus('error', {
        message: error.message,
        errorType: error.name,
      });
      throw error;
    } finally {
      this.abortController = null;
    }
  }

  /**
   * Process SSE stream from AG-UI endpoint
   */
  async processSSEStream(response) {
    const reader = response.body.getReader();
    const decoder = new TextDecoder();
    let buffer = '';
    let currentEventType = null;
    let currentMessageId = null;

    while (true) {
      const { done, value } = await reader.read();

      if (done) break;

      buffer += decoder.decode(value, { stream: true });

      // SSE events are separated by double newlines
      const events = buffer.split('\n\n');
      buffer = events.pop() || ''; // Keep incomplete event in buffer

      for (const eventBlock of events) {
        if (!eventBlock.trim()) continue;

        const lines = eventBlock.split('\n');
        let eventType = null;
        let eventData = null;

        for (const line of lines) {
          if (line.startsWith('event:')) {
            eventType = line.slice(6).trim();
          } else if (line.startsWith('data:')) {
            const jsonStr = line.slice(5).trim();
            if (jsonStr && jsonStr !== '[DONE]') {
              try {
                eventData = JSON.parse(jsonStr);
              } catch (e) {
                console.warn('[AG-UI] JSON parse error:', e.message, 'Data:', jsonStr.slice(0, 100));
              }
            }
          }
        }

        // Process the event with its type
        if (eventData) {
          // Add event type to data if present
          if (eventType) {
            eventData._eventType = eventType;
          }

          this.processAGUIEvent(eventData, eventType);

          // Track message ID from events
          if (eventData.messageId) {
            currentMessageId = eventData.messageId;
          }
        }
      }
    }
  }

  /**
   * Process an AG-UI event
   * @param {object} eventData - The event data from the server
   * @param {string} sseEventType - The SSE event type (from 'event:' line)
   */
  processAGUIEvent(eventData, sseEventType = null) {
    // Determine the event type: prefer SSE event type, then data.type field
    let eventType = sseEventType || eventData.type || eventData._eventType;

    if (eventType) {
      // Normalize event type to uppercase format with underscores
      const normalizedType = eventType.toUpperCase().replace(/-/g, '_');

      switch (normalizedType) {
        case 'RUN_STARTED':
          this.emitEvent(EventType.RUN_STARTED, eventData);
          break;
        case 'RUN_FINISHED':
          this.emitEvent(EventType.RUN_FINISHED, eventData);
          break;
        case 'RUN_ERROR':
        case 'ERROR':
          this.emitEvent(EventType.RUN_ERROR, eventData);
          break;
        case 'TEXT_MESSAGE_START':
          this.emitEvent(EventType.TEXT_MESSAGE_START, eventData);
          break;
        case 'TEXT_MESSAGE_CONTENT':
          this.emitEvent(EventType.TEXT_MESSAGE_CONTENT, eventData);
          break;
        case 'TEXT_MESSAGE_END':
          this.emitEvent(EventType.TEXT_MESSAGE_END, eventData);
          break;
        case 'STATE_SNAPSHOT':
          this.emitEvent(EventType.STATE_SNAPSHOT, eventData);
          break;
        case 'STATE_DELTA':
          this.emitEvent(EventType.STATE_DELTA, eventData);
          break;
        case 'TOOL_CALL_START':
          this.emitEvent(EventType.TOOL_CALL_START, eventData);
          break;
        case 'TOOL_CALL_ARGS':
          this.emitEvent(EventType.TOOL_CALL_ARGS, eventData);
          break;
        case 'TOOL_CALL_END':
          this.emitEvent(EventType.TOOL_CALL_END, eventData);
          break;
        case 'TOOL_CALL_RESULT':
          this.emitEvent(EventType.TOOL_CALL_RESULT, eventData);
          break;
        default:
          // Pass through unknown events
          console.log('[AG-UI] Unknown event type:', normalizedType, eventData);
          this.emitEvent(normalizedType, eventData);
      }
      return;
    }

    // Fallback: Handle events by structure (inferring type)
    if (eventData.threadId && eventData.runId && !eventData.messageId && !eventData.delta) {
      // Likely a run_started or run_finished event
      this.emitEvent(EventType.RUN_STARTED, eventData);
    } else if (eventData.messageId && eventData.role) {
      // text_message_start
      this.emitEvent(EventType.TEXT_MESSAGE_START, eventData);
    } else if (eventData.messageId && eventData.delta !== undefined) {
      // text_message_content
      this.emitEvent(EventType.TEXT_MESSAGE_CONTENT, eventData);
    } else if (eventData.messageId && !eventData.delta && !eventData.role) {
      // text_message_end
      this.emitEvent(EventType.TEXT_MESSAGE_END, eventData);
    } else if (eventData.state) {
      // state_snapshot
      this.emitEvent(EventType.STATE_SNAPSHOT, eventData);
    } else if (eventData.error) {
      // error event
      this.emitEvent(EventType.RUN_ERROR, eventData);
    } else {
      console.log('[AG-UI] Could not determine event type:', eventData);
    }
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

  /**
   * Reset thread ID for new conversation
   */
  resetThread() {
    this.threadId = uuidv4();
  }
}

export default AGUIClient;