import React, { useState, useEffect } from 'react';
import {
  MotifHeader,
  MotifHeaderLogo,
  MotifIcon,
  MotifAvatar,
  MotifToggleSwitch,
  MotifDropdown,
  MotifDropdownTrigger,
  MotifDropdownContent,
  MotifDropdownItem,
  MotifDropdownSeparator,
  MotifButton,
  isMotifAvailable,
  IconoirSunLight,
  IconoirMoonSat,
} from './MotifWrapper';

/**
 * Application Header Component using Motif Design System
 * 
 * Features:
 * - EY branding
 * - Dark/Light theme toggle
 * - Event log toggle
 * - Agent connection button
 * - Mock mode toggle
 * - User avatar
 */
export const Header = ({
  onToggleEventLog,
  onToggleConnectionPanel,
  onToggleMockMode,
  eventCount = 0,
  isConnected = false,
  connectedAgentName = null,
  mockModeEnabled = false,
}) => {
  const [isDarkMode, setIsDarkMode] = useState(true); // Default to dark mode

  useEffect(() => {
    const body = document.body;
    if (isDarkMode) {
      body.setAttribute('motif-theme', 'dark');
    } else {
      body.setAttribute('motif-theme', 'light');
    }
  }, [isDarkMode]);

  const toggleTheme = () => {
    setIsDarkMode((prev) => !prev);
  };

  return (
    <MotifHeader
      appHeaderName="EY.ai AG-UI + A2A Starterkit"
      appHeaderTitle="EY.ai AG-UI + A2A Starterkit"
      fixed={true}
    >
      {/* Left side - Logo */}
      <div slot="leftComponents">
        <MotifHeaderLogo>
          <a aria-label="EY Logo - Home" href="#">
            <MotifIcon size={40} src="/EY_logo.png" />
          </a>
        </MotifHeaderLogo>
      </div>

      {/* Right side - Controls */}
      <div slot="rightComponents" style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
        {/* Theme Toggle */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          {IconoirSunLight && <MotifIcon src={IconoirSunLight} size={16} />}
          <MotifToggleSwitch
            data-testid="theme-toggle"
            id="theme-toggle"
            labelOff="Light"
            labelOn="Dark"
            onToggleChange={toggleTheme}
            checked={isDarkMode}
          />
          {IconoirMoonSat && <MotifIcon src={IconoirMoonSat} size={16} />}
        </div>

        {/* Mock Mode Toggle */}
        <MotifButton
          variant={mockModeEnabled ? 'secondary' : 'primary'}
          size="sm"
          onClick={onToggleMockMode}
          title={mockModeEnabled ? 'Using mock widget data' : 'Click to enable mock data mode'}
        >
          {mockModeEnabled ? 'Mock On' : 'Mock Off'}
        </MotifButton>

        {/* Event Log Button */}
        <MotifButton
          variant="primary"
          size="sm"
          onClick={onToggleEventLog}
        >
          Events ({eventCount})
        </MotifButton>

        {/* Connection Button */}
        <MotifButton
          variant={isConnected ? 'secondary' : 'primary'}
          size="sm"
          onClick={onToggleConnectionPanel}
        >
          {isConnected ? connectedAgentName : 'Connect A2A'}
        </MotifButton>

        {/* Resources Dropdown */}
        <MotifDropdown>
          <MotifDropdownTrigger>
            <MotifButton variant="ghost" size="sm">
              Resources
            </MotifButton>
          </MotifDropdownTrigger>
          <MotifDropdownContent>
            <MotifDropdownItem
              onClick={() => window.open('https://docs.ag-ui.com', '_blank', 'noopener,noreferrer')}
            >
              AG-UI Documentation
            </MotifDropdownItem>
            <MotifDropdownItem
              onClick={() => window.open('https://fabric.ey.com/explore/eydx/content/53504b75-2855-4fab-a836-64b23c3a785e', '_blank', 'noopener,noreferrer')}
            >
              Motif Documentation
            </MotifDropdownItem>
            <MotifDropdownSeparator />
            <MotifDropdownItem
              onClick={() => window.open('https://github.com/ag-ui-protocol/ag-ui', '_blank', 'noopener,noreferrer')}
            >
              AG-UI GitHub
            </MotifDropdownItem>
            <MotifDropdownItem
              onClick={() => window.open('https://motif.eyfabric.ey.com/wc-react/latest/storybook/', '_blank', 'noopener,noreferrer')}
            >
              Motif Storybook
            </MotifDropdownItem>
          </MotifDropdownContent>
        </MotifDropdown>

        {/* User Avatar */}
        <MotifAvatar
          size="md"
          userName="AG-UI User"
          variant="initials"
          status="online"
        />
      </div>
    </MotifHeader>
  );
};

export default Header;
