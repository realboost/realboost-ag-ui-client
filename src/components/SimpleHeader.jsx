import React, { useEffect, useState } from 'react';
import { MotifHeader, MotifButton, MotifToggleSwitch, MotifAvatar } from '@ey-xd/motif-wc-react';
import { IconoirViewGrid, IconoirEyeClosed } from '@ey-xd/motif-icon';

/**
 * Simple Header Component using only Motif library components
 */
export const SimpleHeader = () => {
  const [isDarkMode, setIsDarkMode] = useState(false);
  const [showEventLog, setShowEventLog] = useState(true);

  // Theme toggle effect
  useEffect(() => {
    const body = document.body;
    if (isDarkMode) {
      body.setAttribute('motif-theme', 'dark');
      body.classList.remove('motif-theme-light');
      body.classList.add('motif-theme-dark');
    } else {
      body.setAttribute('motif-theme', 'light');
      body.classList.remove('motif-theme-dark');
      body.classList.add('motif-theme-light');
    }
  }, [isDarkMode]);

  const toggleTheme = () => {
    setIsDarkMode((prev) => !prev);
  };

  const toggleEventLog = () => {
    if (typeof window.toggleEventLog === 'function') {
      window.toggleEventLog();
      setShowEventLog(!showEventLog);
    }
  };

  // Sync with window state
  useEffect(() => {
    const checkState = () => {
      if (typeof window.eventLogVisible !== 'undefined') {
        setShowEventLog(window.eventLogVisible);
      }
    };
    const interval = setInterval(checkState, 500);
    return () => clearInterval(interval);
  }, []);

  return (
    <MotifHeader
      appHeaderName="AG-UI Client Demo"
      appHeaderTitle="AG-UI Protocol + Motif Components"
      fixed={true}
    >
      <div
        slot="rightComponents"
        style={{
          alignItems: 'center',
          display: 'flex',
          gap: '12px',
        }}
      >
        {/* Event Log Toggle */}
        <MotifButton
          variant="tertiary"
          size="sm"
          onClick={toggleEventLog}
          title={showEventLog ? 'Hide Event Log' : 'Show Event Log'}
        >
          {showEventLog ? (
            <>
              <span dangerouslySetInnerHTML={{ __html: IconoirEyeClosed({ size: '16' }) }} style={{ marginRight: '4px', display: 'inline-flex', alignItems: 'center' }} />
              Hide Events
            </>
          ) : (
            <>
              <span dangerouslySetInnerHTML={{ __html: IconoirViewGrid({ size: '16' }) }} style={{ marginRight: '4px', display: 'inline-flex', alignItems: 'center' }} />
              Show Events
            </>
          )}
        </MotifButton>

        {/* Theme Toggle */}
        <MotifToggleSwitch
          data-testid="toggle-switch-controlled"
          id="toggle-switch-controlled"
          labelOff="Light"
          labelOn="Dark"
          onToggleChange={toggleTheme}
        />

        {/* Avatar */}
        <MotifAvatar
          size="md"
          userName="User"
          variant="icon"
          status="online"
        />
      </div>
    </MotifHeader>
  );
};

export default SimpleHeader;
