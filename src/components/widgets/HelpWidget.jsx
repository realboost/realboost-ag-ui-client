import React from 'react';
import { Paper, Stack, Group, Text, Title, Badge, SimpleGrid, Box, ActionIcon } from '@mantine/core';
import {
  IconSun,
  IconChartLine,
  IconChartBar,
  IconChecklist,
  IconCalendar,
  IconTable,
  IconTarget,
  IconPlus,
  IconArrowRight,
  IconHome,
} from '@tabler/icons-react';

/**
 * Widget Card Component
 */
const WidgetCard = ({ icon: Icon, title, description, command, badge, color, onClick }) => {
  return (
    <Paper
      withBorder
      p="md"
      radius="md"
      style={{
        backgroundColor: 'var(--mantine-color-dark-7)',
        cursor: 'pointer',
        transition: 'all 0.2s ease',
        borderColor: 'var(--mantine-color-dark-5)',
      }}
      onMouseEnter={(e) => {
        e.currentTarget.style.transform = 'translateY(-4px)';
        e.currentTarget.style.boxShadow = '0 8px 24px rgba(0,0,0,0.3)';
        e.currentTarget.style.borderColor = `var(--mantine-color-${color}-6)`;
      }}
      onMouseLeave={(e) => {
        e.currentTarget.style.transform = 'translateY(0)';
        e.currentTarget.style.boxShadow = 'none';
        e.currentTarget.style.borderColor = 'var(--mantine-color-dark-5)';
      }}
      onClick={onClick}
    >
      <Stack gap="sm">
        <Group justify="space-between" align="flex-start">
          <Box
            style={{
              width: 48,
              height: 48,
              borderRadius: 12,
              background: `linear-gradient(135deg, var(--mantine-color-${color}-9) 0%, var(--mantine-color-${color}-7) 100%)`,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <Icon size={24} style={{ color: `var(--mantine-color-${color}-4)` }} />
          </Box>
          {badge && (
            <Badge size="sm" color={color} variant="light">
              {badge}
            </Badge>
          )}
        </Group>

        <div>
          <Text size="md" fw={600} c="gray.1" mb={4}>
            {title}
          </Text>
          <Text size="xs" c="dimmed" mb="xs">
            {description}
          </Text>
          <Group gap={4}>
            <Text size="xs" c={color} fw={500} style={{ fontFamily: 'monospace' }}>
              "{command}"
            </Text>
          </Group>
        </div>

        <Group justify="flex-end" mt="xs">
          <ActionIcon size="sm" color={color} variant="light">
            <IconArrowRight size={16} />
          </ActionIcon>
        </Group>
      </Stack>
    </Paper>
  );
};

/**
 * Category Section
 */
const CategorySection = ({ icon: Icon, title, color, children }) => {
  return (
    <Stack gap="md">
      <Group gap="sm">
        <Box
          style={{
            width: 32,
            height: 32,
            borderRadius: 8,
            backgroundColor: `var(--mantine-color-${color}-9)`,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          <Icon size={18} style={{ color: `var(--mantine-color-${color}-4)` }} />
        </Box>
        <Title order={4} c="gray.1">
          {title}
        </Title>
      </Group>
      {children}
    </Stack>
  );
};

/**
 * Help Widget Component
 * Interactive menu showing all available widgets with clickable cards
 */
const HelpWidget = ({ onSendMessage }) => {
  const handleWidgetClick = (command) => {
    // Send the command as if user typed it in chat
    console.log('[HelpWidget] Triggering command:', command);
    console.log('[HelpWidget] onSendMessage callback:', typeof onSendMessage);
    if (onSendMessage) {
      console.log('[HelpWidget] Calling onSendMessage with:', command);
      onSendMessage(command);
    } else {
      console.error('[HelpWidget] onSendMessage callback not provided!');
    }
  };

  return (
    <Stack gap="xl">
      {/* Header */}
      <Paper
        withBorder
        p="xl"
        radius="md"
        style={{
          background: 'linear-gradient(135deg, #6366f1 0%, #8b5cf6 50%, #ec4899 100%)',
          border: 'none',
        }}
      >
        <Stack align="center" gap="sm">
          <Title order={2} c="white">
            🎯 RealBoost AI Widgets
          </Title>
          <Text size="sm" c="white" ta="center" opacity={0.9}>
            Click any widget below to launch it instantly
          </Text>
        </Stack>
      </Paper>

      {/* Analytics & Reports */}
      <CategorySection icon={IconChartBar} title="Analytics & Reports" color="blue">
        <SimpleGrid cols={3} spacing="md">
          <WidgetCard
            icon={IconChartLine}
            title="Sales Chart"
            description="View sales performance with interactive charts"
            command="show me sales chart"
            color="blue"
            onClick={() => handleWidgetClick('show me sales chart')}
          />
          <WidgetCard
            icon={IconChartBar}
            title="Dashboard Stats"
            description="Key metrics: revenue, clients, deals, conversion"
            command="show me stats"
            badge="Live"
            color="teal"
            onClick={() => handleWidgetClick('show me stats')}
          />
          <WidgetCard
            icon={IconTable}
            title="Listings Table"
            description="View active listings in organized table"
            command="show listings table"
            color="violet"
            onClick={() => handleWidgetClick('show listings table')}
          />
        </SimpleGrid>
      </CategorySection>

      {/* Property & Opportunity Management */}
      <CategorySection icon={IconHome} title="Property & Opportunity Management" color="orange">
        <SimpleGrid cols={3} spacing="md">
          <WidgetCard
            icon={IconHome}
            title="Property Discovery"
            description="Search and browse properties in any area"
            command="properties in 78642"
            badge="Carousel"
            color="grape"
            onClick={() => handleWidgetClick('properties in 78642')}
          />
          <WidgetCard
            icon={IconTarget}
            title="Select Opportunity"
            description="Browse and select from 15 client opportunities"
            command="select opportunity"
            badge="15 Active"
            color="orange"
            onClick={() => handleWidgetClick('select opportunity')}
          />
          <WidgetCard
            icon={IconPlus}
            title="Create Opportunity"
            description="Guided 4-step flow to create new opportunity"
            command="create new opportunity"
            badge="Stepper"
            color="pink"
            onClick={() => handleWidgetClick('create new opportunity')}
          />
        </SimpleGrid>
      </CategorySection>

      {/* Scheduling & Events */}
      <CategorySection icon={IconCalendar} title="Scheduling & Events" color="indigo">
        <SimpleGrid cols={2} spacing="md">
          <WidgetCard
            icon={IconCalendar}
            title="Calendar"
            description="View this week's schedule and appointments"
            command="show my calendar"
            color="indigo"
            onClick={() => handleWidgetClick('show my calendar')}
          />
          <WidgetCard
            icon={IconChecklist}
            title="Create Poll"
            description="Create polls for client preferences"
            command="create a poll"
            color="cyan"
            onClick={() => handleWidgetClick('create a poll')}
          />
        </SimpleGrid>
      </CategorySection>

      {/* Other Tools */}
      <CategorySection icon={IconSun} title="Other Tools" color="yellow">
        <SimpleGrid cols={1} spacing="md">
          <WidgetCard
            icon={IconSun}
            title="Weather"
            description="Check current weather and 7-day forecast for Austin, TX"
            command="what's the weather?"
            badge="Live"
            color="yellow"
            onClick={() => handleWidgetClick("what's the weather?")}
          />
        </SimpleGrid>
      </CategorySection>

      {/* Footer Tip */}
      <Paper withBorder p="md" radius="md" style={{ backgroundColor: 'var(--mantine-color-blue-9)' }}>
        <Group>
          <Text size="sm" c="blue.2">
            💡 <Text component="span" fw={600}>Pro Tip:</Text> You can also type any command in the chat or use the quick action buttons
          </Text>
        </Group>
      </Paper>
    </Stack>
  );
};

export default HelpWidget;
