import React, { useState, useEffect, useRef, useCallback } from 'react';

// AG-UI Protocol & Handlers
import { A2AAgent, AGUIClient, getServiceEndpoint } from '@/agui';
import { AGUIEventHandler, MessageAccumulator, WidgetStateManager, EventLogManager } from '@/lib/ag-ui-handler';

// Motif Components
import { Header, ChatArea, WidgetDisplay, AgentConnectionDialog, isMotifAvailable } from '@/components/motif';

// Event Log Component (reuse existing)
import { EventLog } from '@/components/chat';
import ResizeHandle from '@/components/ResizeHandle';

/**
 * Suggestion chips for quick actions
 */
const suggestions = [
  { emoji: '🌤', label: 'Weather', query: "What's the weather in Austin?" },
  { emoji: '📈', label: 'Line Chart', query: 'Show revenue analytics' },
  { emoji: '📊', label: 'Bar Chart', query: 'Show bar chart of sales' },
  { emoji: '🥧', label: 'Pie Chart', query: 'Show pie chart breakdown' },
  { emoji: '📋', label: 'Poll', query: 'Create a poll' },
  { emoji: '📉', label: 'Stats', query: 'Show dashboard metrics' },
  { emoji: '📅', label: 'Calendar', query: "What's my schedule?" },
  { emoji: '📦', label: 'Table', query: 'Show inventory table' },
];

/**
 * Main Application Component - Motif Version
 * 
 * A first-class AG-UI client built with EY Motif Design System
 */
function AppMotif() {
  // State managers
  const messageAccumulator = useRef(new MessageAccumulator());
  const widgetManager = useRef(new WidgetStateManager());
  const eventLog = useRef(new EventLogManager(1000));

  // UI State
  const [messages, setMessages] = useState([]);
  const [streaming, setStreaming] = useState('');
  const [loading, setLoading] = useState(false);
  const [widget, setWidget] = useState(null);
  const [events, setEvents] = useState([]);
  const [showEventLog, setShowEventLog] = useState(false);
  const [eventLogFullscreen, setEventLogFullscreen] = useState(false);
  const [eventLogHeight, setEventLogHeight] = useState(256);

  // Agent Connection State
  const [connectedAgent, setConnectedAgent] = useState(null);
  const [agentStatuses, setAgentStatuses] = useState([]);
  const [showConnectionPanel, setShowConnectionPanel] = useState(false);
  const [useMockData, setUseMockData] = useState(false);

  // Refs
  const agentRef = useRef(null);
  const aguiClientRef = useRef(null);
  const autoConnectAttempted = useRef(false);

  // Storage
  const STORAGE_KEY = 'agui_a2a_endpoint';
  const DEFAULT_ORCHESTRATOR_ENDPOINT = localStorage.getItem(STORAGE_KEY) || 'http://localhost:5015';

  // Create AG-UI Event Handler
  const aguiHandler = useRef(
    new AGUIEventHandler({
      onStreamStart: () => {
        setStreaming('');
      },
      onStreamContent: ({ fullContent }) => {
        setStreaming(fullContent);
      },
      onStreamEnd: ({ fullContent }) => {
        if (fullContent) {
          const msg = messageAccumulator.current.finishMessage();
          if (msg) {
            setMessages(messageAccumulator.current.getMessages());
          }
        }
        setStreaming('');
      },
      onWidget: (widgetData) => {
        widgetManager.current.setWidget(widgetData);
        setWidget(widgetData);
      },
      onRunStart: () => {
        setLoading(true);
        messageAccumulator.current.startMessage({ role: 'assistant' });
      },
      onRunFinish: () => {
        setLoading(false);
      },
      onRunError: (event) => {
        setLoading(false);
        console.error('Agent error:', event.error);
        setMessages(prev => [...prev, {
          id: `error_${Date.now()}`,
          text: `Error: ${event.error}`,
          isUser: false,
          isError: true,
        }]);
      },
      onEvent: (event) => {
        // Add to event log
        eventLog.current.addEvent(event);
        setEvents(eventLog.current.getEvents());

        // Stream content accumulation
        if (event.delta) {
          messageAccumulator.current.addContent(event.delta);
        }
      },
      onStatus: (status) => {
        setAgentStatuses(prev => [...prev, status]);
      },
    })
  ).current;

  // Initialize local A2A Agent for demo mode
  useEffect(() => {
    agentRef.current = new A2AAgent(aguiHandler.handleEvent);
  }, []);

  // Auto-connect to orchestrator on startup
  useEffect(() => {
    if (autoConnectAttempted.current) return;
    autoConnectAttempted.current = true;

    const attemptAutoConnect = async () => {
      try {
        console.log(`[Auto-Connect] Attempting to connect to ${DEFAULT_ORCHESTRATOR_ENDPOINT}...`);
        
        // Import discovery functions dynamically
        const { discoverAgent, checkAgUiSupport, formatAgentInfo } = await import('@/agui/a2aDiscovery');

        setAgentStatuses(prev => [...prev, {
          type: 'connecting',
          message: `Auto-connecting to ${DEFAULT_ORCHESTRATOR_ENDPOINT}...`,
          timestamp: new Date().toISOString(),
        }]);

        // Discover the agent
        const discovery = await discoverAgent(DEFAULT_ORCHESTRATOR_ENDPOINT);

        if (!discovery.success) {
          console.log('[Auto-Connect] Discovery failed:', discovery.error);
          setAgentStatuses(prev => [...prev, {
            type: 'info',
            message: 'Orchestrator not available. Using demo mode.',
            timestamp: new Date().toISOString(),
          }]);
          return;
        }

        // Check AG-UI support
        const agUiCheck = checkAgUiSupport(discovery.agentCard);
        const agentInfo = formatAgentInfo(discovery.agentCard);

        console.log('[Auto-Connect] Agent discovered:', agentInfo.name);

        // Create AG-UI client
        const client = new AGUIClient({
          endpoint: DEFAULT_ORCHESTRATOR_ENDPOINT,
          agentCard: discovery.agentCard,
          onEvent: aguiHandler.handleEvent,
          onStatus: aguiHandler.handleStatus,
        });

        aguiClientRef.current = client;

        // Set connected agent state
        setConnectedAgent({
          endpoint: DEFAULT_ORCHESTRATOR_ENDPOINT,
          agentCard: discovery.agentCard,
          agentInfo: {
            ...agentInfo,
            capabilities: agUiCheck.capabilities,
          },
          supportsAgUi: agUiCheck.supported,
        });

        setAgentStatuses(prev => [...prev, {
          type: 'connected',
          message: `Connected to ${agentInfo.name}`,
          timestamp: new Date().toISOString(),
        }]);

        console.log('[Auto-Connect] Successfully connected to orchestrator');

      } catch (error) {
        console.log('[Auto-Connect] Error:', error.message);
        setAgentStatuses(prev => [...prev, {
          type: 'info',
          message: 'Using demo mode (orchestrator unavailable)',
          timestamp: new Date().toISOString(),
        }]);
      }
    };

    // Delay auto-connect slightly to allow UI to render
    const timer = setTimeout(attemptAutoConnect, 500);
    return () => clearTimeout(timer);
  }, []);

  // Handle A2A agent connection
  const handleAgentConnect = useCallback((agentData) => {
    setConnectedAgent(agentData);
    setAgentStatuses([{
      type: 'connected',
      message: `Connected to ${agentData.agentInfo?.name || 'agent'}`,
      timestamp: new Date().toISOString(),
    }]);

    // Create and configure AG-UI client
    aguiClientRef.current = new AGUIClient({
      endpoint: agentData.endpoint,
      agentCard: agentData.agentCard,
      onEvent: aguiHandler.handleEvent,
      onStatus: aguiHandler.handleStatus,
    });
  }, []);

  // Handle A2A agent disconnection
  const handleAgentDisconnect = useCallback(() => {
    setConnectedAgent(null);
    aguiClientRef.current = null;
    setAgentStatuses([{
      type: 'disconnected',
      message: 'Disconnected from agent',
      timestamp: new Date().toISOString(),
    }]);
  }, []);

  // Send message handler
  const handleSend = useCallback(async (text) => {
    if (!text.trim() || loading) return;

    // Clear current widget
    widgetManager.current.clearWidget();
    setWidget(null);

    // Add user message
    const userMsg = messageAccumulator.current.addUserMessage(text);
    setMessages(messageAccumulator.current.getMessages());

    // Handle "help" command
    if (text.trim().toLowerCase() === 'help') {
      setMessages(prev => [...prev, {
        id: `help_${Date.now()}`,
        text: 'Here are the available widgets you can request:',
        isUser: false,
        showSuggestions: true,
      }]);
      return;
    }

    // Use mock data simulator if enabled, otherwise use real agent if connected
    if (useMockData) {
      // Force use of local mock data simulator
      if (agentRef.current) {
        await agentRef.current.process(text);
      }
    } else if (aguiClientRef.current && connectedAgent) {
      // Use real AG-UI client when connected and not in mock mode
      try {
        const history = messageAccumulator.current.getFormattedHistory();
        await aguiClientRef.current.sendMessage(text, { history: history.slice(0, -1) }); // Exclude current message
      } catch (error) {
        console.error('AG-UI request failed:', error);
        setMessages(prev => [...prev, {
          id: `error_${Date.now()}`,
          text: `Error: ${error.message}`,
          isUser: false,
          isError: true,
        }]);
        setAgentStatuses(prev => [...prev, {
          type: 'error',
          message: error.message,
          timestamp: new Date().toISOString(),
        }]);
        setLoading(false);
      }
    } else if (agentRef.current) {
      // Fallback to local simulator when not connected
      await agentRef.current.process(text);
    }
  }, [loading, connectedAgent, useMockData]);

  // Log Motif availability on mount
  useEffect(() => {
    console.log('[Motif] Motif components available:', isMotifAvailable());
  }, []);

  return (
    <div style={{ 
      height: '100vh', 
      display: 'flex',
      flexDirection: 'column',
    }}>
      {/* Header */}
      <Header
        onToggleEventLog={() => setShowEventLog(!showEventLog)}
        onToggleConnectionPanel={() => setShowConnectionPanel(true)}
        onToggleMockMode={() => setUseMockData(!useMockData)}
        eventCount={events.length}
        isConnected={!!connectedAgent}
        connectedAgentName={connectedAgent?.agentInfo?.name}
        mockModeEnabled={useMockData}
      />

      {/* Main Content */}
      <main style={{ flex: 1, display: 'flex', overflow: 'hidden' }}>
        {/* Chat Panel */}
        <ChatArea
          messages={messages}
          streaming={streaming}
          loading={loading}
          onSend={handleSend}
          suggestions={suggestions}
          disabled={loading}
        />

        {/* Widget Panel */}
        <div style={{ flex: 1, display: 'flex', flexDirection: 'column', overflow: 'hidden', position: 'relative' }}>
          <WidgetDisplay
            widget={widget}
            onClearWidget={() => {
              widgetManager.current.clearWidget();
              setWidget(null);
            }}
            onSelectWidget={handleSend}
            suggestions={suggestions}
            loading={loading}
            isConnected={!!connectedAgent}
            connectedAgentName={connectedAgent?.agentInfo?.name}
            mockModeEnabled={useMockData}
            agentStatuses={agentStatuses}
          />

          {/* Event Log (collapsible) */}
          {showEventLog && (
            <>
              {!eventLogFullscreen && (
                <ResizeHandle
                  onResize={(delta) => setEventLogHeight(h => Math.max(100, Math.min(600, h + delta)))}
                />
              )}
              <div
                className={eventLogFullscreen ? '' : ''}
                style={eventLogFullscreen ? {} : { height: eventLogHeight }}
              >
                <EventLog
                  events={events}
                  isFullscreen={eventLogFullscreen}
                  onToggleFullscreen={() => setEventLogFullscreen(!eventLogFullscreen)}
                />
              </div>
            </>
          )}
        </div>
      </main>

      {/* Agent Connection Dialog */}
      <AgentConnectionDialog
        open={showConnectionPanel}
        onClose={() => setShowConnectionPanel(false)}
        onConnect={handleAgentConnect}
        onDisconnect={handleAgentDisconnect}
        isConnected={!!connectedAgent}
        connectedAgent={connectedAgent}
      />
    </div>
  );
}

export default AppMotif;
