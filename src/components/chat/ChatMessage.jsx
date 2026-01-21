import React from 'react';
import { User, Bot } from 'lucide-react';

/**
 * Chat Message Component (Mantine Version)
 * Renders individual chat messages with proper styling
 * User messages align right, Agent messages align left
 */
const ChatMessage = ({ message, isUser, isStreaming = false, user }) => {
  return (
    <div style={{ display: 'flex', flexDirection: isUser ? 'row-reverse' : 'row', gap: '8px', alignItems: 'flex-start' }}>
      {/* Avatar */}
      {isUser && user?.picture ? (
        <img
          src={user.picture}
          alt={user.name}
          style={{
            width: 32,
            height: 32,
            borderRadius: '50%',
            flexShrink: 0,
            border: '2px solid #a78bfa',
            objectFit: 'cover'
          }}
        />
      ) : (
        <div
          style={{
            width: 32,
            height: 32,
            borderRadius: '50%',
            flexShrink: 0,
            background: isUser
              ? 'linear-gradient(135deg, #6366f1 0%, #8b5cf6 100%)'
              : 'linear-gradient(135deg, #10b981 0%, #059669 100%)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            fontSize: '16px',
            border: isUser ? '2px solid #a78bfa' : 'none'
          }}
        >
          {isUser ? (user?.name ? user.name.charAt(0).toUpperCase() : '👤') : '🤖'}
        </div>
      )}

      {/* Message Bubble */}
      <div style={{ maxWidth: '75%', display: 'flex', flexDirection: 'column', gap: '4px' }}>
        <div
          style={{
            padding: '10px 14px',
            borderRadius: 12,
            background: isUser
              ? 'linear-gradient(135deg, #6366f1 0%, #8b5cf6 100%)'
              : '#1e293b',
            border: isUser ? 'none' : '1px solid #334155',
            color: 'white',
            fontSize: '14px',
            lineHeight: '1.5',
            whiteSpace: 'pre-wrap',
            wordBreak: 'break-word',
          }}
        >
          {message}
          {isStreaming && (
            <span
              style={{
                display: 'inline-block',
                width: 2,
                height: 14,
                backgroundColor: 'rgba(255,255,255,0.7)',
                marginLeft: 2,
                animation: 'blink 1s infinite',
              }}
            />
          )}
        </div>
        <div
          style={{
            fontSize: '10px',
            color: '#64748b',
            textAlign: isUser ? 'right' : 'left',
            paddingLeft: isUser ? 0 : 4,
            paddingRight: isUser ? 4 : 0,
          }}
        >
          {isUser ? 'You' : 'RealBoost AI'}
        </div>
      </div>
    </div>
  );
};

export { ChatMessage };
export default ChatMessage;
