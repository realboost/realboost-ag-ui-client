/**
 * Motif Component Wrapper
 * 
 * React wrappers for Motif Web Components
 * Based on fabric-starterkit-motif-wc patterns
 */

import React from 'react';

// Simple icon components (emoji fallbacks for now - Motif icons are web components)
export const IconoirRobot = () => <span>🤖</span>;
export const IconoirUser = () => <span>👤</span>;
export const IconoirTimer = () => <span>⏱️</span>;
export const IconoirChart = () => <span>📊</span>;
export const IconoirFlash = () => <span>⚡</span>;
export const IconoirClipboard = () => <span>📋</span>;
export const IconoirCheck = () => <span>✓</span>;
export const IconoirXmark = () => <span>✕</span>;
export const IconoirPlugType = () => <span>🔌</span>;
export const IconoirWarningTriangle = () => <span>⚠️</span>;
export const IconoirSearch = () => <span>🔍</span>;
export const IconoirFlask = () => <span>🧪</span>;
export const IconoirLink = () => <span>🔗</span>;
export const IconoirSend = () => <span>📤</span>;
export const IconoirSunLight = () => <span>☀️</span>;
export const IconoirMoonSat = () => <span>🌙</span>;

// Motif is always available
export const isMotifAvailable = () => true;

// React wrappers for Motif web components
export const MotifHeader = ({ children, appHeaderName, appHeaderTitle, fixed, ...props }) => (
  <motif-header 
    app-header-name={appHeaderName}
    app-header-title={appHeaderTitle}
    fixed={fixed ? 'true' : 'false'}
    {...props}
  >
    {children}
  </motif-header>
);

export const MotifHeaderLogo = ({ children, ...props }) => (
  <motif-header-logo {...props}>{children}</motif-header-logo>
);

export const MotifButton = ({ children, variant = 'primary', size = 'md', onClick, disabled, type, ...props }) => (
  <motif-button
    variant={variant}
    size={size}
    disabled={disabled ? 'true' : 'false'}
    type={type}
    onClick={onClick}
    {...props}
  >
    {children}
  </motif-button>
);

export const MotifCard = ({ children, ...props }) => (
  <motif-card {...props}>{children}</motif-card>
);

export const MotifCardHeader = ({ children, ...props }) => (
  <motif-card-header {...props}>{children}</motif-card-header>
);

export const MotifCardBody = ({ children, ...props }) => (
  <motif-card-body {...props}>{children}</motif-card-body>
);

export const MotifCardFooter = ({ children, ...props }) => (
  <motif-card-footer {...props}>{children}</motif-card-footer>
);

export const MotifInput = ({ value, onChange, ...props }) => (
  <motif-input 
    value={value}
    onInput={(e) => onChange && onChange(e)}
    {...props}
  />
);

export const MotifAvatar = ({ src, userName, size = 'md', variant = 'initials', status, ...props }) => (
  <motif-avatar
    src={src}
    user-name={userName}
    size={size}
    variant={variant}
    status={status}
    {...props}
  />
);

export const MotifIcon = ({ src, children, size = 24, ...props }) => {
  if (children) {
    return <span style={{ fontSize: size }} {...props}>{children}</span>;
  }
  if (typeof src === 'string') {
    return <img src={src} alt="" width={size} height={size} {...props} />;
  }
  // Render React icon component
  if (src && typeof src === 'function') {
    const IconComponent = src;
    return <IconComponent width={size} height={size} {...props} />;
  }
  return <span {...props}>{src}</span>;
};

export const MotifToggleSwitch = ({ 
  labelOn = 'On', 
  labelOff = 'Off',
  onToggleChange,
  checked,
  id,
  ...props 
}) => (
  <motif-toggle-switch
    id={id}
    label-on={labelOn}
    label-off={labelOff}
    checked={checked ? 'true' : 'false'}
    onToggleChange={onToggleChange}
    {...props}
  />
);

export const MotifDropdown = ({ children, ...props }) => (
  <div className="motif-dropdown-fallback" {...props}>{children}</div>
);

export const MotifDropdownTrigger = ({ children }) => (
  <div className="motif-dropdown-trigger">{children}</div>
);

export const MotifDropdownContent = ({ children }) => (
  <div className="motif-dropdown-content">{children}</div>
);

export const MotifDropdownItem = ({ children, onClick, ...props }) => (
  <button className="motif-dropdown-item" onClick={onClick} {...props}>{children}</button>
);

export const MotifDropdownSeparator = () => (
  <hr className="motif-dropdown-separator" />
);

export const MotifDialog = ({ open, onClose, children, ...props }) => {
  if (!open) return null;
  
  return (
    <motif-dialog open={open ? 'true' : 'false'} onClose={onClose} {...props}>
      {children}
    </motif-dialog>
  );
};

export const MotifDialogHeader = ({ children, ...props }) => (
  <motif-dialog-header {...props}>{children}</motif-dialog-header>
);

export const MotifDialogBody = ({ children, ...props }) => (
  <motif-dialog-body {...props}>{children}</motif-dialog-body>
);

export const MotifDialogFooter = ({ children, ...props }) => (
  <motif-dialog-footer {...props}>{children}</motif-dialog-footer>
);

export default {
  isMotifAvailable,
  MotifHeader,
  MotifHeaderLogo,
  MotifButton,
  MotifCard,
  MotifCardHeader,
  MotifCardBody,
  MotifCardFooter,
  MotifInput,
  MotifAvatar,
  MotifIcon,
  MotifToggleSwitch,
  MotifDropdown,
  MotifDropdownTrigger,
  MotifDropdownContent,
  MotifDropdownItem,
  MotifDropdownSeparator,
  MotifDialog,
  MotifDialogHeader,
  MotifDialogBody,
  MotifDialogFooter,
};
