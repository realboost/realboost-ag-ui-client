import { useAuth0 } from '@auth0/auth0-react';
import { Paper, Avatar, Group, Text, Badge, Stack } from '@mantine/core';
import { IconMail, IconPhone, IconBriefcase, IconMapPin } from '@tabler/icons-react';
/**
 * User Info Card Component
 * Displays logged-in user information at top of dashboard
 * Based on Mantine UI Users patterns
 */
const UserInfoCard = () => {
  const { user } = useAuth0();

  if (!user) return null;

  return (
    <Paper
      withBorder
      p="xl"
      radius="md"
      style={{
        backgroundColor: 'var(--mantine-color-dark-7)',
        background: 'linear-gradient(135deg, rgba(99,102,241,0.1) 0%, rgba(139,92,246,0.1) 100%)',
        borderColor: 'rgba(99,102,241,0.3)',
      }}
    >
      <Group wrap="nowrap" align="flex-start">
        {/* Avatar */}
        <Avatar
          src={user.picture}
          alt={user.name}
          size={80}
          radius="md"
          style={{
            background: 'linear-gradient(135deg, #6366f1 0%, #8b5cf6 100%)',
            fontSize: '32px',
            fontWeight: 700,
          }}
        >
          {user.name ? user.name.charAt(0).toUpperCase() : 'U'}
        </Avatar>

        {/* User Info */}
        <div style={{ flex: 1 }}>
          <Group justify="space-between" mb="xs">
            <div>
              <Text size="xl" fw={700} c="gray.1">
                {user.name}
              </Text>
              <Group gap="xs" mt={4}>
                <Badge size="md" color="blue" variant="light">
                  Real Estate Agent
                </Badge>
                <Badge size="md" color="violet" variant="light">
                  {user.email_verified ? 'Verified' : 'Unverified'}
                </Badge>
              </Group>
            </div>
          </Group>

          <Stack gap="xs" mt="md">
            <Group gap="sm">
              <IconBriefcase size={16} style={{ color: 'var(--mantine-color-blue-4)' }} />
              <Text size="sm" c="gray.3">
                Keller Williams Realty
              </Text>
            </Group>
            <Group gap="sm">
              <IconMapPin size={16} style={{ color: 'var(--mantine-color-blue-4)' }} />
              <Text size="sm" c="gray.3">
                Austin, TX 78642
              </Text>
            </Group>
            <Group gap="sm">
              <IconMail size={16} style={{ color: 'var(--mantine-color-blue-4)' }} />
              <Text size="sm" c="gray.3">
                {user.email}
              </Text>
            </Group>
            <Group gap="sm">
              <IconPhone size={16} style={{ color: 'var(--mantine-color-blue-4)' }} />
              <Text size="sm" c="gray.3">
                (512) 555-0123
              </Text>
            </Group>
          </Stack>
        </div>

        {/* Stats */}
        <Stack gap="xs" style={{ minWidth: 200 }}>
          <Paper p="md" radius="md" style={{ backgroundColor: 'var(--mantine-color-dark-6)' }}>
            <Text size="xs" c="dimmed" tt="uppercase" fw={700} mb={4}>
              This Month
            </Text>
            <Group justify="space-between">
              <Text size="sm" c="gray.3">
                Active Listings
              </Text>
              <Text size="lg" fw={700} c="blue.4">
                24
              </Text>
            </Group>
            <Group justify="space-between" mt="xs">
              <Text size="sm" c="gray.3">
                Closed Deals
              </Text>
              <Text size="lg" fw={700} c="teal.4">
                8
              </Text>
            </Group>
            <Group justify="space-between" mt="xs">
              <Text size="sm" c="gray.3">
                Total Volume
              </Text>
              <Text size="lg" fw={700} c="violet.4">
                $3.2M
              </Text>
            </Group>
          </Paper>
        </Stack>
      </Group>
    </Paper>
  );
};

export default UserInfoCard;
