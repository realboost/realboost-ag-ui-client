import React from 'react';
import { Paper, Stack, Group, Text, Title, Badge } from '@mantine/core';
import { IconChartLine } from '@tabler/icons-react';
import {
  ResponsiveContainer,
  LineChart,
  Line,
  BarChart,
  Bar,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
} from 'recharts';

/**
 * Format currency values
 */
const formatCurrency = (value) => {
  if (value >= 1000000) return `$${(value / 1000000).toFixed(1)}M`;
  if (value >= 1000) return `$${(value / 1000).toFixed(0)}K`;
  return `$${value}`;
};

/**
 * Custom Mantine-styled tooltip
 */
const CustomTooltip = ({ active, payload, label }) => {
  if (!active || !payload?.length) return null;
  
  return (
    <Paper withBorder p="sm" shadow="sm" style={{ backgroundColor: 'var(--mantine-color-dark-7)' }}>
      <Text size="xs" c="dimmed" mb={4}>{label}</Text>
      {payload.map((entry, index) => (
        <Text key={index} size="sm" c={entry.color} fw={500}>
          {entry.name}: {formatCurrency(entry.value)}
        </Text>
      ))}
    </Paper>
  );
};

/**
 * Chart Widget Component - Mantine Version
 */
const ChartWidgetMantine = ({ data }) => {
  if (!data) return null;

  const { title, subtitle, variant = 'line', data: chartData, summary } = data;

  const renderChart = () => {
    const commonProps = {
      data: chartData,
      margin: { top: 5, right: 10, left: -10, bottom: 0 },
    };

    switch (variant) {
      case 'bar':
        return (
          <ResponsiveContainer width="100%" height={250}>
            <BarChart {...commonProps}>
              <CartesianGrid strokeDasharray="3 3" stroke="var(--mantine-color-dark-4)" />
              <XAxis dataKey="month" stroke="var(--mantine-color-gray-6)" tick={{ fill: 'var(--mantine-color-gray-5)', fontSize: 11 }} />
              <YAxis stroke="var(--mantine-color-gray-6)" tick={{ fill: 'var(--mantine-color-gray-5)', fontSize: 11 }} tickFormatter={v => `$${(v/1000).toFixed(0)}k`} />
              <Tooltip content={<CustomTooltip />} />
              <Legend wrapperStyle={{ fontSize: 12 }} />
              <Bar dataKey="revenue" name="Revenue" fill="var(--mantine-color-blue-6)" radius={[4, 4, 0, 0]} />
              <Bar dataKey="expenses" name="Expenses" fill="var(--mantine-color-red-6)" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        );

      case 'area':
        return (
          <ResponsiveContainer width="100%" height={250}>
            <AreaChart {...commonProps}>
              <defs>
                <linearGradient id="revenueGradient" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="var(--mantine-color-blue-6)" stopOpacity={0.3} />
                  <stop offset="95%" stopColor="var(--mantine-color-blue-6)" stopOpacity={0} />
                </linearGradient>
                <linearGradient id="profitGradient" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="var(--mantine-color-teal-6)" stopOpacity={0.3} />
                  <stop offset="95%" stopColor="var(--mantine-color-teal-6)" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="var(--mantine-color-dark-4)" />
              <XAxis dataKey="month" stroke="var(--mantine-color-gray-6)" tick={{ fill: 'var(--mantine-color-gray-5)', fontSize: 11 }} />
              <YAxis stroke="var(--mantine-color-gray-6)" tick={{ fill: 'var(--mantine-color-gray-5)', fontSize: 11 }} tickFormatter={v => `$${(v/1000).toFixed(0)}k`} />
              <Tooltip content={<CustomTooltip />} />
              <Area type="monotone" dataKey="revenue" stroke="var(--mantine-color-blue-6)" fill="url(#revenueGradient)" />
              <Area type="monotone" dataKey="profit" stroke="var(--mantine-color-teal-6)" fill="url(#profitGradient)" />
            </AreaChart>
          </ResponsiveContainer>
        );

      case 'line':
      default:
        return (
          <ResponsiveContainer width="100%" height={250}>
            <LineChart {...commonProps}>
              <CartesianGrid strokeDasharray="3 3" stroke="var(--mantine-color-dark-4)" />
              <XAxis dataKey="month" stroke="var(--mantine-color-gray-6)" tick={{ fill: 'var(--mantine-color-gray-5)', fontSize: 11 }} />
              <YAxis stroke="var(--mantine-color-gray-6)" tick={{ fill: 'var(--mantine-color-gray-5)', fontSize: 11 }} tickFormatter={v => `$${(v/1000).toFixed(0)}k`} />
              <Tooltip content={<CustomTooltip />} />
              <Legend wrapperStyle={{ fontSize: 12 }} />
              <Line type="monotone" dataKey="revenue" name="Revenue" stroke="var(--mantine-color-blue-6)" strokeWidth={2} dot={{ fill: 'var(--mantine-color-blue-6)', r: 4 }} />
              <Line type="monotone" dataKey="profit" name="Profit" stroke="var(--mantine-color-teal-6)" strokeWidth={2} dot={{ fill: 'var(--mantine-color-teal-6)', r: 4 }} />
            </LineChart>
          </ResponsiveContainer>
        );
    }
  };

  return (
    <Stack gap="md">
      {/* Main Chart */}
      <Paper withBorder p="md" radius="md" style={{ backgroundColor: 'var(--mantine-color-dark-7)' }}>
        <Stack gap="md">
          <Group justify="space-between">
            <Group gap="xs">
              <IconChartLine size={20} style={{ color: 'var(--mantine-color-blue-6)' }} />
              <div>
                <Title order={4} c="gray.1">{title}</Title>
                {subtitle && <Text size="xs" c="dimmed">{subtitle}</Text>}
              </div>
            </Group>
            <Badge size="sm" color="blue" variant="light">{variant}</Badge>
          </Group>
          {renderChart()}
        </Stack>
      </Paper>

      {/* Summary Stats */}
      {summary && (
        <Group grow>
          <Paper withBorder p="md" radius="md" style={{ backgroundColor: 'var(--mantine-color-dark-7)', textAlign: 'center' }}>
            <Text size="xs" tt="uppercase" c="dimmed" fw={700}>Total Revenue</Text>
            <Text size="xl" fw={700} c="blue" mt="xs">{formatCurrency(summary.totalRevenue)}</Text>
          </Paper>
          <Paper withBorder p="md" radius="md" style={{ backgroundColor: 'var(--mantine-color-dark-7)', textAlign: 'center' }}>
            <Text size="xs" tt="uppercase" c="dimmed" fw={700}>Total Profit</Text>
            <Text size="xl" fw={700} c="teal" mt="xs">{formatCurrency(summary.totalProfit)}</Text>
          </Paper>
          <Paper withBorder p="md" radius="md" style={{ backgroundColor: 'var(--mantine-color-dark-7)', textAlign: 'center' }}>
            <Text size="xs" tt="uppercase" c="dimmed" fw={700}>Growth</Text>
            <Text size="xl" fw={700} c="green" mt="xs">+{summary.growth}%</Text>
          </Paper>
        </Group>
      )}
    </Stack>
  );
};

export default ChartWidgetMantine;
