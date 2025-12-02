/**
 * AG-UI Protocol Event Types
 * Based on the official AG-UI specification from docs.ag-ui.com
 * 
 * These types define the standard event-based protocol for
 * agent-user interaction in real-time applications.
 */

// Event Type Enumeration - mirrors @ag-ui/core EventType
export const EventType = {
  // Lifecycle Events - Track agent run progress
  RUN_STARTED: 'RUN_STARTED',
  RUN_FINISHED: 'RUN_FINISHED', 
  RUN_ERROR: 'RUN_ERROR',
  STEP_STARTED: 'STEP_STARTED',
  STEP_FINISHED: 'STEP_FINISHED',

  // Text Message Events - Stream chat content
  TEXT_MESSAGE_START: 'TEXT_MESSAGE_START',
  TEXT_MESSAGE_CONTENT: 'TEXT_MESSAGE_CONTENT',
  TEXT_MESSAGE_END: 'TEXT_MESSAGE_END',

  // Tool Call Events - Report tool invocations
  TOOL_CALL_START: 'TOOL_CALL_START',
  TOOL_CALL_ARGS: 'TOOL_CALL_ARGS',
  TOOL_CALL_END: 'TOOL_CALL_END',
  TOOL_CALL_RESULT: 'TOOL_CALL_RESULT',

  // State Management Events - Sync application state
  STATE_SNAPSHOT: 'STATE_SNAPSHOT',
  STATE_DELTA: 'STATE_DELTA',

  // Special Events
  MESSAGES_SNAPSHOT: 'MESSAGES_SNAPSHOT',
  RAW: 'RAW',
  CUSTOM: 'CUSTOM',
};

// Message roles
export const MessageRole = {
  USER: 'user',
  ASSISTANT: 'assistant',
  SYSTEM: 'system',
  TOOL: 'tool',
};

/**
 * Base event structure
 * All AG-UI events inherit from this shape
 */
export const createBaseEvent = (type, payload = {}) => ({
  type,
  timestamp: new Date().toISOString(),
  ...payload,
});

/**
 * Creates a properly structured AG-UI event
 * @param {string} type - Event type from EventType enum
 * @param {object} payload - Event-specific data
 * @param {string} runId - Current run identifier
 * @param {string} threadId - Thread/conversation identifier
 */
export const createEvent = (type, payload = {}, runId = null, threadId = null) => ({
  ...createBaseEvent(type, payload),
  ...(runId && { runId }),
  ...(threadId && { threadId }),
});

/**
 * Event type validators
 */
export const isLifecycleEvent = (type) => 
  [EventType.RUN_STARTED, EventType.RUN_FINISHED, EventType.RUN_ERROR, 
   EventType.STEP_STARTED, EventType.STEP_FINISHED].includes(type);

export const isTextMessageEvent = (type) =>
  [EventType.TEXT_MESSAGE_START, EventType.TEXT_MESSAGE_CONTENT, 
   EventType.TEXT_MESSAGE_END].includes(type);

export const isToolCallEvent = (type) =>
  [EventType.TOOL_CALL_START, EventType.TOOL_CALL_ARGS,
   EventType.TOOL_CALL_END, EventType.TOOL_CALL_RESULT].includes(type);

export const isStateEvent = (type) =>
  [EventType.STATE_SNAPSHOT, EventType.STATE_DELTA].includes(type);

/**
 * Widget types that can be rendered via AG-UI
 */
export const WidgetType = {
  WEATHER: 'weather',
  CHART: 'chart',
  POLL: 'poll',
  STATS: 'stats',
  CALENDAR: 'calendar',
  TABLE: 'table',
};

/**
 * Chart variants
 */
export const ChartVariant = {
  LINE: 'line',
  BAR: 'bar',
  PIE: 'pie',
  AREA: 'area',
};
