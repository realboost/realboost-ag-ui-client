import React, { useState } from 'react';
import {
  MotifCard,
  MotifButton,
  MotifSelect,
  MotifSelectOption,
} from '@ey-xd/motif-wc-react';

/**
 * Detail Panel Component - Right Side
 * Shows web components examples and details
 */
function DetailPanel() {
  const [selectedComponent, setSelectedComponent] = useState('card');

  const components = [
    { value: 'card', label: 'Card Component' },
    { value: 'button', label: 'Button Component' },
    { value: 'input', label: 'Input Component' },
    { value: 'select', label: 'Select Component' },
  ];

  const renderComponentExample = () => {
    switch (selectedComponent) {
      case 'card':
        return (
          <div className="motif-row" style={{ marginTop: '1rem' }}>
            <div className="motif-col-12 motif-col-md-6">
              <MotifCard>
                <div slot="header">
                  <h4>Example Card 1</h4>
                </div>
                <div slot="body">
                  <p>This is a Motif card component with a header and body.</p>
                  <MotifButton variant="primary" size="sm">Action</MotifButton>
                </div>
              </MotifCard>
            </div>
            <div className="motif-col-12 motif-col-md-6">
              <MotifCard>
                <div slot="header">
                  <h4>Example Card 2</h4>
                </div>
                <div slot="body">
                  <p>Cards can contain any content including buttons, text, and more.</p>
                  <MotifButton variant="secondary" size="sm">Learn More</MotifButton>
                </div>
              </MotifCard>
            </div>
          </div>
        );

      case 'button':
        return (
          <div style={{ marginTop: '1rem' }}>
            <MotifCard>
              <div slot="header">
                <h4>Button Variants</h4>
              </div>
              <div slot="body">
                <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap', marginBottom: '1rem' }}>
                  <MotifButton variant="primary">Primary</MotifButton>
                  <MotifButton variant="secondary">Secondary</MotifButton>
                  <MotifButton variant="tertiary">Tertiary</MotifButton>
                  <MotifButton variant="ghost">Ghost</MotifButton>
                </div>
                <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
                  <MotifButton variant="primary" size="sm">Small</MotifButton>
                  <MotifButton variant="primary" size="md">Medium</MotifButton>
                  <MotifButton variant="primary" size="lg">Large</MotifButton>
                </div>
              </div>
            </MotifCard>
          </div>
        );

      case 'input':
        return (
          <div style={{ marginTop: '1rem' }}>
            <MotifCard>
              <div slot="header">
                <h4>Input Examples</h4>
              </div>
              <div slot="body">
                <div style={{ marginBottom: '1rem' }}>
                  <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: 500 }}>
                    Text Input
                  </label>
                  <MotifInput type="text" placeholder="Enter text..." />
                </div>
                <div style={{ marginBottom: '1rem' }}>
                  <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: 500 }}>
                    Email Input
                  </label>
                  <MotifInput type="email" placeholder="Enter email..." />
                </div>
                <div>
                  <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: 500 }}>
                    Password Input
                  </label>
                  <MotifInput type="password" placeholder="Enter password..." />
                </div>
              </div>
            </MotifCard>
          </div>
        );

      case 'select':
        return (
          <div style={{ marginTop: '1rem' }}>
            <MotifCard>
              <div slot="header">
                <h4>Select Dropdown</h4>
              </div>
              <div slot="body">
                <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: 500 }}>
                  Choose an option
                </label>
                <MotifSelect placeholder="Select an option...">
                  <MotifSelectOption value="option1">Option 1</MotifSelectOption>
                  <MotifSelectOption value="option2">Option 2</MotifSelectOption>
                  <MotifSelectOption value="option3">Option 3</MotifSelectOption>
                  <MotifSelectOption value="option4">Option 4</MotifSelectOption>
                </MotifSelect>
              </div>
            </MotifCard>
          </div>
        );

      default:
        return null;
    }
  };

  return (
    <div className="detail-panel" style={{ height: '100%', overflowY: 'auto' }}>
      <div className="motif-container">
        <div className="motif-row">
          <div className="motif-col-12">
            <h2 className="motif-display-5-light" style={{ marginBottom: '1rem' }}>
              Motif Web Components
            </h2>
            <p style={{ marginBottom: '1.5rem', color: 'var(--motif-color-text-secondary, #666)' }}>
              Explore different Motif components and see them in action
            </p>

            {/* Component Selector */}
            <div style={{ marginBottom: '1.5rem' }}>
              <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: 500 }}>
                Select Component to View
              </label>
              <MotifSelect 
                value={selectedComponent}
                onChange={(e) => setSelectedComponent(e.detail?.value || e.target?.value)}
              >
                {components.map((comp) => (
                  <MotifSelectOption key={comp.value} value={comp.value}>
                    {comp.label}
                  </MotifSelectOption>
                ))}
              </MotifSelect>
            </div>

            {/* Component Examples */}
            {renderComponentExample()}

            {/* Info Section */}
            <div style={{ marginTop: '2rem' }}>
              <MotifCard>
                <div slot="header">
                  <h4>About This View</h4>
                </div>
                <div slot="body">
                  <p style={{ marginBottom: '0.5rem' }}>
                    This is a two-column layout using Motif components:
                  </p>
                  <ul style={{ paddingLeft: '1.5rem', marginBottom: 0 }}>
                    <li><strong>Left:</strong> Chat interface using MotifCard, MotifInput, and MotifButton</li>
                    <li><strong>Right:</strong> Component showcase with interactive examples</li>
                    <li><strong>Header:</strong> Motif header with theme toggle and navigation</li>
                    <li><strong>Sidebar:</strong> Navigation menu (can be hidden/shown)</li>
                  </ul>
                </div>
              </MotifCard>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default DetailPanel;
