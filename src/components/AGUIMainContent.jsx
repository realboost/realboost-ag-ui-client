import React, { useState, useCallback, useEffect } from 'react';
import ChatInterface from './ChatInterface';
import WidgetPanel from './WidgetPanel';
import EventLog from './chat/EventLog';

/**
 * AG-UI Main Content Component
 * Three-section layout: Chat on left, Widgets on right, Event Log at bottom
 */
function AGUIMainContent() {
  const [currentWidget, setCurrentWidget] = useState(null);
  const [events, setEvents] = useState([]);
  const [showEventLog, setShowEventLog] = useState(true);

  const handleWidgetCreate = useCallback((widget) => {
    console.log('AGUIMainContent received widget:', widget);
    setCurrentWidget(widget);
    
    // Add mock events to simulate AG-UI event stream
    const timestamp = Date.now();
    const mockEvents = [
      {
        type: 'RUN_STARTED',
        timestamp: timestamp,
        runId: `mock-${timestamp}`,
      },
      {
        type: 'STEP_STARTED',
        timestamp: timestamp + 100,
        stepName: 'widget-generation',
      },
      {
        type: 'TEXT_MESSAGE_START',
        timestamp: timestamp + 200,
        role: 'assistant',
      },
      {
        type: 'TEXT_MESSAGE_CONTENT',
        timestamp: timestamp + 300,
        delta: `Creating ${widget.type} widget`,
      },
      {
        type: 'TOOL_CALL_START',
        timestamp: timestamp + 400,
        toolCallName: 'create_widget',
      },
      {
        type: 'TOOL_CALL_ARGS',
        timestamp: timestamp + 500,
        delta: JSON.stringify({ type: widget.type }),
      },
      {
        type: 'TOOL_CALL_RESULT',
        timestamp: timestamp + 600,
        result: { widgetId: `widget-${timestamp}`, status: 'success' },
      },
      {
        type: 'STATE_SNAPSHOT',
        timestamp: timestamp + 700,
        state: { currentWidget: widget.type, totalWidgets: events.filter(e => e.type === 'TOOL_CALL_RESULT').length + 1 },
      },
      {
        type: 'TEXT_MESSAGE_END',
        timestamp: timestamp + 800,
      },
      {
        type: 'STEP_FINISHED',
        timestamp: timestamp + 900,
        stepName: 'widget-generation',
      },
      {
        type: 'RUN_FINISHED',
        timestamp: timestamp + 1000,
        runId: `mock-${timestamp}`,
      },
    ];
    
    setEvents(prev => [...prev, ...mockEvents]);
  }, [events]);

  // Expose toggle function via window for header to access
  useEffect(() => {
    window.toggleEventLog = () => setShowEventLog(prev => !prev);
    window.eventLogVisible = showEventLog;
    return () => {
      delete window.toggleEventLog;
      delete window.eventLogVisible;
    };
  }, [showEventLog]);

  return (
    <div className="agui-main-content" style={{ 
      height: '100%', 
      display: 'flex',
      flexDirection: 'column',
    }}>
      {/* Top Section - Chat and Widget */}
      <div style={{ 
        flex: showEventLog ? 1 : 1,
        display: 'flex',
        minHeight: 0,
        overflow: 'hidden',
      }}>
        {/* Left Column - Chat Interface */}
        <div 
          className="chat-column" 
          style={{ 
            width: '450px', 
            minWidth: '400px',
            maxWidth: '600px',
            borderRight: '1px solid var(--motif-color-border, #e0e0e0)',
            display: 'flex',
            flexDirection: 'column',
          }}
        >
          <ChatInterface onWidgetCreate={handleWidgetCreate} />
        </div>

        {/* Right Column - Widget Display */}
        <div 
          className="widget-column" 
          style={{ 
            flex: 1,
            minWidth: 0,
            display: 'flex',
            flexDirection: 'column',
            overflow: 'hidden',
          }}
        >
          <WidgetPanel widget={currentWidget} />
        </div>
      </div>

      {/* Bottom Section - Event Log */}
      {showEventLog && (
        <div style={{ 
          height: '300px',
          minHeight: '200px',
          maxHeight: '50vh',
          borderTop: '1px solid var(--motif-color-border, #e0e0e0)',
          position: 'relative',
          display: 'flex',
          flexDirection: 'column',
        }}>
          <EventLog events={events} maxEvents={100} />
        </div>
      )}
    </div>
  );
}

export default AGUIMainContent;
