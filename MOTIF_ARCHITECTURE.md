# Motif Architecture - AG-UI Client

This document describes the Motif-based architecture of the AG-UI client application.

## Overview

This AG-UI client has been built as a **first-class example** of how to integrate:
- **EY Motif Design System** - Enterprise-grade UI components
- **AG-UI Protocol** - Agent-User Interaction protocol for streaming AI responses
- **A2A Protocol** - Agent-to-Agent communication
- **Reusable AG-UI Handler Library** - Portable event handling for any AG-UI project

## Architecture

```
┌─────────────────────────────────────────────────────────┐
│                    AppMotif (Main)                      │
│  - Orchestrates all components                          │
│  - Manages state with AG-UI handlers                    │
│  - Connects A2A agents                                   │
└────────────┬──────────────────────────┬─────────────────┘
             │                          │
    ┌────────▼────────┐        ┌───────▼────────┐
    │  AG-UI Handler  │        │  Motif Components│
    │   Library       │        │   (UI Layer)     │
    │  (Reusable)     │        │                  │
    └─────────────────┘        └──────────────────┘
```

## Directory Structure

```
src/
├── lib/
│   └── ag-ui-handler.js          # ⭐ Reusable AG-UI event handler library
│
├── components/
│   ├── motif/                     # Motif-based components
│   │   ├── MotifWrapper.jsx      # Motif component wrapper (with fallbacks)
│   │   ├── Header.jsx             # Application header
│   │   ├── ChatArea.jsx           # Chat interface
│   │   ├── WidgetDisplay.jsx      # Widget display area
│   │   ├── AgentConnectionDialog.jsx  # A2A connection dialog
│   │   └── index.js               # Exports
│   │
│   ├── chat/                      # Chat components (reused)
│   │   ├── ChatMessage.jsx
│   │   ├── ChatInput.jsx
│   │   └── EventLog.jsx
│   │
│   └── widgets/                   # Widget renderers (reused)
│       ├── WeatherWidget.jsx
│       ├── ChartWidget.jsx
│       ├── PollWidget.jsx
│       └── ...
│
├── styles/
│   └── motif-fallback.css        # Fallback styles for Motif components
│
├── agui/                          # AG-UI protocol implementation
│   ├── types.js
│   ├── agent.js
│   ├── aguiClient.js
│   ├── a2aClient.js
│   └── a2aDiscovery.js
│
├── AppMotif.jsx                   # ⭐ Main Motif-based application
├── App.jsx                        # Original app (kept for reference)
└── main.jsx                       # Entry point
```

## Key Components

### 1. AG-UI Handler Library (`src/lib/ag-ui-handler.js`)

**Purpose**: Reusable library for handling AG-UI protocol events in any project.

**Features**:
- `AGUIEventHandler` - Main event handler class
- `MessageAccumulator` - Manages conversation history
- `WidgetStateManager` - Manages widget state
- `EventLogManager` - Logs all AG-UI events

**Usage Example**:
```javascript
import { AGUIEventHandler } from '@/lib/ag-ui-handler';

const handler = new AGUIEventHandler({
  onStreamContent: ({ fullContent }) => {
    console.log('Streaming:', fullContent);
  },
  onWidget: (widget) => {
    console.log('Widget received:', widget);
  },
  onRunFinish: () => {
    console.log('Agent finished');
  },
});

// Use with AG-UI client
const client = new AGUIClient({
  endpoint: 'http://localhost:8080',
  onEvent: handler.handleEvent,
  onStatus: handler.handleStatus,
});
```

### 2. Motif Wrapper (`src/components/motif/MotifWrapper.jsx`)

**Purpose**: Provides Motif components with automatic fallbacks when packages aren't installed.

**How it works**:
- Tries to import `@ey-xd/motif-wc-react` and `@ey-xd/motif-icon`
- If import fails, provides styled fallback components
- Allows development without Motif packages (graceful degradation)
- Seamlessly switches to real Motif when packages are installed

**Supported Components**:
- Header components: `MotifHeader`, `MotifHeaderLogo`
- Buttons: `MotifButton` (primary, secondary, ghost, text variants)
- Cards: `MotifCard`, `MotifCardHeader`, `MotifCardBody`, `MotifCardFooter`
- Forms: `MotifInput`, `MotifToggleSwitch`
- Layout: `MotifAvatar`, `MotifIcon`
- Dropdown: `MotifDropdown`, `MotifDropdownTrigger`, `MotifDropdownContent`, `MotifDropdownItem`
- Dialogs: `MotifDialog`, `MotifDialogHeader`, `MotifDialogBody`, `MotifDialogFooter`

### 3. Header Component (`src/components/motif/Header.jsx`)

**Features**:
- EY branding with logo
- Dark/Light theme toggle
- Mock mode toggle (for testing)
- Event log toggle
- A2A agent connection button
- Resources dropdown
- User avatar

**Integration**:
```jsx
<Header
  onToggleEventLog={() => setShowEventLog(!showEventLog)}
  onToggleConnectionPanel={() => setShowConnectionPanel(true)}
  onToggleMockMode={() => setUseMockData(!useMockData)}
  eventCount={events.length}
  isConnected={!!connectedAgent}
  connectedAgentName={connectedAgent?.agentInfo?.name}
  mockModeEnabled={useMockData}
/>
```

### 4. Chat Area (`src/components/motif/ChatArea.jsx`)

**Features**:
- Message list with auto-scroll
- Streaming message support
- Loading states
- Input with send button
- Suggestion chips for quick actions

**Integration**:
```jsx
<ChatArea
  messages={messages}
  streaming={streaming}
  loading={loading}
  onSend={handleSend}
  suggestions={suggestions}
  disabled={loading}
/>
```

### 5. Widget Display (`src/components/motif/WidgetDisplay.jsx`)

**Features**:
- Widget content display using Motif Cards
- Empty state with widget suggestions
- Connection status bar
- Copy widget JSON for system prompts
- Clear widget button

**Integration**:
```jsx
<WidgetDisplay
  widget={widget}
  onClearWidget={() => setWidget(null)}
  onSelectWidget={handleSend}
  suggestions={suggestions}
  loading={loading}
  isConnected={!!connectedAgent}
  connectedAgentName={connectedAgent?.agentInfo?.name}
  mockModeEnabled={useMockData}
  agentStatuses={agentStatuses}
/>
```

### 6. Agent Connection Dialog (`src/components/motif/AgentConnectionDialog.jsx`)

**Features**:
- A2A agent discovery
- Agent info display (name, description, capabilities)
- Connection status
- Disconnect capability
- Error handling

**Integration**:
```jsx
<AgentConnectionDialog
  open={showConnectionPanel}
  onClose={() => setShowConnectionPanel(false)}
  onConnect={handleAgentConnect}
  onDisconnect={handleAgentDisconnect}
  isConnected={!!connectedAgent}
  connectedAgent={connectedAgent}
/>
```

## State Management with AG-UI Handler

The app uses the AG-UI handler library for clean separation of concerns:

```javascript
// Create handlers
const messageAccumulator = useRef(new MessageAccumulator());
const widgetManager = useRef(new WidgetStateManager());
const eventLog = useRef(new EventLogManager(1000));

// Configure AG-UI event handler
const aguiHandler = useRef(
  new AGUIEventHandler({
    onStreamStart: () => setStreaming(''),
    onStreamContent: ({ fullContent }) => setStreaming(fullContent),
    onStreamEnd: ({ fullContent }) => {
      const msg = messageAccumulator.current.finishMessage();
      setMessages(messageAccumulator.current.getMessages());
      setStreaming('');
    },
    onWidget: (widgetData) => {
      widgetManager.current.setWidget(widgetData);
      setWidget(widgetData);
    },
    onRunStart: () => {
      setLoading(true);
      messageAccumulator.current.startMessage({ role: 'assistant' });
    },
    onRunFinish: () => setLoading(false),
    onRunError: (event) => {
      setLoading(false);
      console.error('Agent error:', event.error);
    },
    onEvent: (event) => {
      eventLog.current.addEvent(event);
      setEvents(eventLog.current.getEvents());
      if (event.delta) {
        messageAccumulator.current.addContent(event.delta);
      }
    },
    onStatus: (status) => {
      setAgentStatuses(prev => [...prev, status]);
    },
  })
).current;

// Use with AG-UI client
const client = new AGUIClient({
  endpoint: agentEndpoint,
  agentCard: agentCard,
  onEvent: aguiHandler.handleEvent,
  onStatus: aguiHandler.handleStatus,
});
```

## Theming

The app supports light and dark themes using Motif design tokens:

### Light Theme
```javascript
document.body.setAttribute('motif-theme', 'light');
document.body.classList.add('motif-theme-light');
```

### Dark Theme
```javascript
document.body.setAttribute('motif-theme', 'dark');
document.body.classList.add('motif-theme-dark');
```

### Design Tokens
All colors, spacing, typography, and other design tokens are defined in `src/styles/motif-fallback.css` using CSS variables:

```css
:root {
  --motif-color-primary: #2e2e38;
  --motif-color-secondary: #ffe600;
  --motif-space-md: 16px;
  --motif-font-family: 'EYInterstate', 'Inter', sans-serif;
  --motif-radius-md: 8px;
  --motif-shadow-lg: 0 10px 15px rgba(0, 0, 0, 0.1);
}

.motif-theme-dark {
  --motif-color-bg-primary: #1a1a24;
  --motif-color-text-primary: #ffffff;
}
```

## Installation & Setup

### 1. Install Dependencies

```bash
npm install
```

### 2. Configure Motif Package Access (Optional)

If you have access to EY's Motif packages:

1. Update `.npmrc` with your JFrog credentials
2. Run `npm install @ey-xd/motif-wc-react @ey-xd/motif-icon`

See `MOTIF_SETUP.md` for detailed instructions.

### 3. Start Development Server

```bash
npm run dev
```

### 4. Switch to Motif App

To use the Motif-based app, update `src/main.jsx`:

```javascript
import AppMotif from './AppMotif';

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <AppMotif />
  </React.StrictMode>
);
```

Or keep both and provide a toggle:

```javascript
const USE_MOTIF = true; // or from env variable

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    {USE_MOTIF ? <AppMotif /> : <App />}
  </React.StrictMode>
);
```

## Reusable AG-UI Handler Library

The `src/lib/ag-ui-handler.js` library can be extracted and used in other projects:

### Usage in Another Project

1. **Copy the library**:
```bash
cp src/lib/ag-ui-handler.js your-project/src/lib/
```

2. **Install AG-UI types**:
```bash
npm install @ag-ui/client @ag-ui/core
```

3. **Use in your app**:
```javascript
import { AGUIEventHandler, MessageAccumulator } from './lib/ag-ui-handler';
import { AGUIClient } from '@ag-ui/client';

const handler = new AGUIEventHandler({
  onStreamContent: ({ fullContent }) => updateUI(fullContent),
  onWidget: (widget) => renderWidget(widget),
});

const client = new AGUIClient({
  endpoint: 'http://localhost:8080',
  onEvent: handler.handleEvent,
});
```

### Benefits

- ✅ Separation of concerns (event handling vs UI)
- ✅ Framework-agnostic (works with React, Vue, vanilla JS)
- ✅ Testable (can test event handling independently)
- ✅ Reusable across multiple AG-UI projects
- ✅ Type-safe (with JSDoc comments)
- ✅ Extensible (easy to add custom handlers)

## Widget Integration

Widgets are rendered using existing widget components from `src/components/widgets/`:

```javascript
import { WidgetRenderer } from '@/components/widgets';

<MotifCard>
  <MotifCardBody>
    <WidgetRenderer widget={widget} />
  </MotifCardBody>
</MotifCard>
```

Supported widget types:
- Weather
- Line Chart
- Bar Chart  
- Pie Chart
- Poll
- Stats Dashboard
- Calendar
- Data Table

## Best Practices

### 1. Component Organization
- Keep Motif components in `src/components/motif/`
- Reuse existing widgets from `src/components/widgets/`
- Use Motif wrapper for consistent component imports

### 2. State Management
- Use AG-UI handler classes for event-driven state
- Keep UI state (React state) separate from data state (handlers)
- Use refs for handler instances to avoid re-creation

### 3. Error Handling
- Always handle AG-UI errors in `onRunError`
- Display errors to users in chat or notifications
- Log errors for debugging

### 4. Performance
- Memoize event handlers with `useCallback`
- Use `useRef` for stable references
- Limit event log size with `EventLogManager`

### 5. Accessibility
- Motif components are WCAG 2.1 compliant
- Add `aria-label` attributes where needed
- Ensure keyboard navigation works

## Testing

### Unit Tests
```bash
npm test
```

### E2E Tests
```bash
npm run test:e2e
```

### Test AG-UI Handler
```javascript
import { AGUIEventHandler } from '@/lib/ag-ui-handler';

describe('AGUIEventHandler', () => {
  it('should handle stream content', () => {
    const handler = new AGUIEventHandler({
      onStreamContent: jest.fn(),
    });
    
    handler.handleEvent({
      type: 'TEXT_MESSAGE_CONTENT',
      delta: 'Hello',
    });
    
    expect(handler.onStreamContent).toHaveBeenCalledWith({
      delta: 'Hello',
      fullContent: 'Hello',
      event: expect.any(Object),
    });
  });
});
```

## Deployment

### Build for Production
```bash
npm run build
```

### Docker
```bash
npm run docker-build
npm run docker-run
```

## Resources

- [AG-UI Documentation](https://docs.ag-ui.com)
- [Motif Documentation](https://fabric.ey.com/explore/eydx/content/53504b75-2855-4fab-a836-64b23c3a785e)
- [Motif Storybook](https://motif.eyfabric.ey.com/wc-react/latest/storybook/)
- [Figma Design Guidelines](https://www.figma.com/proto/SF5zfzPxtin2eaZMOcxPPZ/Motif-DS-(4.6)---Design-Guidelines)

## License

Copyright © EY. All rights reserved.
