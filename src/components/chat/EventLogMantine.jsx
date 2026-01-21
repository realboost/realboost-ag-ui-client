import React, { useState, useMemo } from 'react';
import {
  Paper,
  Stack,
  Group,
  Text,
  Badge,
  ActionIcon,
  TextInput,
  Select,
  Button,
  Collapse,
  Box,
  Code,
  ScrollArea,
  Divider,
  Tooltip,
} from '@mantine/core';
import {
  IconChevronRight,
  IconChevronDown,
  IconSearch,
  IconCopy,
  IconCheck,
  IconFilter,
  IconArrowsMaximize,
  IconArrowsMinimize,
} from '@tabler/icons-react';
import JsonView from '@uiw/react-json-view';

/**
 * Event Log Component (Mantine Version)
 * Displays AG-UI event stream with expandable rows
 */
const EventLogMantine = ({ events = [] }) => {
  const [expandedEvents, setExpandedEvents] = useState(new Set());
  const [searchTerm, setSearchTerm] = useState('');
  const [filter, setFilter] = useState('all');
  const [copiedIndex, setCopiedIndex] = useState(null);

  // Event categories
  const EVENT_CATEGORIES = {
    all: 'All Events',
    lifecycle: 'Lifecycle',
    messages: 'Messages',
    tools: 'Tool Calls',
    state: 'State',
    errors: 'Errors Only',
  };

  // Get event color
  const getEventColor = (type) => {
    if (type.includes('START')) return 'teal';
    if (type.includes('END') || type.includes('FINISHED')) return 'blue';
    if (type.includes('CONTENT') || type.includes('ARGS')) return 'yellow';
    if (type.includes('SNAPSHOT') || type.includes('RESULT')) return 'pink';
    if (type.includes('ERROR')) return 'red';
    return 'violet';
  };

  // Format timestamp
  const formatTime = (timestamp) => {
    const date = new Date(timestamp);
    return date.toLocaleTimeString('en-US', {
      hour12: false,
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
      fractionalSecondDigits: 3,
    });
  };

  // Get event description
  const getEventDescription = (event) => {
    switch (event.type) {
      case 'RUN_STARTED':
        return 'Agent run initiated';
      case 'RUN_FINISHED':
        return 'Agent run completed';
      case 'RUN_ERROR':
        return `Error: ${event.error || 'Unknown error'}`;
      case 'TEXT_MESSAGE_START':
        return `Message started (${event.role || 'assistant'})`;
      case 'TEXT_MESSAGE_CONTENT':
        const preview = (event.delta || '').slice(0, 50);
        return `"${preview}${preview.length >= 50 ? '...' : ''}"`;
      case 'TEXT_MESSAGE_END':
        return 'Message completed';
      case 'STATE_SNAPSHOT':
        return `State snapshot (${Object.keys(event.state || {}).length} keys)`;
      default:
        return event.type;
    }
  };

  // Toggle event expansion
  const toggleEvent = (index) => {
    setExpandedEvents((prev) => {
      const next = new Set(prev);
      if (next.has(index)) {
        next.delete(index);
      } else {
        next.add(index);
      }
      return next;
    });
  };

  // Copy event to clipboard
  const copyEvent = (event, index) => {
    navigator.clipboard.writeText(JSON.stringify(event, null, 2));
    setCopiedIndex(index);
    setTimeout(() => setCopiedIndex(null), 2000);
  };

  // Filter events
  const filteredEvents = useMemo(() => {
    let result = [...events];

    // Filter by category
    if (filter !== 'all') {
      const categoryTypes = {
        lifecycle: ['RUN_STARTED', 'RUN_FINISHED', 'RUN_ERROR', 'STEP_STARTED', 'STEP_FINISHED'],
        messages: ['TEXT_MESSAGE_START', 'TEXT_MESSAGE_CONTENT', 'TEXT_MESSAGE_END'],
        tools: ['TOOL_CALL_START', 'TOOL_CALL_ARGS', 'TOOL_CALL_END', 'TOOL_CALL_RESULT'],
        state: ['STATE_SNAPSHOT', 'STATE_DELTA'],
        errors: ['RUN_ERROR'],
      };
      result = result.filter((e) => categoryTypes[filter]?.includes(e.type));
    }

    // Filter by search term
    if (searchTerm) {
      const term = searchTerm.toLowerCase();
      result = result.filter(
        (e) =>
          e.type.toLowerCase().includes(term) ||
          JSON.stringify(e).toLowerCase().includes(term)
      );
    }

    return result;
  }, [events, filter, searchTerm]);

  // Expand/Collapse all
  const expandAll = () => {
    setExpandedEvents(new Set(filteredEvents.map((_, i) => i)));
  };

  const collapseAll = () => {
    setExpandedEvents(new Set());
  };

  return (
    <Stack h="100%" gap={0} style={{ backgroundColor: 'var(--mantine-color-dark-8)' }}>
      {/* Header */}
      <Paper p="md" radius={0} style={{ backgroundColor: 'var(--mantine-color-dark-7)', borderBottom: '1px solid var(--mantine-color-dark-4)' }}>
        <Stack gap="sm">
          <Group justify="space-between">
            <Group gap="xs">
              <Text size="sm" fw={700} c="gray.1">
                AG-UI Event Stream
              </Text>
              <Badge size="sm" color="gray" variant="light">
                {filteredEvents.length} / {events.length}
              </Badge>
            </Group>
            <Group gap="xs">
              <Button size="xs" variant="light" onClick={expandAll}>
                Expand All
              </Button>
              <Button size="xs" variant="light" onClick={collapseAll}>
                Collapse All
              </Button>
            </Group>
          </Group>

          <Group gap="sm">
            <TextInput
              placeholder="Search events..."
              size="xs"
              leftSection={<IconSearch size={14} />}
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              style={{ flex: 1 }}
            />
            <Select
              size="xs"
              value={filter}
              onChange={setFilter}
              data={Object.entries(EVENT_CATEGORIES).map(([value, label]) => ({
                value,
                label,
              }))}
              leftSection={<IconFilter size={14} />}
              style={{ width: 150 }}
            />
          </Group>
        </Stack>
      </Paper>

      {/* Events List */}
      <ScrollArea style={{ flex: 1 }}>
        {filteredEvents.length === 0 ? (
          <Box p="xl" style={{ textAlign: 'center' }}>
            <Text size="sm" c="dimmed">
              {events.length === 0
                ? 'No events yet. Start a conversation to see events.'
                : 'No events match the current filter.'}
            </Text>
          </Box>
        ) : (
          <Stack gap={0}>
            {filteredEvents.map((event, index) => {
              const isExpanded = expandedEvents.has(index);
              const hasPayload = Object.keys(event).filter(
                (k) => !['type', 'timestamp'].includes(k)
              ).length > 0;

              return (
                <Box
                  key={`${event.timestamp}-${index}`}
                  style={{
                    borderBottom: '1px solid var(--mantine-color-dark-4)',
                    backgroundColor: isExpanded
                      ? 'var(--mantine-color-dark-6)'
                      : undefined,
                  }}
                >
                  {/* Event Row */}
                  <Group
                    gap="xs"
                    p="sm"
                    wrap="nowrap"
                    style={{
                      cursor: hasPayload ? 'pointer' : 'default',
                      '&:hover': hasPayload ? {
                        backgroundColor: 'var(--mantine-color-dark-5)',
                      } : {},
                    }}
                    onClick={() => hasPayload && toggleEvent(index)}
                  >
                    {/* Expand Icon */}
                    <Box w={20} style={{ flexShrink: 0 }}>
                      {hasPayload &&
                        (isExpanded ? (
                          <IconChevronDown size={16} color="var(--mantine-color-gray-6)" />
                        ) : (
                          <IconChevronRight size={16} color="var(--mantine-color-gray-6)" />
                        ))}
                    </Box>

                    {/* Timestamp */}
                    <Text size="xs" c="dimmed" w={100} style={{ fontFamily: 'monospace', flexShrink: 0 }}>
                      {formatTime(event.timestamp)}
                    </Text>

                    {/* Event Type Badge */}
                    <Badge
                      size="sm"
                      color={getEventColor(event.type)}
                      variant="light"
                      style={{ flexShrink: 0 }}
                    >
                      {event.type}
                    </Badge>

                    {/* Description */}
                    <Text size="xs" c="gray.5" style={{ flex: 1, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                      {getEventDescription(event)}
                    </Text>

                    {/* Copy Button */}
                    <Tooltip label={copiedIndex === index ? 'Copied!' : 'Copy JSON'}>
                      <ActionIcon
                        size="sm"
                        variant="subtle"
                        color="gray"
                        onClick={(e) => {
                          e.stopPropagation();
                          copyEvent(event, index);
                        }}
                      >
                        {copiedIndex === index ? (
                          <IconCheck size={14} color="var(--mantine-color-teal-6)" />
                        ) : (
                          <IconCopy size={14} />
                        )}
                      </ActionIcon>
                    </Tooltip>
                  </Group>

                  {/* Expanded Content */}
                  <Collapse in={isExpanded}>
                    <Box p="md" pt={0}>
                      <Paper p="md" radius="sm" withBorder style={{ backgroundColor: 'var(--mantine-color-dark-8)' }}>
                        <JsonView
                          value={event}
                          collapsed={1}
                          displayDataTypes={false}
                          style={{
                            '--w-rjv-font-family': 'Monaco, Consolas, monospace',
                            '--w-rjv-background-color': '#0f172a',
                            '--w-rjv-border-left-color': '#334155',
                            '--w-rjv-arrow-color': '#94a3b8',
                            '--w-rjv-info-color': '#94a3b8',
                            '--w-rjv-font-size': '13px',
                            '--w-rjv-line-color': '#334155',
                            '--w-rjv-brackets-color': '#94a3b8',
                            '--w-rjv-ellipsis-color': '#64748b',
                            '--w-rjv-quotes-color': '#10b981',
                            '--w-rjv-key-string': '#38bdf8',
                            '--w-rjv-type-string-color': '#10b981',
                            '--w-rjv-type-int-color': '#f59e0b',
                            '--w-rjv-type-float-color': '#f59e0b',
                            '--w-rjv-type-bigint-color': '#f59e0b',
                            '--w-rjv-type-boolean-color': '#a78bfa',
                            '--w-rjv-type-date-color': '#ec4899',
                            '--w-rjv-type-url-color': '#06b6d4',
                            '--w-rjv-type-null-color': '#ef4444',
                            '--w-rjv-type-nan-color': '#ef4444',
                            '--w-rjv-type-undefined-color': '#64748b',
                            backgroundColor: '#0f172a',
                            borderRadius: '6px',
                            padding: '16px',
                            fontSize: '13px',
                            maxHeight: '400px',
                            overflow: 'auto',
                            border: '1px solid #1e293b',
                          }}
                        />
                      </Paper>
                    </Box>
                  </Collapse>
                </Box>
              );
            })}
          </Stack>
        )}
      </ScrollArea>

      {/* Footer Legend */}
      <Paper p="xs" radius={0} style={{ backgroundColor: 'var(--mantine-color-dark-7)', borderTop: '1px solid var(--mantine-color-dark-4)' }}>
        <Group gap="md" justify="center">
          <Group gap={4}>
            <Badge size="xs" color="teal" variant="filled" w={12} h={12} p={0} style={{ minWidth: 12 }} />
            <Text size="xs" c="dimmed">Start</Text>
          </Group>
          <Group gap={4}>
            <Badge size="xs" color="blue" variant="filled" w={12} h={12} p={0} style={{ minWidth: 12 }} />
            <Text size="xs" c="dimmed">End</Text>
          </Group>
          <Group gap={4}>
            <Badge size="xs" color="yellow" variant="filled" w={12} h={12} p={0} style={{ minWidth: 12 }} />
            <Text size="xs" c="dimmed">Content</Text>
          </Group>
          <Group gap={4}>
            <Badge size="xs" color="pink" variant="filled" w={12} h={12} p={0} style={{ minWidth: 12 }} />
            <Text size="xs" c="dimmed">State</Text>
          </Group>
          <Group gap={4}>
            <Badge size="xs" color="red" variant="filled" w={12} h={12} p={0} style={{ minWidth: 12 }} />
            <Text size="xs" c="dimmed">Error</Text>
          </Group>
        </Group>
      </Paper>
    </Stack>
  );
};

export default EventLogMantine;
