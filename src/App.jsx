import React, { useState, useEffect, useRef, useCallback } from 'react';
import { Radio, Bot, Loader2, Zap, X, Activity, Plug, ToggleLeft, ToggleRight, Beaker, Copy, Check } from 'lucide-react';

// AG-UI Protocol
import { A2AAgent, AGUIClient, EventType, getServiceEndpoint } from '@/agui';
import { discoverAgent, checkAgUiSupport, formatAgentInfo } from '@/agui/a2aDiscovery';

// Components
import { ChatMessage, ChatInput, EventLog } from '@/components/chat';
import { WidgetRenderer } from '@/components/widgets';
import AgentConnection from '@/components/AgentConnection';
import ResizeHandle from '@/components/ResizeHandle';
import PinnedOpportunityBar from '@/components/PinnedOpportunityBar';
import { getOpportunityById } from '@/data/mockOpportunities';

/**
 * Suggestion chips for quick actions
 */
const suggestions = [
  { emoji: '🏘️', label: 'Opportunities', query: 'Show my opportunities' },
  { emoji: '🌤', label: 'Weather', query: "What's the weather in Austin?" },
  { emoji: '📈', label: 'Line Chart', query: 'Show revenue analytics' },
  { emoji: '📊', label: 'Bar Chart', query: 'Show bar chart of sales' },
  { emoji: '🥧', label: 'Pie Chart', query: 'Show pie chart breakdown' },
  { emoji: '📋', label: 'Poll', query: 'Create a poll' },
  { emoji: '📉', label: 'Stats', query: 'Show dashboard metrics' },
  { emoji: '📅', label: 'Calendar', query: "What's my schedule?" },
];

/**
 * Main Application Component
 */
function App() {
  // State
  const [messages, setMessages] = useState([]);
  const [streaming, setStreaming] = useState('');
  const [loading, setLoading] = useState(false);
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
  const [pinnedOpportunity, setPinnedOpportunity] = useState(null);

  // Refs
  const chatRef = useRef(null);
  const agentRef = useRef(null);
  const aguiClientRef = useRef(null);
  const streamBufferRef = useRef('');
  const autoConnectAttempted = useRef(false);

  // Default orchestrator endpoint - check localStorage first
  // Use the Express server endpoint (3060) which proxies to backend (5020)
  const STORAGE_KEY = 'agui_a2a_endpoint';
  const DEFAULT_ORCHESTRATOR_ENDPOINT = localStorage.getItem(STORAGE_KEY) || 'http://localhost:3060';

  // Common event handler for both local and remote agents
  const createEventHandler = useCallback(() => {
    return (event) => {
      // Add to event log
      setEvents(prev => [...prev, event]);

      // Handle specific event types
      switch (event.type) {
        case EventType.RUN_STARTED:
          setLoading(true);
          streamBufferRef.current = '';
          break;

        case EventType.TEXT_MESSAGE_START:
          streamBufferRef.current = '';
          setStreaming('');
          break;

        case EventType.TEXT_MESSAGE_CONTENT:
          streamBufferRef.current += event.delta;
          setStreaming(streamBufferRef.current);
          break;

        case EventType.TEXT_MESSAGE_END: {
          const messageText = streamBufferRef.current;
          if (messageText) {
            setMessages(prev => [...prev, {
              id: `msg_${Date.now()}`,
              text: messageText,
              isUser: false,
            }]);
          }
          setStreaming('');
          streamBufferRef.current = '';
          break;
        }

        case EventType.STATE_SNAPSHOT:
          if (event.state?.widget) {
            setWidget(event.state.widget);
          }
          break;

        case EventType.RUN_FINISHED:
          setLoading(false);
          break;

        case EventType.RUN_ERROR:
          setLoading(false);
          console.error('Agent error:', event.error);
          break;
      }
    };
  }, []);

  // Initialize local A2A Agent for demo mode
  useEffect(() => {
    agentRef.current = new A2AAgent(createEventHandler());
  }, [createEventHandler]);

  // Auto-connect with polling to orchestrator on startup
  useEffect(() => {
    if (autoConnectAttempted.current) return;
    autoConnectAttempted.current = true;

    let pollInterval = null;
    let attemptCount = 0;
    const MAX_ATTEMPTS = 20; // Poll for up to 20 attempts (40 seconds)
    const POLL_INTERVAL = 2000; // Poll every 2 seconds

    const attemptAutoConnect = async () => {
      try {
        attemptCount++;
        console.log(`[Auto-Connect] Attempt ${attemptCount}/${MAX_ATTEMPTS} - Connecting to ${DEFAULT_ORCHESTRATOR_ENDPOINT}...`);
        
        setAgentStatuses(prev => [...prev, {
          type: 'connecting',
          message: `Connecting... (attempt ${attemptCount}/${MAX_ATTEMPTS})`,
          timestamp: new Date().toISOString(),
        }]);

        // Discover the agent
        const discovery = await discoverAgent(DEFAULT_ORCHESTRATOR_ENDPOINT);

        if (!discovery.success) {
          console.log('[Auto-Connect] Discovery failed:', discovery.error);
          
          // Continue polling if we haven't hit max attempts
          if (attemptCount < MAX_ATTEMPTS) {
            console.log(`[Auto-Connect] Will retry in ${POLL_INTERVAL/1000}s...`);
            return; // Keep polling
          }
          
          // Max attempts reached
          console.log('[Auto-Connect] Max attempts reached, falling back to demo mode');
          setAgentStatuses(prev => [...prev, {
            type: 'info',
            message: 'Backend not available. Using demo mode.',
            timestamp: new Date().toISOString(),
          }]);
          
          if (pollInterval) {
            clearInterval(pollInterval);
            pollInterval = null;
          }
          return;
        }

        // Success! Stop polling
        if (pollInterval) {
          clearInterval(pollInterval);
          pollInterval = null;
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
        
        // Continue polling if we haven't hit max attempts
        if (attemptCount < MAX_ATTEMPTS) {
          console.log(`[Auto-Connect] Will retry in ${POLL_INTERVAL/1000}s...`);
          return; // Keep polling
        }
        
        // Max attempts reached
        setAgentStatuses(prev => [...prev, {
          type: 'info',
          message: 'Using demo mode (backend unavailable)',
          timestamp: new Date().toISOString(),
        }]);
        
        if (pollInterval) {
          clearInterval(pollInterval);
          pollInterval = null;
        }
      }
    };

    // Start first attempt immediately
    const startPolling = async () => {
      await attemptAutoConnect();
      
      // If not connected yet and haven't hit max attempts, start polling
      if (!aguiClientRef.current && attemptCount < MAX_ATTEMPTS) {
        pollInterval = setInterval(attemptAutoConnect, POLL_INTERVAL);
      }
    };

    // Delay initial connect slightly to allow UI to render
    const timer = setTimeout(startPolling, 1000);
    
    return () => {
      clearTimeout(timer);
      if (pollInterval) {
        clearInterval(pollInterval);
      }
    };
  }, [createEventHandler]);

  // Auto-scroll chat
  useEffect(() => {
    if (chatRef.current) {
      chatRef.current.scrollTop = chatRef.current.scrollHeight;
    }
  }, [messages, streaming]);

  // Handle A2A agent connection
  const handleAgentConnect = useCallback((agentData) => {
    setConnectedAgent(agentData);
    setAgentStatuses([{
      type: 'connected',
      message: `Connected to ${agentData.agentInfo?.name || 'agent'}`,
      timestamp: new Date().toISOString(),
    }]);

    // Create and configure AG-UI client
    // Always use the user-provided endpoint since we're proxying server-side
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

  // Copy widget JSON to clipboard with system prompt format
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

  // Pin opportunity handler
  const handlePinOpportunity = useCallback((opportunityId) => {
    const opportunity = getOpportunityById(opportunityId);
    if (opportunity) {
      setPinnedOpportunity(opportunity);
      console.log('[App] Pinned opportunity:', opportunity.clientName);
    }
  }, []);

  // Unpin opportunity handler
  const handleUnpinOpportunity = useCallback(() => {
    setPinnedOpportunity(null);
    console.log('[App] Unpinned opportunity');
  }, []);

  // View opportunity details handler
  const handleViewOpportunityDetails = useCallback(async () => {
    if (!pinnedOpportunity) return;
    
    // Request agent to send opportunity summary
    const detailsRequest = `Show me the full opportunity summary with all details and properties of interest for ${pinnedOpportunity.clientName}`;
    
    // Add user message
    setMessages(prev => [...prev, { id: `user_${Date.now()}`, text: detailsRequest, isUser: true }]);
    
    // Clear current widget
    setWidget(null);
    
    // Use mock data simulator or real agent
    if (useMockData || !aguiClientRef.current) {
      if (agentRef.current) {
        await agentRef.current.process(detailsRequest, {
          opportunity: {
            id: pinnedOpportunity.id,
            clientName: pinnedOpportunity.clientName,
            property: pinnedOpportunity.property,
            stage: pinnedOpportunity.stage,
            value: pinnedOpportunity.value,
            closeDate: pinnedOpportunity.closeDate,
          }
        });
      }
    } else if (aguiClientRef.current && connectedAgent) {
      try {
        const history = messages
          .filter(m => m.text)
          .map(m => ({
            role: m.isUser ? 'user' : 'assistant',
            content: m.text,
          }));

        const context = {
          history,
          opportunity: {
            id: pinnedOpportunity.id,
            clientName: pinnedOpportunity.clientName,
            property: pinnedOpportunity.property,
            stage: pinnedOpportunity.stage,
            value: pinnedOpportunity.value,
            closeDate: pinnedOpportunity.closeDate,
          }
        };

        await aguiClientRef.current.sendMessage(detailsRequest, context);
      } catch (error) {
        console.error('Failed to request opportunity details:', error);
      }
    }
  }, [pinnedOpportunity, useMockData, connectedAgent, messages]);

  // Send message handler
  const handleSend = useCallback(async (text) => {
    if (!text.trim() || loading) return;

    // Add user message
    setMessages(prev => [...prev, { id: `user_${Date.now()}`, text, isUser: true }]);

    // Handle "help" command - show available widgets in chat
    if (text.trim().toLowerCase() === 'help') {
      setMessages(prev => [...prev, {
        id: `help_${Date.now()}`,
        text: 'Here are the available widgets you can request:',
        isUser: false,
        showSuggestions: true,
      }]);
      return;
    }

    // Clear current widget
    setWidget(null);

    // Use mock data simulator if enabled, otherwise use real agent if connected
    if (useMockData) {
      // Force use of local mock data simulator
      if (agentRef.current) {
        await agentRef.current.process(text);
      }
    } else if (aguiClientRef.current && connectedAgent) {
      // Use real AG-UI client when connected and not in mock mode
      try {
        // Build conversation history from messages
        const history = messages
          .filter(m => m.text)
          .map(m => ({
            role: m.isUser ? 'user' : 'assistant',
            content: m.text,
          }));

        // Build context with pinned opportunity
        const context = {
          history,
          ...(pinnedOpportunity && {
            opportunity: {
              id: pinnedOpportunity.id,
              clientName: pinnedOpportunity.clientName,
              property: pinnedOpportunity.property,
              stage: pinnedOpportunity.stage,
              value: pinnedOpportunity.value,
              closeDate: pinnedOpportunity.closeDate,
            }
          })
        };

        await aguiClientRef.current.sendMessage(text, context);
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
  }, [loading, connectedAgent, messages, useMockData, pinnedOpportunity]);

  return (
    <div className="h-screen bg-gradient-to-br from-slate-950 via-slate-900 to-slate-950 text-white flex flex-col">
      {/* Header */}
      <header className="px-5 py-3 border-b border-indigo-500/20 bg-slate-950/80 backdrop-blur-sm flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center shadow-lg shadow-indigo-500/50">
            <Radio className="w-7 h-7 text-white" />
          </div>
          <div>
            <h1 className="font-semibold text-base">Mantime AI Assistant</h1>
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
        {/* Chat Panel */}
        <div className="w-[420px] border-r border-indigo-500/20 flex flex-col">
          {/* Pinned Opportunity Bar */}
          {pinnedOpportunity && (
            <PinnedOpportunityBar
              opportunity={pinnedOpportunity}
              onViewDetails={handleViewOpportunityDetails}
              onUnpin={handleUnpinOpportunity}
            />
          )}
          
          {/* Messages */}
          <div ref={chatRef} className="flex-1 overflow-y-auto p-4 space-y-4">
            {/* Welcome state */}
            {messages.length === 0 && !streaming && (
              <div className="text-center py-10">
                <Bot size={40} className="text-indigo-500/40 mx-auto mb-4" />
                <h2 className="text-slate-300 font-medium mb-1">Welcome!</h2>
                <p className="text-slate-600 text-sm">
                  Ask about weather, charts, polls, or data
                </p>
                <p className="text-slate-500 text-xs mt-2">
                  Type <span className="text-indigo-400 font-medium">help</span> to see available widgets
                </p>
              </div>
            )}

            {/* Message list */}
            {messages.map((msg) => (
              <ChatMessage
                key={msg.id}
                message={msg}
                suggestions={msg.showSuggestions ? suggestions : []}
                onSuggestionClick={handleSend}
              />
            ))}

            {/* Streaming message */}
            {streaming && (
              <ChatMessage 
                message={{ text: streaming, isUser: false }} 
                isStreaming 
              />
            )}

            {/* Loading state */}
            {loading && !streaming && (
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-emerald-500 to-teal-600 flex items-center justify-center">
                  <Loader2 size={16} className="animate-spin" />
                </div>
                <span className="text-slate-500 text-sm">Processing...</span>
              </div>
            )}
          </div>

          {/* Input */}
          <ChatInput onSend={handleSend} disabled={loading} />
        </div>

        {/* Widget Panel */}
        <div className="flex-1 flex flex-col overflow-hidden relative">
          {/* Status Bar - shows connection or mock mode status */}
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

                {/* Widget selection grid - always visible */}
                <div className="w-full max-w-lg">
                  <p className="text-xs text-slate-500 uppercase tracking-wider mb-3 text-center">Available Widgets</p>
                  <div className="grid grid-cols-4 gap-3">
                    {suggestions.map((s, i) => (
                      <button
                        key={i}
                        onClick={() => handleSend(s.query)}
                        disabled={loading}
                        className="flex flex-col items-center gap-2 p-4 bg-slate-800/50 border border-slate-700/50 rounded-xl text-slate-300 hover:bg-indigo-500/20 hover:border-indigo-500/40 hover:text-indigo-300 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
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
                <WidgetRenderer 
                  widget={widget}
                  pinnedOpportunity={pinnedOpportunity}
                  onPinOpportunity={handlePinOpportunity}
                  onSendMessage={handleSend}
                />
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

export default App;
