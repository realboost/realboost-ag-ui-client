import React, { useState } from 'react';
import {
  MotifCard,
  MotifInput,
  MotifButton,
} from '@ey-xd/motif-wc-react';

/**
 * Chat Panel Component - Left Side
 * Uses Motif components for chat interface
 */
function ChatPanel() {
  const [messages, setMessages] = useState([
    { id: 1, text: 'Hello! How can I help you today?', sender: 'agent', timestamp: new Date() },
  ]);
  const [inputValue, setInputValue] = useState('');

  const handleSend = () => {
    if (inputValue.trim()) {
      const newMessage = {
        id: messages.length + 1,
        text: inputValue,
        sender: 'user',
        timestamp: new Date(),
      };
      setMessages([...messages, newMessage]);
      setInputValue('');

      // Simulate agent response
      setTimeout(() => {
        setMessages(prev => [...prev, {
          id: prev.length + 1,
          text: 'I received your message: "' + inputValue + '"',
          sender: 'agent',
          timestamp: new Date(),
        }]);
      }, 1000);
    }
  };

  const handleKeyPress = (e) => {
    if (e.key === 'Enter') {
      handleSend();
    }
  };

  return (
    <div className="chat-panel" style={{ height: '100%', display: 'flex', flexDirection: 'column' }}>
      <MotifCard style={{ flex: 1, display: 'flex', flexDirection: 'column', height: '100%' }}>
        <div slot="header">
          <h3 style={{ margin: 0 }}>Chat</h3>
        </div>
        <div slot="body" style={{ flex: 1, display: 'flex', flexDirection: 'column', height: '100%', padding: '1rem' }}>
          {/* Messages Area */}
          <div 
            className="messages-container" 
            style={{ 
              flex: 1, 
              overflowY: 'auto', 
              marginBottom: '1rem',
              display: 'flex',
              flexDirection: 'column',
              gap: '0.75rem'
            }}
          >
            {messages.map((msg) => (
              <div
                key={msg.id}
                style={{
                  padding: '0.75rem',
                  borderRadius: '8px',
                  backgroundColor: msg.sender === 'user' 
                    ? 'var(--motif-color-primary-light, #e3f2fd)' 
                    : 'var(--motif-color-secondary-light, #f5f5f5)',
                  alignSelf: msg.sender === 'user' ? 'flex-end' : 'flex-start',
                  maxWidth: '80%',
                }}
              >
                <div style={{ fontWeight: 500, marginBottom: '0.25rem', fontSize: '0.875rem' }}>
                  {msg.sender === 'user' ? 'You' : 'Agent'}
                </div>
                <div>{msg.text}</div>
                <div style={{ fontSize: '0.75rem', color: 'var(--motif-color-text-secondary, #666)', marginTop: '0.25rem' }}>
                  {msg.timestamp.toLocaleTimeString()}
                </div>
              </div>
            ))}
          </div>

          {/* Input Area */}
          <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'flex-end' }}>
            <div style={{ flex: 1 }}>
              <MotifInput
                placeholder="Type your message..."
                value={inputValue}
                onInput={(e) => setInputValue(e.target.value)}
                onKeyPress={handleKeyPress}
              />
            </div>
            <MotifButton 
              variant="primary" 
              onClick={handleSend}
              disabled={!inputValue.trim()}
            >
              Send
            </MotifButton>
          </div>
        </div>
      </MotifCard>
    </div>
  );
}

export default ChatPanel;
