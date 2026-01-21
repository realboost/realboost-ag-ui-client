import { useState, useEffect } from 'react';
import { MantineProvider, AppShell, Container, Title, Group, Badge, ActionIcon, Tooltip, Button, Stack, Card, Text } from '@mantine/core';
import { Notifications, notifications } from '@mantine/notifications';
import { CopilotKit, useCopilotAction, useCopilotReadable } from '@copilotkit/react-core';
import { CopilotSidebar } from '@copilotkit/react-ui';
import '@mantine/core/styles.css';
import '@mantine/notifications/styles.css';
import '@copilotkit/react-ui/styles.css';
import { IconRobot, IconActivity, IconPlug, IconSun, IconChartLine, IconChartBar, IconChartPie, IconCheck, IconCalendar, IconTable } from '@tabler/icons-react';
import { WidgetRenderer } from '@/components/widgets';

/**
 * Widget suggestions for quick access
 */
const widgetSuggestions = [
  { icon: IconSun, label: 'Weather', color: 'yellow', query: "What's the weather in Austin?" },
  { icon: IconChartLine, label: 'Line Chart', color: 'blue', query: 'Show revenue analytics' },
  { icon: IconChartBar, label: 'Bar Chart', color: 'grape', query: 'Show bar chart of sales' },
  { icon: IconChartPie, label: 'Pie Chart', color: 'orange', query: 'Show pie chart breakdown' },
  { icon: IconCheck, label: 'Poll', color: 'teal', query: 'Create a poll' },
  { icon: IconChartLine, label: 'Stats', color: 'indigo', query: 'Show dashboard metrics' },
  { icon: IconCalendar, label: 'Calendar', color: 'pink', query: "What's my schedule?" },
  { icon: IconTable, label: 'Table', color: 'cyan', query: 'Show inventory table' },
];

/**
 * Main Mantine App Component with CopilotKit Integration
 */
function MantineAppContent() {
  const [widget, setWidget] = useState(null);
  const [connected, setConnected] = useState(false);
  
  // Make widget state readable to CopilotKit
  useCopilotReadable({
    description: 'The current widget being displayed',
    value: widget,
  });
  
  // Register action to display widgets from AG-UI responses
  useCopilotAction({
    name: 'displayWidget',
    description: 'Display a widget from the AG-UI protocol response',
    parameters: [
      {
        name: 'widgetData',
        type: 'object',
        description: 'The widget data from AG-UI STATE_SNAPSHOT',
        required: true,
      },
    ],
    handler: async ({ widgetData }) => {
      console.log('[CopilotKit Action] Displaying widget:', widgetData);
      setWidget(widgetData);
      notifications.show({
        title: 'Widget Updated',
        message: `Displaying ${widgetData.type} widget`,
        color: 'teal',
        icon: <IconCheck size={16} />,
      });
    },
  });
  
  // Check connection status on mount
  useEffect(() => {
    const checkConnection = async () => {
      try {
        const response = await fetch('http://localhost:5020/health');
        if (response.ok) {
          setConnected(true);
          notifications.show({
            title: 'Connected',
            message: 'Successfully connected to AG-UI server on port 5020',
            color: 'teal',
          });
        }
      } catch (error) {
        setConnected(false);
        console.log('[Connection] AG-UI server not available:', error.message);
      }
    };
    
    checkConnection();
    const interval = setInterval(checkConnection, 30000); // Check every 30s
    
    return () => clearInterval(interval);
  }, []);

  return (
    <MantineProvider
      theme={{
        colorScheme: 'dark',
        colors: {
          mantime: [
            '#f0f3ff',
            '#d9e0ff',
            '#a9b8ff',
            '#7890ff',
            '#4f6eff',
            '#3358ff',
            '#244dff',
            '#1440e5',
            '#0838cc',
            '#002db3',
          ],
        },
        primaryColor: 'mantime',
        defaultRadius: 'md',
        fontFamily: 'Inter, system-ui, sans-serif',
      }}
      defaultColorScheme="dark"
    >
      <Notifications position="top-right" />
      
      <CopilotKit
        runtimeUrl="/api/copilotkit"
        agent="ag-ui-agent"
        showDevConsole={true}
      >
        <AppShell
          header={{ height: 70 }}
          padding="md"
          style={{
            backgroundColor: '#0f172a',
          }}
        >
          {/* Header */}
          <AppShell.Header
            style={{
              backgroundColor: '#1e293b',
              borderBottom: '1px solid #334155',
            }}
          >
            <Group h="100%" px="md" justify="space-between">
              <Group>
                <div
                  style={{
                    width: 48,
                    height: 48,
                    borderRadius: 12,
                    background: 'linear-gradient(135deg, #6366f1 0%, #8b5cf6 100%)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    boxShadow: '0 4px 12px rgba(99, 102, 241, 0.4)',
                  }}
                >
                  <IconRobot size={28} color="white" />
                </div>
                <div>
                  <Title order={3} style={{ color: '#f1f5f9' }}>
                    Mantime AI Assistant
                  </Title>
                  <p style={{ color: '#64748b', fontSize: 12, margin: 0 }}>
                    Powered by AG-UI Protocol
                  </p>
                </div>
              </Group>

              <Group gap="xs">
                <Badge
                  color={connected ? 'teal' : 'gray'}
                  variant="dot"
                  size="lg"
                >
                  {connected ? 'Connected' : 'Disconnected'}
                </Badge>
                
                <Tooltip label="View Events">
                  <ActionIcon variant="subtle" color="gray" size="lg">
                    <IconActivity size={20} />
                  </ActionIcon>
                </Tooltip>

                <Tooltip label="Connection Status">
                  <ActionIcon
                    variant="subtle"
                    color={connected ? 'teal' : 'gray'}
                    size="lg"
                  >
                    <IconPlug size={20} />
                  </ActionIcon>
                </Tooltip>
              </Group>
            </Group>
          </AppShell.Header>

          {/* Main Content with CopilotKit Sidebar */}
          <AppShell.Main
            style={{
              backgroundColor: '#0f172a',
              height: 'calc(100vh - 70px)',
            }}
          >
            <CopilotSidebar
              defaultOpen={true}
              labels={{
                title: "Chat with AI",
                initial: "Hello! I'm your Mantime AI Assistant. I can help you with weather, charts, analytics, and more. What would you like to explore?",
              }}
              onSetOpen={(open) => console.log('Sidebar open:', open)}
            >
              <Container
                fluid
                h="100%"
                p="xl"
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  flexDirection: 'column',
                }}
              >
                {widget ? (
                  <Stack style={{ width: '100%', maxWidth: 1200 }} gap="md">
                    <Group justify="space-between">
                      <Badge size="lg" variant="dot" color="violet">
                        {widget.type} Widget
                      </Badge>
                      <Button
                        size="xs"
                        variant="subtle"
                        color="gray"
                        onClick={() => setWidget(null)}
                      >
                        Close
                      </Button>
                    </Group>
                    <div style={{ width: '100%' }}>
                      <WidgetRenderer widget={widget} />
                    </div>
                  </Stack>
                ) : (
                  <Stack align="center" gap="xl" style={{ maxWidth: 600 }}>
                    <div
                      style={{
                        width: 80,
                        height: 80,
                        borderRadius: 20,
                        background: 'linear-gradient(135deg, #6366f1 0%, #8b5cf6 100%)',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        boxShadow: '0 8px 24px rgba(99, 102, 241, 0.3)',
                      }}
                    >
                      <IconActivity size={40} color="white" />
                    </div>
                    
                    <Stack align="center" gap="xs">
                      <Title order={2} style={{ color: '#cbd5e1' }}>
                        Widget Display Area
                      </Title>
                      <Text c="dimmed" size="sm" ta="center">
                        Ask me about weather, charts, polls, or data using the chat sidebar.
                        <br />
                        Widgets will appear here when generated.
                      </Text>
                    </Stack>
                    
                    <Stack gap="xs" style={{ width: '100%' }}>
                      <Text size="xs" c="dimmed" fw={600} tt="uppercase" ta="center">
                        Quick Actions
                      </Text>
                      <Group justify="center" gap="xs">
                        {widgetSuggestions.slice(0, 4).map((suggestion, i) => (
                          <Card
                            key={i}
                            p="md"
                            radius="md"
                            style={{
                              cursor: 'pointer',
                              transition: 'all 0.2s',
                              border: '1px solid #334155',
                              backgroundColor: '#1e293b',
                            }}
                            onMouseEnter={(e) => {
                              e.currentTarget.style.transform = 'translateY(-2px)';
                              e.currentTarget.style.borderColor = '#6366f1';
                            }}
                            onMouseLeave={(e) => {
                              e.currentTarget.style.transform = 'translateY(0)';
                              e.currentTarget.style.borderColor = '#334155';
                            }}
                          >
                            <Stack align="center" gap="xs">
                              <suggestion.icon size={24} color="#6366f1" />
                              <Text size="xs" fw={500} c="dimmed">
                                {suggestion.label}
                              </Text>
                            </Stack>
                          </Card>
                        ))}
                      </Group>
                    </Stack>
                  </Stack>
                )}
              </Container>
            </CopilotSidebar>
          </AppShell.Main>
        </AppShell>
      </CopilotKit>
    </MantineProvider>
  );
}

/**
 * Wrapper component with CopilotKit provider
 */
function MantineApp() {
  return (
    <MantineProvider
      theme={{
        colorScheme: 'dark',
        colors: {
          mantime: [
            '#f0f3ff',
            '#d9e0ff',
            '#a9b8ff',
            '#7890ff',
            '#4f6eff',
            '#3358ff',
            '#244dff',
            '#1440e5',
            '#0838cc',
            '#002db3',
          ],
        },
        primaryColor: 'mantime',
        defaultRadius: 'md',
        fontFamily: 'Inter, system-ui, sans-serif',
      }}
      defaultColorScheme="dark"
    >
      <Notifications position="top-right" />
      
      <CopilotKit
        runtimeUrl="/api/copilotkit"
        agent="ag-ui-agent"
        showDevConsole={false}
      >
        <MantineAppContent />
      </CopilotKit>
    </MantineProvider>
  );
}

export default MantineApp;
