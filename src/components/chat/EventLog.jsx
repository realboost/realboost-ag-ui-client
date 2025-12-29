import React, { useRef, useEffect, useState } from 'react';
import { MotifButton, MotifInput } from '@ey-xd/motif-wc-react';
import { 
  IconoirNavArrowRight,
  IconoirNavArrowDown,
  IconoirMaximize,
  IconoirFilterList,
  IconoirSearch,
  IconoirXmarkSquare,
  IconoirDoubleCheck,
  IconoirCopyright
} from '@ey-xd/motif-icon';

// EventType constants
const EventType = {
  RUN_STARTED: 'RUN_STARTED',
  RUN_FINISHED: 'RUN_FINISHED',
  RUN_ERROR: 'RUN_ERROR',
  STEP_STARTED: 'STEP_STARTED',
  STEP_FINISHED: 'STEP_FINISHED',
  TEXT_MESSAGE_START: 'TEXT_MESSAGE_START',
  TEXT_MESSAGE_CONTENT: 'TEXT_MESSAGE_CONTENT',
  TEXT_MESSAGE_END: 'TEXT_MESSAGE_END',
  TOOL_CALL_START: 'TOOL_CALL_START',
  TOOL_CALL_ARGS: 'TOOL_CALL_ARGS',
  TOOL_CALL_END: 'TOOL_CALL_END',
  TOOL_CALL_RESULT: 'TOOL_CALL_RESULT',
  STATE_SNAPSHOT: 'STATE_SNAPSHOT',
  STATE_DELTA: 'STATE_DELTA',
};

// Icon components (using Motif icons with dangerouslySetInnerHTML)
const ChevronRight = ({ className = '', ...props }) => (
  <span className={className} dangerouslySetInnerHTML={{ __html: IconoirNavArrowRight({ size: "12" }) }} style={{ display: 'inline-flex', alignItems: 'center' }} {...props} />
);
const ChevronDown = ({ className = '', ...props }) => (
  <span className={className} dangerouslySetInnerHTML={{ __html: IconoirNavArrowDown({ size: "12" }) }} style={{ display: 'inline-flex', alignItems: 'center' }} {...props} />
);
const Maximize2 = ({ className = '', ...props }) => (
  <span className={className} dangerouslySetInnerHTML={{ __html: IconoirMaximize({ size: "12" }) }} style={{ display: 'inline-flex', alignItems: 'center' }} {...props} />
);
const Minimize2 = ({ className = '', ...props }) => (
  <span className={className} dangerouslySetInnerHTML={{ __html: IconoirMaximize({ size: "12" }) }} style={{ display: 'inline-flex', alignItems: 'center' }} {...props} />
);
const Copy = ({ className = '', ...props }) => (
  <span className={className} dangerouslySetInnerHTML={{ __html: IconoirCopyright({ size: "12" }) }} style={{ display: 'inline-flex', alignItems: 'center' }} {...props} />
);
const Check = ({ className = '', ...props }) => (
  <span className={className} dangerouslySetInnerHTML={{ __html: IconoirDoubleCheck({ size: "12" }) }} style={{ display: 'inline-flex', alignItems: 'center' }} {...props} />
);
const Filter = ({ className = '', ...props }) => (
  <span className={className} dangerouslySetInnerHTML={{ __html: IconoirFilterList({ size: "12" }) }} style={{ display: 'inline-flex', alignItems: 'center' }} {...props} />
);
const X = ({ className = '', ...props }) => (
  <span className={className} dangerouslySetInnerHTML={{ __html: IconoirXmarkSquare({ size: "10" }) }} style={{ display: 'inline-flex', alignItems: 'center' }} {...props} />
);

/**
 * Get color class for event type
 */
const getEventColor = (type) => {
  if (type.includes('START')) return 'text-emerald-500';
  if (type.includes('END') || type.includes('FINISHED')) return 'text-indigo-400';
  if (type.includes('CONTENT') || type.includes('ARGS')) return 'text-amber-500';
  if (type.includes('SNAPSHOT') || type.includes('RESULT')) return 'text-pink-400';
  if (type.includes('ERROR')) return 'text-red-500';
  return 'text-purple-400';
};

/**
 * Get background color for event type
 */
const getEventBgColor = (type) => {
  if (type.includes('START')) return 'bg-emerald-500/10 border-emerald-500/20';
  if (type.includes('END') || type.includes('FINISHED')) return 'bg-indigo-500/10 border-indigo-500/20';
  if (type.includes('CONTENT') || type.includes('ARGS')) return 'bg-amber-500/10 border-amber-500/20';
  if (type.includes('SNAPSHOT') || type.includes('RESULT')) return 'bg-pink-500/10 border-pink-500/20';
  if (type.includes('ERROR')) return 'bg-red-500/10 border-red-500/20';
  return 'bg-purple-500/10 border-purple-500/20';
};

/**
 * Get dot color for event type
 */
const getEventDotColor = (type) => {
  if (type.includes('START')) return 'bg-emerald-500';
  if (type.includes('END') || type.includes('FINISHED')) return 'bg-indigo-400';
  if (type.includes('CONTENT') || type.includes('ARGS')) return 'bg-amber-500';
  if (type.includes('SNAPSHOT') || type.includes('RESULT')) return 'bg-pink-400';
  if (type.includes('ERROR')) return 'bg-red-500';
  return 'bg-purple-400';
};

/**
 * Format timestamp for display
 */
const formatTime = (timestamp) => {
  return new Date(timestamp).toLocaleTimeString('en-US', {
    hour12: false,
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
  });
};

/**
 * Format timestamp with milliseconds
 */
const formatTimeWithMs = (timestamp) => {
  const date = new Date(timestamp);
  return `${formatTime(timestamp)}.${date.getMilliseconds().toString().padStart(3, '0')}`;
};

/**
 * Get event description
 */
const getEventDescription = (event) => {
  switch (event.type) {
    case EventType.RUN_STARTED:
      return 'Agent run initiated';
    case EventType.RUN_FINISHED:
      return 'Agent run completed successfully';
    case EventType.RUN_ERROR: {
      const errorType = event.errorType ? `[${event.errorType}] ` : '';
      const httpStatus = event.httpStatus ? ` (HTTP ${event.httpStatus})` : '';
      return `${errorType}${event.error || 'Unknown error'}${httpStatus}`;
    }
    case EventType.STEP_STARTED:
      return `Step started: ${event.stepName || 'unnamed'}`;
    case EventType.STEP_FINISHED:
      return `Step completed: ${event.stepName || 'unnamed'}`;
    case EventType.TEXT_MESSAGE_START:
      return `Message stream started (role: ${event.role || 'assistant'})`;
    case EventType.TEXT_MESSAGE_CONTENT:
      return `Content chunk: "${(event.delta || '').slice(0, 50)}${(event.delta?.length || 0) > 50 ? '...' : ''}"`;
    case EventType.TEXT_MESSAGE_END:
      return 'Message stream ended';
    case EventType.TOOL_CALL_START:
      return `Tool invocation: ${event.toolCallName || 'unknown'}`;
    case EventType.TOOL_CALL_ARGS:
      return `Arguments received (${(event.delta || '').length} chars)`;
    case EventType.TOOL_CALL_END:
      return 'Tool call completed';
    case EventType.TOOL_CALL_RESULT:
      return `Result: ${JSON.stringify(event.result || {}).slice(0, 50)}...`;
    case EventType.STATE_SNAPSHOT:
      return `State snapshot with ${Object.keys(event.state || {}).length} keys`;
    case EventType.STATE_DELTA:
      return 'State delta update';
    default:
      return event.type;
  }
};

/**
 * JSON Viewer component for expandable data
 */
const JsonViewer = ({ data, level = 0 }) => {
  const [expanded, setExpanded] = useState(level < 2);

  if (data === null) return <span className="text-slate-500">null</span>;
  if (data === undefined) return <span className="text-slate-500">undefined</span>;
  if (typeof data === 'boolean') return <span className="text-amber-400">{data.toString()}</span>;
  if (typeof data === 'number') return <span className="text-cyan-400">{data}</span>;
  if (typeof data === 'string') {
    if (data.length > 100) {
      return (
        <span className="text-emerald-400">
          "{data.slice(0, 100)}..."
          <span className="text-slate-600 text-[9px] ml-1">({data.length} chars)</span>
        </span>
      );
    }
    return <span className="text-emerald-400">"{data}"</span>;
  }

  if (Array.isArray(data)) {
    if (data.length === 0) return <span className="text-slate-500">[]</span>;
    return (
      <div className="inline">
        <button
          onClick={() => setExpanded(!expanded)}
          className="text-slate-500 hover:text-slate-300"
        >
          {expanded ? <ChevronDown size={12} className="inline" /> : <ChevronRight size={12} className="inline" />}
          <span className="text-purple-400">Array</span>
          <span className="text-slate-600">[{data.length}]</span>
        </button>
        {expanded && (
          <div className="ml-4 border-l border-slate-700 pl-2">
            {data.map((item, i) => (
              <div key={i} className="py-0.5">
                <span className="text-slate-600">{i}: </span>
                <JsonViewer data={item} level={level + 1} />
              </div>
            ))}
          </div>
        )}
      </div>
    );
  }

  if (typeof data === 'object') {
    const keys = Object.keys(data);
    if (keys.length === 0) return <span className="text-slate-500">{'{}'}</span>;
    return (
      <div className="inline">
        <button
          onClick={() => setExpanded(!expanded)}
          className="text-slate-500 hover:text-slate-300"
        >
          {expanded ? <ChevronDown size={12} className="inline" /> : <ChevronRight size={12} className="inline" />}
          <span className="text-purple-400">Object</span>
          <span className="text-slate-600">{`{${keys.length}}`}</span>
        </button>
        {expanded && (
          <div className="ml-4 border-l border-slate-700 pl-2">
            {keys.map((key) => (
              <div key={key} className="py-0.5">
                <span className="text-pink-400">{key}</span>
                <span className="text-slate-600">: </span>
                <JsonViewer data={data[key]} level={level + 1} />
              </div>
            ))}
          </div>
        )}
      </div>
    );
  }

  return <span className="text-slate-400">{String(data)}</span>;
};

/**
 * Error Detail Viewer for RUN_ERROR events
 */
const ErrorDetailViewer = ({ event }) => {
  const hasStack = event.stack && event.stack.length > 0;
  const hasResponseBody = event.responseBody && event.responseBody.length > 0;
  const hasDetails = event.details && Object.keys(event.details).length > 0;

  return (
    <div className="space-y-3">
      {/* Error Summary */}
      <div className="bg-red-500/10 border border-red-500/30 rounded-lg p-3">
        <div className="flex items-start gap-2">
          <span className="w-2 h-2 rounded-full bg-red-500 mt-1.5 shrink-0" />
          <div className="flex-1">
            <div className="text-xs font-medium text-red-400 mb-1">
              {event.errorType || 'Error'}
              {event.httpStatus && (
                <span className="ml-2 text-red-400/70">HTTP {event.httpStatus}</span>
              )}
            </div>
            <div className="text-[11px] text-red-300">{event.error}</div>
          </div>
        </div>
      </div>

      {/* Stack Trace */}
      {hasStack && (
        <div>
          <div className="text-[10px] text-slate-500 mb-1 font-semibold">Stack Trace</div>
          <pre className="text-[9px] text-slate-400 bg-slate-900/80 rounded p-2 overflow-x-auto whitespace-pre-wrap break-all">
            {event.stack}
          </pre>
        </div>
      )}

      {/* Response Body */}
      {hasResponseBody && (
        <div>
          <div className="text-[10px] text-slate-500 mb-1 font-semibold">Response Body</div>
          <pre className="text-[9px] text-slate-400 bg-slate-900/80 rounded p-2 overflow-x-auto whitespace-pre-wrap break-all max-h-40">
            {event.responseBody}
          </pre>
        </div>
      )}

      {/* Additional Details */}
      {hasDetails && (
        <div>
          <div className="text-[10px] text-slate-500 mb-1 font-semibold">Additional Details</div>
          <div className="bg-slate-900/80 rounded p-2">
            <JsonViewer data={event.details} />
          </div>
        </div>
      )}

      {/* Raw Event Data */}
      <div>
        <div className="text-[10px] text-slate-500 mb-1 font-semibold">Raw Event</div>
        <div className="bg-slate-900/80 rounded p-2">
          <JsonViewer data={event} />
        </div>
      </div>
    </div>
  );
};

/**
 * Expandable Event Row Component
 */
const EventRow = ({ event, index, isExpanded, onToggle }) => {
  const [copied, setCopied] = useState(false);

  const copyEvent = () => {
    navigator.clipboard.writeText(JSON.stringify(event, null, 2));
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  // Build payload object excluding type and timestamp
  const payload = Object.keys(event)
    .filter(k => !['type', 'timestamp'].includes(k))
    .reduce((acc, k) => ({ ...acc, [k]: event[k] }), {});

  const hasPayload = Object.keys(payload).length > 0;

  return (
    <div className={`border-b border-slate-800/50 ${isExpanded ? 'bg-slate-800/30' : 'hover:bg-slate-800/20'} transition-colors`}>
      {/* Main Row */}
      <div
        className="flex items-center gap-2 py-2 px-2 cursor-pointer"
        onClick={() => hasPayload && onToggle(index)}
      >
        {/* Expand indicator */}
        <div className="w-4 shrink-0">
          {hasPayload && (
            isExpanded
              ? <ChevronDown size={12} className="text-slate-500" />
              : <ChevronRight size={12} className="text-slate-500" />
          )}
        </div>

        {/* Status dot */}
        <span className={`w-2 h-2 rounded-full shrink-0 ${getEventDotColor(event.type)}`} />

        {/* Timestamp */}
        <span className="text-[10px] text-slate-600 w-20 shrink-0 font-mono">
          {formatTimeWithMs(event.timestamp)}
        </span>

        {/* Event Type */}
        <span className={`text-[10px] font-semibold shrink-0 px-2 py-0.5 rounded border ${getEventBgColor(event.type)}`}>
          <span className={getEventColor(event.type)}>{event.type}</span>
        </span>

        {/* Description */}
        <span className="text-[10px] text-slate-400 truncate flex-1">
          {getEventDescription(event)}
        </span>

        {/* Copy button */}
        <button
          onClick={(e) => { e.stopPropagation(); copyEvent(); }}
          className="p-1 rounded hover:bg-slate-700 text-slate-500 hover:text-slate-300 shrink-0"
          title="Copy event JSON"
        >
          {copied ? <Check size={12} className="text-emerald-400" /> : <Copy size={12} />}
        </button>
      </div>

      {/* Expanded Details */}
      {isExpanded && hasPayload && (
        <div className="px-8 pb-3 pt-1">
          {event.type === EventType.RUN_ERROR ? (
            <div className="border border-red-500/30 rounded-lg p-3 text-[10px] font-mono overflow-x-auto">
              <ErrorDetailViewer event={event} />
            </div>
          ) : (
            <div className="bg-slate-900/80 rounded-lg p-3 border border-slate-700/50 text-[10px] font-mono overflow-x-auto">
              <JsonViewer data={payload} />
            </div>
          )}
        </div>
      )}
    </div>
  );
};

/**
 * Event category filters
 */
const EVENT_CATEGORIES = {
  lifecycle: ['RUN_STARTED', 'RUN_FINISHED', 'RUN_ERROR', 'STEP_STARTED', 'STEP_FINISHED'],
  messages: ['TEXT_MESSAGE_START', 'TEXT_MESSAGE_CONTENT', 'TEXT_MESSAGE_END'],
  tools: ['TOOL_CALL_START', 'TOOL_CALL_ARGS', 'TOOL_CALL_END', 'TOOL_CALL_RESULT'],
  state: ['STATE_SNAPSHOT', 'STATE_DELTA'],
  errors: ['RUN_ERROR'],
};

/**
 * Event Log Component
 * Displays AG-UI event stream in real-time with expandable details
 */
const EventLog = ({ events = [], maxEvents = 100, isFullscreen = false, onToggleFullscreen }) => {
  const containerRef = useRef(null);
  const [expandedEvents, setExpandedEvents] = useState(new Set());
  const [filter, setFilter] = useState('all');
  const [searchTerm, setSearchTerm] = useState('');

  // Auto-scroll to bottom on new events
  useEffect(() => {
    if (containerRef.current) {
      containerRef.current.scrollTop = containerRef.current.scrollHeight;
    }
  }, [events]);

  const toggleEvent = (index) => {
    setExpandedEvents(prev => {
      const next = new Set(prev);
      if (next.has(index)) {
        next.delete(index);
      } else {
        next.add(index);
      }
      return next;
    });
  };

  const expandAll = () => {
    setExpandedEvents(new Set(filteredEvents.map((_, i) => i)));
  };

  const collapseAll = () => {
    setExpandedEvents(new Set());
  };

  // Filter events
  let filteredEvents = events.slice(-maxEvents);

  if (filter !== 'all') {
    const categoryTypes = EVENT_CATEGORIES[filter] || [];
    filteredEvents = filteredEvents.filter(e => categoryTypes.includes(e.type));
  }

  if (searchTerm) {
    const term = searchTerm.toLowerCase();
    filteredEvents = filteredEvents.filter(e =>
      e.type.toLowerCase().includes(term) ||
      JSON.stringify(e).toLowerCase().includes(term)
    );
  }

  return (
    <div className={`flex flex-col bg-slate-950/95 border-t border-indigo-500/20 ${isFullscreen ? 'fixed inset-0 z-50' : 'h-full'}`}>
      {/* Header */}
      <div className="px-4 py-2 border-b border-indigo-500/10 flex items-center justify-between bg-slate-900/50">
        <div className="flex items-center gap-3">
          <span className="text-xs font-semibold text-indigo-400 uppercase tracking-wider">
            AG-UI Event Stream
          </span>
          <span className="text-[10px] text-slate-600 bg-slate-800 px-2 py-0.5 rounded-full">
            {filteredEvents.length} / {events.length}
          </span>
        </div>

        <div className="flex items-center gap-2">
          {/* Search */}
          <div className="relative">
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Search events..."
              className="w-32 bg-slate-800/60 border border-slate-700/50 rounded px-2 py-1 text-[10px] text-white placeholder-slate-500 focus:outline-none focus:border-indigo-500/50"
            />
            {searchTerm && (
              <button
                onClick={() => setSearchTerm('')}
                className="absolute right-1 top-1/2 -translate-y-1/2 text-slate-500 hover:text-slate-300"
              >
                <X size={10} />
              </button>
            )}
          </div>

          {/* Filter dropdown */}
          <select
            value={filter}
            onChange={(e) => setFilter(e.target.value)}
            className="bg-slate-800/60 border border-slate-700/50 rounded px-2 py-1 text-[10px] text-slate-300 focus:outline-none focus:border-indigo-500/50"
          >
            <option value="all">All Events</option>
            <option value="lifecycle">Lifecycle</option>
            <option value="messages">Messages</option>
            <option value="tools">Tool Calls</option>
            <option value="state">State</option>
            <option value="errors">Errors Only</option>
          </select>

          {/* Expand/Collapse All */}
          <button
            onClick={expandAll}
            className="px-2 py-1 text-[10px] text-slate-400 hover:text-slate-200 bg-slate-800/60 rounded border border-slate-700/50"
            title="Expand all"
          >
            Expand
          </button>
          <button
            onClick={collapseAll}
            className="px-2 py-1 text-[10px] text-slate-400 hover:text-slate-200 bg-slate-800/60 rounded border border-slate-700/50"
            title="Collapse all"
          >
            Collapse
          </button>

          {/* Fullscreen toggle */}
          {onToggleFullscreen && (
            <button
              onClick={onToggleFullscreen}
              className="p-1.5 text-slate-400 hover:text-slate-200 bg-slate-800/60 rounded border border-slate-700/50"
              title={isFullscreen ? 'Exit fullscreen' : 'Fullscreen'}
            >
              {isFullscreen ? <Minimize2 size={12} /> : <Maximize2 size={12} />}
            </button>
          )}
        </div>
      </div>

      {/* Events list */}
      <div
        ref={containerRef}
        className="flex-1 overflow-y-auto font-mono"
      >
        {filteredEvents.length === 0 ? (
          <div className="text-slate-600 text-xs py-8 text-center">
            {events.length === 0
              ? 'Events will appear here as the agent processes queries'
              : 'No events match the current filter'
            }
          </div>
        ) : (
          filteredEvents.map((event, index) => (
            <EventRow
              key={`${event.timestamp}-${index}`}
              event={event}
              index={index}
              isExpanded={expandedEvents.has(index)}
              onToggle={toggleEvent}
            />
          ))
        )}
      </div>

      {/* Legend */}
      <div className="px-4 py-2 border-t border-indigo-500/10 flex items-center justify-between bg-slate-900/50">
        <div className="flex gap-4 text-[9px]">
          <span className="flex items-center gap-1">
            <span className="w-2 h-2 rounded-full bg-emerald-500" />
            <span className="text-slate-500">Start</span>
          </span>
          <span className="flex items-center gap-1">
            <span className="w-2 h-2 rounded-full bg-indigo-400" />
            <span className="text-slate-500">End</span>
          </span>
          <span className="flex items-center gap-1">
            <span className="w-2 h-2 rounded-full bg-amber-500" />
            <span className="text-slate-500">Content</span>
          </span>
          <span className="flex items-center gap-1">
            <span className="w-2 h-2 rounded-full bg-pink-400" />
            <span className="text-slate-500">State</span>
          </span>
          <span className="flex items-center gap-1">
            <span className="w-2 h-2 rounded-full bg-red-500" />
            <span className="text-slate-500">Error</span>
          </span>
        </div>
        <div className="text-[9px] text-slate-600">
          Click event to expand • Shift+Click to select range
        </div>
      </div>
    </div>
  );
};

export default EventLog;
