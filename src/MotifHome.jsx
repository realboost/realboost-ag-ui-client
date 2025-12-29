import React, { useState, useEffect } from 'react';
import {
  MotifHeader,
  MotifHeaderLogo,
  MotifAvatar,
  MotifToggleSwitch,
  MotifButton,
  MotifCard,
  MotifInput,
  MotifSelect,
  MotifSelectOption,
} from '@ey-xd/motif-wc-react';
import { IconoirMail, IconoirUser } from '@ey-xd/motif-icon';

/**
 * Motif Home Page
 * Based on fabric-starterkit-motif-wc-react
 * Using proper @ey-xd/motif-wc-react components
 */
function MotifHome() {
  const [isDarkMode, setIsDarkMode] = useState(false);
  const [email, setEmail] = useState('');
  const [name, setName] = useState('');
  const [submitted, setSubmitted] = useState(false);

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
    setIsDarkMode(prev => !prev);
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    setSubmitted(true);
    setTimeout(() => {
      setSubmitted(false);
      setEmail('');
      setName('');
    }, 3000);
  };

  return (
    <div className="motif-home">
      {/* Header */}
      <MotifHeader
        appHeaderName="AG-UI + Motif Starter"
        appHeaderTitle="AG-UI + Motif Starter"
        fixed={true}
      >
        <div slot="leftComponents">
          <MotifHeaderLogo>
            <a aria-label="Home" href="/">
              <img src="/EY_logo.png" alt="EY Logo" style={{ height: '32px' }} />
            </a>
          </MotifHeaderLogo>
        </div>

        <div 
          slot="rightComponents"
          style={{
            alignItems: 'center',
            display: 'flex',
            gap: '12px',
          }}
        >
          <MotifToggleSwitch
            id="theme-toggle"
            labelOff="Light"
            labelOn="Dark"
            onToggleChange={toggleTheme}
          />
          <MotifAvatar
            userName="Demo User"
            variant="initials"
            size="md"
            status="online"
          />
        </div>
      </MotifHeader>

      {/* Main Content */}
      <main style={{ padding: '2rem', maxWidth: '1200px', margin: '80px auto 0' }}>
        <div className="motif-container">
          <div className="motif-row">
            <div className="motif-col-12">
              <h1 className="motif-display-4-light" style={{ marginBottom: '1rem' }}>
                Welcome to AG-UI + Motif
              </h1>
              <p style={{ marginBottom: '2rem', fontSize: '1.125rem', color: 'var(--motif-color-text-secondary, #666)' }}>
                This page uses the official Motif React components from <code>@ey-xd/motif-wc-react</code>
              </p>
            </div>
          </div>

          {/* Card Grid */}
          <div className="motif-row" style={{ marginBottom: '2rem' }}>
            <div className="motif-col-12 motif-col-md-4">
              <MotifCard>
                <div slot="header">
                  <h3>Getting Started</h3>
                </div>
                <div slot="body">
                  <p>This page demonstrates proper Motif React components from the official starter kit.</p>
                  <MotifButton variant="primary" size="sm" style={{ marginTop: '1rem' }}>
                    Learn More
                  </MotifButton>
                </div>
              </MotifCard>
            </div>

            <div className="motif-col-12 motif-col-md-4">
              <MotifCard>
                <div slot="header">
                  <h3>Components</h3>
                </div>
                <div slot="body">
                  <p>Using React wrappers for Motif web components with proper TypeScript support.</p>
                  <MotifButton variant="secondary" size="sm" style={{ marginTop: '1rem' }}>
                    View Components
                  </MotifButton>
                </div>
              </MotifCard>
            </div>

            <div className="motif-col-12 motif-col-md-4">
              <MotifCard>
                <div slot="header">
                  <h3>Documentation</h3>
                </div>
                <div slot="body">
                  <p>Based on fabric-starterkit-motif-wc-react patterns and best practices.</p>
                  <MotifButton variant="tertiary" size="sm" style={{ marginTop: '1rem' }}>
                    Read Docs
                  </MotifButton>
                </div>
              </MotifCard>
            </div>
          </div>

          {/* Form Example */}
          <div className="motif-row">
            <div className="motif-col-12 motif-col-md-8">
              <MotifCard>
                <div slot="header">
                  <h3>Contact Form</h3>
                </div>
                <div slot="body">
                  {submitted ? (
                    <div style={{ 
                      padding: '1.5rem', 
                      backgroundColor: 'var(--motif-color-success-light, #d4edda)',
                      borderRadius: '8px',
                      color: 'var(--motif-color-success-dark, #155724)'
                    }}>
                      <p style={{ margin: 0, fontWeight: 500 }}>✓ Form submitted successfully!</p>
                    </div>
                  ) : (
                    <form onSubmit={handleSubmit}>
                      <div style={{ marginBottom: '1.5rem' }}>
                        <label htmlFor="name-input" style={{ 
                          display: 'block', 
                          marginBottom: '0.5rem',
                          fontWeight: 500
                        }}>
                          Name
                        </label>
                        <MotifInput
                          id="name-input"
                          type="text"
                          placeholder="Enter your name"
                          value={name}
                          onInput={(e) => setName(e.target.value)}
                          required
                        />
                      </div>

                      <div style={{ marginBottom: '1.5rem' }}>
                        <label htmlFor="email-input" style={{ 
                          display: 'block', 
                          marginBottom: '0.5rem',
                          fontWeight: 500
                        }}>
                          Email
                        </label>
                        <MotifInput
                          id="email-input"
                          type="email"
                          placeholder="Enter your email"
                          value={email}
                          onInput={(e) => setEmail(e.target.value)}
                          required
                        />
                      </div>

                      <MotifButton variant="primary" type="submit">
                        Submit
                      </MotifButton>
                    </form>
                  )}
                </div>
              </MotifCard>
            </div>

            <div className="motif-col-12 motif-col-md-4">
              <MotifCard>
                <div slot="header">
                  <h3>Navigation</h3>
                </div>
                <div slot="body">
                  <p style={{ marginBottom: '1rem' }}>Switch between different views:</p>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                    <MotifButton 
                      variant="ghost" 
                      onClick={() => window.location.href = '/'}
                      style={{ justifyContent: 'flex-start' }}
                    >
                      ← Full AG-UI App
                    </MotifButton>
                    <MotifButton 
                      variant="ghost" 
                      onClick={() => window.location.href = '/simple'}
                      style={{ justifyContent: 'flex-start' }}
                    >
                      → Simple Demo
                    </MotifButton>
                  </div>
                </div>
              </MotifCard>
            </div>
          </div>

          {/* Info Section */}
          <div className="motif-row" style={{ marginTop: '2rem' }}>
            <div className="motif-col-12">
              <div style={{ 
                padding: '1.5rem', 
                backgroundColor: 'var(--motif-color-info-light, #d1ecf1)',
                borderRadius: '8px',
                borderLeft: '4px solid var(--motif-color-info, #0c5460)'
              }}>
                <h4 style={{ marginTop: 0 }}>About This Page</h4>
                <ul style={{ marginBottom: 0, paddingLeft: '1.5rem' }}>
                  <li>Uses <code>@ey-xd/motif-wc-react</code> - Official Motif React wrappers</li>
                  <li>Based on <code>fabric-starterkit-motif-wc-react</code> patterns</li>
                  <li>Supports light/dark theme switching</li>
                  <li>Responsive grid layout with Motif classes</li>
                  <li>Type-safe components with proper event handling</li>
                </ul>
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}

export default MotifHome;
