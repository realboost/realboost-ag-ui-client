import React, { useRef, useEffect } from 'react';
import {
  MotifCard,
  MotifCardHeader,
  MotifCardBody,
  MotifInput,
  MotifButton,
  MotifIcon,
  IconoirRobot,
  IconoirTimer,
  IconoirSend,
} from './MotifWrapper';
import { ChatMessage } from '../chat/ChatMessage';

/**
 * Chat Area Component using Motif Design System
 * 
 * Features:
 * - Message list with auto-scroll
 * - Streaming message support
 * - Loading states
 * - Input with send button
 * - Suggestion chips
 */
export const ChatArea = ({
  messages = [],
  streaming = '',
  loading = false,
  onSend,
  suggestions = [],
  disabled = false,
}) => {
  const chatRef = useRef(null);
  const [inputValue, setInputValue] = React.useState('');

  // Auto-scroll chat
  useEffect(() => {
    if (chatRef.current) {
      chatRef.current.scrollTop = chatRef.current.scrollHeight;
    }
  }, [messages, streaming]);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (inputValue.trim() && !disabled) {
      onSend(inputValue.trim());
      setInputValue('');
    }
  };

  const handleSuggestionClick = (query) => {
    if (!disabled) {
      onSend(query);
    }
  };

  return (
    <div
      style={{
        width: '420px',
        display: 'flex',
        flexDirection: 'column',
        height: '100%',
      }}
    >
      {/* Messages Area */}
      <div
        ref={chatRef}
        style={{
          flex: 1,
          overflowY: 'auto',
          padding: '16px',
          display: 'flex',
          flexDirection: 'column',
          gap: '16px',
        }}
      >
        {/* Welcome state */}
        {messages.length === 0 && !streaming && (
          <div style={{ textAlign: 'center', paddingTop: '40px' }}>
            <div style={{ margin: '0 auto 16px', display: 'flex', justifyContent: 'center' }}>
              {IconoirRobot ? (
                <MotifIcon src={IconoirRobot} size={48} />
              ) : (
                <span style={{ fontSize: '48px' }}>🤖</span>
              )}
            </div>
            <h2 style={{ fontWeight: 500, marginBottom: '4px' }}>Welcome!</h2>
            <p style={{ fontSize: '14px', marginBottom: '8px' }}>
              Ask about weather, charts, polls, or data
            </p>
            <p style={{ fontSize: '12px' }}>
              Type <span style={{ fontWeight: 500 }}>help</span> to see available widgets
            </p>
          </div>
        )}

        {/* Message list */}
        {messages.map((msg) => (
          <ChatMessage
            key={msg.id}
            message={msg}
            suggestions={msg.showSuggestions ? suggestions : []}
            onSuggestionClick={handleSuggestionClick}
          />
        ))}

        {/* Streaming message */}
        {streaming && <ChatMessage message={{ text: streaming, isUser: false }} isStreaming />}

        {/* Loading state */}
        {loading && !streaming && (
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
            {IconoirTimer ? (
              <MotifIcon src={IconoirTimer} size={24} style={{ animation: 'spin 1s linear infinite' }} />
            ) : (
              <div style={{ fontSize: '24px', animation: 'spin 1s linear infinite' }}>⏳</div>
            )}
            <span style={{ fontSize: '14px' }}>Processing...</span>
          </div>
        )}
      </div>

      {/* Input Area */}
      <div style={{ padding: '16px' }}>
        <form onSubmit={handleSubmit} style={{ display: 'flex', gap: '8px' }}>
          <MotifInput
            type="text"
            placeholder="Ask a question..."
            value={inputValue}
            onChange={(e) => setInputValue(e.target.value)}
            disabled={disabled}
          />
          <MotifButton
            type="submit"
            variant="primary"
            disabled={!inputValue.trim() || disabled}
          >
            {IconoirSend ? <MotifIcon src={IconoirSend} size={16} /> : 'Send'}
          </MotifButton>
        </form>
      </div>

      {/* Inline CSS for spinner animation */}
      <style>{`
        @keyframes spin {
          from { transform: rotate(0deg); }
          to { transform: rotate(360deg); }
        }
      `}</style>
    </div>
  );
};

export default ChatArea;
