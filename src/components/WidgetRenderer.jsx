import React from 'react';
import { Text, Paper } from '@mantine/core';
import WeatherWidget from './widgets/WeatherWidget';
import ChartWidget from './widgets/ChartWidgetMantine';
import StatsWidget from './widgets/StatsWidgetMantine';
import PollWidget from './widgets/PollWidget';
import TableWidget from './widgets/TableWidget';
import CalendarWidget from './widgets/CalendarWidget';

/**
 * Widget Renderer Component
 * Routes widget data to the appropriate widget component based on type
 */
const WidgetRenderer = ({ widget }) => {
  if (!widget || !widget.type) {
    return null;
  }

  const { type, data } = widget;

  // Route to appropriate widget component
  switch (type) {
    case 'weather':
      return <WeatherWidget data={data} />;
    
    case 'chart':
      return <ChartWidget data={data} />;
    
    case 'stats':
      return <StatsWidget data={data} />;
    
    case 'poll':
      return <PollWidget data={data} />;
    
    case 'table':
      return <TableWidget data={data} />;
    
    case 'calendar':
      return <CalendarWidget data={data} />;
    
    case 'home':
      // Special case: home widget returns null to show dashboard
      return null;
    
    default:
      // Unknown widget type
      return (
        <Paper withBorder p="md" style={{ backgroundColor: 'var(--mantine-color-yellow-0)' }}>
          <Text size="sm" c="dimmed">
            Unknown widget type: {type}
          </Text>
          <Text size="xs" c="dimmed" mt="xs">
            Widget data: {JSON.stringify(data, null, 2)}
          </Text>
        </Paper>
      );
  }
};

export default WidgetRenderer;
