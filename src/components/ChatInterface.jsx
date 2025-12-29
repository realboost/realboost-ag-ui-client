import React, { useState, useRef, useEffect } from 'react';
import {
  MotifInput,
  MotifButton,
  MotifCard,
} from '@ey-xd/motif-wc-react';

/**
 * Chat Interface Component - Left Navigation Style
 * Full chat interface with message history and input
 */
function ChatInterface({ onWidgetCreate }) {
  const [messages, setMessages] = useState([
    { 
      id: 1, 
      text: 'Hello! I can help you with data visualization. Try asking me to create a chart or widget!', 
      sender: 'agent', 
      timestamp: new Date() 
    },
  ]);
  const [inputValue, setInputValue] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const messagesEndRef = useRef(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const suggestions = [
    { emoji: '☀️', label: 'Weather', query: 'Show weather forecast' },
    { emoji: '📊', label: 'Stats', query: 'Display stats dashboard' },
    { emoji: '📅', label: 'Calendar', query: 'Show my calendar events' },
    { emoji: '📈', label: 'Chart', query: 'Create a line chart showing monthly revenue' },
    { emoji: '🗳️', label: 'Poll', query: 'Create a poll about feature preferences' },
    { emoji: '📋', label: 'Table', query: 'Show inventory table' },
  ];

  const handleSend = () => {
    if (inputValue.trim()) {
      const currentInput = inputValue; // Capture input before clearing
      const userMessage = {
        id: Date.now(),
        text: currentInput,
        sender: 'user',
        timestamp: new Date(),
      };
      
      setMessages(prev => [...prev, userMessage]);
      setInputValue('');
      setIsLoading(true);

      // Determine widget type from input
      const userQuery = currentInput.toLowerCase();
      const widgetType = userQuery.includes('weather') || userQuery.includes('forecast') ? 'weather' :
                       userQuery.includes('poll') || userQuery.includes('vote') ? 'poll' :
                       userQuery.includes('stats') || userQuery.includes('metrics') || userQuery.includes('kpi') ? 'stats' :
                       userQuery.includes('calendar') || userQuery.includes('schedule') || userQuery.includes('events') ? 'calendar' :
                       userQuery.includes('line') ? 'line-chart' :
                       userQuery.includes('bar') ? 'bar-chart' :
                       userQuery.includes('pie') ? 'pie-chart' :
                       userQuery.includes('area') ? 'area-chart' :
                       userQuery.includes('table') || userQuery.includes('inventory') || userQuery.includes('data') ? 'table' :
                       'card';
      
      // Simulate agent response and widget creation
      setTimeout(() => {
        const agentMessage = {
          id: Date.now(),
          text: 'I\'ve created that visualization for you. You can see it on the right panel.',
          sender: 'agent',
          timestamp: new Date(),
        };
        setMessages(prev => [...prev, agentMessage]);
        setIsLoading(false);

        // Trigger widget creation
        console.log('Creating widget:', widgetType, 'with callback:', !!onWidgetCreate);
        if (onWidgetCreate) {
          const widgetData = {
            type: widgetType,
            title: currentInput,
            data: generateMockData(widgetType),
          };
          console.log('Widget data:', widgetData);
          onWidgetCreate(widgetData);
        }
      }, 1500);
    }
  };

  const handleSuggestionClick = (query) => {
    // Directly process the query instead of relying on state update
    const userMessage = {
      id: Date.now(),
      text: query,
      sender: 'user',
      timestamp: new Date(),
    };
    
    setMessages(prev => [...prev, userMessage]);
    setInputValue('');
    setIsLoading(true);

    // Determine widget type from input
    const userQuery = query.toLowerCase();
    const widgetType = userQuery.includes('weather') || userQuery.includes('forecast') ? 'weather' :
                     userQuery.includes('poll') || userQuery.includes('vote') ? 'poll' :
                     userQuery.includes('stats') || userQuery.includes('metrics') || userQuery.includes('kpi') ? 'stats' :
                     userQuery.includes('calendar') || userQuery.includes('schedule') || userQuery.includes('events') ? 'calendar' :
                     userQuery.includes('line') ? 'line-chart' :
                     userQuery.includes('bar') ? 'bar-chart' :
                     userQuery.includes('pie') ? 'pie-chart' :
                     userQuery.includes('area') ? 'area-chart' :
                     userQuery.includes('table') || userQuery.includes('inventory') || userQuery.includes('data') ? 'table' :
                     'card';
    
    // Simulate agent response and widget creation
    setTimeout(() => {
      const agentMessage = {
        id: Date.now(),
        text: 'I\'ve created that visualization for you. You can see it on the right panel.',
        sender: 'agent',
        timestamp: new Date(),
      };
      setMessages(prev => [...prev, agentMessage]);
      setIsLoading(false);

      // Trigger widget creation
      console.log('Creating widget:', widgetType, 'with callback:', !!onWidgetCreate);
      if (onWidgetCreate) {
        const widgetData = {
          type: widgetType,
          title: query,
          data: generateMockData(widgetType),
        };
        console.log('Widget data:', widgetData);
        onWidgetCreate(widgetData);
      }
    }, 1500);
  };

  const handleKeyPress = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  const generateMockData = (type) => {
    switch (type) {
      case 'weather':
        return {
          location: 'New York, NY',
          current: {
            temperature: 72,
            condition: 'Partly Cloudy',
            humidity: 65,
            windSpeed: 12,
            feelsLike: 70,
          },
          hourly: Array.from({ length: 24 }, (_, i) => ({
            hour: i,
            temp: Math.round(72 + Math.sin((i - 6) * Math.PI / 12) * 8),
          })),
          daily: [
            { day: 'Today', high: 75, low: 62, condition: 'Partly Cloudy' },
            { day: 'Mon', high: 78, low: 65, condition: 'Sunny' },
            { day: 'Tue', high: 73, low: 60, condition: 'Cloudy' },
            { day: 'Wed', high: 70, low: 58, condition: 'Rainy' },
            { day: 'Thu', high: 72, low: 61, condition: 'Partly Cloudy' },
            { day: 'Fri', high: 76, low: 64, condition: 'Sunny' },
            { day: 'Sat', high: 79, low: 66, condition: 'Sunny' },
          ],
        };
      
      case 'poll':
        return {
          question: 'What feature should we prioritize next?',
          description: 'Help us decide what to build next by voting below',
          options: [
            { id: '1', label: 'Dark mode support', votes: 145, color: '#2e2e38' },
            { id: '2', label: 'Mobile app', votes: 89, color: '#6366f1' },
            { id: '3', label: 'API integrations', votes: 234, color: '#10b981' },
            { id: '4', label: 'Advanced analytics', votes: 178, color: '#f59e0b' },
          ],
        };
      
      case 'stats':
        return {
          metrics: [
            {
              id: '1',
              label: 'Total Revenue',
              value: '$124,500',
              change: '+12.5%',
              isPositive: true,
              icon: 'dollar',
              description: 'vs last month',
            },
            {
              id: '2',
              label: 'Active Users',
              value: '8,549',
              change: '+8.2%',
              isPositive: true,
              icon: 'users',
              description: 'vs last month',
            },
            {
              id: '3',
              label: 'Conversion Rate',
              value: '3.24%',
              change: '-2.1%',
              isPositive: false,
              icon: 'trend',
              description: 'vs last month',
            },
            {
              id: '4',
              label: 'Orders',
              value: '1,234',
              change: '+15.3%',
              isPositive: true,
              icon: 'cart',
              description: 'vs last month',
            },
          ],
          period: 'Last 30 days',
          lastUpdated: new Date().toISOString(),
        };
      
      case 'calendar':
        return {
          date: 'Today, December 28, 2025',
          events: [
            {
              id: '1',
              time: '9:00',
              title: 'Team Standup',
              duration: 30,
              type: 'meeting',
              color: '#6366f1',
            },
            {
              id: '2',
              time: '10:30',
              title: 'Design Review',
              duration: 60,
              type: 'review',
              color: '#10b981',
            },
            {
              id: '3',
              time: '13:00',
              title: 'Client Call',
              duration: 45,
              type: 'external',
              color: '#f59e0b',
            },
            {
              id: '4',
              time: '15:00',
              title: 'Deep Work Session',
              duration: 120,
              type: 'focus',
              color: '#8b5cf6',
            },
            {
              id: '5',
              time: '17:00',
              title: 'Coffee Break',
              duration: 15,
              type: 'break',
              color: '#ec4899',
            },
          ],
          summary: {
            totalEvents: 5,
            totalMinutes: 270,
            meetingTime: 135,
          },
        };
      
      case 'table':
        return {
          headers: ['Product', 'SKU', 'Stock', 'Price', 'Status'],
          rows: [
            ['Laptop Pro 15"', 'LPT-001', '45', '$1,299.00', 'In Stock'],
            ['Wireless Mouse', 'MSE-042', '8', '$29.99', 'Low Stock'],
            ['USB-C Cable', 'CBL-105', '0', '$12.99', 'Out of Stock'],
            ['Keyboard Mech', 'KBD-033', '23', '$89.99', 'In Stock'],
            ['Monitor 27"', 'MON-018', '12', '$349.99', 'In Stock'],
            ['Webcam HD', 'WBC-007', '5', '$79.99', 'Low Stock'],
            ['Desk Lamp', 'LMP-201', '34', '$39.99', 'In Stock'],
            ['Phone Stand', 'STD-091', '67', '$24.99', 'In Stock'],
          ],
          summary: {
            totalProducts: 8,
            totalValue: 89456.25,
            lowStockCount: 2,
            outOfStockCount: 1,
          },
        };
      
      case 'line-chart':
      case 'bar-chart':
      case 'pie-chart':
      case 'area-chart':
        return {
          title: type === 'line-chart' ? 'Revenue Trend' :
                 type === 'bar-chart' ? 'Quarterly Sales' :
                 type === 'pie-chart' ? 'Market Share' :
                 'Growth Analysis',
          subtitle: 'Performance metrics over time',
          data: [
            { month: 'Jan', revenue: 12000, profit: 4500, expenses: 7500 },
            { month: 'Feb', revenue: 19000, profit: 8200, expenses: 10800 },
            { month: 'Mar', revenue: 15000, profit: 5800, expenses: 9200 },
            { month: 'Apr', revenue: 25000, profit: 11500, expenses: 13500 },
            { month: 'May', revenue: 22000, profit: 9800, expenses: 12200 },
            { month: 'Jun', revenue: 30000, profit: 14200, expenses: 15800 },
          ],
          pieData: [
            { name: 'Product A', value: 45000, color: '#2e2e38' },
            { name: 'Product B', value: 32000, color: '#6366f1' },
            { name: 'Product C', value: 28000, color: '#10b981' },
            { name: 'Product D', value: 19000, color: '#f59e0b' },
          ],
          summary: {
            totalRevenue: 123000,
            totalProfit: 54000,
            growth: 24.5,
          },
        };
      
      case 'data-table':
        return {
          columns: ['Date', 'Transaction', 'Amount', 'Status'],
          rows: [
            ['2025-01-15', 'Payment received', '$1,234', 'Completed'],
            ['2025-01-14', 'Refund issued', '-$450', 'Processed'],
            ['2025-01-13', 'Payment received', '$2,890', 'Completed'],
            ['2025-01-12', 'Payment received', '$567', 'Completed'],
          ]
        };
      
      default:
        return {};
    }
  };

  return (
    <div className="chat-interface" style={{ 
      height: '100%', 
      display: 'flex', 
      flexDirection: 'column',
      backgroundColor: 'var(--motif-color-background, #fff)',
    }}>
      {/* Chat Header */}
      <div style={{ 
        padding: '1rem 1.5rem',
        borderBottom: '1px solid var(--motif-color-border, #e0e0e0)',
        backgroundColor: 'var(--motif-color-surface, #fff)',
      }}>
        <h2 style={{ margin: 0, fontSize: '1.25rem', fontWeight: 600 }}>
          Chat
        </h2>
        <p style={{ margin: '0.25rem 0 0 0', fontSize: '0.875rem', color: 'var(--motif-color-text-secondary, #666)' }}>
          Ask me to create visualizations and widgets
        </p>
      </div>

      {/* Suggestion Chips */}
      <div style={{ 
        padding: '1rem 1.5rem',
        borderBottom: '1px solid var(--motif-color-border, #e0e0e0)',
        backgroundColor: 'var(--motif-color-surface-subtle, #f9f9f9)',
      }}>
        <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
          {suggestions.map((suggestion, index) => (
            <button
              key={index}
              onClick={() => handleSuggestionClick(suggestion.query)}
              style={{
                padding: '0.5rem 0.75rem',
                border: '1px solid var(--motif-color-border, #e0e0e0)',
                borderRadius: '16px',
                backgroundColor: 'var(--motif-color-surface, #fff)',
                cursor: 'pointer',
                fontSize: '0.875rem',
                display: 'flex',
                alignItems: 'center',
                gap: '0.25rem',
                transition: 'all 0.2s',
              }}
              onMouseEnter={(e) => {
                e.target.style.backgroundColor = 'var(--motif-color-primary-light, #e3f2fd)';
                e.target.style.borderColor = 'var(--motif-color-primary, #2e2e38)';
              }}
              onMouseLeave={(e) => {
                e.target.style.backgroundColor = 'var(--motif-color-surface, #fff)';
                e.target.style.borderColor = 'var(--motif-color-border, #e0e0e0)';
              }}
            >
              <span>{suggestion.emoji}</span>
              <span>{suggestion.label}</span>
            </button>
          ))}
        </div>
      </div>

      {/* Messages Area */}
      <div 
        className="messages-container" 
        style={{ 
          flex: 1, 
          overflowY: 'auto', 
          padding: '1.5rem',
          display: 'flex',
          flexDirection: 'column',
          gap: '1rem',
        }}
      >
        {messages.map((msg) => (
          <div
            key={msg.id}
            style={{
              display: 'flex',
              flexDirection: 'column',
              alignItems: msg.sender === 'user' ? 'flex-end' : 'flex-start',
            }}
          >
            <div
              style={{
                maxWidth: '85%',
                padding: '0.75rem 1rem',
                borderRadius: '12px',
                backgroundColor: msg.sender === 'user' 
                  ? 'var(--motif-color-primary, #2e2e38)' 
                  : 'var(--motif-color-surface-raised, #f5f5f5)',
                color: msg.sender === 'user' 
                  ? '#fff' 
                  : 'var(--motif-color-text, #000)',
              }}
            >
              <div style={{ fontSize: '0.75rem', fontWeight: 600, marginBottom: '0.25rem', opacity: 0.8 }}>
                {msg.sender === 'user' ? 'You' : 'Agent'}
              </div>
              <div style={{ lineHeight: 1.5 }}>{msg.text}</div>
              <div style={{ 
                fontSize: '0.6875rem', 
                marginTop: '0.25rem', 
                opacity: 0.7,
              }}>
                {msg.timestamp.toLocaleTimeString()}
              </div>
            </div>
          </div>
        ))}
        
        {isLoading && (
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <div style={{
              padding: '0.75rem 1rem',
              borderRadius: '12px',
              backgroundColor: 'var(--motif-color-surface-raised, #f5f5f5)',
            }}>
              <div style={{ fontSize: '0.75rem', fontWeight: 600, marginBottom: '0.25rem' }}>
                Agent
              </div>
              <div>Thinking...</div>
            </div>
          </div>
        )}
        
        <div ref={messagesEndRef} />
      </div>

      {/* Input Area */}
      <div style={{ 
        padding: '1rem 1.5rem',
        borderTop: '1px solid var(--motif-color-border, #e0e0e0)',
        backgroundColor: 'var(--motif-color-surface, #fff)',
      }}>
        <div style={{ display: 'flex', gap: '0.75rem', alignItems: 'flex-end' }}>
          <div style={{ flex: 1 }}>
            <MotifInput
              placeholder="Ask me to create a chart or visualization..."
              value={inputValue}
              onInput={(e) => setInputValue(e.target.value)}
              onKeyPress={handleKeyPress}
              disabled={isLoading}
              style={{ width: '100%' }}
            />
          </div>
          <MotifButton 
            variant="primary" 
            onClick={handleSend}
            disabled={!inputValue.trim() || isLoading}
          >
            Send
          </MotifButton>
        </div>
      </div>
    </div>
  );
}

export default ChatInterface;
