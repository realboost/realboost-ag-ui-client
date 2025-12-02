import React from 'react';
import {
  CheckCircle,
  XCircle,
  Loader2,
  Radio,
  Wifi,
  WifiOff,
  Send,
  Download,
  Zap,
  AlertCircle,
} from 'lucide-react';

/**
 * Status icon based on status type
 */
const StatusIcon = ({ type }) => {
  const icons = {
    connecting: <Wifi size={14} className="text-amber-400 animate-pulse" />,
    connected: <CheckCircle size={14} className="text-emerald-400" />,
    disconnected: <WifiOff size={14} className="text-slate-500" />,
    sending: <Send size={14} className="text-indigo-400 animate-pulse" />,
    streaming: <Radio size={14} className="text-purple-400 animate-pulse" />,
    receiving: <Download size={14} className="text-cyan-400 animate-pulse" />,
    working: <Loader2 size={14} className="text-amber-400 animate-spin" />,
    completed: <CheckCircle size={14} className="text-emerald-400" />,
    error: <XCircle size={14} className="text-red-400" />,
    cancelled: <AlertCircle size={14} className="text-amber-400" />,
    idle: <Zap size={14} className="text-slate-500" />,
  };

  return icons[type] || icons.idle;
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
 * Single status entry
 */
const StatusEntry = ({ status }) => (
  <div className="flex items-start gap-2 py-2 border-b border-slate-800/50 last:border-0">
    <div className="mt-0.5">
      <StatusIcon type={status.type} />
    </div>
    <div className="flex-1 min-w-0">
      <div className="text-xs text-slate-300">{status.message}</div>
      <div className="text-[10px] text-slate-600">{formatTime(status.timestamp)}</div>
    </div>
  </div>
);

/**
 * Agent Status Component
 * Displays real-time status updates from the A2A agent
 */
const AgentStatus = ({ statuses = [], agentInfo = null, isConnected = false }) => {
  const recentStatuses = statuses.slice(-8);

  return (
    <div className="bg-slate-900/60 rounded-xl border border-indigo-500/10 overflow-hidden">
      {/* Header */}
      <div className="px-4 py-3 border-b border-indigo-500/10 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <div className={`w-2 h-2 rounded-full ${isConnected ? 'bg-emerald-400' : 'bg-slate-600'}`} />
          <span className="text-xs font-semibold text-slate-300 uppercase tracking-wider">
            Agent Activity
          </span>
        </div>
        {agentInfo && (
          <span className="text-[10px] text-indigo-400 bg-indigo-500/10 px-2 py-0.5 rounded-full">
            {agentInfo.name}
          </span>
        )}
      </div>

      {/* Agent Info */}
      {agentInfo && (
        <div className="px-4 py-3 border-b border-slate-800/50 bg-slate-800/30">
          <div className="text-xs text-slate-400 mb-1">{agentInfo.description}</div>
          <div className="flex flex-wrap gap-1.5 mt-2">
            {agentInfo.capabilities?.map((cap, i) => (
              <span
                key={i}
                className="text-[10px] px-2 py-0.5 bg-slate-700/50 text-slate-400 rounded-full"
              >
                {cap}
              </span>
            ))}
          </div>
        </div>
      )}

      {/* Status List */}
      <div className="px-4 py-2 max-h-48 overflow-y-auto">
        {recentStatuses.length === 0 ? (
          <div className="text-center py-4 text-slate-600 text-xs">
            No activity yet. Send a message to see agent status.
          </div>
        ) : (
          recentStatuses.map((status, i) => <StatusEntry key={i} status={status} />)
        )}
      </div>
    </div>
  );
};

export default AgentStatus;
