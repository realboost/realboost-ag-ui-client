import React from 'react';
import { MotifIcon, IconoirUser, IconoirRobot } from '../motif/MotifWrapper';

/**
 * Chat Message Component
 * Renders individual chat messages with proper styling
 * User messages align right, Agent messages align left
 */
const ChatMessage = ({ message, isStreaming = false, suggestions = [], onSuggestionClick }) => {
  const isUser = message.isUser;
  const showSuggestions = !isUser && suggestions.length > 0 && !isStreaming;

  return (
    <div className={`flex gap-3 animate-fadeIn ${isUser ? 'flex-row-reverse' : 'flex-row'}`}>
      {/* Avatar */}
      <div className={`
        w-8 h-8 rounded-full flex items-center justify-center shrink-0 shadow-lg
        ${isUser
          ? 'bg-gradient-to-br from-indigo-500 to-purple-600'
          : 'bg-gradient-to-br from-emerald-500 to-teal-600'
        }
      `}>
        {isUser ? (
          IconoirUser ? <MotifIcon src={IconoirUser} size={20} /> : <span className="text-lg">👤</span>
        ) : (
          IconoirRobot ? <MotifIcon src={IconoirRobot} size={20} /> : <span className="text-lg">🤖</span>
        )}
      </div>

      {/* Message bubble */}
      <div className={`max-w-[85%] ${isUser ? 'items-end' : 'items-start'}`}>
        <div className={`
          px-4 py-3 rounded-2xl text-sm leading-relaxed
          ${isUser
            ? 'bg-gradient-to-br from-indigo-500 to-purple-600 text-white rounded-tr-sm'
            : 'bg-slate-800/80 text-slate-200 rounded-tl-sm border border-slate-700/50'
          }
        `}>
          <div className="whitespace-pre-wrap">
            {message.text}
            {isStreaming && (
              <span className="inline-block w-1.5 h-4 bg-white/70 ml-0.5 animate-blink" />
            )}
          </div>
        </div>

        {/* Suggestion Pills */}
        {showSuggestions && (
          <div className="flex flex-wrap gap-2 mt-3 pl-1">
            {suggestions.map((s, i) => (
              <button
                key={i}
                onClick={() => onSuggestionClick?.(s.query)}
                className="px-3 py-1.5 bg-indigo-500/15 border border-indigo-500/30 rounded-full text-xs text-indigo-400 hover:bg-indigo-500/25 hover:border-indigo-500/50 transition-all flex items-center gap-1.5"
              >
                <span>{s.emoji}</span>
                <span>{s.label}</span>
              </button>
            ))}
          </div>
        )}

        <div className={`text-slate-600 text-[10px] mt-1 px-2 ${isUser ? 'text-right' : 'text-left'}`}>
          {isUser ? 'You' : 'A2A Agent'}
        </div>
      </div>
    </div>
  );
};

export { ChatMessage };
export default ChatMessage;
