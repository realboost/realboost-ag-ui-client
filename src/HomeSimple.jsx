import React from 'react';

/**
 * Simple Home Page using Motif Web Components
 * Based on fabric-starterkit-motif-wc patterns
 */
function HomeSimple() {
  return (
    <div className="home-simple">
      {/* Motif Header */}
      <motif-header 
        app-header-name="AG-UI Starter"
        app-header-title="AG-UI + Motif Demo"
        fixed="true"
      >
        {/* Left side - Logo */}
        <div slot="leftComponents">
          <motif-header-logo>
            <a href="/" aria-label="Home">
              <img src="/EY_logo.png" alt="EY Logo" style={{ height: '32px' }} />
            </a>
          </motif-header-logo>
        </div>

        {/* Right side - User avatar */}
        <div slot="rightComponents">
          <motif-avatar
            user-name="Demo User"
            variant="initials"
            size="sm"
          />
        </div>
      </motif-header>

      {/* Main Content */}
      <main style={{ padding: '2rem', maxWidth: '1200px', margin: '0 auto' }}>
        <h1 style={{ marginBottom: '1rem' }}>Welcome to AG-UI + Motif</h1>
        <p style={{ marginBottom: '2rem', color: '#666' }}>
          This is a simple page using Motif web components directly.
        </p>

        {/* Card Grid */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '1.5rem', marginBottom: '2rem' }}>
          {/* Card 1 */}
          <motif-card>
            <div slot="header">
              <h3>Getting Started</h3>
            </div>
            <div slot="body">
              <p>This page demonstrates basic Motif web components in React.</p>
              <motif-button variant="primary" size="sm" style={{ marginTop: '1rem' }}>
                Learn More
              </motif-button>
            </div>
          </motif-card>

          {/* Card 2 */}
          <motif-card>
            <div slot="header">
              <h3>Components</h3>
            </div>
            <div slot="body">
              <p>Motif provides buttons, cards, inputs, and more.</p>
              <motif-button variant="secondary" size="sm" style={{ marginTop: '1rem' }}>
                View Components
              </motif-button>
            </div>
          </motif-card>

          {/* Card 3 */}
          <motif-card>
            <div slot="header">
              <h3>Documentation</h3>
            </div>
            <div slot="body">
              <p>Learn how to use the Motif Design System.</p>
              <motif-button variant="tertiary" size="sm" style={{ marginTop: '1rem' }}>
                Read Docs
              </motif-button>
            </div>
          </motif-card>
        </div>

        {/* Form Example */}
        <motif-card style={{ marginBottom: '2rem' }}>
          <div slot="header">
            <h3>Try Motif Input</h3>
          </div>
          <div slot="body">
            <div style={{ marginBottom: '1rem' }}>
              <label style={{ display: 'block', marginBottom: '0.5rem' }}>Name:</label>
              <motif-input
                type="text"
                placeholder="Enter your name"
                style={{ width: '100%' }}
              />
            </div>
            <div style={{ marginBottom: '1rem' }}>
              <label style={{ display: 'block', marginBottom: '0.5rem' }}>Email:</label>
              <motif-input
                type="email"
                placeholder="Enter your email"
                style={{ width: '100%' }}
              />
            </div>
            <motif-button variant="primary">
              Submit
            </motif-button>
          </div>
        </motif-card>

        {/* Navigation Links */}
        <div style={{ display: 'flex', gap: '1rem', marginTop: '2rem' }}>
          <motif-button variant="ghost" onClick={() => window.location.href = '/'}>
            ← Back to AG-UI App
          </motif-button>
        </div>
      </main>
    </div>
  );
}

export default HomeSimple;
