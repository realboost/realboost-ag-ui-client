import React, { useState, useMemo } from 'react';
import {
  Paper,
  Stack,
  Group,
  Text,
  Title,
  Badge,
  TextInput,
  ScrollArea,
  Button,
  Avatar,
  Box,
  Select,
  ActionIcon,
  Tooltip,
} from '@mantine/core';
import {
  IconSearch,
  IconFilter,
  IconSortDescending,
  IconPhone,
  IconMail,
  IconCalendar,
  IconCurrencyDollar,
  IconPin,
} from '@tabler/icons-react';
import { mockOpportunities, stages } from '../../data/mockOpportunities';

/**
 * Opportunity Selection Widget
 * Allows users to search, filter, and select an opportunity to work with
 */
const OpportunitySelectionWidget = ({ onSelect, onPinOpportunity, pinnedOpportunity }) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [stageFilter, setStageFilter] = useState('all');
  const [sortBy, setSortBy] = useState('value');
  const [selectedOppId, setSelectedOppId] = useState(null);

  // Filter and sort opportunities
  const filteredOpportunities = useMemo(() => {
    let filtered = mockOpportunities;

    // Search filter
    if (searchQuery) {
      const query = searchQuery.toLowerCase();
      filtered = filtered.filter(
        (opp) =>
          opp.clientName.toLowerCase().includes(query) ||
          opp.property.toLowerCase().includes(query) ||
          opp.stage.toLowerCase().includes(query)
      );
    }

    // Stage filter
    if (stageFilter && stageFilter !== 'all') {
      filtered = filtered.filter((opp) => opp.stage === stageFilter);
    }

    // Sort
    filtered = [...filtered].sort((a, b) => {
      switch (sortBy) {
        case 'value':
          return b.numericValue - a.numericValue;
        case 'closeDate':
          return new Date(a.closeDate) - new Date(b.closeDate);
        case 'probability':
          return b.probability - a.probability;
        case 'name':
          return a.clientName.localeCompare(b.clientName);
        default:
          return 0;
      }
    });

    return filtered;
  }, [searchQuery, stageFilter, sortBy]);

  const selectedOpp = selectedOppId
    ? mockOpportunities.find((opp) => opp.id === selectedOppId)
    : null;

  const handleSelect = () => {
    if (selectedOpp && onSelect) {
      onSelect(selectedOpp);
    }
  };

  const handlePin = (oppId) => {
    if (onPinOpportunity) {
      onPinOpportunity(oppId);
    }
  };

  return (
    <Stack gap="md">
      {/* Header */}
      <Paper withBorder p="md" radius="md" style={{ backgroundColor: 'var(--mantine-color-dark-7)' }}>
        <Group justify="space-between" mb="md">
          <div>
            <Title order={3} c="gray.1">
              Select Opportunity
            </Title>
            <Text size="sm" c="dimmed">
              Choose a client opportunity to work with
            </Text>
          </div>
          <Badge size="lg" color="blue" variant="light">
            {filteredOpportunities.length} Active
          </Badge>
        </Group>

        {/* Search and Filters */}
        <Stack gap="sm">
          <TextInput
            placeholder="Search by client name, property, or stage..."
            leftSection={<IconSearch size={16} />}
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            rightSection={
              searchQuery && (
                <ActionIcon size="sm" variant="subtle" onClick={() => setSearchQuery('')}>
                  ×
                </ActionIcon>
              )
            }
          />

          <Group grow>
            <Select
              placeholder="Filter by stage"
              leftSection={<IconFilter size={16} />}
              data={[
                { value: 'all', label: 'All Stages' },
                ...stages.map((s) => ({ value: s.value, label: s.label })),
              ]}
              value={stageFilter}
              onChange={(value) => setStageFilter(value)}
            />

            <Select
              placeholder="Sort by"
              leftSection={<IconSortDescending size={16} />}
              data={[
                { value: 'value', label: 'Highest Value' },
                { value: 'closeDate', label: 'Closest Date' },
                { value: 'probability', label: 'Highest Probability' },
                { value: 'name', label: 'Client Name' },
              ]}
              value={sortBy}
              onChange={(value) => setSortBy(value)}
            />
          </Group>
        </Stack>
      </Paper>

      {/* Opportunity List */}
      <Paper withBorder radius="md" style={{ backgroundColor: 'var(--mantine-color-dark-7)' }}>
        <ScrollArea h={400} p="md">
          <Stack gap="xs">
            {filteredOpportunities.length === 0 ? (
              <Text size="sm" c="dimmed" ta="center" py="xl">
                No opportunities found
              </Text>
            ) : (
              filteredOpportunities.map((opp) => (
                <Paper
                  key={opp.id}
                  withBorder
                  p="md"
                  radius="md"
                  style={{
                    backgroundColor:
                      selectedOppId === opp.id
                        ? 'var(--mantine-color-blue-9)'
                        : 'var(--mantine-color-dark-8)',
                    cursor: 'pointer',
                    transition: 'all 0.2s',
                    borderColor:
                      selectedOppId === opp.id
                        ? 'var(--mantine-color-blue-6)'
                        : 'var(--mantine-color-dark-5)',
                  }}
                  onClick={() => setSelectedOppId(opp.id)}
                >
                  <Group wrap="nowrap" align="flex-start">
                    <Avatar color="blue" radius="xl" size="lg">
                      {opp.clientInitials}
                    </Avatar>

                    <Box style={{ flex: 1 }}>
                      <Group justify="space-between" mb="xs">
                        <div>
                          <Text fw={600} size="sm" c="gray.1">
                            {opp.clientName}
                          </Text>
                          <Text size="xs" c="dimmed">
                            {opp.property}
                          </Text>
                        </div>
                        <Group gap="xs">
                          <Tooltip label={pinnedOpportunity?.id === opp.id ? "Unpin" : "Pin to context"}>
                            <ActionIcon
                              variant={pinnedOpportunity?.id === opp.id ? "filled" : "subtle"}
                              color={pinnedOpportunity?.id === opp.id ? "indigo" : "gray"}
                              size="sm"
                              onClick={(e) => {
                                e.stopPropagation();
                                handlePin(opp.id);
                              }}
                            >
                              <IconPin size={14} />
                            </ActionIcon>
                          </Tooltip>
                          <Badge color={opp.stageColor} size="sm" variant="light">
                            {opp.stage}
                          </Badge>
                        </Group>
                      </Group>

                      <Group gap="md" mt="sm">
                        <Group gap={4}>
                          <IconCurrencyDollar size={14} style={{ color: 'var(--mantine-color-teal-6)' }} />
                          <Text size="xs" fw={600} c="teal">
                            {opp.value}
                          </Text>
                        </Group>
                        <Group gap={4}>
                          <IconCalendar size={14} style={{ color: 'var(--mantine-color-gray-6)' }} />
                          <Text size="xs" c="dimmed">
                            {new Date(opp.closeDate).toLocaleDateString()}
                          </Text>
                        </Group>
                        <Badge size="xs" color="gray" variant="dot">
                          {opp.probability}% probability
                        </Badge>
                      </Group>

                      {selectedOppId === opp.id && (
                        <Box mt="sm" pt="sm" style={{ borderTop: '1px solid var(--mantine-color-dark-5)' }}>
                          <Group gap="md">
                            <Group gap={4}>
                              <IconPhone size={12} />
                              <Text size="xs" c="dimmed">
                                {opp.clientPhone}
                              </Text>
                            </Group>
                            <Group gap={4}>
                              <IconMail size={12} />
                              <Text size="xs" c="dimmed">
                                {opp.clientEmail}
                              </Text>
                            </Group>
                          </Group>
                          <Text size="xs" c="dimmed" mt="xs">
                            {opp.notes}
                          </Text>
                        </Box>
                      )}
                    </Box>
                  </Group>
                </Paper>
              ))
            )}
          </Stack>
        </ScrollArea>
      </Paper>

      {/* Action Buttons */}
      <Group grow>
        <Button
          size="md"
          color="blue"
          disabled={!selectedOppId}
          onClick={handleSelect}
          leftSection={<IconCurrencyDollar size={18} />}
        >
          {selectedOpp ? `Work with ${selectedOpp.clientName}` : 'Select'}
        </Button>
        {selectedOppId && (
          <Button
            size="md"
            color={pinnedOpportunity?.id === selectedOppId ? 'yellow' : 'teal'}
            variant={pinnedOpportunity?.id === selectedOppId ? 'filled' : 'light'}
            leftSection={<IconPin size={18} />}
            onClick={() => {
              const opp = mockOpportunities.find(o => o.id === selectedOppId);
              if (opp && onPinOpportunity) {
                console.log('[OpportunitySelection] Pinning opportunity:', opp);
                onPinOpportunity(opp);
              }
            }}
          >
            {pinnedOpportunity?.id === selectedOppId ? 'Pinned ✓' : 'Pin to Top'}
          </Button>
        )}
      </Group>
    </Stack>
  );
};

export default OpportunitySelectionWidget;
