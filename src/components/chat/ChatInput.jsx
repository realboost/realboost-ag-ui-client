import React, { useState } from 'react';
import { Send } from 'lucide-react';

/**
 * Chat Input Component
 * Text input with send button for submitting queries
 */
const ChatInput = ({ onSend, disabled = false }) => {
  const [value, setValue] = useState('');

  const handleSubmit = (e) => {
    e.preventDefault();
    if (value.trim() && !disabled) {
      onSend(value.trim());
      setValue('');
    }
  };

  return (
    <form onSubmit={handleSubmit} className="p-3 border-t border-indigo-500/20 bg-slate-900/50">
      <div className="flex gap-2 bg-slate-800/60 rounded-xl p-1.5 border border-indigo-500/20 focus-within:border-indigo-500/40 transition-colors">
        <input
          type="text"
          value={value}
          onChange={(e) => setValue(e.target.value)}
          placeholder="Ask about weather, charts, polls..."
          disabled={disabled}
          className="flex-1 bg-transparent text-sm px-3 py-2.5 outline-none text-white placeholder-slate-500 disabled:opacity-50"
        />
        <button
          type="submit"
          disabled={disabled || !value.trim()}
          className={`
            w-10 h-10 rounded-lg flex items-center justify-center transition-all
            ${value.trim() && !disabled
              ? 'bg-gradient-to-br from-indigo-500 to-purple-600 hover:opacity-90 cursor-pointer' 
              : 'bg-slate-700/50 cursor-not-allowed'
            }
          `}
        >
          <Send size={16} className="text-white" />
        </button>
      </div>
    </form>
  );
};

export default ChatInput;
