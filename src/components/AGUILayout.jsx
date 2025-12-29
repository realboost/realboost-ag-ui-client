import React from 'react';
import SimpleHeader from './SimpleHeader';

/**
 * AG-UI Layout Component
 * Header only (no sidebar or footer)
 * Full-width content area for chat + widgets
 */
function AGUILayout({ children }) {
  return (
    <div className="agui-layout">
      <SimpleHeader />
      <main className="agui-layout__main" style={{ 
        paddingTop: '64px', // Header height - using padding instead of margin
        height: '100vh',
        overflow: 'hidden'
      }}>
        {children}
      </main>
    </div>
  );
}

export default AGUILayout;
