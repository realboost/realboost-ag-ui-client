import React from 'react';
import { Paper, Group, Text, Avatar, Badge, ActionIcon, Tooltip } from '@mantine/core';
import { IconPin, IconX, IconCurrencyDollar, IconCalendar } from '@tabler/icons-react';

/**
 * Pinned Opportunity Component
 * Displays the currently selected opportunity at the top of the widget area
 */
const PinnedOpportunity = ({ opportunity, onUnpin }) => {
  if (!opportunity) return null;

  return (
    <Paper
      withBorder
      p="sm"
      radius="md"
      style={{
        backgroundColor: 'var(--mantine-color-blue-0)',
        borderColor: 'var(--mantine-color-blue-3)',
        position: 'sticky',
        top: 0,
        zIndex: 100,
        marginBottom: '1rem',
      }}
    >
      <Group justify="space-between" wrap="nowrap">
        <Group gap="sm" style={{ flex: 1, minWidth: 0 }}>
          <IconPin size={16} style={{ color: 'var(--mantine-color-blue-6)', flexShrink: 0 }} />
          <Text size="sm" fw={600} c="blue" style={{ flexShrink: 0 }}>
            Active Opportunity:
          </Text>
          <Avatar size="sm" color="blue" radius="xl" style={{ flexShrink: 0 }}>
            {opportunity.clientInitials}
          </Avatar>
          <Text size="sm" fw={500} style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
            {opportunity.clientName}
          </Text>
          <Badge size="sm" color={opportunity.stageColor} variant="light" style={{ flexShrink: 0 }}>
            {opportunity.stage}
          </Badge>
          <Group gap={4} style={{ flexShrink: 0 }}>
            <IconCurrencyDollar size={14} style={{ color: 'var(--mantine-color-teal-6)' }} />
            <Text size="sm" fw={600} c="teal">
              {opportunity.value}
            </Text>
          </Group>
          <Group gap={4} style={{ flexShrink: 0 }}>
            <IconCalendar size={14} style={{ color: 'var(--mantine-color-gray-6)' }} />
            <Text size="xs" c="dimmed">
              {new Date(opportunity.closeDate).toLocaleDateString()}
            </Text>
          </Group>
        </Group>
        
        <Tooltip label="Unpin opportunity">
          <ActionIcon size="sm" variant="subtle" color="red" onClick={onUnpin} style={{ flexShrink: 0 }}>
            <IconX size={16} />
          </ActionIcon>
        </Tooltip>
      </Group>
    </Paper>
  );
};

export default PinnedOpportunity;
