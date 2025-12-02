/**
 * Widget Components Index
 * 
 * Central export point for all widget components
 */

export { default as WeatherWidget } from './WeatherWidget';
export { default as ChartWidget } from './ChartWidget';
export { default as PollWidget } from './PollWidget';
export { default as StatsWidget } from './StatsWidget';
export { default as CalendarWidget } from './CalendarWidget';
export { default as TableWidget } from './TableWidget';

/**
 * Widget Renderer Component
 * Dynamically renders the appropriate widget based on type
 */
import React from 'react';
import WeatherWidget from './WeatherWidget';
import ChartWidget from './ChartWidget';
import PollWidget from './PollWidget';
import StatsWidget from './StatsWidget';
import CalendarWidget from './CalendarWidget';
import TableWidget from './TableWidget';

const widgetComponents = {
  weather: WeatherWidget,
  chart: ChartWidget,
  poll: PollWidget,
  stats: StatsWidget,
  calendar: CalendarWidget,
  table: TableWidget,
};

export const WidgetRenderer = ({ widget }) => {
  if (!widget || !widget.type) return null;
  
  const Component = widgetComponents[widget.type];
  if (!Component) {
    console.warn(`Unknown widget type: ${widget.type}`);
    return null;
  }

  return <Component data={widget.data} variant={widget.variant} />;
};

export default WidgetRenderer;
