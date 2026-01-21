import { useState, useEffect, useRef, useCallback } from 'react';
import {
  MantineProvider,
  AppShell,
  Container,
  Title,
  Group,
  Badge,
  ActionIcon,
  Tooltip,
  Button,
  Stack,
  Card,
  Text,
  Box,
  TextInput,
  ScrollArea,
  Avatar,
  Paper,
} from '@mantine/core';
import { Notifications, notifications } from '@mantine/notifications';
import '@mantine/core/styles.css';
import '@mantine/notifications/styles.css';
import {
  IconRobot,
  IconActivity,
  IconPlug,
  IconSun,
  IconChartLine,
  IconChartBar,
  IconChartPie,
  IconCheck,
  IconCalendar,
  IconTable,
  IconSend,
  IconUser,
  IconX,
} from '@tabler/icons-react';
import { WidgetRenderer } from '@/components/widgets';
import { AGUIClient, EventType } from '@/agui';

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
 * Chat Message Component
 */
function ChatMessage({ message, isUser }) {
  return (
    <Group gap="sm" align="flex-start" wrap="nowrap">
      <Avatar
        color={isUser ? 'blue' : 'violet'}
        radius="xl"
        size="sm"
      >
        {isUser ? <IconUser size={16} /> : <IconRobot size={16} />}
      </Avatar>
      <Paper
        p="xs"
        radius="md"
        style={{
          backgroundColor: isUser ? '#3b5bdb' : '#1e293b',
          maxWidth: '80%',
        }}
      >
        <Text size="sm" c={isUser ? 'white' : 'gray.3'}>
          {message}
        </Text>
      </Paper>
    </Group>
  );
}

/**
 * Main App Component
 */
function MantineAppContent() {
  const [widget, setWidget] = useState(null);
  const [connected, setConnected] = useState(false);
  const [messages, setMessages] = useState([]);
  const [inputValue, setInputValue] = useState('');
  const [streaming, setStreaming] = useState('');
  const [loading, setLoading] = useState(false);
  
  const chatScrollRef = useRef(null);
  const aguiClientRef = useRef(null);

  // Initialize AG-UI client
  useEffect(() => {
    let streamBuffer = '';
    
    const client = new AGUIClient({
      endpoint: 'http://localhost:5020',
      onEvent: (event) => {
        console.log('[AG-UI Event]', event.type, event);
        
        switch (event.type) {
          case EventType.RUN_STARTED:
            setLoading(true);
            streamBuffer = '';
            setStreaming('');
            break;
            
          case EventType.TEXT_MESSAGE_START:
            streamBuffer = '';
            setStreaming('');
            break;
            
          case EventType.TEXT_MESSAGE_CONTENT:
            streamBuffer += event.delta || '';
            setStreaming(streamBuffer);
            break;
            
          case EventType.TEXT_MESSAGE_END:
            if (streamBuffer) {
              setMessages(prev => [...prev, { text: streamBuffer, isUser: false }]);
              streamBuffer = '';
              setStreaming('');
            }
            setLoading(false);
            break;
            
          case EventType.STATE_SNAPSHOT:
            if (event.state?.widget) {
              setWidget(event.state.widget);
              notifications.show({
                title: 'Widget Generated',
                message: `Displaying ${event.state.widget.type} widget`,
                color: 'teal',
                icon: <IconCheck size={16} />,
              });
            }
            break;
            
          case EventType.RUN_FINISHED:
          case EventType.RUN_COMPLETED:
            setLoading(false);
            break;
            
          case EventType.RUN_ERROR:
            setLoading(false);
            setMessages(prev => [...prev, {
              text: `Error: ${event.error || 'Unknown error occurred'}`,
              isUser: false,
            }]);
            break;
        }
      },
      onStatus: (status) => {
        console.log('[AG-UI Status]', status.type, status.message);
      },
    });
    
    aguiClientRef.current = client;
  }, []);

  // Check connection status
  useEffect(() => {
    const checkConnection = async () => {
      try {
        const response = await fetch('http://localhost:5020/health');
        setConnected(response.ok);
      } catch (error) {
        setConnected(false);
      }
    };
    
    checkConnection();
    const interval = setInterval(checkConnection, 30000);
    
    return () => clearInterval(interval);
  }, []);

  // Auto-scroll chat
  useEffect(() => {
    if (chatScrollRef.current) {
      chatScrollRef.current.scrollTo({
        top: chatScrollRef.current.scrollHeight,
        behavior: 'smooth',
      });
    }
  }, [messages, streaming]);

  // Send message
  const handleSend = useCallback(async (text) => {
    if (!text.trim() || loading) return;
    
    setMessages(prev => [...prev, { text, isUser: true }]);
    setInputValue('');
    setLoading(true);
    
    try {
      await aguiClientRef.current.sendMessage(text);
    } catch (error) {
      console.error('[AG-UI] Error:', error);
      setMessages(prev => [...prev, {
        text: 'Error connecting to server. Please make sure the AG-UI server is running on port 5020.',
        isUser: false,
      }]);
      setLoading(false);
    }
  }, [loading]);

  return (
    <AppShell
      header={{ height: 70 }}
      navbar={{ width: 400, breakpoint: 'sm' }}
      padding={0}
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
            <Box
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
            </Box>
            <Box>
              <Title order={3} c="gray.1">
                Mantime AI Assistant
              </Title>
              <Text size="xs" c="dimmed">
                Powered by AG-UI Protocol
              </Text>
            </Box>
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

      {/* Chat Sidebar - LEFT SIDE */}
      <AppShell.Navbar
        p="md"
        style={{
          backgroundColor: '#0f172a',
          borderRight: '1px solid #334155',
        }}
      >
        <Stack h="100%" gap={0}>
          <Box mb="md">
            <Title order={4} c="gray.1">
              Chat
            </Title>
            <Text size="xs" c="dimmed">
              Ask questions to generate widgets
            </Text>
          </Box>

          {/* Chat Messages */}
          <ScrollArea
            flex={1}
            viewportRef={chatScrollRef}
            style={{ flex: 1 }}
          >
            <Stack gap="md" pr="xs">
              {messages.length === 0 && (
                <Text size="sm" c="dimmed" ta="center" py="xl">
                  Start a conversation by sending a message below
                </Text>
              )}
              
              {messages.map((msg, i) => (
                <ChatMessage
                  key={i}
                  message={msg.text}
                  isUser={msg.isUser}
                />
              ))}
              
              {streaming && (
                <ChatMessage message={streaming + '...'} isUser={false} />
              )}
            </Stack>
          </ScrollArea>

          {/* Input */}
          <Group gap="xs" mt="md">
            <TextInput
              flex={1}
              placeholder="Ask about weather, charts, data..."
              value={inputValue}
              onChange={(e) => setInputValue(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' && !e.shiftKey) {
                  e.preventDefault();
                  handleSend(inputValue);
                }
              }}
              disabled={loading}
              styles={{
                input: {
                  backgroundColor: '#1e293b',
                  borderColor: '#334155',
                  color: '#f1f5f9',
                },
              }}
            />
            <ActionIcon
              size="lg"
              variant="filled"
              color="violet"
              onClick={() => handleSend(inputValue)}
              disabled={loading || !inputValue.trim()}
            >
              <IconSend size={18} />
            </ActionIcon>
          </Group>

          {/* Quick Actions */}
          <Box mt="md">
            <Text size="xs" c="dimmed" fw={600} tt="uppercase" mb="xs">
              Quick Actions
            </Text>
            <Group gap="xs">
              {widgetSuggestions.slice(0, 4).map((suggestion, i) => {
                const IconComponent = suggestion.icon;
                return (
                  <Tooltip key={i} label={suggestion.query}>
                    <ActionIcon
                      size="lg"
                      variant="light"
                      color={suggestion.color}
                      onClick={() => handleSend(suggestion.query)}
                      disabled={loading}
                    >
                      <IconComponent size={18} />
                    </ActionIcon>
                  </Tooltip>
                );
              })}
            </Group>
          </Box>
        </Stack>
      </AppShell.Navbar>

      {/* Main Content - RIGHT SIDE */}
      <AppShell.Main
        style={{
          backgroundColor: '#0f172a',
          minHeight: 'calc(100vh - 70px)',
        }}
      >
        <Container fluid h="100%" p="xl">
          {widget ? (
            <Stack h="100%" gap="md">
              <Group justify="space-between">
                <Badge size="lg" variant="dot" color="violet">
                  {widget.type} Widget
                </Badge>
                <Button
                  size="xs"
                  variant="subtle"
                  color="gray"
                  leftSection={<IconX size={14} />}
                  onClick={() => setWidget(null)}
                >
                  Close
                </Button>
              </Group>
              <Box style={{ flex: 1, overflow: 'auto' }}>
                <WidgetRenderer widget={widget} />
              </Box>
            </Stack>
          ) : (
            <Stack align="center" justify="center" h="100%" gap="xl">
              <Box
                style={{
                  width: 100,
                  height: 100,
                  borderRadius: 20,
                  background: 'linear-gradient(135deg, #6366f1 0%, #8b5cf6 100%)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  boxShadow: '0 8px 24px rgba(99, 102, 241, 0.3)',
                }}
              >
                <IconActivity size={50} color="white" />
              </Box>
              
              <Stack align="center" gap="xs">
                <Title order={2} c="gray.3">
                  Widget Display Area
                </Title>
                <Text c="dimmed" size="sm" ta="center" maw={500}>
                  Use the chat sidebar on the left to ask questions and generate interactive widgets.
                  <br />
                  Try asking about weather, charts, polls, or data tables.
                </Text>
              </Stack>
              
              {!connected && (
                <Paper p="md" radius="md" bg="red.9" maw={500}>
                  <Stack gap="xs">
                    <Text size="sm" fw={600} c="red.2">
                      Server Not Connected
                    </Text>
                    <Text size="xs" c="red.3">
                      The AG-UI server is not running on port 5020.
                      Start it with: <code>cd ../realboost-ag-ui-server-agent && make dev</code>
                    </Text>
                  </Stack>
                </Paper>
              )}
            </Stack>
          )}
        </Container>
      </AppShell.Main>
    </AppShell>
  );
}

/**
 * Root App with Providers
 */
function AppMantine() {
  return (
    <MantineProvider
      theme={{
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
      <MantineAppContent />
    </MantineProvider>
  );
}

export default AppMantine;
