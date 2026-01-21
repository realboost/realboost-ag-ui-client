import React, { useState } from 'react';
import { Paper, Stack, Group, Text, Badge, Button, Image, Box, Drawer, ActionIcon, Divider, ThemeIcon, Tabs, TextInput, NumberInput, Slider, Textarea } from '@mantine/core';
import { Carousel } from '@mantine/carousel';
import { notifications } from '@mantine/notifications';
import { IconBed, IconBath, IconRuler, IconMapPin, IconEye, IconStar, IconStarFilled, IconCalendar, IconPhone, IconMail, IconArrowRight, IconCalculator, IconListDetails, IconNote, IconBuildingSkyscraper } from '@tabler/icons-react';
import '@mantine/carousel/styles.css';

/**
 * Mock Property Data for 78642 area
 */
const mockProperties = [
  {
    id: 1,
    address: '123 Hill Country Dr',
    city: 'Leander',
    zip: '78642',
    price: 475000,
    beds: 4,
    baths: 3,
    sqft: 2850,
    image: 'https://images.unsplash.com/photo-1568605114967-8130f3a36994?w=800',
    status: 'Active',
    daysOnMarket: 12,
    description: 'Beautiful single-family home in desirable Hill Country community with modern upgrades and spacious backyard.',
    yearBuilt: 2018,
    lotSize: '0.25 acres',
    type: 'Single Family',
  },
  {
    id: 2,
    address: '456 Ranch Road',
    city: 'Leander',
    zip: '78642',
    price: 389000,
    beds: 3,
    baths: 2.5,
    sqft: 2200,
    image: 'https://images.unsplash.com/photo-1570129477492-45c003edd2be?w=800',
    status: 'Active',
    daysOnMarket: 8,
    description: 'Charming home with open floor plan, granite countertops, and updated fixtures throughout.',
    yearBuilt: 2016,
    lotSize: '0.18 acres',
    type: 'Single Family',
  },
  {
    id: 3,
    address: '789 Crystal Falls Pkwy',
    city: 'Leander',
    zip: '78642',
    price: 525000,
    beds: 5,
    baths: 3.5,
    sqft: 3200,
    image: 'https://images.unsplash.com/photo-1605276374104-dee2a0ed3cd6?w=800',
    status: 'Active',
    daysOnMarket: 5,
    description: 'Stunning executive home with chef\'s kitchen, game room, and covered patio with outdoor kitchen.',
    yearBuilt: 2020,
    lotSize: '0.32 acres',
    type: 'Single Family',
  },
  {
    id: 4,
    address: '321 Sonoma Verde',
    city: 'Leander',
    zip: '78642',
    price: 435000,
    beds: 4,
    baths: 2.5,
    sqft: 2650,
    image: 'https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?w=800',
    status: 'Pending',
    daysOnMarket: 18,
    description: 'Well-maintained home in family-friendly neighborhood with community pool and playground.',
    yearBuilt: 2017,
    lotSize: '0.20 acres',
    type: 'Single Family',
  },
  {
    id: 5,
    address: '654 Mason Creek Blvd',
    city: 'Leander',
    zip: '78642',
    price: 398000,
    beds: 3,
    baths: 2,
    sqft: 2100,
    image: 'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?w=800',
    status: 'Active',
    daysOnMarket: 3,
    description: 'Move-in ready home with recent updates including new flooring, paint, and landscaping.',
    yearBuilt: 2015,
    lotSize: '0.15 acres',
    type: 'Single Family',
  },
];

/**
 * Property Card for Carousel
 */
const PropertyCard = ({ property, onViewDetails, onToggleWatch, isWatched }) => {
  return (
    <Paper
      p={0}
      radius="md"
      withBorder
      style={{
        backgroundColor: 'var(--mantine-color-dark-7)',
        overflow: 'hidden',
        height: '100%',
        cursor: 'pointer',
        transition: 'transform 0.2s ease, box-shadow 0.2s ease',
      }}
      onMouseEnter={(e) => {
        e.currentTarget.style.transform = 'translateY(-4px)';
        e.currentTarget.style.boxShadow = '0 8px 16px rgba(0,0,0,0.3)';
      }}
      onMouseLeave={(e) => {
        e.currentTarget.style.transform = 'translateY(0)';
        e.currentTarget.style.boxShadow = 'none';
      }}
    >
      <div style={{ position: 'relative' }}>
        <Image
          src={property.image}
          height={240}
          alt={property.address}
          fit="cover"
        />

        {/* Status Badge */}
        <Badge
          size="lg"
          color={property.status === 'Active' ? 'teal' : 'orange'}
          variant="filled"
          style={{ position: 'absolute', top: 12, left: 12 }}
        >
          {property.status}
        </Badge>

        {/* Watch List Button */}
        <ActionIcon
          size="lg"
          radius="xl"
          variant="filled"
          color={isWatched ? 'yellow' : 'dark'}
          style={{ position: 'absolute', top: 12, right: 12 }}
          onClick={(e) => {
            e.stopPropagation();
            onToggleWatch(property.id);
          }}
        >
          {isWatched ? <IconStarFilled size={18} /> : <IconStar size={18} />}
        </ActionIcon>

        {/* Price Badge */}
        <div style={{
          position: 'absolute',
          bottom: 12,
          left: 12,
          background: 'rgba(0,0,0,0.8)',
          backdropFilter: 'blur(8px)',
          padding: '8px 16px',
          borderRadius: '8px',
        }}>
          <Text size="xl" fw={700} c="white">
            ${(property.price / 1000).toFixed(0)}K
          </Text>
        </div>
      </div>

      <Stack gap="sm" p="md">
        <div>
          <Text size="lg" fw={700} c="gray.1" lineClamp={1}>
            {property.address}
          </Text>
          <Group gap={4}>
            <IconMapPin size={14} style={{ color: 'var(--mantine-color-dimmed)' }} />
            <Text size="sm" c="dimmed">
              {property.city}, TX {property.zip}
            </Text>
          </Group>
        </div>

        {/* Property Specs */}
        <Group gap="lg" justify="center" mt="xs">
          <Stack gap={2} align="center">
            <IconBed size={20} style={{ color: 'var(--mantine-color-blue-4)' }} />
            <Text size="md" fw={700} c="gray.1">
              {property.beds}
            </Text>
            <Text size="xs" c="dimmed">
              Beds
            </Text>
          </Stack>
          <Stack gap={2} align="center">
            <IconBath size={20} style={{ color: 'var(--mantine-color-blue-4)' }} />
            <Text size="md" fw={700} c="gray.1">
              {property.baths}
            </Text>
            <Text size="xs" c="dimmed">
              Baths
            </Text>
          </Stack>
          <Stack gap={2} align="center">
            <IconRuler size={20} style={{ color: 'var(--mantine-color-blue-4)' }} />
            <Text size="md" fw={700} c="gray.1">
              {property.sqft.toLocaleString()}
            </Text>
            <Text size="xs" c="dimmed">
              Sq Ft
            </Text>
          </Stack>
        </Group>

        {/* Action Button */}
        <Button
          variant="light"
          color="blue"
          fullWidth
          size="md"
          leftSection={<IconEye size={18} />}
          onClick={() => onViewDetails(property)}
          mt="sm"
        >
          View Full Details
        </Button>
      </Stack>
    </Paper>
  );
};

/**
 * Property Discovery Widget Component
 * Displays properties in a carousel with detail modal and watch list
 */
const PropertyDiscoveryWidget = ({ data, pinnedOpportunity, onPinOpportunity }) => {
  const [selectedProperty, setSelectedProperty] = useState(null);
  const [drawerOpened, setDrawerOpened] = useState(false);
  const [watchList, setWatchList] = useState([]);

  // Calculator State
  const [downPayment, setDownPayment] = useState(20);
  const [interestRate, setInterestRate] = useState(6.5);
  const [agentNotes, setAgentNotes] = useState('');

  const handleViewDetails = (property) => {
    setSelectedProperty(property);
    setDrawerOpened(true);
    setAgentNotes(''); // Reset notes
  };

  const calculateMortgage = (price) => {
    const principal = price * (1 - downPayment / 100);
    const monthlyRate = interestRate / 100 / 12;
    const numberOfPayments = 30 * 12; // 30 Years default

    const mortgage = principal * (monthlyRate * Math.pow(1 + monthlyRate, numberOfPayments)) / (Math.pow(1 + monthlyRate, numberOfPayments) - 1);
    return mortgage.toFixed(0);
  };

  const handleToggleWatch = (propertyId) => {
    setWatchList(prev => {
      const isWatched = prev.includes(propertyId);
      if (isWatched) {
        notifications.show({
          title: 'Removed from Watch List',
          message: 'Property removed from your watch list',
          color: 'orange',
          icon: <IconStar size={18} />,
        });
        return prev.filter(id => id !== propertyId);
      } else {
        notifications.show({
          title: 'Added to Watch List',
          message: 'Property added to your watch list',
          color: 'teal',
          icon: <IconStarFilled size={18} />,
        });
        return [...prev, propertyId];
      }
    });
  };

  const handleLinkToOpportunity = (property) => {
    if (pinnedOpportunity) {
      notifications.show({
        title: 'Property Linked!',
        message: `${property.address} linked to ${pinnedOpportunity.clientName}'s opportunity`,
        color: 'blue',
        icon: <IconStarFilled size={18} />,
      });
    } else {
      notifications.show({
        title: 'No Opportunity Pinned',
        message: 'Please pin an opportunity first to link properties',
        color: 'orange',
        icon: <IconStar size={18} />,
      });
    }
  };

  return (
    <Stack gap="md">
      {/* Header */}
      <Paper withBorder p="md" radius="md" style={{ backgroundColor: 'var(--mantine-color-dark-7)' }}>
        <Group justify="space-between">
          <div>
            <Text size="xl" fw={700} c="gray.1">
              Properties in 78642
            </Text>
            <Group gap={4} mt={4}>
              <IconMapPin size={16} style={{ color: 'var(--mantine-color-dimmed)' }} />
              <Text size="sm" c="dimmed">
                Leander, TX • {mockProperties.length} listings found
              </Text>
            </Group>
          </div>
          <Group gap="sm">
            <Badge size="lg" color="yellow" variant="light" leftSection={<IconStarFilled size={14} />}>
              {watchList.length} Watching
            </Badge>
            <Badge size="lg" color="blue" variant="light">
              {mockProperties.filter(p => p.status === 'Active').length} Active
            </Badge>
          </Group>
        </Group>
      </Paper>

      {/* Property Carousel */}
      <Carousel
        withIndicators
        height="auto"
        slideSize="33.333333%"
        slideGap="lg"
        loop
        align="start"
        slidesToScroll={1}
        controlSize={50}
        breakpoints={[
          { maxWidth: 'lg', slideSize: '50%' },
          { maxWidth: 'sm', slideSize: '100%', slideGap: 'md' },
        ]}
        styles={{
          control: {
            '&[data-inactive]': {
              opacity: 0,
              cursor: 'default',
            },
            backgroundColor: 'var(--mantine-color-blue-6)',
            border: 'none',
            color: 'white',
            width: '50px',
            height: '50px',
            opacity: 0.9,
            '&:hover': {
              opacity: 1,
              backgroundColor: 'var(--mantine-color-blue-5)',
            },
          },
          indicator: {
            width: '12px',
            height: '12px',
            backgroundColor: 'var(--mantine-color-dark-4)',
            '&[data-active]': {
              backgroundColor: 'var(--mantine-color-blue-6)',
            },
          },
          indicators: {
            bottom: '-32px',
          },
        }}
      >
        {mockProperties.map((property) => (
          <Carousel.Slide key={property.id}>
            <PropertyCard
              property={property}
              onViewDetails={handleViewDetails}
              onToggleWatch={handleToggleWatch}
              isWatched={watchList.includes(property.id)}
            />
          </Carousel.Slide>
        ))}
      </Carousel>

      {/* Property Detail Drawer */}
      <Drawer
        opened={drawerOpened}
        onClose={() => setDrawerOpened(false)}
        position="right"
        size="50%"
        padding="0"
        withCloseButton={false}
        styles={{
          body: { padding: 0, backgroundColor: 'var(--mantine-color-dark-8)' },
          content: { backgroundColor: 'var(--mantine-color-dark-8)' },
        }}
        radius="md"
        transitionProps={{ transition: 'slide-left' }}
      >
        {selectedProperty && (
          <Box>
            {/* Drawer Header with Image & Overlay */}
            <div style={{ position: 'relative', height: '300px' }}>
              <Image
                src={selectedProperty.image}
                height={300}
                fit="cover"
                alt={selectedProperty.address}
              />
              {/* Close Button Overlay */}
              <ActionIcon
                variant="filled"
                color="dark"
                radius="xl"
                size="lg"
                style={{ position: 'absolute', top: 16, right: 16, zIndex: 10 }}
                onClick={() => setDrawerOpened(false)}
              >
                <IconArrowRight size={20} />
              </ActionIcon>

              <div style={{
                position: 'absolute',
                bottom: 0,
                left: 0,
                right: 0,
                background: 'linear-gradient(to top, rgba(0,0,0,0.9) 0%, rgba(0,0,0,0) 100%)',
                padding: '24px',
                display: 'flex',
                alignItems: 'flex-end',
                justifyContent: 'space-between'
              }}>
                <div>
                  <Badge
                    size="lg"
                    color={selectedProperty.status === 'Active' ? 'teal' : 'orange'}
                    variant="filled"
                    mb="xs"
                  >
                    {selectedProperty.status}
                  </Badge>
                  <Text size="2rem" fw={800} c="white" style={{ lineHeight: 1.1 }}>
                    ${selectedProperty.price.toLocaleString()}
                  </Text>
                  <Text size="lg" c="gray.3" fw={500}>
                    {selectedProperty.address}
                  </Text>
                  <Text size="sm" c="dimmed">
                    {selectedProperty.city}, TX {selectedProperty.zip}
                  </Text>
                </div>

                <ActionIcon
                  size="xl"
                  radius="xl"
                  variant="white"
                  color="yellow"
                  style={{ boxShadow: '0 4px 12px rgba(0,0,0,0.3)' }}
                  onClick={(e) => {
                    handleToggleWatch(selectedProperty.id);
                  }}
                >
                  {watchList.includes(selectedProperty.id) ? <IconStarFilled size={24} color="#fcc419" /> : <IconStar size={24} />}
                </ActionIcon>
              </div>
            </div>

            {/* Interactive Tabs */}
            <Tabs defaultValue="details" color="blue" variant="pills" radius="md">
              <Tabs.List grow p="md" style={{ backgroundColor: 'var(--mantine-color-dark-7)', borderBottom: '1px solid var(--mantine-color-dark-5)' }}>
                <Tabs.Tab value="details" leftSection={<IconListDetails size={16} />}>
                  Details
                </Tabs.Tab>
                <Tabs.Tab value="calculator" leftSection={<IconCalculator size={16} />}>
                  Mortgage Calc
                </Tabs.Tab>
                <Tabs.Tab value="notes" leftSection={<IconNote size={16} />}>
                  Agent Notes
                </Tabs.Tab>
              </Tabs.List>

              <div style={{ height: 'calc(100vh - 360px)', overflowY: 'auto' }}>
                {/* DETAILS TAB */}
                <Tabs.Panel value="details" p="xl">
                  <Stack gap="xl">
                    <Group grow>
                      <Paper p="md" radius="md" withBorder style={{ backgroundColor: 'var(--mantine-color-dark-7)' }}>
                        <Stack gap="xs" align="center">
                          <IconBed size={24} style={{ color: 'var(--mantine-color-blue-4)' }} />
                          <Text size="lg" fw={700} c="gray.1">{selectedProperty.beds}</Text>
                          <Text size="xs" c="dimmed">Beds</Text>
                        </Stack>
                      </Paper>
                      <Paper p="md" radius="md" withBorder style={{ backgroundColor: 'var(--mantine-color-dark-7)' }}>
                        <Stack gap="xs" align="center">
                          <IconBath size={24} style={{ color: 'var(--mantine-color-blue-4)' }} />
                          <Text size="lg" fw={700} c="gray.1">{selectedProperty.baths}</Text>
                          <Text size="xs" c="dimmed">Baths</Text>
                        </Stack>
                      </Paper>
                      <Paper p="md" radius="md" withBorder style={{ backgroundColor: 'var(--mantine-color-dark-7)' }}>
                        <Stack gap="xs" align="center">
                          <IconRuler size={24} style={{ color: 'var(--mantine-color-blue-4)' }} />
                          <Text size="lg" fw={700} c="gray.1">{selectedProperty.sqft.toLocaleString()}</Text>
                          <Text size="xs" c="dimmed">Sq Ft</Text>
                        </Stack>
                      </Paper>
                    </Group>

                    <Box>
                      <Text size="sm" fw={600} c="gray.2" tt="uppercase" mb="xs">Description</Text>
                      <Text c="gray.4" size="sm" style={{ lineHeight: 1.6 }}>{selectedProperty.description}</Text>
                    </Box>

                    <Divider />

                    <Box>
                      <Text size="sm" fw={600} c="gray.2" tt="uppercase" mb="md">Property Specs</Text>
                      <Stack gap="sm">
                        <Group justify="space-between">
                          <Group gap="xs">
                            <IconBuildingSkyscraper size={18} color="gray" />
                            <Text size="sm" c="dimmed" fw={500}>Type</Text>
                          </Group>
                          <Text size="sm" fw={600} c="gray.2">{selectedProperty.type}</Text>
                        </Group>
                        <Divider variant="dashed" />
                        <Group justify="space-between">
                          <Group gap="xs">
                            <IconCalendar size={18} color="gray" />
                            <Text size="sm" c="dimmed" fw={500}>Year Built</Text>
                          </Group>
                          <Text size="sm" fw={600} c="gray.2">{selectedProperty.yearBuilt}</Text>
                        </Group>
                        <Divider variant="dashed" />
                        <Group justify="space-between">
                          <Group gap="xs">
                            <IconRuler size={18} color="gray" />
                            <Text size="sm" c="dimmed" fw={500}>Lot Size</Text>
                          </Group>
                          <Text size="sm" fw={600} c="gray.2">{selectedProperty.lotSize}</Text>
                        </Group>
                      </Stack>
                    </Box>

                    <Button
                      fullWidth
                      color="blue"
                      size="md"
                      leftSection={<IconCalendar size={18} />}
                      mt="md"
                    >
                      Schedule a Showing
                    </Button>
                  </Stack>
                </Tabs.Panel>

                {/* CALCULATOR TAB */}
                <Tabs.Panel value="calculator" p="xl">
                  <Stack gap="lg">
                    <Text size="lg" fw={700} c="gray.1">Estimated Monthly Payment</Text>

                    <Paper p="xl" radius="md" style={{ backgroundColor: 'var(--mantine-color-blue-9)', border: '1px solid var(--mantine-color-blue-8)' }}>
                      <Stack align="center" gap={0}>
                        <Text size="3rem" fw={800} c="white" style={{ lineHeight: 1 }}>
                          ${calculateMortgage(selectedProperty.price)}
                        </Text>
                        <Text size="sm" c="blue.1">/ month</Text>
                      </Stack>
                    </Paper>

                    <Stack gap="xl">
                      <Box>
                        <Group justify="space-between" mb="xs">
                          <Text size="sm" fw={500}>Down Payment</Text>
                          <Text size="sm" fw={700} c="blue.4">{downPayment}% (${(selectedProperty.price * downPayment / 100).toLocaleString()})</Text>
                        </Group>
                        <Slider
                          value={downPayment}
                          onChange={setDownPayment}
                          min={0}
                          max={50}
                          step={1}
                          color="blue"
                          size="lg"
                          marks={[
                            { value: 3.5, label: 'FHA' },
                            { value: 20, label: '20%' },
                          ]}
                        />
                      </Box>

                      <Box>
                        <Group justify="space-between" mb="xs">
                          <Text size="sm" fw={500}>Interest Rate</Text>
                          <Text size="sm" fw={700} c="blue.4">{interestRate}%</Text>
                        </Group>
                        <Slider
                          value={interestRate}
                          onChange={setInterestRate}
                          min={2.5}
                          max={9.0}
                          step={0.1}
                          color="blue"
                          size="lg"
                        />
                      </Box>

                      <Divider label="Loan Terms" labelPosition="center" />

                      <Group grow>
                        <Box>
                          <Text size="xs" c="dimmed" mb={4}>Loan Term</Text>
                          <Button variant="light" color="gray" fullWidth>30 Years</Button>
                        </Box>
                        <Box>
                          <Text size="xs" c="dimmed" mb={4}>Property Tax</Text>
                          <Text size="sm" fw={600}>~1.8% / yr</Text>
                        </Box>
                      </Group>
                    </Stack>
                  </Stack>
                </Tabs.Panel>

                {/* NOTES TAB */}
                <Tabs.Panel value="notes" p="xl">
                  <Stack gap="md">
                    <Text size="sm" c="dimmed">
                      Add private notes about this property for your client or yourself.
                    </Text>
                    <Textarea
                      placeholder="E.g., Client loved the kitchen, but concerned about the backyard slope..."
                      minRows={6}
                      autosize
                      value={agentNotes}
                      onChange={(event) => setAgentNotes(event.currentTarget.value)}
                      label="Agent Notes"
                    />

                    <Group justify="flex-end">
                      <Button variant="light" color="gray">Clear</Button>
                      <Button color="blue" onClick={() => notifications.show({ title: 'Saved', message: 'Notes saved to potential buyer profile', color: 'green' })}>
                        Save Notes
                      </Button>
                    </Group>

                    <Divider my="sm" />

                    <Button
                      variant="light"
                      color={pinnedOpportunity ? 'teal' : 'gray'}
                      fullWidth
                      leftSection={<IconStarFilled size={18} />}
                      disabled={!pinnedOpportunity}
                      onClick={() => handleLinkToOpportunity(selectedProperty)}
                    >
                      {pinnedOpportunity ? `Link to ${pinnedOpportunity.clientName}` : 'No Opportunity Pinned'}
                    </Button>
                  </Stack>
                </Tabs.Panel>
              </div>
            </Tabs>
          </Box>
        )}
      </Drawer>
    </Stack>
  );
};

export default PropertyDiscoveryWidget;
