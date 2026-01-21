import React from 'react';
import {
  Paper,
  Stack,
  Group,
  Text,
  Title,
  Badge,
  TextInput,
  Select,
  NumberInput,
  Textarea,
  Button,
  Progress,
  Box,
  Stepper,
  rem,
} from '@mantine/core';
import { DatePickerInput } from '@mantine/dates';
import { IconArrowRight, IconArrowLeft, IconCheck, IconX, IconUserCheck, IconHome, IconCurrencyDollar, IconFileCheck } from '@tabler/icons-react';
import useOpportunityFlow, { FLOW_STATES, FLOW_STEPS } from '../../hooks/useOpportunityFlow';

/**
 * Flow Progress Breadcrumb
 */
const FlowProgress = ({ currentStep, totalSteps }) => {
  return (
    <Paper withBorder p="xs" mb="md" style={{ backgroundColor: 'var(--mantine-color-dark-8)' }}>
      <Group gap="xs" justify="center" wrap="nowrap">
        {FLOW_STEPS.map((step, index) => (
          <React.Fragment key={step.id}>
            <Badge
              size="md"
              color={currentStep >= step.step ? 'blue' : 'gray'}
              variant={currentStep === step.step ? 'filled' : 'light'}
            >
              {step.step}. {step.label}
            </Badge>
            {index < FLOW_STEPS.length - 1 && (
              <IconArrowRight size={14} style={{ color: 'var(--mantine-color-gray-6)' }} />
            )}
          </React.Fragment>
        ))}
      </Group>
    </Paper>
  );
};

/**
 * Step 1: Client Information
 */
const ClientInfoStep = ({ data, updateData }) => {
  return (
    <Stack gap="md">
      <TextInput
        label="Client Name"
        placeholder="John & Sarah Smith"
        required
        value={data.clientName}
        onChange={(e) => updateData({ clientName: e.target.value })}
      />
      <TextInput
        label="Email"
        type="email"
        placeholder="client@email.com"
        value={data.clientEmail}
        onChange={(e) => updateData({ clientEmail: e.target.value })}
      />
      <TextInput
        label="Phone"
        placeholder="(512) 555-0100"
        value={data.clientPhone}
        onChange={(e) => updateData({ clientPhone: e.target.value })}
      />
      <Select
        label="Lead Source"
        placeholder="Select source"
        data={[
          'Website Inquiry',
          'Referral',
          'Open House',
          'Zillow',
          'Realtor.com',
          'Facebook Ad',
          'Instagram',
          'Sign Call',
          'Past Client',
        ]}
        value={data.leadSource}
        onChange={(value) => updateData({ leadSource: value })}
      />
    </Stack>
  );
};

/**
 * Step 2: Property Details
 */
const PropertyDetailsStep = ({ data, updateData }) => {
  return (
    <Stack gap="md">
      <TextInput
        label="Property Address"
        placeholder="123 Oak Street, Austin TX 78701"
        required
        value={data.propertyAddress}
        onChange={(e) => updateData({ propertyAddress: e.target.value })}
      />
      <Select
        label="Property Type"
        placeholder="Select type"
        data={[
          'Single Family Home',
          'Condo',
          'Townhouse',
          'Luxury Home',
          'Investment Property',
        ]}
        value={data.propertyType}
        onChange={(value) => updateData({ propertyType: value })}
      />
      <NumberInput
        label="Asking Price"
        placeholder="475000"
        prefix="$"
        thousandSeparator=","
        value={data.askingPrice}
        onChange={(value) => updateData({ askingPrice: value })}
      />
      <Textarea
        label="Property Notes"
        placeholder="Additional details about the property..."
        rows={3}
        value={data.propertyNotes}
        onChange={(e) => updateData({ propertyNotes: e.target.value })}
      />
    </Stack>
  );
};

/**
 * Step 3: Financial Information
 */
const FinancialInfoStep = ({ data, updateData }) => {
  return (
    <Stack gap="md">
      <NumberInput
        label="Estimated Value"
        placeholder="475000"
        prefix="$"
        thousandSeparator=","
        value={data.estimatedValue}
        onChange={(value) => updateData({ estimatedValue: value })}
      />
      <NumberInput
        label="Commission Percentage"
        placeholder="3"
        suffix="%"
        min={0}
        max={10}
        step={0.5}
        value={data.commission}
        onChange={(value) => updateData({ commission: value })}
      />
      {data.estimatedValue && data.commission && (
        <Paper withBorder p="sm" style={{ backgroundColor: 'var(--mantine-color-teal-0)' }}>
          <Text size="sm" c="teal" fw={600}>
            Estimated Commission: $
            {((data.estimatedValue * data.commission) / 100).toLocaleString()}
          </Text>
        </Paper>
      )}
      <Select
        label="Financing Type"
        placeholder="Select financing type"
        data={[
          'Conventional',
          'FHA',
          'VA',
          'Cash',
          'USDA',
          'Jumbo',
          'Other',
        ]}
        value={data.financingType}
        onChange={(value) => updateData({ financingType: value })}
      />
      <DatePickerInput
        label="Target Close Date"
        placeholder="Select date"
        value={data.targetCloseDate}
        onChange={(value) => updateData({ targetCloseDate: value })}
        minDate={new Date()}
      />
    </Stack>
  );
};

/**
 * Step 4: Confirmation
 */
const ConfirmationStep = ({ data }) => {
  return (
    <Stack gap="md">
      <Paper withBorder p="md" style={{ backgroundColor: 'var(--mantine-color-dark-8)' }}>
        <Stack gap="sm">
          <div>
            <Text size="xs" c="dimmed" tt="uppercase" fw={700}>
              Client Information
            </Text>
            <Text size="sm" mt={4}>
              {data.clientName}
            </Text>
            <Text size="xs" c="dimmed">
              {data.clientEmail} • {data.clientPhone}
            </Text>
            <Text size="xs" c="dimmed">
              Source: {data.leadSource}
            </Text>
          </div>

          <div>
            <Text size="xs" c="dimmed" tt="uppercase" fw={700}>
              Property Details
            </Text>
            <Text size="sm" mt={4}>
              {data.propertyAddress}
            </Text>
            <Text size="xs" c="dimmed">
              {data.propertyType} • ${data.askingPrice?.toLocaleString()}
            </Text>
            {data.propertyNotes && (
              <Text size="xs" c="dimmed" mt={4}>
                {data.propertyNotes}
              </Text>
            )}
          </div>

          <div>
            <Text size="xs" c="dimmed" tt="uppercase" fw={700}>
              Financial Information
            </Text>
            <Text size="sm" mt={4}>
              Estimated Value: ${data.estimatedValue?.toLocaleString()}
            </Text>
            <Text size="xs" c="dimmed">
              Commission: {data.commission}% ($
              {((data.estimatedValue * data.commission) / 100).toLocaleString()})
            </Text>
            <Text size="xs" c="dimmed">
              Financing: {data.financingType}
            </Text>
            {data.targetCloseDate && (
              <Text size="xs" c="dimmed">
                Target Close: {data.targetCloseDate.toLocaleDateString()}
              </Text>
            )}
          </div>
        </Stack>
      </Paper>

      <Paper withBorder p="sm" style={{ backgroundColor: 'var(--mantine-color-blue-0)' }}>
        <Group gap="xs">
          <IconCheck size={16} style={{ color: 'var(--mantine-color-blue-6)' }} />
          <Text size="sm" c="blue" fw={500}>
            Review the information above and click "Create Opportunity" to save
          </Text>
        </Group>
      </Paper>
    </Stack>
  );
};

/**
 * Complete State
 */
const CompleteStep = ({ data, onReset }) => {
  return (
    <Stack gap="md" align="center" py="xl">
      <Box
        style={{
          width: 80,
          height: 80,
          borderRadius: '50%',
          backgroundColor: 'var(--mantine-color-teal-1)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
        }}
      >
        <IconCheck size={48} style={{ color: 'var(--mantine-color-teal-6)' }} />
      </Box>
      <Title order={3} c="teal">
        Opportunity Created!
      </Title>
      <Text size="sm" c="dimmed" ta="center">
        Successfully created opportunity for {data.clientName}
        <br />
        {data.propertyAddress}
      </Text>
      <Button onClick={onReset} leftSection={<IconArrowLeft size={16} />}>
        Create Another Opportunity
      </Button>
    </Stack>
  );
};

/**
 * Main Opportunity Flow Widget
 */
const OpportunityFlowWidget = ({ onComplete }) => {
  const flow = useOpportunityFlow();

  const handleComplete = () => {
    flow.completeFlow();
    if (onComplete) {
      onComplete(flow.flowData);
    }
  };

  const getStepContent = () => {
    switch (flow.currentState) {
      case FLOW_STATES.CLIENT_INFO:
        return <ClientInfoStep data={flow.flowData} updateData={flow.updateFlowData} />;
      case FLOW_STATES.PROPERTY_DETAILS:
        return <PropertyDetailsStep data={flow.flowData} updateData={flow.updateFlowData} />;
      case FLOW_STATES.FINANCIAL_INFO:
        return <FinancialInfoStep data={flow.flowData} updateData={flow.updateFlowData} />;
      case FLOW_STATES.CONFIRMATION:
        return <ConfirmationStep data={flow.flowData} />;
      case FLOW_STATES.COMPLETE:
        return <CompleteStep data={flow.flowData} onReset={flow.resetFlow} />;
      default:
        return null;
    }
  };

  if (flow.isComplete) {
    return (
      <Paper withBorder p="xl" radius="md" style={{ backgroundColor: 'var(--mantine-color-dark-7)' }}>
        {getStepContent()}
      </Paper>
    );
  }

  return (
    <Paper withBorder p="xl" radius="md" style={{ backgroundColor: 'var(--mantine-color-dark-7)' }}>
      <Stack gap="xl">
        {/* Header */}
        <Group justify="space-between">
          <Title order={3} c="gray.1">
            Create New Opportunity
          </Title>
          <Badge size="lg" color="blue" variant="light">
            Step {flow.currentStep} of {flow.totalSteps}
          </Badge>
        </Group>

        {/* Mantine Stepper */}
        <Stepper 
          active={flow.currentStep - 1} 
          color="blue"
          completedIcon={<IconCheck style={{ width: rem(18), height: rem(18) }} />}
          styles={{
            stepIcon: {
              backgroundColor: 'var(--mantine-color-dark-6)',
              borderColor: 'var(--mantine-color-dark-4)',
              '&[data-completed]': {
                backgroundColor: 'var(--mantine-color-blue-6)',
                borderColor: 'var(--mantine-color-blue-6)',
              },
              '&[data-progress]': {
                backgroundColor: 'var(--mantine-color-blue-6)',
                borderColor: 'var(--mantine-color-blue-6)',
              },
            },
            separator: {
              backgroundColor: 'var(--mantine-color-dark-4)',
            },
            separatorActive: {
              backgroundColor: 'var(--mantine-color-blue-6)',
            },
            stepLabel: {
              color: 'var(--mantine-color-gray-3)',
            },
            stepDescription: {
              color: 'var(--mantine-color-dimmed)',
            },
          }}
        >
          <Stepper.Step
            icon={<IconUserCheck style={{ width: rem(18), height: rem(18) }} />}
            label="Client Info"
            description="Contact details"
          />
          <Stepper.Step
            icon={<IconHome style={{ width: rem(18), height: rem(18) }} />}
            label="Property"
            description="Property details"
          />
          <Stepper.Step
            icon={<IconCurrencyDollar style={{ width: rem(18), height: rem(18) }} />}
            label="Financial"
            description="Commission & dates"
          />
          <Stepper.Step
            icon={<IconFileCheck style={{ width: rem(18), height: rem(18) }} />}
            label="Review"
            description="Confirm all details"
          />
        </Stepper>

        {/* Step Content */}
        <Stack gap="md">
          {getStepContent()}
        </Stack>

        {/* Navigation Buttons */}
        <Group justify="space-between" mt="md">
          <Group gap="xs">
            {flow.canGoBack && (
              <Button variant="outline" onClick={flow.prevStep} leftSection={<IconArrowLeft size={16} />}>
                Back
              </Button>
            )}
            <Button
              variant="subtle"
              color="red"
              onClick={flow.cancelFlow}
              leftSection={<IconX size={16} />}
            >
              Cancel
            </Button>
          </Group>

          {flow.currentState === FLOW_STATES.CONFIRMATION ? (
            <Button color="green" onClick={handleComplete} leftSection={<IconCheck size={16} />} size="md">
              Create Opportunity
            </Button>
          ) : (
            <Button onClick={flow.nextStep} rightSection={<IconArrowRight size={16} />} size="md">
              Next
            </Button>
          )}
        </Group>
      </Stack>
    </Paper>
  );
};

export default OpportunityFlowWidget;
