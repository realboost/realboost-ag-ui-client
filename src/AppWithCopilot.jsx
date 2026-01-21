import React, { useState, useEffect, useRef, useCallback } from 'react';
import { Radio, Bot, Loader2, Zap, X, Activity, Plug, ToggleLeft, ToggleRight, Beaker, Copy, Check } from 'lucide-react';
import { useCopilotChat, useCopilotAction } from '@copilotkit/react-core';
import { CopilotSidebar } from '@copilotkit/react-ui';
import '@copilotkit/react-ui/styles.css';

// AG-UI Protocol
import { A2AAgent, AGUIClient, EventType } from '@/agui';
import { discoverAgent, checkAgUiSupport, formatAgentInfo } from '@/agui/a2aDiscovery';

// Components
import { EventLog } from '@/components/chat';
import { WidgetRenderer } from '@/components/widgets';
import AgentConnection from '@/components/AgentConnection';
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
 * Main Application Component with CopilotKit Integration
 */
function AppWithCopilot() {
  // State
  const [widget, setWidget] = useState(null);
  const [events, setEvents] = useState([]);
  const [showEventLog, setShowEventLog] = useState(false);
  const [connectedAgent, setConnectedAgent] = useState(null);
  const [agentStatuses, setAgentStatuses] = useState([]);
  const [showConnectionPanel, setShowConnectionPanel] = useState(false);
  const [eventLogFullscreen, setEventLogFullscreen] = useState(false);
  const [eventLogHeight, setEventLogHeight] = useState(256);
  const [useMockData, setUseMockData] = useState(false);
  const [copied, setCopied] = useState(false);

  // Refs
  const agentRef = useRef(null);
  const aguiClientRef = useRef(null);
  const autoConnectAttempted = useRef(false);

  // CopilotKit hooks
  const { appendMessage } = useCopilotChat();

  // Default orchestrator endpoint
  const STORAGE_KEY = 'agui_a2a_endpoint';
  const DEFAULT_ORCHESTRATOR_ENDPOINT = localStorage.getItem(STORAGE_KEY) || 'http://localhost:5015';

  // Register CopilotKit action to render widgets
  useCopilotAction({
    name: 'renderWidget',
    description: 'Render an interactive widget in the main area',
    parameters: [
      {
        name: 'widget',
        type: 'object',
        description: 'Widget configuration object with type and data',
        required: true,
      },
    ],
    handler: ({ widget }) => {
      console.log('[CopilotKit] Rendering widget:', widget);
      setWidget(widget);
      
      // Add to event log
      setEvents(prev => [...prev, {
        type: EventType.STATE_SNAPSHOT,
        state: { widget },
        timestamp: new Date().toISOString(),
      }]);
    },
  });

  // Register CopilotKit action to update agent status
  useCopilotAction({
    name: 'updateStatus',
    description: 'Update the agent status display',
    parameters: [
      {
        name: 'status',
        type: 'object',
        description: 'Status message object',
        required: true,
      },
    ],
    handler: ({ status }) => {
      setAgentStatuses(prev => [...prev, {
        ...status,
        timestamp: new Date().toISOString(),
      }]);
    },
  });

  // Common event handler for AG-UI events
  const createEventHandler = useCallback(() => {
    return (event) => {
      // Add to event log
      setEvents(prev => [...prev, event]);

      // Handle specific event types
      switch (event.type) {
        case EventType.STATE_SNAPSHOT:
          if (event.state?.widget) {
            setWidget(event.state.widget);
          }
          break;
      }
    };
  }, []);

  // Initialize local A2A Agent for demo mode
  useEffect(() => {
    agentRef.current = new A2AAgent(createEventHandler());
  }, [createEventHandler]);

  // Auto-connect to orchestrator on startup
  useEffect(() => {
    if (autoConnectAttempted.current) return;
    autoConnectAttempted.current = true;

    const attemptAutoConnect = async () => {
      try {
        console.log(`[Auto-Connect] Attempting to connect to ${DEFAULT_ORCHESTRATOR_ENDPOINT}...`);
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
          onEvent: createEventHandler(),
          onStatus: (status) => {
            setAgentStatuses(prev => [...prev, status]);
          },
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

    const timer = setTimeout(attemptAutoConnect, 500);
    return () => clearTimeout(timer);
  }, [createEventHandler]);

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
      onEvent: createEventHandler(),
      onStatus: (status) => {
        setAgentStatuses(prev => [...prev, status]);
      },
    });
  }, [createEventHandler]);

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

  // Copy widget JSON to clipboard
  const copyWidgetJson = useCallback(() => {
    if (!widget) return;

    const systemPromptJson = {
      instruction: "To render this widget via AG-UI protocol, emit a STATE_SNAPSHOT event with the following structure:",
      widget: widget,
      example_event: {
        type: "STATE_SNAPSHOT",
        state: {
          widget: widget
        },
        timestamp: new Date().toISOString()
      }
    };

    const jsonStr = JSON.stringify(systemPromptJson, null, 2);
    navigator.clipboard.writeText(jsonStr).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    });
  }, [widget]);

  // Handle suggestion click
  const handleSuggestionClick = async (query) => {
    // Send via CopilotKit if not using mock data
    if (!useMockData && connectedAgent) {
      appendMessage({ role: 'user', content: query });
    } else if (agentRef.current) {
      // Use local mock agent
      await agentRef.current.process(query);
    }
  };

  return (
    <div className="h-screen bg-gradient-to-br from-slate-950 via-slate-900 to-slate-950 text-white flex flex-col">
      {/* Header */}
      <header className="px-5 py-3 border-b border-indigo-500/20 bg-slate-950/80 backdrop-blur-sm flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 rounded-xl bg-white flex items-center justify-center p-1.5 shadow-lg">
            <img
              src="/EY_logo.png"
              alt="EY Logo"
              className="h-full w-auto object-contain"
            />
          </div>
          <div>
            <h1 className="font-semibold text-base">EY.ai AG-UI + CopilotKit</h1>
            <p className="text-slate-500 text-xs">
              Ask questions → Get interactive widgets
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          {/* Mock Data Toggle */}
          <button
            onClick={() => setUseMockData(!useMockData)}
            className={`
              px-3 py-2 rounded-lg text-xs flex items-center gap-2 border transition-all
              ${useMockData
                ? 'bg-amber-500/20 border-amber-500/40 text-amber-400'
                : 'border-slate-700 text-slate-400 hover:text-amber-400 hover:border-amber-500/30'
              }
            `}
            title={useMockData ? 'Using mock widget data' : 'Click to enable mock data mode'}
          >
            <Beaker size={14} />
            {useMockData ? (
              <>
                <ToggleRight size={16} />
                <span>Mock On</span>
              </>
            ) : (
              <>
                <ToggleLeft size={16} />
                <span>Mock Off</span>
              </>
            )}
          </button>

          <button
            onClick={() => setShowEventLog(!showEventLog)}
            className={`
              px-3 py-2 rounded-lg text-xs flex items-center gap-2 border transition-all
              ${showEventLog
                ? 'bg-indigo-500/20 border-indigo-500/40 text-indigo-400'
                : 'border-slate-700 text-slate-400 hover:text-indigo-400 hover:border-indigo-500/30'
              }
            `}
          >
            <Radio size={14} />
            Events ({events.length})
          </button>

          <button
            onClick={() => setShowConnectionPanel(true)}
            className={`
              px-3 py-2 rounded-lg text-xs flex items-center gap-2 border transition-all
              ${connectedAgent
                ? 'bg-emerald-500/20 border-emerald-500/40 text-emerald-400'
                : 'border-slate-700 text-slate-400 hover:text-indigo-400 hover:border-indigo-500/30'
              }
            `}
          >
            <Plug size={14} />
            {connectedAgent ? connectedAgent.agentInfo?.name : 'Connect A2A'}
          </button>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 flex overflow-hidden">
        {/* CopilotKit Chat Sidebar */}
        <div className="w-[420px] border-r border-indigo-500/20">
          <CopilotSidebar
            labels={{
              title: "AG-UI Assistant",
              initial: "Hi! 👋 I'm here to help you create interactive widgets. Try asking for weather, charts, or data visualizations.",
            }}
            defaultOpen={true}
            clickOutsideToClose={false}
          />
        </div>

        {/* Widget Panel */}
        <div className="flex-1 flex flex-col overflow-hidden relative">
          {/* Status Bar */}
          {(connectedAgent || useMockData) && (
            <div className="px-4 py-2 border-b border-indigo-500/10 bg-slate-900/50 flex items-center justify-between">
              <div className="flex items-center gap-2">
                {useMockData ? (
                  <>
                    <div className="w-2 h-2 rounded-full bg-amber-400 animate-pulse" />
                    <span className="text-xs text-slate-400">
                      <span className="text-amber-400 font-medium">Mock Mode</span> - Using local widget generators
                    </span>
                  </>
                ) : (
                  <>
                    <div className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
                    <span className="text-xs text-slate-400">
                      Connected to <span className="text-emerald-400 font-medium">{connectedAgent?.agentInfo?.name}</span>
                    </span>
                  </>
                )}
              </div>
              {!useMockData && agentStatuses.length > 0 && (
                <span className="text-[10px] text-slate-500">
                  {agentStatuses[agentStatuses.length - 1]?.message}
                </span>
              )}
            </div>
          )}

          {/* Widget display area */}
          <div className="flex-1 overflow-y-auto p-6">
            {!widget ? (
              <div className="h-full flex flex-col items-center justify-center text-slate-600">
                <div className="w-20 h-20 rounded-2xl bg-indigo-500/10 flex items-center justify-center mb-5">
                  <Activity size={36} className="text-indigo-500/50" />
                </div>
                <h3 className="text-slate-400 font-medium mb-1">Widget Display</h3>
                <p className="text-sm text-center max-w-xs mb-6">
                  {useMockData
                    ? 'Mock mode enabled - click a widget below to test'
                    : connectedAgent
                      ? 'Send a message to the connected agent to see responses'
                      : 'Click a widget below or ask a question in the chat'
                  }
                </p>

                {/* Widget selection grid */}
                <div className="w-full max-w-lg">
                  <p className="text-xs text-slate-500 uppercase tracking-wider mb-3 text-center">Available Widgets</p>
                  <div className="grid grid-cols-4 gap-3">
                    {suggestions.map((s, i) => (
                      <button
                        key={i}
                        onClick={() => handleSuggestionClick(s.query)}
                        className="flex flex-col items-center gap-2 p-4 bg-slate-800/50 border border-slate-700/50 rounded-xl text-slate-300 hover:bg-indigo-500/20 hover:border-indigo-500/40 hover:text-indigo-300 transition-all"
                      >
                        <span className="text-2xl">{s.emoji}</span>
                        <span className="text-xs font-medium">{s.label}</span>
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            ) : (
              <div>
                {/* Widget header */}
                <div className="flex items-center justify-between mb-5">
                  <div className="flex items-center gap-2 text-xs font-semibold text-indigo-400 uppercase tracking-wider">
                    <Zap size={14} />
                    {widget.type} Widget
                  </div>
                  <div className="flex items-center gap-2">
                    {/* Copy JSON button */}
                    <button
                      onClick={copyWidgetJson}
                      className={`
                        px-3 py-1.5 rounded-lg text-xs flex items-center gap-1.5 border transition-all
                        ${copied
                          ? 'bg-emerald-500/20 border-emerald-500/40 text-emerald-400'
                          : 'bg-slate-800/60 border-slate-700 text-slate-400 hover:text-indigo-400 hover:border-indigo-500/30'
                        }
                      `}
                      title="Copy widget JSON for system prompts"
                    >
                      {copied ? <Check size={12} /> : <Copy size={12} />}
                      {copied ? 'Copied!' : 'Copy JSON'}
                    </button>
                    {/* Close button */}
                    <button
                      onClick={() => setWidget(null)}
                      className="w-7 h-7 rounded-lg bg-slate-800/60 flex items-center justify-center text-slate-500 hover:text-indigo-400 hover:bg-slate-800 transition-all"
                    >
                      <X size={14} />
                    </button>
                  </div>
                </div>

                {/* Widget content */}
                <WidgetRenderer widget={widget} />
              </div>
            )}
          </div>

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

          {/* A2A Connection Slide-out Panel */}
          <AgentConnection
            onConnect={handleAgentConnect}
            onDisconnect={handleAgentDisconnect}
            isConnected={!!connectedAgent}
            connectedAgent={connectedAgent}
            isOpen={showConnectionPanel}
            onClose={() => setShowConnectionPanel(false)}
          />
        </div>
      </main>
    </div>
  );
}

export default AppWithCopilot;
