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
import { Paper, Text, Stack } from '@mantine/core';
import { IconAlertCircle } from '@tabler/icons-react';
import WeatherWidget from './WeatherWidget';
import ChartWidgetMantine from './ChartWidgetMantine';
import StatsWidgetMantine from './StatsWidgetMantine';
import PollWidget from './PollWidget';
import CalendarWidget from './CalendarWidget';
import TableWidgetMantine from './TableWidgetMantine';
import OpportunitySelectionWidget from './OpportunitySelectionWidget';
import OpportunityFlowWidget from './OpportunityFlowWidget';
import OpportunitySummaryWidget from './OpportunitySummaryWidget';
import HelpWidget from './HelpWidget';
import PropertyDiscoveryWidget from './PropertyDiscoveryWidget';
import WidgetErrorBoundary from '../WidgetErrorBoundary';

const widgetComponents = {
  weather: WeatherWidget,
  chart: ChartWidgetMantine,
  stats: StatsWidgetMantine,
  poll: PollWidget,
  calendar: CalendarWidget,
  table: TableWidgetMantine,
  opportunity_selection: OpportunitySelectionWidget,
  opportunity_flow: OpportunityFlowWidget,
  opportunity_summary: OpportunitySummaryWidget,
  help: HelpWidget,
  property_discovery: PropertyDiscoveryWidget,
};

const WidgetNotFound = ({ widgetType }) => (
  <Paper
    withBorder
    p="xl"
    radius="md"
    style={{
      backgroundColor: 'var(--mantine-color-dark-7)',
      borderColor: 'var(--mantine-color-yellow-8)',
    }}
  >
    <Stack gap="md" align="center">
      <IconAlertCircle size={48} style={{ color: 'var(--mantine-color-yellow-6)' }} />
      <div style={{ textAlign: 'center' }}>
        <Text size="xl" fw={700} c="yellow.6">
          Widget Not Found
        </Text>
        <Text size="sm" c="dimmed" mt="xs">
          The widget type "{widgetType}" is not registered.
        </Text>
      </div>
      <Text size="xs" c="dimmed" ta="center">
        Available widgets: weather, chart, stats, poll, calendar, table,<br/>
        opportunity_selection, opportunity_flow, help, property_discovery
      </Text>
    </Stack>
  </Paper>
);

export const WidgetRenderer = ({ widget, pinnedOpportunity, onNavigateToWidget, onSendMessage, onPinOpportunity }) => {
  if (!widget || !widget.type) return null;
  
  // Special case: home widget returns null to show dashboard
  if (widget.type === 'home') return null;
  
  const Component = widgetComponents[widget.type];
  if (!Component) {
    console.warn(`Unknown widget type: ${widget.type}`);
    return <WidgetNotFound widgetType={widget.type} />;
  }

  return (
    <WidgetErrorBoundary widgetType={widget.type}>
      <Component 
        data={widget.data} 
        variant={widget.variant}
        pinnedOpportunity={pinnedOpportunity}
        onNavigateToWidget={onNavigateToWidget}
        onSendMessage={onSendMessage}
        onPinOpportunity={onPinOpportunity}
      />
    </WidgetErrorBoundary>
  );
};

export default WidgetRenderer;
