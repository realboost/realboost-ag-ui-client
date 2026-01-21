import { useState, useCallback } from 'react';

/**
 * Opportunity Flow State Machine Hook
 * Manages multi-step opportunity creation flow
 * 
 * States: client_info → property_details → financial_info → confirmation
 */

export const FLOW_STATES = {
  CLIENT_INFO: 'client_info',
  PROPERTY_DETAILS: 'property_details',
  FINANCIAL_INFO: 'financial_info',
  CONFIRMATION: 'confirmation',
  COMPLETE: 'complete',
};

export const FLOW_STEPS = [
  { id: FLOW_STATES.CLIENT_INFO, label: 'Client', step: 1 },
  { id: FLOW_STATES.PROPERTY_DETAILS, label: 'Property', step: 2 },
  { id: FLOW_STATES.FINANCIAL_INFO, label: 'Financial', step: 3 },
  { id: FLOW_STATES.CONFIRMATION, label: 'Confirm', step: 4 },
];

const useOpportunityFlow = () => {
  const [currentState, setCurrentState] = useState(FLOW_STATES.CLIENT_INFO);
  const [flowData, setFlowData] = useState({
    clientName: '',
    clientEmail: '',
    clientPhone: '',
    leadSource: '',
    propertyAddress: '',
    propertyType: '',
    askingPrice: '',
    propertyNotes: '',
    estimatedValue: '',
    commission: 3,
    financingType: '',
    targetCloseDate: null,
  });

  // Get current step number (1-4)
  const getCurrentStep = useCallback(() => {
    const step = FLOW_STEPS.find((s) => s.id === currentState);
    return step ? step.step : 1;
  }, [currentState]);

  // Update flow data
  const updateFlowData = useCallback((updates) => {
    setFlowData((prev) => ({ ...prev, ...updates }));
  }, []);

  // Navigate to next step
  const nextStep = useCallback(() => {
    switch (currentState) {
      case FLOW_STATES.CLIENT_INFO:
        setCurrentState(FLOW_STATES.PROPERTY_DETAILS);
        break;
      case FLOW_STATES.PROPERTY_DETAILS:
        setCurrentState(FLOW_STATES.FINANCIAL_INFO);
        break;
      case FLOW_STATES.FINANCIAL_INFO:
        setCurrentState(FLOW_STATES.CONFIRMATION);
        break;
      case FLOW_STATES.CONFIRMATION:
        setCurrentState(FLOW_STATES.COMPLETE);
        break;
      default:
        break;
    }
  }, [currentState]);

  // Navigate to previous step
  const prevStep = useCallback(() => {
    switch (currentState) {
      case FLOW_STATES.PROPERTY_DETAILS:
        setCurrentState(FLOW_STATES.CLIENT_INFO);
        break;
      case FLOW_STATES.FINANCIAL_INFO:
        setCurrentState(FLOW_STATES.PROPERTY_DETAILS);
        break;
      case FLOW_STATES.CONFIRMATION:
        setCurrentState(FLOW_STATES.FINANCIAL_INFO);
        break;
      default:
        break;
    }
  }, [currentState]);

  // Cancel flow
  const cancelFlow = useCallback(() => {
    setCurrentState(FLOW_STATES.CLIENT_INFO);
    setFlowData({
      clientName: '',
      clientEmail: '',
      clientPhone: '',
      leadSource: '',
      propertyAddress: '',
      propertyType: '',
      askingPrice: '',
      propertyNotes: '',
      estimatedValue: '',
      commission: 3,
      financingType: '',
      targetCloseDate: null,
    });
  }, []);

  // Complete flow
  const completeFlow = useCallback(() => {
    setCurrentState(FLOW_STATES.COMPLETE);
    // In real app, this would save to Twenty CRM
    console.log('Opportunity created:', flowData);
  }, [flowData]);

  // Reset flow
  const resetFlow = useCallback(() => {
    cancelFlow();
  }, [cancelFlow]);

  return {
    currentState,
    flowData,
    currentStep: getCurrentStep(),
    totalSteps: FLOW_STEPS.length,
    updateFlowData,
    nextStep,
    prevStep,
    cancelFlow,
    completeFlow,
    resetFlow,
    isComplete: currentState === FLOW_STATES.COMPLETE,
    canGoNext: currentState !== FLOW_STATES.CONFIRMATION && currentState !== FLOW_STATES.COMPLETE,
    canGoBack: currentState !== FLOW_STATES.CLIENT_INFO && currentState !== FLOW_STATES.COMPLETE,
  };
};

export default useOpportunityFlow;
