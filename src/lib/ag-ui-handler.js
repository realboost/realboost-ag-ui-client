/**
 * AG-UI Event Handler Library
 * 
 * Reusable library for handling AG-UI protocol events.
 * Can be used by any project that implements AG-UI protocol.
 * 
 * @module ag-ui-handler
 */

import { EventType } from '../agui/types';

/**
 * AG-UI Event Handler Configuration
 * @typedef {Object} AGUIHandlerConfig
 * @property {Function} onStreamStart - Called when streaming starts
 * @property {Function} onStreamContent - Called for each stream delta
 * @property {Function} onStreamEnd - Called when streaming ends
 * @property {Function} onWidget - Called when widget data arrives
 * @property {Function} onRunStart - Called when agent run starts
 * @property {Function} onRunFinish - Called when agent run finishes
 * @property {Function} onRunError - Called when agent run errors
 * @property {Function} onToolCall - Called for tool call events
 * @property {Function} onEvent - Called for all events (optional)
 * @property {Function} onStatus - Called for status updates (optional)
 */

/**
 * AG-UI Event Handler
 * 
 * Provides a clean interface for handling AG-UI protocol events.
 * Separates event handling logic from UI components.
 */
export class AGUIEventHandler {
  /**
   * @param {AGUIHandlerConfig} config 
   */
  constructor(config = {}) {
    this.onStreamStart = config.onStreamStart || (() => {});
    this.onStreamContent = config.onStreamContent || (() => {});
    this.onStreamEnd = config.onStreamEnd || (() => {});
    this.onWidget = config.onWidget || (() => {});
    this.onRunStart = config.onRunStart || (() => {});
    this.onRunFinish = config.onRunFinish || (() => {});
    this.onRunError = config.onRunError || (() => {});
    this.onToolCall = config.onToolCall || (() => {});
    this.onEvent = config.onEvent || (() => {});
    this.onStatus = config.onStatus || (() => {});
    
    // Internal state
    this.streamBuffer = '';
    this.isStreaming = false;
    this.currentRunId = null;
  }

  /**
   * Main event handler function
   * Use this as the event handler for AG-UI clients
   * 
   * @param {Object} event - AG-UI event object
   */
  handleEvent = (event) => {
    // Call generic event handler
    this.onEvent(event);

    // Handle specific event types
    switch (event.type) {
      case EventType.RUN_STARTED:
        this.currentRunId = event.runId;
        this.streamBuffer = '';
        this.isStreaming = false;
        this.onRunStart(event);
        break;

      case EventType.TEXT_MESSAGE_START:
        this.streamBuffer = '';
        this.isStreaming = true;
        this.onStreamStart(event);
        break;

      case EventType.TEXT_MESSAGE_CONTENT:
        if (event.delta) {
          this.streamBuffer += event.delta;
          this.onStreamContent({
            delta: event.delta,
            fullContent: this.streamBuffer,
            event
          });
        }
        break;

      case EventType.TEXT_MESSAGE_END:
        this.isStreaming = false;
        this.onStreamEnd({
          fullContent: this.streamBuffer,
          event
        });
        this.streamBuffer = '';
        break;

      case EventType.STATE_SNAPSHOT:
        if (event.state?.widget) {
          this.onWidget(event.state.widget, event);
        }
        break;

      case EventType.TOOL_CALL_START:
      case EventType.TOOL_CALL_ARGS:
      case EventType.TOOL_CALL_END:
      case EventType.TOOL_CALL_RESULT:
        this.onToolCall(event);
        break;

      case EventType.RUN_FINISHED:
        this.onRunFinish(event);
        this.currentRunId = null;
        break;

      case EventType.RUN_ERROR:
        this.onRunError(event);
        this.currentRunId = null;
        this.isStreaming = false;
        break;

      default:
        console.log('[AG-UI Handler] Unhandled event type:', event.type, event);
    }
  }

  /**
   * Status handler function
   * Use this as the status handler for AG-UI clients
   * 
   * @param {Object} status - Status object
   */
  handleStatus = (status) => {
    this.onStatus(status);
  }

  /**
   * Get current stream content
   * @returns {string}
   */
  getCurrentStreamContent() {
    return this.streamBuffer;
  }

  /**
   * Check if currently streaming
   * @returns {boolean}
   */
  getIsStreaming() {
    return this.isStreaming;
  }

  /**
   * Get current run ID
   * @returns {string|null}
   */
  getCurrentRunId() {
    return this.currentRunId;
  }

  /**
   * Reset handler state
   */
  reset() {
    this.streamBuffer = '';
    this.isStreaming = false;
    this.currentRunId = null;
  }
}

/**
 * Create a React hook for using AG-UI event handler
 * 
 * @param {AGUIHandlerConfig} config 
 * @returns {AGUIEventHandler}
 */
export function createAGUIHandler(config) {
  return new AGUIEventHandler(config);
}

/**
 * Message accumulator for building conversation history
 */
export class MessageAccumulator {
  constructor() {
    this.messages = [];
    this.currentMessage = null;
  }

  /**
   * Start a new message
   * @param {Object} data - Message start event data
   */
  startMessage(data) {
    this.currentMessage = {
      id: data.messageId || `msg_${Date.now()}`,
      role: data.role || 'assistant',
      content: '',
      timestamp: new Date().toISOString(),
      ...data
    };
  }

  /**
   * Add content to current message
   * @param {string} delta - Content delta
   */
  addContent(delta) {
    if (this.currentMessage) {
      this.currentMessage.content += delta;
    }
  }

  /**
   * Finish current message and add to history
   * @returns {Object|null} - The completed message
   */
  finishMessage() {
    if (this.currentMessage) {
      const completed = this.currentMessage;
      this.messages.push(completed);
      this.currentMessage = null;
      return completed;
    }
    return null;
  }

  /**
   * Add a user message
   * @param {string} content - Message content
   * @returns {Object} - The message object
   */
  addUserMessage(content) {
    const message = {
      id: `user_${Date.now()}`,
      role: 'user',
      content,
      timestamp: new Date().toISOString()
    };
    this.messages.push(message);
    return message;
  }

  /**
   * Get all messages
   * @returns {Array}
   */
  getMessages() {
    return [...this.messages];
  }

  /**
   * Get messages formatted for AG-UI
   * @returns {Array}
   */
  getFormattedHistory() {
    return this.messages.map(msg => ({
      role: msg.role,
      content: msg.content
    }));
  }

  /**
   * Clear all messages
   */
  clear() {
    this.messages = [];
    this.currentMessage = null;
  }

  /**
   * Get current streaming message content
   * @returns {string}
   */
  getCurrentContent() {
    return this.currentMessage?.content || '';
  }

  /**
   * Check if currently building a message
   * @returns {boolean}
   */
  isBuilding() {
    return this.currentMessage !== null;
  }
}

/**
 * Widget state manager
 */
export class WidgetStateManager {
  constructor() {
    this.currentWidget = null;
    this.widgetHistory = [];
  }

  /**
   * Set current widget
   * @param {Object} widget - Widget data
   */
  setWidget(widget) {
    this.currentWidget = widget;
    if (widget) {
      this.widgetHistory.push({
        widget,
        timestamp: new Date().toISOString()
      });
    }
  }

  /**
   * Get current widget
   * @returns {Object|null}
   */
  getWidget() {
    return this.currentWidget;
  }

  /**
   * Clear current widget
   */
  clearWidget() {
    this.currentWidget = null;
  }

  /**
   * Get widget history
   * @returns {Array}
   */
  getHistory() {
    return [...this.widgetHistory];
  }

  /**
   * Clear all widgets and history
   */
  clear() {
    this.currentWidget = null;
    this.widgetHistory = [];
  }
}

/**
 * Event log manager
 */
export class EventLogManager {
  constructor(maxEvents = 1000) {
    this.events = [];
    this.maxEvents = maxEvents;
  }

  /**
   * Add an event to the log
   * @param {Object} event - AG-UI event
   */
  addEvent(event) {
    this.events.push({
      ...event,
      _loggedAt: new Date().toISOString()
    });

    // Keep only last maxEvents
    if (this.events.length > this.maxEvents) {
      this.events = this.events.slice(-this.maxEvents);
    }
  }

  /**
   * Get all events
   * @returns {Array}
   */
  getEvents() {
    return [...this.events];
  }

  /**
   * Get events filtered by type
   * @param {string} type - Event type
   * @returns {Array}
   */
  getEventsByType(type) {
    return this.events.filter(e => e.type === type);
  }

  /**
   * Clear all events
   */
  clear() {
    this.events = [];
  }

  /**
   * Get event count
   * @returns {number}
   */
  getCount() {
    return this.events.length;
  }
}

export default {
  AGUIEventHandler,
  createAGUIHandler,
  MessageAccumulator,
  WidgetStateManager,
  EventLogManager
};
