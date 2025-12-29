import React from 'react';
import {
  MotifCard,
  MotifButton,
} from '@ey-xd/motif-wc-react';
import { WidgetRenderer } from './widgets';
import WeatherWidget from './widgets/WeatherWidget';
import ChartWidget from './widgets/ChartWidget';
import PollWidget from './widgets/PollWidget';
import StatsWidget from './widgets/StatsWidget';
import CalendarWidget from './widgets/CalendarWidget';
import TableWidget from './widgets/TableWidget';

/**
 * Widget Panel Component - Right Side
 * Displays widgets created from chat interactions
 */
function WidgetPanel({ widget }) {
  console.log('WidgetPanel rendering with widget:', widget);
  
  const renderWidget = () => {
    if (!widget) {
      return (
        <div style={{ 
          height: '100%', 
          display: 'flex', 
          alignItems: 'center', 
          justifyContent: 'center',
          color: 'var(--motif-color-text-secondary, #666)',
        }}>
          <div style={{ textAlign: 'center', maxWidth: '400px' }}>
            <div style={{ fontSize: '3rem', marginBottom: '1rem' }}>📊</div>
            <h3 style={{ marginBottom: '0.5rem' }}>No widgets yet</h3>
            <p style={{ fontSize: '0.875rem', lineHeight: 1.6 }}>
              Ask the agent to create a chart, table, calendar, poll, weather, stats, or visualization and it will appear here.
            </p>
          </div>
        </div>
      );
    }

    console.log('Rendering widget type:', widget.type);
    
    // Map widget types to components
    switch (widget.type) {
      case 'weather':
        return <WeatherWidget data={widget.data} />;
      case 'chart':
      case 'line-chart':
      case 'bar-chart':
      case 'pie-chart':
      case 'area-chart':
        // Determine variant from type
        const variant = widget.type === 'chart' ? (widget.variant || 'line') : 
                       widget.type.replace('-chart', '');
        return <ChartWidget data={widget.data} variant={variant} />;
      case 'poll':
        return <PollWidget data={widget.data} />;
      case 'stats':
        return <StatsWidget data={widget.data} />;
      case 'calendar':
        return <CalendarWidget data={widget.data} />;
      case 'table':
      case 'data-table':
        return <TableWidget data={widget.data} />;
      default:
        // Try using the WidgetRenderer as fallback
        return <WidgetRenderer widget={widget} /> || <CardWidget widget={widget} />;
    }
  };

  return (
    <div className="widget-panel" style={{ 
      height: '100%', 
      display: 'flex', 
      flexDirection: 'column',
      backgroundColor: 'var(--motif-color-background-subtle, #f9f9f9)',
    }}>
      {/* Widget Header */}
      <div style={{ 
        padding: '1rem 1.5rem',
        borderBottom: '1px solid var(--motif-color-border, #e0e0e0)',
        backgroundColor: 'var(--motif-color-surface, #fff)',
      }}>
        <h2 style={{ margin: 0, fontSize: '1.25rem', fontWeight: 600 }}>
          Widgets
        </h2>
        <p style={{ margin: '0.25rem 0 0 0', fontSize: '0.875rem', color: 'var(--motif-color-text-secondary, #666)' }}>
          {widget ? 'Visualization generated from your request' : 'No active widgets'}
        </p>
      </div>

      {/* Widget Content */}
      <div style={{ 
        flex: 1, 
        overflowY: 'auto', 
        padding: '1.5rem',
      }}>
        {renderWidget()}
      </div>
    </div>
  );
}


export default WidgetPanel;
