import React, { useState, useEffect } from 'react';
import {
  Plug,
  Unplug,
  Loader2,
  CheckCircle,
  XCircle,
  ExternalLink,
  X,
  Settings2,
  Save,
} from 'lucide-react';
import { discoverAgent, checkAgUiSupport, formatAgentInfo } from '@/agui/a2aDiscovery';

// LocalStorage key for persisting endpoint
const STORAGE_KEY = 'agui_a2a_endpoint';

/**
 * Agent Connection Slide-out Panel
 * Slides in from the right to configure A2A agent connections
 */
const AgentConnection = ({ onConnect, onDisconnect, isConnected, connectedAgent, isOpen, onClose }) => {
  const [endpoint, setEndpoint] = useState(() => {
    // Load from localStorage on init
    const saved = localStorage.getItem(STORAGE_KEY);
    // Default to Express server which proxies to backend
    return saved || 'http://localhost:3060';
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const handleConnect = async () => {
    setLoading(true);
    setError(null);

    try {
      // Remove trailing slashes from endpoint
      const normalizedEndpoint = endpoint.replace(/\/+$/, '');
      
      console.log('[AgentConnection] Connecting to:', normalizedEndpoint);
      
      // Discover the agent
      const discovery = await discoverAgent(normalizedEndpoint);

      console.log('[AgentConnection] Discovery result:', discovery);

      if (!discovery.success) {
        // Handle both string errors and error objects
        const errorMessage = typeof discovery.error === 'string' 
          ? discovery.error 
          : discovery.error?.message || JSON.stringify(discovery.error);
        
        console.error('[AgentConnection] Discovery failed:', errorMessage);
        setError(`Connection failed: ${errorMessage}`);
        setLoading(false);
        return;
      }

      // Check AG-UI support
      const agUiCheck = checkAgUiSupport(discovery.agentCard);
      const agentInfo = formatAgentInfo(discovery.agentCard);

      console.log('[AgentConnection] Agent info:', agentInfo);

      // Save normalized endpoint to localStorage on successful connection
      localStorage.setItem(STORAGE_KEY, normalizedEndpoint);
      
      // Update state with normalized endpoint
      setEndpoint(normalizedEndpoint);

      // Call onConnect with agent details
      onConnect({
        endpoint: normalizedEndpoint,
        agentCard: discovery.agentCard,
        agentInfo: {
          ...agentInfo,
          capabilities: agUiCheck.capabilities,
        },
        supportsAgUi: agUiCheck.supported,
      });

      console.log('[AgentConnection] Connection successful');
      setLoading(false);
    } catch (err) {
      console.error('[AgentConnection] Error:', err);
      setError(`Connection error: ${err.message}`);
      setLoading(false);
    }
  };

  const handleDisconnect = () => {
    onDisconnect();
  };

  return (
    <>
      {/* Backdrop */}
      {isOpen && (
        <div
          className="absolute inset-0 bg-black/40 backdrop-blur-sm z-40 transition-opacity"
          onClick={onClose}
        />
      )}

      {/* Slide-out Panel */}
      <div
        className={`
          absolute top-0 right-0 h-full w-[380px] bg-slate-900 border-l border-indigo-500/20
          shadow-2xl shadow-black/50 z-50 flex flex-col
          transform transition-transform duration-300 ease-out
          ${isOpen ? 'translate-x-0' : 'translate-x-full'}
        `}
      >
        {/* Header */}
        <div className="px-5 py-4 border-b border-indigo-500/20 flex items-center justify-between bg-slate-950/50">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center">
              <Settings2 size={16} />
            </div>
            <div>
              <h2 className="font-semibold text-sm text-white">A2A Connection</h2>
              <p className="text-[10px] text-slate-500">Configure agent endpoint</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="w-8 h-8 rounded-lg bg-slate-800/60 flex items-center justify-center text-slate-400 hover:text-white hover:bg-slate-700 transition-colors"
          >
            <X size={16} />
          </button>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto p-5 space-y-5">
          {/* Connection Status */}
          <div className={`
            p-4 rounded-xl border flex items-center gap-3
            ${isConnected
              ? 'bg-emerald-500/10 border-emerald-500/30'
              : 'bg-slate-800/40 border-slate-700/50'
            }
          `}>
            <div className={`
              w-10 h-10 rounded-full flex items-center justify-center
              ${isConnected ? 'bg-emerald-500/20' : 'bg-slate-700/50'}
            `}>
              {isConnected ? (
                <Plug size={18} className="text-emerald-400" />
              ) : (
                <Unplug size={18} className="text-slate-500" />
              )}
            </div>
            <div className="flex-1">
              <div className={`text-sm font-medium ${isConnected ? 'text-emerald-400' : 'text-slate-400'}`}>
                {isConnected ? 'Connected' : 'Not Connected'}
              </div>
              <div className="text-[10px] text-slate-500">
                {isConnected ? connectedAgent?.agentInfo?.name : 'No agent configured'}
              </div>
            </div>
          </div>

          {/* Endpoint Input */}
          <div>
            <label className="text-xs text-slate-400 font-medium mb-2 flex items-center justify-between">
              <span>Agent Endpoint URL</span>
              {localStorage.getItem(STORAGE_KEY) === endpoint && (
                <span className="text-emerald-400 flex items-center gap-1">
                  <Save size={10} />
                  Saved
                </span>
              )}
            </label>
            <input
              type="text"
              value={endpoint}
              onChange={(e) => setEndpoint(e.target.value)}
              onBlur={(e) => {
                // Auto-remove trailing slashes on blur
                const cleaned = e.target.value.replace(/\/+$/, '');
                if (cleaned !== e.target.value) {
                  setEndpoint(cleaned);
                }
              }}
              placeholder="http://localhost:3060"
              disabled={isConnected || loading}
              className="w-full bg-slate-800/60 border border-slate-700/50 rounded-xl px-4 py-3 text-sm text-white placeholder-slate-500 focus:outline-none focus:border-indigo-500/50 disabled:opacity-50 transition-colors"
            />
            <p className="text-[10px] text-slate-600 mt-2">
              The agent card will be fetched from <code className="text-indigo-400">/.well-known/agent-card.json</code>
              <br />
              <span className="text-slate-500">Endpoint is saved to browser storage for future sessions</span>
            </p>
          </div>

          {/* Error Display */}
          {error && (
            <div className="flex items-start gap-3 p-4 bg-red-500/10 border border-red-500/20 rounded-xl">
              <XCircle size={16} className="text-red-400 mt-0.5 shrink-0" />
              <div>
                <div className="text-sm font-medium text-red-400 mb-1">Connection Failed</div>
                <div className="text-xs text-red-400/80">{error}</div>
              </div>
            </div>
          )}

          {/* Connected Agent Info */}
          {isConnected && connectedAgent && (
            <div className="space-y-4">
              <div className="text-xs text-slate-400 font-medium uppercase tracking-wider">
                Agent Details
              </div>

              <div className="bg-slate-800/40 rounded-xl p-4 space-y-3 border border-slate-700/30">
                <div>
                  <div className="text-xs text-slate-500 mb-1">Name</div>
                  <div className="text-sm text-white font-medium">
                    {connectedAgent.agentInfo?.name || 'Unknown Agent'}
                  </div>
                </div>

                {connectedAgent.agentInfo?.description && (
                  <div>
                    <div className="text-xs text-slate-500 mb-1">Description</div>
                    <div className="text-sm text-slate-300">
                      {connectedAgent.agentInfo.description}
                    </div>
                  </div>
                )}

                {connectedAgent.agentInfo?.version && (
                  <div>
                    <div className="text-xs text-slate-500 mb-1">Version</div>
                    <div className="text-sm text-slate-300">
                      {connectedAgent.agentInfo.version}
                    </div>
                  </div>
                )}

                {connectedAgent.agentInfo?.capabilities?.length > 0 && (
                  <div>
                    <div className="text-xs text-slate-500 mb-2">Capabilities</div>
                    <div className="flex flex-wrap gap-1.5">
                      {connectedAgent.agentInfo.capabilities.map((cap, i) => (
                        <span
                          key={i}
                          className="text-[10px] px-2 py-1 bg-indigo-500/15 text-indigo-400 rounded-full border border-indigo-500/20"
                        >
                          {cap}
                        </span>
                      ))}
                    </div>
                  </div>
                )}

                {connectedAgent.agentInfo?.skills?.length > 0 && (
                  <div>
                    <div className="text-xs text-slate-500 mb-2">Skills</div>
                    <div className="space-y-2">
                      {connectedAgent.agentInfo.skills.slice(0, 5).map((skill, i) => (
                        <div key={i} className="text-xs">
                          <div className="text-slate-300 font-medium">{skill.name}</div>
                          {skill.description && (
                            <div className="text-slate-500">{skill.description}</div>
                          )}
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {connectedAgent.agentInfo?.documentationUrl && (
                  <a
                    href={connectedAgent.agentInfo.documentationUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 text-xs text-indigo-400 hover:text-indigo-300 transition-colors"
                  >
                    <ExternalLink size={12} />
                    View Documentation
                  </a>
                )}
              </div>
            </div>
          )}
        </div>

        {/* Footer Actions */}
        <div className="p-5 border-t border-indigo-500/20 bg-slate-950/50">
          {!isConnected ? (
            <button
              onClick={handleConnect}
              disabled={loading || !endpoint.trim()}
              className="w-full py-3 bg-gradient-to-r from-indigo-500 to-purple-600 rounded-xl text-white text-sm font-medium hover:opacity-90 transition-opacity disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
            >
              {loading ? (
                <>
                  <Loader2 size={16} className="animate-spin" />
                  Connecting...
                </>
              ) : (
                <>
                  <Plug size={16} />
                  Connect to Agent
                </>
              )}
            </button>
          ) : (
            <button
              onClick={handleDisconnect}
              className="w-full py-3 bg-red-500/20 border border-red-500/30 rounded-xl text-red-400 text-sm font-medium hover:bg-red-500/30 transition-colors flex items-center justify-center gap-2"
            >
              <Unplug size={16} />
              Disconnect
            </button>
          )}
        </div>
      </div>
    </>
  );
};

export default AgentConnection;
