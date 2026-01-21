# Quick Start Guide - Motif Version

## What's New?

This AG-UI client now includes a **production-ready Motif-based implementation** with:

### ✨ Key Features

1. **Reusable AG-UI Handler Library** (`src/lib/ag-ui-handler.js`)
   - Can be used in ANY AG-UI project
   - Framework-agnostic event handling
   - Includes message accumulator, widget manager, event logger
   - Clean separation of concerns

2. **EY Motif Design System Integration**
   - Professional EY branding
   - Consistent enterprise UX
   - Dark/Light theme support
   - WCAG 2.1 accessible

3. **Graceful Fallbacks**
   - Works WITHOUT Motif packages installed
   - Automatic fallback to styled components
   - Seamless upgrade when Motif is added

4. **Modern Component Architecture**
   - `Header` - Branding, theme toggle, connection status
   - `ChatArea` - Conversation interface
   - `WidgetDisplay` - Interactive widget rendering
   - `AgentConnectionDialog` - A2A agent discovery

## Getting Started

### 1. Install Dependencies

```bash
npm install
```

### 2. Start Development Server

```bash
npm run dev
```

### 3. Choose Your Version

Edit `src/main.jsx` to select which app to run:

#### Option A: Motif Version (New)
```javascript
import AppMotif from './AppMotif';

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <AppMotif />
  </React.StrictMode>
);
```

#### Option B: Original Version
```javascript
import App from './App';

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);
```

### 4. Optional: Install Motif Packages

If you have access to EY's Motif registry:

```bash
# Configure .npmrc with your credentials
# Then install:
npm install @ey-xd/motif-wc-react @ey-xd/motif-icon
```

See [`MOTIF_SETUP.md`](./MOTIF_SETUP.md) for detailed instructions.

**Note**: The app works perfectly WITHOUT Motif packages using fallback components!

## Using the AG-UI Handler Library in Your Project

### Step 1: Copy the Library

```bash
cp src/lib/ag-ui-handler.js your-project/src/lib/
```

### Step 2: Import and Use

```javascript
import { AGUIEventHandler, MessageAccumulator } from './lib/ag-ui-handler';
import { AGUIClient } from '@ag-ui/client';

// Create event handler
const handler = new AGUIEventHandler({
  onStreamStart: () => console.log('Stream started'),
  onStreamContent: ({ fullContent }) => {
    console.log('Content:', fullContent);
  },
  onWidget: (widget) => {
    console.log('Widget received:', widget);
  },
  onRunFinish: () => console.log('Run finished'),
});

// Create AG-UI client
const client = new AGUIClient({
  endpoint: 'http://localhost:8080',
  onEvent: handler.handleEvent,
  onStatus: handler.handleStatus,
});

// Send a message
await client.sendMessage('Show me a chart');
```

### Step 3: Use Message Accumulator

```javascript
const messageAccumulator = new MessageAccumulator();

// In your event handler
onStreamStart: (event) => {
  messageAccumulator.startMessage({ role: 'assistant' });
},
onStreamContent: ({ delta }) => {
  messageAccumulator.addContent(delta);
},
onStreamEnd: () => {
  const message = messageAccumulator.finishMessage();
  console.log('Complete message:', message);
}
```

## Features Showcase

### 1. Dark/Light Theme Toggle

The header includes a theme toggle that switches between light and dark modes using Motif design tokens.

### 2. Mock Mode

Toggle mock mode to test widget rendering without connecting to an agent:
- Click "Mock Off/On" in the header
- Then click any widget suggestion

### 3. Event Log

View all AG-UI protocol events in real-time:
- Click "Events (N)" in the header
- Resize the event log panel
- Toggle fullscreen mode

### 4. A2A Agent Connection

Connect to a real A2A agent:
- Click "Connect A2A" in the header
- Enter agent endpoint (default: `http://localhost:5015`)
- Click "Discover Agent"
- View agent capabilities
- Click "Connect"

### 5. Widget Suggestions

Test different widget types:
- 🌤 Weather - Current conditions & forecast
- 📈 Line Chart - Revenue analytics
- 📊 Bar Chart - Sales comparison
- 🥧 Pie Chart - Product breakdown
- 📋 Poll - Interactive voting
- 📉 Stats - KPI dashboard
- 📅 Calendar - Schedule view
- 📦 Table - Data table with sort/search

### 6. Copy Widget JSON

When a widget is displayed:
- Click "Copy JSON" button
- Get structured JSON for system prompts
- Includes AG-UI event format

## Architecture Highlights

### Clean Event Handling

```javascript
// Event handlers are isolated in a class
const aguiHandler = new AGUIEventHandler({
  onStreamContent: ({ fullContent }) => setStreaming(fullContent),
  onWidget: (widget) => setWidget(widget),
  // ... more handlers
});

// UI components just receive state
<ChatArea messages={messages} streaming={streaming} />
<WidgetDisplay widget={widget} />
```

### State Managers

```javascript
// Message history
const messageAccumulator = new MessageAccumulator();
messageAccumulator.addUserMessage('Hello');
const history = messageAccumulator.getFormattedHistory();

// Widget state
const widgetManager = new WidgetStateManager();
widgetManager.setWidget(widgetData);
const currentWidget = widgetManager.getWidget();

// Event logging
const eventLog = new EventLogManager(1000);
eventLog.addEvent(event);
const events = eventLog.getEvents();
```

### Motif Wrapper Pattern

```javascript
// Import from wrapper - gets real Motif or fallback
import { MotifButton, MotifCard } from '@/components/motif';

// Use like normal components
<MotifButton variant="primary">Click me</MotifButton>
<MotifCard>
  <MotifCardBody>Content</MotifCardBody>
</MotifCard>
```

## Project Structure

```
src/
├── lib/
│   └── ag-ui-handler.js          # ⭐ Reusable AG-UI library
│
├── components/
│   ├── motif/                     # ⭐ Motif components
│   │   ├── MotifWrapper.jsx
│   │   ├── Header.jsx
│   │   ├── ChatArea.jsx
│   │   ├── WidgetDisplay.jsx
│   │   └── AgentConnectionDialog.jsx
│   │
│   ├── chat/                      # Original chat components
│   └── widgets/                   # Widget renderers
│
├── styles/
│   └── motif-fallback.css        # Fallback styles
│
├── agui/                          # AG-UI protocol
│
├── AppMotif.jsx                   # ⭐ New Motif app
└── App.jsx                        # Original app
```

## Next Steps

### For Development
1. Explore `src/components/motif/` for component examples
2. Review `src/lib/ag-ui-handler.js` for event handling patterns
3. Check `MOTIF_ARCHITECTURE.md` for detailed architecture docs

### For Production
1. Install Motif packages (if you have registry access)
2. Build: `npm run build`
3. Deploy: `npm run docker-build && npm run docker-run`

### For Customization
1. Modify Motif fallback styles in `src/styles/motif-fallback.css`
2. Add new widget types in `src/components/widgets/`
3. Extend AG-UI handler in `src/lib/ag-ui-handler.js`

## Resources

- **Architecture**: [`MOTIF_ARCHITECTURE.md`](./MOTIF_ARCHITECTURE.md)
- **Motif Setup**: [`MOTIF_SETUP.md`](./MOTIF_SETUP.md)
- **AG-UI Docs**: https://docs.ag-ui.com
- **Motif Docs**: https://fabric.ey.com/explore/eydx/content/53504b75-2855-4fab-a836-64b23c3a785e
- **Motif Storybook**: https://motif.eyfabric.ey.com/wc-react/latest/storybook/

## Troubleshooting

### Motif packages not found?
- **Solution**: App works with fallbacks! No action needed.
- **Optional**: Install packages if you have registry access (see MOTIF_SETUP.md)

### Widgets not rendering?
- Check browser console for errors
- Verify AG-UI agent is running (if not using mock mode)
- Try enabling mock mode to test without agent

### Theme not changing?
- Check that Motif fallback CSS is loaded
- Verify `src/index.css` imports `./styles/motif-fallback.css`

### Can't connect to A2A agent?
- Verify agent is running at the endpoint URL
- Check network/firewall settings
- Use mock mode for offline development

## Support

For questions or issues:
1. Check the architecture docs: `MOTIF_ARCHITECTURE.md`
2. Review the component examples in `src/components/motif/`
3. Examine the AG-UI handler library: `src/lib/ag-ui-handler.js`

---

**Enjoy building with AG-UI + Motif!** 🚀
