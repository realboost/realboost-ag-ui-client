import React, { useState, useMemo } from 'react';
import { Paper, Table, TextInput, Badge, Stack, Text, Group, ScrollArea } from '@mantine/core';
import { IconSearch, IconTable } from '@tabler/icons-react';

/**
 * Get status badge color
 */
const getStatusColor = (status) => {
  if (!status || typeof status !== 'string') return 'gray';
  const statusLower = status.toLowerCase();
  if (statusLower.includes('out') || statusLower.includes('sold')) return 'red';
  if (statusLower.includes('low') || statusLower.includes('pending')) return 'yellow';
  if (statusLower.includes('active') || statusLower.includes('available')) return 'teal';
  return 'blue';
};

/**
 * Normalize table data
 */
const normalizeTableData = (data) => {
  if (!data) return null;

  // Already in correct format
  if (data.headers && Array.isArray(data.rows) && data.rows.length > 0 && Array.isArray(data.rows[0])) {
    return data;
  }

  // Object array format
  if (Array.isArray(data) && data.length > 0) {
    const firstItem = data[0];
    const headers = Object.keys(firstItem);
    const rows = data.map(item => headers.map(header => item[header]));
    return { headers, rows };
  }

  // Single object
  if (typeof data === 'object' && !Array.isArray(data)) {
    const headers = Object.keys(data);
    const rows = [headers.map(header => data[header])];
    return { headers, rows };
  }

  return null;
};

/**
 * Table Widget Component (Mantine)
 * Displays tabular data with search functionality
 */
const TableWidgetMantine = ({ data }) => {
  const [searchTerm, setSearchTerm] = useState('');

  const normalizedData = useMemo(() => normalizeTableData(data), [data]);

  const filteredRows = useMemo(() => {
    if (!normalizedData || !searchTerm) return normalizedData?.rows || [];

    return normalizedData.rows.filter(row =>
      row.some(cell =>
        String(cell).toLowerCase().includes(searchTerm.toLowerCase())
      )
    );
  }, [normalizedData, searchTerm]);

  if (!normalizedData) {
    return (
      <Paper withBorder p="xl" radius="md" style={{ backgroundColor: 'var(--mantine-color-dark-7)' }}>
        <Stack gap="md" align="center">
          <IconTable size={48} style={{ color: 'var(--mantine-color-gray-6)' }} />
          <Text size="lg" c="dimmed">
            No table data available
          </Text>
        </Stack>
      </Paper>
    );
  }

  return (
    <Paper withBorder p="md" radius="md" style={{ backgroundColor: 'var(--mantine-color-dark-7)' }}>
      <Stack gap="md">
        {/* Header */}
        <Group justify="space-between">
          <Group gap="xs">
            <IconTable size={20} style={{ color: 'var(--mantine-color-blue-4)' }} />
            <Text size="md" fw={600} c="gray.1">
              Data Table
            </Text>
          </Group>
          
          <TextInput
            placeholder="Search..."
            leftSection={<IconSearch size={16} />}
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            style={{ width: 200 }}
          />
        </Group>

        {/* Table */}
        <ScrollArea>
          <Table striped highlightOnHover withTableBorder withColumnBorders>
            <Table.Thead>
              <Table.Tr>
                {normalizedData.headers.map((header, index) => (
                  <Table.Th key={index}>
                    <Text size="sm" fw={700} c="gray.2">
                      {String(header)}
                    </Text>
                  </Table.Th>
                ))}
              </Table.Tr>
            </Table.Thead>
            <Table.Tbody>
              {filteredRows.length > 0 ? (
                filteredRows.map((row, rowIndex) => (
                  <Table.Tr key={rowIndex}>
                    {row.map((cell, cellIndex) => (
                      <Table.Td key={cellIndex}>
                        {typeof cell === 'string' && 
                         (cell.toLowerCase().includes('status') || 
                          cell.toLowerCase().includes('active') ||
                          cell.toLowerCase().includes('pending') ||
                          cell.toLowerCase().includes('sold')) ? (
                          <Badge color={getStatusColor(cell)} variant="light">
                            {String(cell)}
                          </Badge>
                        ) : (
                          <Text size="sm" c="gray.3">
                            {String(cell)}
                          </Text>
                        )}
                      </Table.Td>
                    ))}
                  </Table.Tr>
                ))
              ) : (
                <Table.Tr>
                  <Table.Td colSpan={normalizedData.headers.length}>
                    <Text size="sm" c="dimmed" ta="center">
                      No matching results found
                    </Text>
                  </Table.Td>
                </Table.Tr>
              )}
            </Table.Tbody>
          </Table>
        </ScrollArea>

        {/* Footer */}
        <Text size="xs" c="dimmed">
          Showing {filteredRows.length} of {normalizedData.rows.length} rows
        </Text>
      </Stack>
    </Paper>
  );
};

export default TableWidgetMantine;
