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
  Burger,
  Menu,
  Drawer,
  Code,
  Divider,
  RingProgress,
  Progress,
  Center,
  Loader,
  SegmentedControl,
  ColorSwatch,
  SimpleGrid,
  useMantineColorScheme,
  UnstyledButton,
} from '@mantine/core';
import { useAuth0 } from '@auth0/auth0-react';
import { useDisclosure } from '@mantine/hooks';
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
  IconSettings,
  IconLogout,
  IconBell,
  IconArrowUpRight,
  IconArrowDownRight,
  IconHome,
  IconCurrencyDollar,
  IconPin,
} from '@tabler/icons-react';
import { WidgetRenderer } from '@/components/widgets';
import { AGUIClient, EventType } from '@/agui';
import ChatMessage from '@/components/chat/ChatMessage';
import EventLogMantine from '@/components/chat/EventLogMantine';
import UserInfoCard from '@/components/UserInfoCard';
import PinnedOpportunity from '@/components/PinnedOpportunity';

/**
 * Widget suggestions - All 9 widgets
 */
const widgetSuggestions = [
  { icon: IconSun, label: 'Weather', color: 'yellow', query: 'weather' },
  { icon: IconChartLine, label: 'Sales Chart', color: 'blue', query: 'show me sales chart' },
  { icon: IconChartBar, label: 'Dashboard Stats', color: 'teal', query: 'show me stats' },
  { icon: IconChartPie, label: 'Create Poll', color: 'pink', query: 'create a poll' },
  { icon: IconCalendar, label: 'Calendar', color: 'indigo', query: 'show my calendar' },
  { icon: IconTable, label: 'Listings Table', color: 'violet', query: 'show listings table' },
  { icon: IconHome, label: 'Property Discovery', color: 'grape', query: 'properties in 78642' },
  { icon: IconActivity, label: 'Select Opportunity', color: 'orange', query: 'select opportunity' },
  { icon: IconCurrencyDollar, label: 'Create Opportunity', color: 'green', query: 'create new opportunity' },
];

// ChatMessage component imported from @/components/chat/ChatMessage

/**
 * Main App Component
 */
function MantineAppContent() {
  const {
    isAuthenticated,
    loginWithRedirect,
    logout,
    user,
    isLoading: authLoading,
    getAccessTokenSilently
  } = useAuth0();

  const [widget, setWidget] = useState(null);
  const [connected, setConnected] = useState(false);
  const [messages, setMessages] = useState([]);
  const [inputValue, setInputValue] = useState('');
  const [streaming, setStreaming] = useState('');
  const [loading, setLoading] = useState(false);
  const [events, setEvents] = useState([]);
  const [eventsOpened, { open: openEvents, close: closeEvents }] = useDisclosure(false);
  const [connectionOpened, { open: openConnection, close: closeConnection }] = useDisclosure(false);
  const [settingsOpened, { open: openSettings, close: closeSettings }] = useDisclosure(false);

  // Theme State
  const { setColorScheme } = useMantineColorScheme();
  const [themeMode, setThemeMode] = useState('dark');

  // Theme Config
  const themes = {
    dark: {
      label: 'Deep Space',
      bg: '#0f172a', // slate-900
      surface: '#1e293b', // slate-800
      border: '#334155', // slate-700
      text: '#f1f5f9', // slate-100
      dimmed: 'gray.4',
      accent: 'violet',
    },
    light: {
      label: 'Daylight',
      bg: '#f8fafc', // slate-50
      surface: '#ffffff', // white
      border: '#e2e8f0', // slate-200
      text: '#0f172a', // slate-900
      dimmed: 'gray.6',
      accent: 'blue',
    },
    midnight: {
      label: 'Obsidian',
      bg: '#000000',
      surface: '#111111',
      border: '#333333',
      text: '#e5e5e5',
      dimmed: 'gray.5',
      accent: 'indigo',
    },
    ocean: {
      label: 'Oceanic',
      bg: '#0c4a6e', // sky-900
      surface: '#075985', // sky-800
      border: '#0ea5e9', // sky-500
      text: '#f0f9ff', // sky-50
      dimmed: 'cyan.2',
      accent: 'cyan',
    }
  };

  const currentTheme = themes[themeMode];

  useEffect(() => {
    setColorScheme(themeMode === 'light' ? 'light' : 'dark');
  }, [themeMode]);

  const [agentEndpoint, setAgentEndpoint] = useState('http://localhost:5020');
  const [endpointInput, setEndpointInput] = useState('http://localhost:5020');
  const [agentCard, setAgentCard] = useState(null);
  const [serverInfo, setServerInfo] = useState(null);
  const [pinnedOpportunity, setPinnedOpportunity] = useState(null);

  const chatScrollRef = useRef(null);
  const aguiClientRef = useRef(null);
  const streamBufferRef = useRef('');

  // Initialize AG-UI client
  useEffect(() => {
    streamBufferRef.current = '';

    const client = new AGUIClient({
      endpoint: 'http://localhost:5020/agui',
      tokenProvider: getAccessTokenSilently,
      onEvent: (event) => {
        console.log('[AG-UI Event]', event.type, event);
        setEvents(prev => [...prev, event]);

        switch (event.type) {
          case EventType.RUN_STARTED:
            setLoading(true);
            streamBufferRef.current = '';
            setStreaming('');
            break;

          case EventType.TEXT_MESSAGE_START:
            streamBufferRef.current = '';
            setStreaming('');
            break;

          case EventType.TEXT_MESSAGE_CONTENT:
            const delta = event.delta || '';
            streamBufferRef.current += delta;
            setStreaming(streamBufferRef.current);
            console.log('[TEXT_MESSAGE_CONTENT] Delta:', delta, 'Buffer length:', streamBufferRef.current.length);
            break;

          case EventType.TEXT_MESSAGE_END:
            const bufferContent = streamBufferRef.current;
            console.log('[TEXT_MESSAGE_END] Buffer length:', bufferContent.length, 'Content:', bufferContent.substring(0, 50));
            if (bufferContent && bufferContent.trim()) {
              const newMessage = { text: bufferContent, isUser: false };
              setMessages(prev => {
                const newMessages = [...prev, newMessage];
                console.log('[TEXT_MESSAGE_END] Added message to array. Total messages:', newMessages.length);
                console.log('[TEXT_MESSAGE_END] New message text:', newMessage.text.substring(0, 50));
                return newMessages;
              });
            } else {
              console.warn('[TEXT_MESSAGE_END] Buffer was empty or whitespace only');
            }
            streamBufferRef.current = '';
            setStreaming('');
            setLoading(false);
            break;

          case EventType.STATE_SNAPSHOT:
            if (event.state?.widget) {
              // Special handling for "home" widget - show dashboard instead
              if (event.state.widget.type === 'home') {
                setWidget(null); // null = show dashboard
                notifications.show({
                  title: 'Dashboard',
                  message: 'Showing home dashboard',
                  color: 'blue',
                  icon: <IconCheck size={16} />,
                });
              } else {
                setWidget(event.state.widget);
                notifications.show({
                  title: 'Widget Generated',
                  message: `Displaying ${event.state.widget.type} widget`,
                  color: 'teal',
                  icon: <IconCheck size={16} />,
                });
              }
            }
            break;

          case EventType.RUN_FINISHED:
          case EventType.RUN_COMPLETED:
            setLoading(false);
            break;

          case EventType.RUN_ERROR:
            setLoading(false);
            const errorMsg = typeof event.error === 'object'
              ? (event.error.message || JSON.stringify(event.error))
              : (event.error || 'Unknown error occurred');
            setMessages(prev => [...prev, {
              text: `Error: ${errorMsg}`,
              isUser: false,
            }]);
            notifications.show({
              title: 'Error',
              message: errorMsg,
              color: 'red',
              icon: <IconX size={16} />,
            });
            break;
        }
      },
      onStatus: (status) => {
        console.log('[AG-UI Status]', status.type, status.message);
      },
    });

    aguiClientRef.current = client;
  }, [agentEndpoint]);

  // Check connection status and fetch agent card
  useEffect(() => {
    const checkConnection = async () => {
      try {
        const token = await getAccessTokenSilently();
        const headers = {
          Authorization: `Bearer ${token}`,
        };

        const response = await fetch(`${agentEndpoint}/health`, { headers });
        setConnected(response.ok);

        if (response.ok) {
          // Try to get server info
          try {
            const healthData = await response.json();
            setServerInfo(healthData);
          } catch (e) {
            console.warn('Could not parse health data');
          }

          // Fetch agent card
          try {
            const cardResponse = await fetch(`${agentEndpoint}/.well-known/agent-card.json`, { headers });
            if (cardResponse.ok) {
              const card = await cardResponse.json();
              setAgentCard(card);
            }
          } catch (error) {
            console.log('Agent card not available');
          }
        }
      } catch (error) {
        setConnected(false);
        setAgentCard(null);
        setServerInfo(null);
      }
    };

    checkConnection();

    // Auto-connect polling
    // Poll fast (2s) if disconnected to auto-connect on startup
    // Poll slow (30s) if connected to maintain heartbeat
    const intervalTime = connected ? 30000 : 2000;
    const interval = setInterval(checkConnection, intervalTime);

    // console.log(`[Auto-Connect] Polling ${agentEndpoint} every ${intervalTime}ms`);

    return () => clearInterval(interval);
  }, [agentEndpoint, connected]);

  // Handle connection change
  const handleConnect = useCallback(() => {
    setAgentEndpoint(endpointInput);
    notifications.show({
      title: 'Endpoint Updated',
      message: `Connecting to ${endpointInput}`,
      color: 'blue',
    });
    closeConnection();
  }, [endpointInput, closeConnection]);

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

    // Check if connected first
    if (!connected) {
      notifications.show({
        title: 'Not Connected',
        message: 'Please connect to an AG-UI server first. Click the connection icon (🔗) in the header to configure.',
        color: 'red',
        autoClose: 5000,
        icon: <IconPlug size={18} />,
      });
      return;
    }

    setMessages(prev => [...prev, { text, isUser: true }]);
    setInputValue('');
    setLoading(true);

    try {
      await aguiClientRef.current.sendMessage(text);
    } catch (error) {
      console.error('[AG-UI] Error:', error);

      // Determine error type and show appropriate message
      let errorTitle = 'Connection Error';
      let errorMessage = error.message;

      if (error.message.includes('fetch') || error.message.includes('Failed to fetch')) {
        errorTitle = 'Cannot Connect to Server';
        errorMessage = 'The AG-UI server is not responding. Please check that it is running on port 5020 and try reconnecting.';
        setConnected(false); // Mark as disconnected
      } else if (error.message.includes('timeout')) {
        errorTitle = 'Request Timeout';
        errorMessage = 'The server took too long to respond. Please try again.';
      } else if (error.httpStatus >= 500) {
        errorTitle = 'Server Error';
        errorMessage = `The server encountered an error (${error.httpStatus}). Please try again later.`;
      } else if (error.httpStatus >= 400) {
        errorTitle = 'Request Error';
        errorMessage = `Invalid request (${error.httpStatus}): ${error.message}`;
      }

      // Show notification
      notifications.show({
        title: errorTitle,
        message: errorMessage,
        color: 'red',
        autoClose: 8000,
        icon: <IconX size={18} />,
      });

      // Add error message to chat
      setMessages(prev => [...prev, {
        text: `⚠️ ${errorTitle}: ${errorMessage}`,
        isUser: false,
      }]);

      setLoading(false);
      setStreaming('');
    }
  }, [loading, connected]);

  return (
    <AppShell
      header={{ height: 70 }}
      navbar={{ width: 400, breakpoint: 'sm' }}
      padding={0}
    >
      {/* Show Auth Loading or Login Screen if not authenticated */}
      {/* Show Auth Loading or Login Screen if not authenticated */}
      {authLoading ? (
        <Center h="100vh" style={{
          background: 'radial-gradient(circle at center, #1e1b4b 0%, #0f172a 100%)'
        }}>
          <Stack align="center" gap="md">
            <Loader size="xl" color="violet" type="dots" />
            <Text c="dimmed" size="sm" fw={500}>Initializing Secure Session...</Text>
          </Stack>
        </Center>
      ) : !isAuthenticated ? (
        <Center h="100vh" style={{
          background: 'radial-gradient(circle at center, #1e293b 0%, #020617 100%)',
          position: 'relative',
          overflow: 'hidden'
        }}>
          {/* Background decoration */}
          <Box style={{
            position: 'absolute',
            top: '20%',
            left: '20%',
            width: '400px',
            height: '400px',
            background: 'radial-gradient(circle, rgba(139,92,246,0.1) 0%, rgba(0,0,0,0) 70%)',
            pointerEvents: 'none'
          }} />

          <Paper p={40} radius="xl" shadow="xl" withBorder style={{
            backgroundColor: 'rgba(15, 23, 42, 0.7)',
            backdropFilter: 'blur(20px)',
            borderColor: 'rgba(139, 92, 246, 0.2)',
            minWidth: 420,
            maxWidth: '90%'
          }}>
            <Stack align="center" gap="lg">
              <Box p="xl" style={{
                borderRadius: '50%',
                background: 'linear-gradient(135deg, rgba(139, 92, 246, 0.2) 0%, rgba(124, 58, 237, 0.1) 100%)',
                border: '1px solid rgba(139, 92, 246, 0.3)'
              }}>
                <IconRobot size={56} style={{ color: '#a78bfa', filter: 'drop-shadow(0 0 10px rgba(167, 139, 250, 0.5))' }} />
              </Box>

              <div style={{ textAlign: 'center' }}>
                <Title order={1} style={{
                  fontSize: '2.5rem',
                  fontWeight: 800,
                  background: 'linear-gradient(to right, #a78bfa, #c4b5fd, #fff)',
                  WebkitBackgroundClip: 'text',
                  WebkitTextFillColor: 'transparent',
                  marginBottom: 8,
                  letterSpacing: '-1px'
                }}>
                  RealBoost AI
                </Title>
                <Text c="blue.2" size="sm" fw={500}>
                  Next-Generation Real Estate Intelligence
                </Text>
              </div>

              <Divider w="100%" label={<Text c="dimmed" size="xs" fw={700} tt="uppercase">Secure Access</Text>} labelPosition="center" my="sm" />

              <Button
                fullWidth
                size="xl"
                variant="gradient"
                gradient={{ from: 'violet', to: 'indigo', deg: 45 }}
                onClick={() => loginWithRedirect()}
                style={{
                  boxShadow: '0 4px 20px rgba(124, 58, 237, 0.4)',
                  transition: 'transform 0.2s'
                }}
              >
                Log In to Platform
              </Button>

              <Text c="dimmed" size="xs" ta="center" mt="xs">
                By continuing, you agree to our Terms of Service & Privacy Policy
              </Text>
            </Stack>
          </Paper>
        </Center>
      ) : (
        <>
          {/* Header with Auth Profile */}
          <AppShell.Header
            style={{
              backgroundColor: currentTheme.surface,
              borderBottom: `1px solid ${currentTheme.border}`,
              transition: 'background-color 0.3s ease, border-color 0.3s ease'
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
                  <Text size="sm" fw={700} c="gray.1" style={{ lineHeight: 1 }}>
                    RealBoost AI Agent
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
                  <ActionIcon
                    variant="subtle"
                    color="gray"
                    size="lg"
                    onClick={openEvents}
                  >
                    <IconActivity size={20} />
                  </ActionIcon>
                </Tooltip>

                <Tooltip label="Connection Settings">
                  <ActionIcon
                    variant="subtle"
                    color={connected ? 'teal' : 'gray'}
                    size="lg"
                    onClick={openConnection}
                  >
                    <IconPlug size={20} />
                  </ActionIcon>
                </Tooltip>

                <Tooltip label="Notifications">
                  <ActionIcon variant="subtle" color="gray" size="lg">
                    <IconBell size={20} />
                  </ActionIcon>
                </Tooltip>

                <Menu
                  shadow="xl"
                  width={260}
                  radius="md"
                  position="bottom-end"
                  transitionProps={{ transition: 'pop-top-right' }}
                  styles={{
                    dropdown: {
                      backgroundColor: '#1e293b',
                      borderColor: '#334155',
                      padding: '12px',
                      backdropFilter: 'blur(10px)',
                    },
                    item: {
                      color: '#cbd5e1',
                      marginBottom: '4px',
                      '&:hover': {
                        backgroundColor: '#334155',
                      },
                    },
                    label: {
                      color: '#94a3b8',
                      fontWeight: 600,
                      fontSize: '11px',
                      letterSpacing: '0.5px',
                      marginBottom: '8px',
                    },
                    divider: {
                      borderColor: '#334155',
                      margin: '8px 0',
                    }
                  }}
                >
                  <Menu.Target>
                    <ActionIcon variant="subtle" size="lg" radius="xl">
                      <Avatar
                        src={user?.picture}
                        alt={user?.name}
                        size="md"
                        radius="xl"
                        style={{
                          border: '2px solid #8b5cf6',
                          cursor: 'pointer',
                          transition: 'transform 0.2s ease',
                        }}
                      >
                        {user?.name ? user.name.charAt(0).toUpperCase() : 'U'}
                      </Avatar>
                    </ActionIcon>
                  </Menu.Target>

                  <Menu.Dropdown>
                    <Menu.Label>SIGNED IN AS</Menu.Label>
                    <Group px="xs" mb="sm" gap="xs">
                      <Avatar src={user?.picture} radius="xl" size="sm" />
                      <Box style={{ flex: 1, overflow: 'hidden' }}>
                        <Text size="sm" fw={700} c="white" truncate>{user?.name}</Text>
                        <Text size="xs" c="dimmed" truncate>{user?.email}</Text>
                      </Box>
                    </Group>

                    <Menu.Divider />

                    <Menu.Label>ACCOUNT</Menu.Label>
                    <Menu.Item
                      leftSection={<IconUser size={16} style={{ color: '#a78bfa' }} />}
                    >
                      Profile
                    </Menu.Item>
                    <Menu.Item
                      leftSection={<IconSettings size={16} style={{ color: '#a78bfa' }} />}
                      onClick={openSettings}
                    >
                      Settings
                    </Menu.Item>

                    <Menu.Divider />

                    <Menu.Item
                      color="red"
                      leftSection={<IconLogout size={16} />}
                      onClick={() => logout({ logoutParams: { returnTo: window.location.origin } })}
                      style={{
                        backgroundColor: 'rgba(239, 68, 68, 0.1)',
                        color: '#f87171',
                        marginTop: '8px'
                      }}
                    >
                      Logout
                    </Menu.Item>
                  </Menu.Dropdown>
                </Menu>
              </Group>
            </Group>
          </AppShell.Header>

          {/* Chat Sidebar - LEFT */}
          <AppShell.Navbar
            p="md"
            style={{
              backgroundColor: currentTheme.bg,
              borderRight: `1px solid ${currentTheme.border}`,
              transition: 'background-color 0.3s ease, border-color 0.3s ease'
            }}
          >
            <Stack h="100%" gap={0}>
              <Box mb="md">
                <Title order={4} c={themeMode === 'light' ? 'dark.8' : 'gray.1'}>
                  Chat
                </Title>
                <Text size="xs" c={currentTheme.dimmed}>
                  Ask questions to generate widgets
                </Text>
              </Box>

              {/* Messages */}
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
                      isStreaming={false}
                      user={user}
                    />
                  ))}

                  {streaming && (
                    <ChatMessage
                      message={streaming}
                      isUser={false}
                      isStreaming={true}
                    />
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
                  {widgetSuggestions.map((suggestion, i) => {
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

          {/* Main Content - RIGHT */}
          <AppShell.Main
            style={{
              backgroundColor: currentTheme.bg,
              minHeight: 'calc(100vh - 70px)',
              transition: 'background-color 0.3s ease'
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
                      Close to Dashboard
                    </Button>
                  </Group>
                  <Box style={{ flex: 1, overflow: 'auto' }}>
                    <WidgetRenderer
                      widget={widget}
                      onNavigateToWidget={(newType, data) => {
                        console.log('[Main] onNavigateToWidget called:', newType, data);
                        setWidget({ type: newType, data: data || {} });
                      }}
                      onSendMessage={(message) => {
                        console.log('[Main] onSendMessage called from widget:', message);
                        handleSend(message);
                      }}
                      onPinOpportunity={(opportunity) => {
                        console.log('[Main] onPinOpportunity called:', opportunity);
                        setPinnedOpportunity(opportunity);
                        notifications.show({
                          title: 'Opportunity Pinned',
                          message: `${opportunity.clientName} is now pinned to the top`,
                          color: 'blue',
                          icon: <IconPin size={16} />,
                        });
                      }}
                    />
                  </Box>
                </Stack>
              ) : (
                <Stack gap="md" h="100%" p="xl">
                  {/* Pinned Opportunity Banner (Also on Dashboard) */}
                  {pinnedOpportunity && (
                    <PinnedOpportunity
                      opportunity={pinnedOpportunity}
                      onUnpin={() => {
                        setPinnedOpportunity(null);
                        notifications.show({
                          title: 'Opportunity Unpinned',
                          message: 'No opportunity is currently active',
                          color: 'gray',
                        });
                      }}
                    />
                  )}

                  {/* User Info Card */}
                  <UserInfoCard />

                  {/* Dashboard Grid */}
                  <Box style={{ flex: 1 }}>
                    <Group justify="space-between" mb="xl">
                      <Title order={2} c="gray.1">
                        Live Dashboard
                      </Title>
                      <Badge size="lg" variant="dot" color={connected ? 'teal' : 'gray'}>
                        {new Date().toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}
                      </Badge>
                    </Group>

                    {/* Stats Grid - Mantine Style */}
                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: '1rem', marginBottom: '2rem' }}>
                      {/* Active Listings - Mantine Stats Style */}
                      <Paper withBorder p="md" radius="md" style={{ backgroundColor: currentTheme.surface, borderColor: currentTheme.border }}>
                        <Group justify="space-between">
                          <Text size="xs" c="dimmed" tt="uppercase" fw={700}>
                            Active Listings
                          </Text>
                          <IconHome size={22} stroke={1.5} style={{ color: 'var(--mantine-color-teal-6)' }} />
                        </Group>

                        <Group align="flex-end" gap="xs" mt={25}>
                          <Text size="xl" fw={700}>
                            24
                          </Text>
                          <Text c="teal" size="sm" fw={500} mb={4}>
                            +12.5%
                          </Text>
                          <IconArrowUpRight size={16} stroke={1.5} style={{ color: 'var(--mantine-color-teal-6)' }} />
                        </Group>

                        <Text size="xs" c="dimmed" mt={7}>
                          Compared to previous month
                        </Text>
                      </Paper>

                      {/* Total Sales - Mantine Stats Style */}
                      <Paper withBorder p="md" radius="md" style={{ backgroundColor: currentTheme.surface, borderColor: currentTheme.border }}>
                        <Group justify="space-between">
                          <Text size="xs" c="dimmed" tt="uppercase" fw={700}>
                            Total Sales
                          </Text>
                          <IconCurrencyDollar size={22} stroke={1.5} style={{ color: 'var(--mantine-color-blue-6)' }} />
                        </Group>

                        <Group align="flex-end" gap="xs" mt={25}>
                          <Text size="xl" fw={700}>
                            $12.4M
                          </Text>
                          <Text c="teal" size="sm" fw={500} mb={4}>
                            +23%
                          </Text>
                          <IconArrowUpRight size={16} stroke={1.5} style={{ color: 'var(--mantine-color-teal-6)' }} />
                        </Group>

                        <Text size="xs" c="dimmed" mt={7}>
                          Compared to previous month
                        </Text>
                      </Paper>

                      {/* Pending Offers - Mantine Stats Style */}
                      <Paper withBorder p="md" radius="md" style={{ backgroundColor: currentTheme.surface, borderColor: currentTheme.border }}>
                        <Group justify="space-between">
                          <Text size="xs" c="dimmed" tt="uppercase" fw={700}>
                            Pending Offers
                          </Text>
                          <IconChartLine size={22} stroke={1.5} style={{ color: 'var(--mantine-color-violet-6)' }} />
                        </Group>

                        <Group align="flex-end" gap="xs" mt={25}>
                          <Text size="xl" fw={700}>
                            12
                          </Text>
                          <Text c="teal" size="sm" fw={500} mb={4}>
                            +8
                          </Text>
                          <IconArrowUpRight size={16} stroke={1.5} style={{ color: 'var(--mantine-color-teal-6)' }} />
                        </Group>

                        <Text size="xs" c="dimmed" mt={7}>
                          Compared to previous month
                        </Text>
                      </Paper>

                      {/* Closed Deals - Mantine Stats Style */}
                      <Paper withBorder p="md" radius="md" style={{ backgroundColor: currentTheme.surface, borderColor: currentTheme.border }}>
                        <Group justify="space-between">
                          <Text size="xs" c="dimmed" tt="uppercase" fw={700}>
                            Closed Deals
                          </Text>
                          <IconCheck size={22} stroke={1.5} style={{ color: 'var(--mantine-color-green-6)' }} />
                        </Group>

                        <Group align="flex-end" gap="xs" mt={25}>
                          <Text size="xl" fw={700}>
                            42
                          </Text>
                          <Text c="red" size="sm" fw={500} mb={4}>
                            -2%
                          </Text>
                          <IconArrowDownRight size={16} stroke={1.5} style={{ color: 'var(--mantine-color-red-6)' }} />
                        </Group>

                        <Text size="xs" c="dimmed" mt={7}>
                          Compared to previous month
                        </Text>
                      </Paper>
                    </div>

                    {/* Stats Ring - Schedule & Performance */}
                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: '1rem', marginBottom: '2rem' }}>
                      {/* Calendar with Ring Progress */}
                      <Paper withBorder p="xl" radius="md" style={{ backgroundColor: currentTheme.surface, borderColor: currentTheme.border }}>
                        <Group>
                          <RingProgress
                            size={120}
                            roundCaps
                            thickness={8}
                            sections={[
                              { value: 27, color: 'pink' },
                              { value: 18, color: 'blue' },
                              { value: 9, color: 'violet' },
                            ]}
                            label={
                              <Box style={{ textAlign: 'center' }}>
                                <Text size="xs" c="dimmed">This Week</Text>
                                <Text size="xl" fw={700}>11</Text>
                                <Text size="xs" c="dimmed">Events</Text>
                              </Box>
                            }
                          />

                          <Box style={{ flex: 1 }}>
                            <Text size="xs" tt="uppercase" fw={700} c="dimmed">
                              Schedule
                            </Text>
                            <Text size="lg" fw={500} mt={4}>
                              Weekly Events
                            </Text>

                            <Stack gap="xs" mt="md">
                              <Group justify="space-between">
                                <Group gap="xs">
                                  <Box w={10} h={10} style={{ borderRadius: '50%', backgroundColor: 'var(--mantine-color-pink-6)' }} />
                                  <Text size="xs">Open Houses</Text>
                                </Group>
                                <Text size="xs" fw={500}>3</Text>
                              </Group>
                              <Group justify="space-between">
                                <Group gap="xs">
                                  <Box w={10} h={10} style={{ borderRadius: '50%', backgroundColor: 'var(--mantine-color-blue-6)' }} />
                                  <Text size="xs">Closings</Text>
                                </Group>
                                <Text size="xs" fw={500}>2</Text>
                              </Group>
                              <Group justify="space-between">
                                <Group gap="xs">
                                  <Box w={10} h={10} style={{ borderRadius: '50%', backgroundColor: 'var(--mantine-color-violet-6)' }} />
                                  <Text size="xs">Showings</Text>
                                </Group>
                                <Text size="xs" fw={500}>6</Text>
                              </Group>
                            </Stack>
                          </Box>
                        </Group>
                      </Paper>

                      {/* Mortgage Rates with Progress Bars */}
                      <Paper withBorder p="xl" radius="md" style={{ backgroundColor: currentTheme.surface, borderColor: currentTheme.border }}>
                        <Text size="xs" tt="uppercase" fw={700} c="dimmed" mb="xs">
                          Current Mortgage Rates
                        </Text>
                        <Text size="lg" fw={500} mb="xl">
                          Market Snapshot
                        </Text>

                        <Stack gap="md">
                          <Box>
                            <Group justify="space-between" mb={5}>
                              <Text size="sm" c="dimmed">30-Year Fixed</Text>
                              <Text size="sm" fw={500}>6.75%</Text>
                            </Group>
                            <Progress value={67.5} color="blue" size="sm" radius="xl" />
                          </Box>

                          <Box>
                            <Group justify="space-between" mb={5}>
                              <Text size="sm" c="dimmed">15-Year Fixed</Text>
                              <Text size="sm" fw={500}>6.25%</Text>
                            </Group>
                            <Progress value={62.5} color="teal" size="sm" radius="xl" />
                          </Box>

                          <Box>
                            <Group justify="space-between" mb={5}>
                              <Text size="sm" c="dimmed">5/1 ARM</Text>
                              <Text size="sm" fw={500}>5.95%</Text>
                            </Group>
                            <Progress value={59.5} color="violet" size="sm" radius="xl" />
                          </Box>
                        </Stack>

                        <Badge size="sm" color="yellow" variant="dot" mt="md">
                          Updated today
                        </Badge>
                      </Paper>
                    </div>


                  </Box>
                </Stack>
              )}
            </Container>
          </AppShell.Main>

          {/* Events Drawer - Mantine EventLog */}
          <Drawer
            opened={eventsOpened}
            onClose={closeEvents}
            title="AG-UI Event Stream"
            position="right"
            size="xl"
            styles={{
              body: { padding: 0, height: 'calc(100vh - 60px)' },
              header: {
                backgroundColor: 'var(--mantine-color-dark-7)',
                borderBottom: '1px solid var(--mantine-color-dark-4)',
              },
            }}
          >
            <EventLogMantine events={events} />
          </Drawer>

          {/* Connection Drawer */}
          <Drawer
            opened={connectionOpened}
            onClose={closeConnection}
            title="Agent Connection"
            position="right"
            size="lg"
          >
            <Stack gap="lg">
              {/* Connection Status */}
              <Paper withBorder p="md" radius="md">
                <Group justify="space-between" mb="sm">
                  <Text size="sm" fw={600}>Connection Status</Text>
                  <Badge size="lg" color={connected ? 'teal' : 'red'} variant="dot">
                    {connected ? 'Connected' : 'Disconnected'}
                  </Badge>
                </Group>
                <Text size="xs" c="dimmed">
                  {connected ? 'Successfully connected to AG-UI server' : 'Unable to reach AG-UI server'}
                </Text>
              </Paper>

              {/* Agent Card Summary */}
              {connected && agentCard && (
                <Paper p="md" radius="md" style={{ backgroundColor: 'var(--mantine-color-dark-7)', border: '1px solid var(--mantine-color-blue-9)' }}>
                  <Stack gap="md">
                    <Group justify="space-between">
                      <Box>
                        <Text size="xs" c="dimmed" fw={700} tt="uppercase">Agent Name</Text>
                        <Text size="lg" fw={700} c="blue.2">
                          {agentCard.name || 'Unknown Agent'}
                        </Text>
                      </Box>
                      <Badge size="md" color="blue" variant="light">
                        v{agentCard.version || '0.0.0'}
                      </Badge>
                    </Group>

                    {serverInfo && (
                      <Group gap="xl">
                        <Box>
                          <Text size="xs" c="dimmed" fw={700} tt="uppercase">Server</Text>
                          <Text size="sm" c="gray.3">{agentEndpoint}</Text>
                        </Box>
                        <Box>
                          <Text size="xs" c="dimmed" fw={700} tt="uppercase">Environment</Text>
                          <Badge size="sm" color="gray" variant="outline">{serverInfo.environment || 'Production'}</Badge>
                        </Box>
                      </Group>
                    )}

                    <Divider color="dark.6" />

                    <Box>
                      <Text size="xs" c="dimmed" fw={700} tt="uppercase" mb="xs">Description</Text>
                      <Text size="sm" c="gray.4" style={{ lineHeight: 1.5 }}>
                        {agentCard.description || 'No description available'}
                      </Text>
                    </Box>

                    {agentCard.skills && agentCard.skills.length > 0 && (
                      <>
                        <Divider />
                        <Box>
                          <Text size="xs" fw={600} c="gray.3" mb="xs">
                            Agent Skills ({agentCard.skills.length})
                          </Text>
                          <Stack gap="xs">
                            {agentCard.skills.slice(0, 4).map((skill, i) => (
                              <Paper key={i} p="xs" radius="sm" bg="dark.8">
                                <Group gap="xs" wrap="nowrap">
                                  <Badge size="xs" color="violet" variant="dot" style={{ flexShrink: 0 }} />
                                  <Box style={{ flex: 1, minWidth: 0 }}>
                                    <Text size="xs" fw={500} c="gray.2" truncate>
                                      {skill.name || skill.id}
                                    </Text>
                                    <Text size="xs" c="dimmed" lineClamp={2}>
                                      {skill.description}
                                    </Text>
                                  </Box>
                                </Group>
                              </Paper>
                            ))}
                            {agentCard.skills.length > 4 && (
                              <Text size="xs" c="dimmed" ta="center">
                                +{agentCard.skills.length - 4} more skills
                              </Text>
                            )}
                          </Stack>
                        </Box>
                      </>
                    )}

                    {agentCard.capabilities && (
                      <>
                        <Divider />
                        <Group gap="xs">
                          <Text size="xs" fw={600} c="gray.3">Capabilities:</Text>
                          {agentCard.capabilities.streaming && (
                            <Badge size="xs" color="green" variant="light">Streaming</Badge>
                          )}
                          {agentCard.defaultInputModes?.map((mode, i) => (
                            <Badge key={i} size="xs" color="blue" variant="light">{mode}</Badge>
                          ))}
                        </Group>
                      </>
                    )}
                  </Stack>
                </Paper>
              )}

              <Divider label="Configuration" labelPosition="center" />

              {/* Endpoint Configuration */}
              <Box>
                <Text size="sm" fw={600} mb="xs">Agent Endpoint</Text>
                <TextInput
                  value={endpointInput}
                  onChange={(e) => setEndpointInput(e.target.value)}
                  placeholder="http://localhost:5020"
                  description="Enter the AG-UI server endpoint URL"
                  mb="sm"
                />
                <Group gap="xs">
                  <Button
                    size="sm"
                    onClick={handleConnect}
                    disabled={!endpointInput.trim()}
                  >
                    Connect
                  </Button>
                  <Button
                    size="sm"
                    variant="light"
                    onClick={() => setEndpointInput('http://localhost:5020')}
                  >
                    Reset to Default
                  </Button>
                  {connected && (
                    <Button
                      size="sm"
                      color="red"
                      variant="light"
                      onClick={() => {
                        setConnected(false);
                        setAgentCard(null);
                        notifications.show({
                          title: 'Disconnected',
                          message: 'Disconnected from AG-UI server',
                          color: 'orange',
                        });
                      }}
                    >
                      Disconnect
                    </Button>
                  )}
                </Group>
              </Box>

              <Divider />

              {/* Endpoint URLs */}
              <Stack gap="sm">
                <Box>
                  <Text size="xs" fw={600} c="dimmed" mb={4}>Current Endpoint</Text>
                  <Code block style={{ fontSize: '11px' }}>{agentEndpoint}</Code>
                </Box>

                <Box>
                  <Text size="xs" fw={600} c="dimmed" mb={4}>Health Check</Text>
                  <Code block style={{ fontSize: '11px' }}>{agentEndpoint}/health</Code>
                </Box>

                <Box>
                  <Text size="xs" fw={600} c="dimmed" mb={4}>AG-UI Stream</Text>
                  <Code block style={{ fontSize: '11px' }}>{agentEndpoint}/agui</Code>
                </Box>

                <Box>
                  <Text size="xs" fw={600} c="dimmed" mb={4}>Agent Card</Text>
                  <Code block style={{ fontSize: '11px' }}>{agentEndpoint}/.well-known/agent-card.json</Code>
                </Box>
              </Stack>

              {!connected && (
                <Paper p="md" radius="md" withBorder style={{ backgroundColor: 'var(--mantine-color-red-9)', borderColor: 'var(--mantine-color-red-7)' }}>
                  <Stack gap="xs">
                    <Group gap="xs">
                      <Badge size="sm" color="red" variant="filled">Error</Badge>
                      <Text size="sm" fw={600} c="red.2">
                        Server Not Responding
                      </Text>
                    </Group>
                    <Text size="xs" c="red.3">
                      Make sure the AG-UI server is running on port 5020
                    </Text>
                    <Code block style={{ fontSize: '10px', backgroundColor: 'var(--mantine-color-red-8)' }}>
                      cd ../realboost-ag-ui-server-agent && make dev
                    </Code>
                  </Stack>
                </Paper>
              )}
            </Stack>
          </Drawer>

          {/* Settings Drawer */}
          <Drawer
            opened={settingsOpened}
            onClose={closeSettings}
            title="Application Settings"
            position="right"
            size="md"
          >
            <Stack gap="xl">
              <Box>
                <Title order={5} mb="sm">Appearance</Title>
                <Text size="sm" c="dimmed" mb="md">Customize the look and feel of the workspace.</Text>

                <SimpleGrid cols={2} spacing="md">
                  {Object.entries(themes).map(([key, theme]) => (
                    <UnstyledButton
                      key={key}
                      onClick={() => setThemeMode(key)}
                      style={{
                        padding: '12px',
                        borderRadius: '8px',
                        border: `2px solid ${themeMode === key ? '#8b5cf6' : 'var(--mantine-color-dark-4)'}`,
                        backgroundColor: theme.bg,
                        transition: 'all 0.2s ease',
                      }}
                    >
                      <Stack align="center" gap="xs">
                        <Box
                          style={{
                            width: '100%',
                            height: '40px',
                            backgroundColor: theme.surface,
                            borderRadius: '4px',
                            border: `1px solid ${theme.border}`,
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                          }}
                        >
                          {themeMode === key && <IconCheck size={16} color={theme.accent} />}
                        </Box>
                        <Text size="sm" fw={600} c={key === 'light' ? 'dark.9' : 'gray.1'}>
                          {theme.label}
                        </Text>
                      </Stack>
                    </UnstyledButton>
                  ))}
                </SimpleGrid>
              </Box>

              <Divider />

              <Box>
                <Title order={5} mb="sm">About</Title>
                <Stack gap="xs">
                  <Group justify="space-between">
                    <Text size="sm" c="dimmed">Version</Text>
                    <Text size="sm" fw={500}>1.2.0</Text>
                  </Group>
                  <Group justify="space-between">
                    <Text size="sm" c="dimmed">Build</Text>
                    <Text size="sm" fw={500}>Development</Text>
                  </Group>
                </Stack>
              </Box>
            </Stack>
          </Drawer>
        </>
      )}
    </AppShell>
  );
}

export function AppMantineFinal() {
  return (
    <MantineProvider defaultColorScheme="dark">
      <Notifications />
      <MantineAppContent />
    </MantineProvider>
  );
}

/**
 * Root App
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
