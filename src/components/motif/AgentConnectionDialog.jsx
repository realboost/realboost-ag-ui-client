import React, { useState, useEffect } from 'react';
import {
  MotifDialog,
  MotifDialogHeader,
  MotifDialogBody,
  MotifDialogFooter,
  MotifButton,
  MotifInput,
  MotifCard,
  MotifCardBody,
  MotifIcon,
  IconoirPlugType,
  IconoirWarningTriangle,
  IconoirCheck,
  IconoirSearch,
  IconoirTimer,
} from './MotifWrapper';
import { discoverAgent, checkAgUiSupport, formatAgentInfo } from '@/agui/a2aDiscovery';

/**
 * Agent Connection Dialog Component using Motif Design System
 * 
 * Features:
 * - A2A agent discovery
 * - Connection status display
 * - Agent info card
 * - Disconnect capability
 */
export const AgentConnectionDialog = ({
  open = false,
  onClose,
  onConnect,
  onDisconnect,
  isConnected = false,
  connectedAgent = null,
}) => {
  const [endpoint, setEndpoint] = useState('http://localhost:5015');
  const [connecting, setConnecting] = useState(false);
  const [error, setError] = useState(null);
  const [discoveryResult, setDiscoveryResult] = useState(null);

  useEffect(() => {
    // Load saved endpoint from localStorage
    const saved = localStorage.getItem('agui_a2a_endpoint');
    if (saved) {
      setEndpoint(saved);
    }
  }, []);

  const handleDiscover = async () => {
    setConnecting(true);
    setError(null);
    setDiscoveryResult(null);

    try {
      console.log(`[Discovery] Attempting to connect to ${endpoint}...`);

      // Discover the agent
      const discovery = await discoverAgent(endpoint);

      if (!discovery.success) {
        setError(discovery.error || 'Failed to discover agent');
        setConnecting(false);
        return;
      }

      // Check AG-UI support
      const agUiCheck = checkAgUiSupport(discovery.agentCard);
      const agentInfo = formatAgentInfo(discovery.agentCard);

      setDiscoveryResult({
        agentCard: discovery.agentCard,
        agentInfo: {
          ...agentInfo,
          capabilities: agUiCheck.capabilities,
        },
        supportsAgUi: agUiCheck.supported,
      });

      console.log('[Discovery] Agent discovered:', agentInfo.name);
      setConnecting(false);
    } catch (err) {
      console.error('[Discovery] Error:', err);
      setError(err.message || 'Connection failed');
      setConnecting(false);
    }
  };

  const handleConnect = () => {
    if (!discoveryResult) return;

    // Save endpoint
    localStorage.setItem('agui_a2a_endpoint', endpoint);

    // Call parent connect handler
    onConnect({
      endpoint,
      agentCard: discoveryResult.agentCard,
      agentInfo: discoveryResult.agentInfo,
      supportsAgUi: discoveryResult.supportsAgUi,
    });

    // Close dialog
    onClose();
  };

  const handleDisconnect = () => {
    onDisconnect();
    setDiscoveryResult(null);
    setError(null);
  };

  return (
    <MotifDialog open={open} onClose={onClose}>
      <MotifDialogHeader>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <span style={{ fontSize: '18px', fontWeight: 600 }}>🔌 A2A Agent Connection</span>
          <MotifButton
            variant="ghost"
            size="sm"
            onClick={onClose}
          >
            ✕
          </MotifButton>
        </div>
      </MotifDialogHeader>

      <MotifDialogBody>
        {!isConnected ? (
          <>
            {/* Connection Form */}
            <div style={{ marginBottom: '16px' }}>
              <label style={{ display: 'block', marginBottom: '8px', fontSize: '14px', fontWeight: 500 }}>
                Agent Endpoint URL
              </label>
              <MotifInput
                type="text"
                placeholder="http://localhost:5015"
                value={endpoint}
                onChange={(e) => setEndpoint(e.target.value)}
                disabled={connecting}
                onKeyPress={(e) => e.key === 'Enter' && handleDiscover()}
                style={{ width: '100%' }}
              />
              <p style={{ fontSize: '12px', color: '#64748b', marginTop: '4px' }}>
                Enter the URL of your A2A agent orchestrator
              </p>
            </div>

            {/* Error Display */}
            {error && (
              <div
                style={{
                  padding: '12px',
                  marginBottom: '16px',
                  display: 'flex',
                  gap: '8px',
                  alignItems: 'flex-start',
                }}
              >
                {IconoirWarningTriangle && <MotifIcon src={IconoirWarningTriangle} size={20} />}
                <div>
                  <div style={{ fontWeight: 500, marginBottom: '4px' }}>Connection Failed</div>
                  <div style={{ fontSize: '14px' }}>{error}</div>
                </div>
              </div>
            )}

            {/* Discovery Result */}
            {discoveryResult && (
              <MotifCard style={{ marginBottom: '16px' }}>
                <MotifCardBody>
                  <div style={{ marginBottom: '16px' }}>
                    <div style={{ fontWeight: 600, marginBottom: '4px', display: 'flex', alignItems: 'center', gap: '6px' }}>
                      {IconoirCheck && <MotifIcon src={IconoirCheck} size={18} />}
                      {discoveryResult.agentInfo.name}
                    </div>
                    <div style={{ fontSize: '14px' }}>{discoveryResult.agentInfo.description}</div>
                  </div>

                  {/* Agent Details */}
                  <div style={{ fontSize: '12px', display: 'grid', gap: '8px' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                      <span>URL:</span>
                      <span style={{ fontWeight: 500 }}>{discoveryResult.agentInfo.url}</span>
                    </div>
                    <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                      <span>Protocol:</span>
                      <span style={{ fontWeight: 500 }}>{discoveryResult.agentInfo.protocol}</span>
                    </div>
                    <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                      <span>AG-UI Support:</span>
                      <span style={{ fontWeight: 500, display: 'flex', alignItems: 'center', gap: '4px' }}>
                        {discoveryResult.supportsAgUi ? (
                          IconoirCheck ? <><MotifIcon src={IconoirCheck} size={14} /> Yes</> : '✓ Yes'
                        ) : (
                          IconoirWarningTriangle ? <><MotifIcon src={IconoirWarningTriangle} size={14} /> No</> : '⚠ No'
                        )}
                      </span>
                    </div>
                  </div>

                  {/* Capabilities */}
                  {discoveryResult.agentInfo.capabilities && discoveryResult.agentInfo.capabilities.length > 0 && (
                    <div style={{ marginTop: '12px', paddingTop: '12px' }}>
                      <div style={{ fontSize: '12px', fontWeight: 500, marginBottom: '8px' }}>Capabilities:</div>
                      <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px' }}>
                        {discoveryResult.agentInfo.capabilities.map((cap, idx) => (
                          <span
                            key={idx}
                            style={{
                              fontSize: '11px',
                              padding: '4px 8px',
                            }}
                          >
                            {cap}
                          </span>
                        ))}
                      </div>
                    </div>
                  )}
                </MotifCardBody>
              </MotifCard>
            )}
          </>
        ) : (
          /* Connected State */
          <MotifCard>
            <MotifCardBody>
              <div style={{ marginBottom: '16px' }}>
                <div style={{ fontWeight: 600, marginBottom: '4px', display: 'flex', alignItems: 'center', gap: '6px' }}>
                  {IconoirCheck && <MotifIcon src={IconoirCheck} size={18} />}
                  Connected
                </div>
                <div style={{ fontSize: '14px' }}>
                  {connectedAgent?.agentInfo?.name || 'Agent'}
                </div>
              </div>
              
              {connectedAgent && (
                <div style={{ fontSize: '12px', display: 'grid', gap: '8px' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                    <span>Endpoint:</span>
                    <span style={{ fontWeight: 500 }}>{connectedAgent.endpoint}</span>
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                    <span>Protocol:</span>
                    <span style={{ fontWeight: 500 }}>
                      {connectedAgent.agentInfo?.protocol || 'A2A'}
                    </span>
                  </div>
                </div>
              )}
            </MotifCardBody>
          </MotifCard>
        )}
      </MotifDialogBody>

      <MotifDialogFooter>
        {!isConnected ? (
          <>
            <MotifButton variant="ghost" onClick={onClose}>
              Cancel
            </MotifButton>
            {!discoveryResult ? (
              <MotifButton
                variant="primary"
                onClick={handleDiscover}
                disabled={!endpoint.trim() || connecting}
              >
                {connecting ? (
                  IconoirTimer ? <><MotifIcon src={IconoirTimer} size={16} /> Discovering...</> : '⏳ Discovering...'
                ) : (
                  IconoirSearch ? <><MotifIcon src={IconoirSearch} size={16} /> Discover Agent</> : '🔍 Discover Agent'
                )}
              </MotifButton>
            ) : (
              <MotifButton
                variant="primary"
                onClick={handleConnect}
                disabled={connecting}
              >
                {connecting ? (
                  IconoirTimer ? <><MotifIcon src={IconoirTimer} size={16} /> Connecting...</> : '⏳ Connecting...'
                ) : (
                  IconoirPlugType ? <><MotifIcon src={IconoirPlugType} size={16} /> Connect</> : '🔌 Connect'
                )}
              </MotifButton>
            )}
          </>
        ) : (
          <>
            <MotifButton variant="ghost" onClick={onClose}>
              Close
            </MotifButton>
            <MotifButton variant="secondary" onClick={handleDisconnect}>
              Disconnect
            </MotifButton>
          </>
        )}
      </MotifDialogFooter>

      {/* Spinner animation */}
      <style>{`
        @keyframes spin {
          from { transform: rotate(0deg); }
          to { transform: rotate(360deg); }
        }
      `}</style>
    </MotifDialog>
  );
};

export default AgentConnectionDialog;
