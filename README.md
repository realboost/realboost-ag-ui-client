# AG-UI + A2A Protocol Demo

A fully modular React application demonstrating the **AG-UI (Agent-User Interaction) Protocol** with **A2A (Agent-to-Agent)** communication patterns. This project showcases how AI agents can send structured events to frontends that render as interactive widgets.

## ⭐ **New: Motif Design System Version**

This project now includes a **first-class AG-UI client built with EY's Motif Design System**, featuring:
- **Reusable AG-UI Event Handler Library** - Portable to any AG-UI project
- **Enterprise-grade Motif Components** - Professional EY branding
- **Modern Architecture** - Clean separation of concerns
- **Graceful Fallbacks** - Works with or without Motif packages

See [`MOTIF_ARCHITECTURE.md`](./MOTIF_ARCHITECTURE.md) for the new architecture documentation.

![AG-UI Demo](https://docs.ag-ui.com/og.png)

## 🚀 Quick Start

```bash
# Install dependencies
npm install

# Start development server
npm run dev

# Build for production
npm run build
```

The app will open at `http://localhost:3000`

### Using the Motif Version

To use the new Motif-based application, update `src/main.jsx`:

```javascript
import AppMotif from './AppMotif'; // Use Motif version

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <AppMotif />
  </React.StrictMode>
);
```

See [`MOTIF_SETUP.md`](./MOTIF_SETUP.md) for Motif package installation (optional - fallbacks provided).

## 📦 Project Structure

```
ag-ui-a2a-demo/
├── src/
│   ├── agui/                    # AG-UI Protocol Implementation
│   │   ├── types.js             # Event types & constants
│   │   ├── agent.js             # A2A Agent simulator
│   │   ├── dataGenerators.js    # Mock data generators
│   │   └── index.js             # Module exports
│   │
│   ├── components/
│   │   ├── chat/                # Chat interface components
│   │   │   ├── ChatMessage.jsx
│   │   │   ├── ChatInput.jsx
│   │   │   ├── EventLog.jsx
│   │   │   └── index.js
│   │   │
│   │   └── widgets/             # Interactive widget components
│   │       ├── WeatherWidget.jsx
│   │       ├── ChartWidget.jsx
│   │       ├── PollWidget.jsx
│   │       ├── StatsWidget.jsx
│   │       ├── CalendarWidget.jsx
│   │       ├── TableWidget.jsx
│   │       └── index.js
│   │
│   ├── App.jsx                  # Main application
│   ├── main.jsx                 # Entry point
│   └── index.css                # Global styles
│
├── package.json
├── vite.config.js
├── tailwind.config.js
└── README.md
```

## 🎯 Features

### AG-UI Protocol Events

The application demonstrates the full AG-UI event lifecycle:

| Event Type | Description |
|------------|-------------|
| `RUN_STARTED` | Agent run begins |
| `STEP_STARTED/FINISHED` | Sub-step progress |
| `TOOL_CALL_START` | Tool invocation begins |
| `TOOL_CALL_ARGS` | Streamed arguments |
| `TOOL_CALL_END` | Tool invocation completes |
| `TOOL_CALL_RESULT` | Tool returns data |
| `TEXT_MESSAGE_START` | Message streaming begins |
| `TEXT_MESSAGE_CONTENT` | Streamed text delta |
| `TEXT_MESSAGE_END` | Message complete |
| `STATE_SNAPSHOT` | Full state sync (widget data) |
| `RUN_FINISHED` | Agent run completes |

### Interactive Widgets

| Query | Widget | Features |
|-------|--------|----------|
| "Weather in Austin" | Weather | Current conditions, hourly chart, 7-day forecast |
| "Show revenue chart" | Line Chart | Revenue/profit trends, tooltips |
| "Show bar chart" | Bar Chart | Revenue vs expenses comparison |
| "Show pie chart" | Pie Chart | Product breakdown with legend |
| "Create a poll" | Poll | Interactive voting, live percentages |
| "Dashboard stats" | Stats | 4 KPI cards with trend indicators |
| "My schedule" | Calendar | Daily events with time slots |
| "Inventory table" | Table | Sortable, searchable data table |

## 🛠 Tech Stack

- **React 18** - UI framework
- **Vite** - Build tool
- **Tailwind CSS** - Styling
- **Recharts** - Charts & visualizations
- **Lucide React** - Icons
- **@ag-ui/client** - AG-UI client SDK (types)
- **@ag-ui/core** - AG-UI core definitions

## 🔌 AG-UI Protocol Integration

### Event Flow

```
User Query
    ↓
┌─────────────────────────────┐
│  A2A Agent Simulator        │
│  ┌───────────────────────┐  │
│  │ 1. RUN_STARTED        │  │
│  │ 2. STEP_STARTED       │  │
│  │ 3. TOOL_CALL_*        │  │
│  │ 4. TEXT_MESSAGE_*     │──┼──→ Streaming to UI
│  │ 5. STATE_SNAPSHOT     │──┼──→ Widget Data
│  │ 6. RUN_FINISHED       │  │
│  └───────────────────────┘  │
└─────────────────────────────┘
    ↓
Widget Renders
```

### Using with Real AG-UI Backend

To connect to a real AG-UI backend instead of the simulator:

```javascript
// Replace the A2AAgent simulator with @ag-ui/client
import { HttpAgent } from '@ag-ui/client';

const agent = new HttpAgent({
  endpoint: 'https://your-agent-endpoint.com/api',
});

// Process query
const eventStream = agent.run({
  threadId: 'thread_123',
  messages: [{ role: 'user', content: query }],
});

// Handle events
for await (const event of eventStream) {
  handleEvent(event);
}
```

## 📚 Learn More

- [AG-UI Documentation](https://docs.ag-ui.com)
- [AG-UI GitHub](https://github.com/ag-ui-protocol/ag-ui)
- [CopilotKit](https://copilotkit.ai) - Production AG-UI components

## 🤝 Protocol Ecosystem

AG-UI is part of a broader agent protocol ecosystem:

| Protocol | Purpose |
|----------|---------|
| **AG-UI** | Agent ↔ User Interface |
| **MCP** | Agent ↔ Tools & Context |
| **A2A** | Agent ↔ Agent |

These protocols work together to enable sophisticated multi-agent applications.

