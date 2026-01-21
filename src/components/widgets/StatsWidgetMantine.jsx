import React from 'react';
import { Paper, Stack, Group, Text, Badge, Box } from '@mantine/core';
import {
  IconCurrencyDollar,
  IconUsers,
  IconTrendingUp,
  IconActivity,
  IconArrowUpRight,
  IconArrowDownRight,
} from '@tabler/icons-react';

/**
 * Icon mapping
 */
const iconMap = {
  dollar: IconCurrencyDollar,
  users: IconUsers,
  trend: IconTrendingUp,
  activity: IconActivity,
};

/**
 * Single Metric Card
 */
const MetricCard = ({ metric }) => {
  const IconComponent = iconMap[metric.icon] || IconActivity;
  const TrendIcon = metric.isPositive ? IconArrowUpRight : IconArrowDownRight;

  return (
    <Paper withBorder p="md" radius="md" style={{ backgroundColor: 'var(--mantine-color-dark-7)' }}>
      <Stack gap="sm">
        <Group justify="space-between">
          <Box
            style={{
              width: 40,
              height: 40,
              borderRadius: 8,
              backgroundColor: 'var(--mantine-color-blue-9)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <IconComponent size={22} style={{ color: 'var(--mantine-color-blue-4)' }} />
          </Box>
          <Badge
            size="sm"
            color={metric.isPositive ? 'teal' : 'red'}
            variant="light"
            leftSection={<TrendIcon size={12} />}
          >
            {metric.change}
          </Badge>
        </Group>

        <div>
          <Text size="xs" tt="uppercase" c="dimmed" fw={700} mb={4}>
            {metric.label}
          </Text>
          <Text size="xl" fw={700} c="gray.1">
            {metric.value}
          </Text>
        </div>
      </Stack>
    </Paper>
  );
};

/**
 * Stats Widget Component - Mantine Version
 */
const StatsWidgetMantine = ({ data }) => {
  if (!data?.metrics?.length) {
    return (
      <Paper withBorder p="xl" radius="md" style={{ backgroundColor: 'var(--mantine-color-dark-7)', textAlign: 'center' }}>
        <IconActivity size={48} style={{ color: 'var(--mantine-color-gray-6)', margin: '0 auto' }} />
        <Text size="sm" c="dimmed" mt="md">
          No stats data available
        </Text>
      </Paper>
    );
  }

  const { metrics, period } = data;

  return (
    <Stack gap="md">
      {/* Metrics Grid */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: '1rem' }}>
        {metrics.map((metric) => (
          <MetricCard key={metric.id} metric={metric} />
        ))}
      </div>

      {/* Period Info */}
      {period && (
        <Paper withBorder p="sm" radius="md" style={{ backgroundColor: 'var(--mantine-color-dark-8)' }}>
          <Group justify="space-between">
            <Text size="sm" c="dimmed">
              Period: <Text component="span" fw={500} c="gray.3">{period}</Text>
            </Text>
            <Badge size="sm" color="blue" variant="dot">Live</Badge>
          </Group>
        </Paper>
      )}
    </Stack>
  );
};

export default StatsWidgetMantine;
