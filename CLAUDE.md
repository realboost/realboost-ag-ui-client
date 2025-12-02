# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Build & Run Commands

```bash
npm install          # Install dependencies
npm run dev          # Start dev server at http://localhost:3000
npm run build        # Production build
npm run preview      # Preview production build
npm run lint         # Run ESLint
```

## Architecture Overview

This is an **AG-UI (Agent-User Interaction) Protocol** demo application built with React + Vite. It demonstrates how AI agents emit structured events that render as interactive widgets in the UI.

### Core Concepts

**AG-UI Protocol Events**: The app processes a defined set of event types that flow from agent to UI:
- Lifecycle: `RUN_STARTED`, `RUN_FINISHED`, `RUN_ERROR`, `STEP_STARTED/FINISHED`
- Text Streaming: `TEXT_MESSAGE_START`, `TEXT_MESSAGE_CONTENT`, `TEXT_MESSAGE_END`
- Tool Calls: `TOOL_CALL_START`, `TOOL_CALL_ARGS`, `TOOL_CALL_END`, `TOOL_CALL_RESULT`
- State: `STATE_SNAPSHOT` (delivers widget data), `STATE_DELTA`

**A2A (Agent-to-Agent)**: The `A2AAgent` class simulates a coordinator that discovers and invokes specialized agents (Weather, Analytics, Calendar, etc.).

### Key Modules

**`src/agui/`** - AG-UI Protocol implementation
- `types.js` - Event type enums, widget types, event factory functions
- `agent.js` - `A2AAgent` class (simulator) that parses intents, generates widget data, and emits AG-UI events
- `a2aDiscovery.js` - A2A agent discovery via `/.well-known/agent.json` endpoint
- `a2aClient.js` - `A2AClient` class for real A2A agent communication (JSON-RPC 2.0, SSE streaming)
- `dataGenerators.js` - Mock data generators for each widget type

**`src/components/widgets/`** - Widget components rendered via `STATE_SNAPSHOT`
- `WidgetRenderer` in `index.js` dynamically maps widget type → React component
- Each widget (Weather, Chart, Poll, Stats, Calendar, Table) receives `data` and optional `variant` props

**`src/components/chat/`** - Chat interface
- `ChatMessage` - Message bubbles with left/right alignment, suggestion pills
- `ChatInput`, `EventLog` components

**`src/components/`** - Additional UI components
- `AgentConnection.jsx` - UI for connecting to real A2A agents via endpoint URL
- `AgentStatus.jsx` - Real-time status display of agent activity

**`src/App.jsx`** - Main orchestration
- Initializes `A2AAgent` with event handler
- Routes events to update messages (streaming), widgets (`STATE_SNAPSHOT`), and event log
- Uses `streamBufferRef` to accumulate text deltas during streaming

### Event Flow

```
User Query → A2AAgent.process() → AG-UI Events → App.jsx handler → UI Updates
                                      ↓
                              STATE_SNAPSHOT.state.widget → WidgetRenderer
```

### Path Aliases

`@` is aliased to `src/` in `vite.config.js`. Use `@/agui`, `@/components/widgets`, etc.

## Extending the App

**Adding a new widget**:
1. Add widget type to `WidgetType` enum in `src/agui/types.js`
2. Add data generator function in `src/agui/dataGenerators.js`
3. Create widget component in `src/components/widgets/`
4. Register in `widgetComponents` map in `src/components/widgets/index.js`
5. Add intent detection regex in `A2AAgent.parseIntent()` in `src/agui/agent.js`
6. Add response text in `A2AAgent.getResponseText()`

**Connecting to real A2A agent**:
1. Use the AgentConnection UI to enter an agent endpoint URL (e.g., `http://localhost:5015`)
2. The app fetches `/.well-known/agent.json` to discover agent capabilities
3. If the agent supports AG-UI, messages are sent via `A2AClient` using JSON-RPC 2.0
4. Streaming responses use SSE; agent status is displayed in the AgentStatus panel

**A2A Protocol Resources**:
- [A2A Specification](https://a2a-protocol.org/latest/specification/)
- [AG-UI Documentation](https://docs.ag-ui.com)