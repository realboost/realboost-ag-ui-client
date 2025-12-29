import React from 'react';
import {
  MotifCard,
  MotifCardHeader,
  MotifCardBody,
  MotifButton,
  MotifIcon,
  IconoirChart,
  IconoirFlash,
  IconoirClipboard,
  IconoirCheck,
  IconoirXmark,
  IconoirFlask,
  IconoirLink,
} from './MotifWrapper';
import { WidgetRenderer } from '../widgets';

/**
 * Widget Display Area Component using Motif Design System
 * 
 * Features:
 * - Widget content display
 * - Empty state with suggestions
 * - Widget header with copy JSON button
 * - Connection status bar
 */
export const WidgetDisplay = ({
  widget = null,
  onClearWidget,
  onSelectWidget,
  suggestions = [],
  loading = false,
  isConnected = false,
  connectedAgentName = null,
  mockModeEnabled = false,
  agentStatuses = [],
}) => {
  const [copied, setCopied] = React.useState(false);

  const copyWidgetJson = () => {
    if (!widget) return;

    const systemPromptJson = {
      instruction: "To render this widget via AG-UI protocol, emit a STATE_SNAPSHOT event with the following structure:",
      widget: widget,
      example_event: {
        type: "STATE_SNAPSHOT",
        state: {
          widget: widget
        },
        timestamp: new Date().toISOString()
      }
    };

    const jsonStr = JSON.stringify(systemPromptJson, null, 2);
    navigator.clipboard.writeText(jsonStr).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    });
  };

  return (
    <div style={{ flex: 1, display: 'flex', flexDirection: 'column', height: '100%', overflow: 'hidden' }}>
      {/* Status Bar */}
      {(isConnected || mockModeEnabled) && (
        <div
          style={{
            padding: '8px 16px',
            borderBottom: '1px solid rgba(99, 102, 241, 0.1)',
            background: 'rgba(15, 23, 42, 0.5)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            {mockModeEnabled ? (
              <>
                <div
                  style={{
                    width: '8px',
                    height: '8px',
                    borderRadius: '50%',
                    background: '#f59e0b',
                    animation: 'pulse 2s ease-in-out infinite',
                  }}
                />
                <span style={{ fontSize: '12px', color: '#94a3b8' }}>
                  <span style={{ color: '#f59e0b', fontWeight: 500 }}>Mock Mode</span> - Using local widget generators
                </span>
              </>
            ) : (
              <>
                <div
                  style={{
                    width: '8px',
                    height: '8px',
                    borderRadius: '50%',
                    background: '#10b981',
                    animation: 'pulse 2s ease-in-out infinite',
                  }}
                />
                <span style={{ fontSize: '12px', color: '#94a3b8' }}>
                  Connected to <span style={{ color: '#10b981', fontWeight: 500 }}>{connectedAgentName}</span>
                </span>
              </>
            )}
          </div>
          {!mockModeEnabled && agentStatuses.length > 0 && (
            <span style={{ fontSize: '10px', color: '#64748b' }}>
              {agentStatuses[agentStatuses.length - 1]?.message}
            </span>
          )}
        </div>
      )}

      {/* Widget Display Area */}
      <div style={{ flex: 1, overflowY: 'auto', padding: '24px' }}>
        {!widget ? (
          <div
            style={{
              height: '100%',
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <div style={{ marginBottom: '20px' }}>
              {IconoirChart ? (
                <MotifIcon src={IconoirChart} size={64} />
              ) : (
                <span style={{ fontSize: '64px' }}>📊</span>
              )}
            </div>
            <h3 style={{ fontWeight: 500, marginBottom: '4px' }}>Widget Display</h3>
            <p style={{ fontSize: '14px', textAlign: 'center', maxWidth: '400px', marginBottom: '24px' }}>
              {mockModeEnabled
                ? 'Mock mode enabled - click a widget below to test'
                : isConnected
                  ? 'Send a message to the connected agent to see responses'
                  : 'Click a widget below or ask a question in the chat'}
            </p>

            {/* Widget selection grid */}
            <div style={{ width: '100%', maxWidth: '560px' }}>
              <p
                style={{
                  fontSize: '12px',
                  textTransform: 'uppercase',
                  letterSpacing: '0.05em',
                  marginBottom: '12px',
                  textAlign: 'center',
                }}
              >
                Available Widgets
              </p>
              <div
                style={{
                  display: 'grid',
                  gridTemplateColumns: 'repeat(4, 1fr)',
                  gap: '12px',
                }}
              >
                {suggestions.map((s, i) => (
                  <MotifButton
                    key={i}
                    variant="secondary"
                    onClick={() => onSelectWidget(s.query)}
                    disabled={loading}
                    style={{
                      display: 'flex',
                      flexDirection: 'column',
                      alignItems: 'center',
                      gap: '8px',
                      padding: '16px',
                      height: 'auto',
                    }}
                  >
                    <span style={{ fontSize: '28px' }}>{s.emoji}</span>
                    <span style={{ fontSize: '12px', fontWeight: 500 }}>{s.label}</span>
                  </MotifButton>
                ))}
              </div>
            </div>
          </div>
        ) : (
          <div>
            {/* Widget Card */}
            <MotifCard>
              <MotifCardHeader>
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                  <span style={{ fontSize: '12px', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.05em', display: 'flex', alignItems: 'center', gap: '6px' }}>
                    {IconoirFlash ? <MotifIcon src={IconoirFlash} size={14} /> : '⚡'}
                    {widget.type} Widget
                  </span>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                    {/* Copy JSON button */}
                    <MotifButton
                      variant={copied ? 'secondary' : 'primary'}
                      size="sm"
                      onClick={copyWidgetJson}
                      title="Copy widget JSON for system prompts"
                    >
                      {copied ? (
                        IconoirCheck ? <><MotifIcon src={IconoirCheck} size={14} /> Copied!</> : '✓ Copied!'
                      ) : (
                        IconoirClipboard ? <><MotifIcon src={IconoirClipboard} size={14} /> Copy JSON</> : '📋 Copy JSON'
                      )}
                    </MotifButton>
                    {/* Close button */}
                    <MotifButton
                      variant="ghost"
                      size="sm"
                      onClick={onClearWidget}
                    >
                      {IconoirXmark ? <MotifIcon src={IconoirXmark} size={16} /> : '✕'}
                    </MotifButton>
                  </div>
                </div>
              </MotifCardHeader>
              <MotifCardBody>
                <WidgetRenderer widget={widget} />
              </MotifCardBody>
            </MotifCard>
          </div>
        )}
      </div>

      {/* Pulse animation */}
      <style>{`
        @keyframes pulse {
          0%, 100% { opacity: 1; }
          50% { opacity: 0.5; }
        }
      `}</style>
    </div>
  );
};

export default WidgetDisplay;
