import React from 'react';
import '../src/style/index.scss';
import AGUILayout from './components/AGUILayout';
import AGUIMainContent from './components/AGUIMainContent';

/**
 * AG-UI Application with Motif Design
 * Header only layout with chat (left) and widgets (right)
 */
function StarterKitDemo() {
  return (
    <AGUILayout>
      <AGUIMainContent />
    </AGUILayout>
  );
}

export default StarterKitDemo;
