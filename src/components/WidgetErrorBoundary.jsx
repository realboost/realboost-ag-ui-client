import React from 'react';
import { Paper, Stack, Text, Button, Group, Code } from '@mantine/core';
import { IconAlertTriangle, IconRefresh } from '@tabler/icons-react';

/**
 * Error Boundary for Widget Loading
 * Catches errors in widget components and displays a friendly error message
 */
class WidgetErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, error: null, errorInfo: null };
  }

  static getDerivedStateFromError(error) {
    return { hasError: true };
  }

  componentDidCatch(error, errorInfo) {
    console.error('Widget Error:', error, errorInfo);
    this.setState({
      error,
      errorInfo,
    });
  }

  handleReset = () => {
    this.setState({ hasError: false, error: null, errorInfo: null });
    if (this.props.onReset) {
      this.props.onReset();
    }
  };

  render() {
    if (this.state.hasError) {
      return (
        <Paper
          withBorder
          p="xl"
          radius="md"
          style={{
            backgroundColor: 'var(--mantine-color-dark-7)',
            borderColor: 'var(--mantine-color-red-8)',
          }}
        >
          <Stack gap="md" align="center">
            <IconAlertTriangle size={48} style={{ color: 'var(--mantine-color-red-6)' }} />
            
            <div style={{ textAlign: 'center' }}>
              <Text size="xl" fw={700} c="red.6">
                Widget Failed to Load
              </Text>
              <Text size="sm" c="dimmed" mt="xs">
                {this.props.widgetType ? `The "${this.props.widgetType}" widget encountered an error` : 'An error occurred while loading the widget'}
              </Text>
            </div>

            {this.state.error && (
              <Paper p="md" radius="md" style={{ backgroundColor: 'var(--mantine-color-dark-8)', width: '100%' }}>
                <Text size="xs" c="dimmed" mb="xs">
                  Error Details:
                </Text>
                <Code block color="red" style={{ fontSize: '11px' }}>
                  {this.state.error.toString()}
                </Code>
              </Paper>
            )}

            <Group gap="md" mt="md">
              <Button
                variant="light"
                color="red"
                leftSection={<IconRefresh size={16} />}
                onClick={this.handleReset}
              >
                Try Again
              </Button>
              {this.props.onClose && (
                <Button variant="subtle" onClick={this.props.onClose}>
                  Close Widget
                </Button>
              )}
            </Group>
          </Stack>
        </Paper>
      );
    }

    return this.props.children;
  }
}

export default WidgetErrorBoundary;
