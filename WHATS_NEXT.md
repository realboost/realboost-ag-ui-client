# What's Next: Using Your Motif-Powered AG-UI Application

## 🎉 You're All Set!

The application is **ready to use** right now. Here's everything you need to know.

## Starting the Application

### Quick Start (Recommended)
```bash
# Start both client and server
npm run dev
```

This opens:
- **Client UI**: http://localhost:3000
- **Server**: http://localhost:8080

### Individual Commands
```bash
# Client only (if you have your own backend)
npm run dev:client

# Server only (serves the built app)
npm run dev:server

# Production build
npm run build

# Production server
npm start
```

## What You Get Out of the Box

### ✅ Fully Functional UI
- **EY-branded design** using Motif design principles
- **Light/Dark theme** with smooth transitions
- **Responsive layout** that works on mobile
- **Professional styling** with fallback components

### ✅ Complete AG-UI Implementation
- **Chat interface** with streaming responses
- **Widget system** for rendering AG-UI protocol widgets
- **A2A agent discovery** and connection
- **Event logging** for debugging
- **Mock mode** for testing without a backend

### ✅ Production Ready
- **Optimized build** (2.2s build time)
- **Gzipped assets** for fast loading
- **Docker support** included
- **Environment configuration** ready

## Using the Application

### 1. With A2A Orchestrator (Real Backend)

If you have an AG-UI orchestrator running:

```bash
# Make sure orchestrator is running on port 5015
# (or update DEFAULT_ORCHESTRATOR_ENDPOINT in AppMotif.jsx)

npm run dev
```

The app **auto-connects** to `http://localhost:5015` on startup.

### 2. Without Backend (Demo Mode)

The app includes a **mock data simulator** for testing:

```bash
npm run dev
```

Click the **"Mock Off"** button in the header to toggle mock mode on. Try queries like:
- "Show me a chart"
- "What's the weather?"
- "Create a poll"
- "Show inventory table"

### 3. Custom Agent Connection

Click **"Connect A2A"** in the header to:
- Enter a custom orchestrator URL
- View agent capabilities
- See connection status

## Available Features

### Chat Commands
- Type any question to interact with the agent
- Type `help` to see available widget types
- View streaming responses in real-time

### Widget Types Supported
- 📈 **Charts** (line, bar, pie) using Recharts
- 🌤 **Weather** displays with conditions
- 📊 **Poll** widgets with voting
- 📅 **Calendar** events
- 📋 **Tables** with data display
- 📉 **Stats/KPI** cards

### Developer Tools
- **Event Log** (click "Events" button) - See raw AG-UI protocol events
- **Mock Mode** - Test without backend
- **Connection Panel** - Manage agent connections
- **Theme Toggle** - Switch between light/dark

## Project Structure

```
Key files for development:
├── src/
│   ├── AppMotif.jsx              # Main app (already active)
│   ├── components/motif/         # Motif UI components
│   │   ├── Header.jsx            # Customize header here
│   │   ├── ChatArea.jsx          # Modify chat UI
│   │   ├── WidgetDisplay.jsx     # Add new widget types
│   │   └── AgentConnectionDialog.jsx
│   ├── components/widgets/       # Widget implementations
│   │   ├── ChartWidget.jsx       # Chart rendering
│   │   ├── WeatherWidget.jsx     # Weather display
│   │   └── ...                   # Add more widgets here
│   ├── lib/ag-ui-handler/        # Reusable AG-UI logic
│   │   ├── AGUIEventHandler.js   # Event processing
│   │   ├── MessageAccumulator.js # Chat state
│   │   └── WidgetStateManager.js # Widget state
│   └── agui/                     # AG-UI protocol layer
│       ├── AGUIClient.js         # Real agent client
│       ├── A2AAgent.js           # Mock agent for testing
│       └── a2aDiscovery.js       # Agent discovery
```

## Customization Ideas

### 1. Add Your Own Widgets

Create a new widget in `src/components/widgets/`:

```jsx
// src/components/widgets/MyWidget.jsx
export const MyWidget = ({ data }) => {
  return (
    <div className="p-4">
      <h3>{data.title}</h3>
      <p>{data.content}</p>
    </div>
  );
};
```

Register it in `src/components/widgets/index.js`.

### 2. Customize Branding

Edit `src/components/motif/Header.jsx`:
- Change app name
- Update logo
- Modify colors in `src/styles/motif-fallback.css`

### 3. Add New AG-UI Event Types

Extend `src/lib/ag-ui-handler/AGUIEventHandler.js` to handle custom events.

### 4. Connect to Your Agent

Update the orchestrator endpoint in `src/AppMotif.jsx`:

```javascript
const DEFAULT_ORCHESTRATOR_ENDPOINT = 'https://your-agent.example.com';
```

## Installing Actual Motif Packages (Optional)

When you have EY registry access:

### Step 1: Configure `.npmrc`
```
@ey-xd:registry=https://eyctpeu.jfrog.io/artifactory/api/npm/ey-npm/
//eyctpeu.jfrog.io/artifactory/api/npm/ey-npm/:_auth=${EY_NPM_TOKEN}
```

### Step 2: Install
```bash
npm install
```

### Step 3: Enable Motif CSS
Uncomment in `src/styles/motif.scss`:
```scss
@use '@ey-xd/motif-components/dist/motif-components/motif-components.css';
@use '@ey-xd/motif-components/dist/grid.css';
```

### Step 4: Test
```bash
npm run build
npm run dev
```

The app automatically detects and uses real Motif components!

## Deployment

### Docker
```bash
# Build image
npm run docker-build

# Run container
npm run docker-run

# View logs
npm run docker-logs

# Stop
npm run docker-stop
```

### Traditional Hosting
```bash
# Build for production
npm run build

# Deploy dist/ folder to your hosting
# The server is in server/index.js
```

### Environment Variables
```bash
# .env file (create if needed)
PORT=3000
NODE_ENV=production
ORCHESTRATOR_URL=http://your-orchestrator:5015
```

## Troubleshooting

### Build Warnings
The warning about chunk size (664KB) is **expected** due to Recharts library. It doesn't affect functionality.

### Motif Packages Missing
This is **normal**. The fallback system provides full functionality. See [MOTIF_SETUP.md](./MOTIF_SETUP.md) for installation when you have registry access.

### Old Components (App.jsx, etc.)
The old non-Motif components are still in the repo but **not used**. `main.jsx` loads `AppMotif.jsx` instead. You can delete them if desired:
```bash
# Optional cleanup
rm src/App.jsx
rm src/components/AgentConnection.jsx
```

### Lucide Icons Still Installed
There's an extraneous `lucide-react` package. Safe to remove:
```bash
npm uninstall lucide-react
```

## Documentation Reference

- **[MOTIF_INTEGRATION_COMPLETE.md](./MOTIF_INTEGRATION_COMPLETE.md)** - Integration summary
- **[MOTIF_SETUP.md](./MOTIF_SETUP.md)** - Motif package installation guide
- **[MOTIF_ARCHITECTURE.md](./MOTIF_ARCHITECTURE.md)** - Architecture overview
- **[README.md](./README.md)** - Project README
- **[HOW_TO_RUN.md](./HOW_TO_RUN.md)** - Running the app

## Need Help?

### AG-UI Protocol
- [Documentation](https://docs.ag-ui.com)
- [GitHub](https://github.com/ag-ui-protocol/ag-ui)
- [Examples](https://docs.ag-ui.com/examples)

### Motif Design System
- [EY Motif Docs](https://fabric.ey.com/explore/eydx/content/53504b75-2855-4fab-a836-64b23c3a785e)
- [Storybook](https://motif.eyfabric.ey.com/wc-react/latest/storybook/)
- [Figma](https://www.figma.com/proto/SF5zfzPxtin2eaZMOcxPPZ/Motif-DS)

### This Project
- Check the docs in this repo
- Review component source code
- Inspect `src/lib/ag-ui-handler/` for AG-UI integration patterns

## Quick Testing Checklist

After running `npm run dev`, verify:

- [ ] App loads at http://localhost:3000
- [ ] Light/Dark theme toggle works
- [ ] Chat input accepts messages
- [ ] Mock mode toggle works
- [ ] Event log shows events (click "Events")
- [ ] Connection dialog opens (click "Connect A2A")
- [ ] Type "help" shows available widgets
- [ ] Type "show me a chart" generates a widget

If all checked, you're ready to go! 🚀

---

**Happy Building!**

Start with: `npm run dev`

Then explore the code in `src/` to customize for your needs.
