# AG-UI + CopilotKit Integration

This application demonstrates the integration of [CopilotKit](https://copilotkit.ai) with the AG-UI protocol for building interactive AI-powered applications with AgentMachine widgets.

## Quick Start

### Prerequisites
- Node.js 18+ 
- npm or yarn
- (Optional) AgentMachine orchestrator running on `http://localhost:5015`

### Installation

```bash
# Install dependencies
npm install

# Run in development mode
npm run dev

# Build for production
npm run build
npm start
```

The application will be available at `http://localhost:3060`

## Features

### 🤖 CopilotKit Integration
- Modern chat interface powered by CopilotKit
- Real-time streaming responses
- Support for multiple LLM backends

### 🎨 AgentMachine Widgets
- Interactive charts (line, bar, pie)
- Stats dashboards with metrics
- Polls with real-time voting
- Calendar views
- Data tables
- Weather displays

### 🔌 AG-UI Protocol
- Full AG-UI protocol support
- Event streaming and logging
- State management
- Tool-based GenUI

### 🎯 Agent Connection
- Connect to any AgentMachine orchestrator
- A2A discovery and capability detection
- Mock mode for local testing

## Architecture

```
┌─────────────────────┐
│  CopilotKit UI      │
│  (Chat Sidebar)     │
└──────────┬──────────┘
           │
           ↓
┌─────────────────────┐
│  CopilotKit Runtime │
│  /api/copilotkit    │
└──────────┬──────────┘
           │
           ↓
┌─────────────────────┐
│  AG-UI Proxy        │
│  /api/proxy/stream  │
└──────────┬──────────┘
           │
           ↓
┌─────────────────────┐
│  AgentMachine       │
│  Orchestrator       │
└─────────────────────┘
```

## Usage Examples

### Ask for Widgets
```
"Show weather in Austin"
"Display revenue analytics"
"Create a poll about favorite colors"
"Show my calendar for today"
```

### Widget Rendering
Widgets are automatically rendered in the main display area when the agent sends appropriate AG-UI events.

### Event Logging
Click the "Events" button in the header to see real-time AG-UI protocol events.

## Configuration

### Environment Variables

Create a `.env` file:
```env
PORT=3060
NODE_ENV=development
AGENT_ENDPOINT=http://localhost:5015
```

### Agent Endpoint

Change the agent endpoint:
1. Click "Connect A2A" in the header
2. Enter your orchestrator URL
3. Click "Connect"

## Development

### Project Structure
```
src/
├── AppWithCopilot.jsx     # Main app with CopilotKit
├── main.jsx               # Entry point with CopilotKit provider
├── components/
│   ├── chat/              # Chat components
│   ├── widgets/           # Widget implementations
│   └── AgentConnection.jsx # A2A connection panel
├── agui/                  # AG-UI protocol implementation
└── style/                 # SCSS styling

server/
├── index.js               # Express server
└── routes/
    ├── copilotkit.js     # CopilotKit runtime endpoint
    └── proxy.js          # AG-UI proxy

```

### Adding New Widgets

1. Create widget component in `src/components/widgets/`
2. Export from `src/components/widgets/index.js`
3. Register as CopilotKit action in `AppWithCopilot.jsx`

Example:
```javascript
useCopilotAction({
  name: 'renderMyWidget',
  description: 'Render my custom widget',
  parameters: [
    {
      name: 'data',
      type: 'object',
      description: 'Widget data',
    },
  ],
  handler: ({ data }) => {
    setWidget({ type: 'my-widget', data });
  },
});
```

## Testing

### Mock Mode
Enable mock mode to test widgets without a backend:
1. Click the "Mock Off" toggle in the header
2. Click any widget button to see it rendered

### With AgentMachine
1. Start your AgentMachine orchestrator
2. Configure the endpoint in the UI
3. Send queries through the chat

## Deployment

### Docker
```bash
# Build image
npm run docker-build

# Run container
npm run docker-run

# View logs
npm run docker-logs

# Stop container
npm run docker-stop
```

### Production Build
```bash
npm run build
NODE_ENV=production npm start
```

## Troubleshooting

### Build Fails
```bash
rm -rf node_modules package-lock.json
npm install
npm run build
```

### Widgets Not Rendering
1. Check console for errors
2. View Events panel for AG-UI events
3. Verify agent connection (green indicator)

### Server Connection Issues
- Ensure server is running on correct port
- Check firewall settings
- Verify agent endpoint is accessible

## Resources

- [CopilotKit Docs](https://docs.copilotkit.ai/)
- [AG-UI Protocol](https://www.copilotkit.ai/ag-ui)
- [AgentMachine](https://agentmachine.ai/)
- [Lucide Icons](https://lucide.dev/)

## License

See LICENSE file for details.

---

Built with ❤️ using CopilotKit and AG-UI Protocol
