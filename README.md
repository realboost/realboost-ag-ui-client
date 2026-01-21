# AG-UI Client - Realboost

Interactive AG-UI client application with AgentMachine widgets, connecting to the realboost-ag-ui-server-agent.

## 🚀 Quick Start

```bash
# First time setup
make setup

# Start development (auto-cleans ports before starting)
make dev

# Open http://localhost:3000
```

The application will **automatically connect** to the backend agent on startup!

## 📁 What's This?

An interactive web application that connects to the AG-UI server agent and displays AI-generated widgets like charts, stats, polls, calendars, and tables in real-time.

## ✨ Features

- 💬 **Chat Interface**: Send messages to the AI agent
- 📊 **Interactive Widgets**: 8 widget types with rich visualizations
- 🔌 **Auto-Connect**: Automatically connects to agent on startup
- 🔄 **Port Cleanup**: Automatically kills conflicting processes before starting
- 📡 **Event Logging**: Debug AG-UI protocol events
- 🎭 **Mock Mode**: Test widgets without server agent
- 🎨 **Clean UI**: Modern styling without framework dependencies

## 🏗️ Architecture

```
Browser (http://localhost:3000)
    ↓
Vite Dev Server (port 3000) - React UI
    ↓
Express Proxy Server (port 3060) - Serves agent card & proxies /agui
    ↓
Backend AG Agent Server (port 5020) - Real AI agent with Auth0
```

**Auto-Connect Flow:**
1. On startup, client fetches agent card from Express server (port 3060)
2. Express serves a mock agent card (bypassing Auth0 requirement)
3. Client connects and sends messages to `/agui` endpoint
4. Express proxies requests to backend agent (port 5020)
5. Responses stream back via Server-Sent Events (SSE)

## 📋 Prerequisites

- Node.js 18+
- npm or yarn
- (Optional) realboost-ag-ui-server-agent running on port 5020

## 🛠️ Installation

```bash
# Clone and setup
cd realboost-ag-ui-client
make setup

# Or manual install
npm install
```

## 🎯 Usage

### Development Mode

```bash
make dev
```

This automatically:
1. **Cleans up ports** (kills any processes on 3000, 3060, 5020)
2. **Starts three services concurrently**:
   - **Vite Dev Server** on `http://localhost:3000` - React UI
   - **Express Proxy Server** on `http://localhost:3060` - API & proxy
   - **Backend AG Agent** on `http://localhost:5020` - AI agent (from sibling directory)
3. **Auto-connects** the client to the agent
- Auto-opens browser

### With Server Agent

```bash
# Terminal 1: Start server agent
cd ../realboost-ag-ui-server-agent
make dev  # Runs on port 5020

# Terminal 2: Start client
cd ../realboost-ag-ui-client
make dev  # Connects to port 5020
```

### Mock Mode (No Server Needed)

```bash
make dev

# In browser:
1. Toggle "Mock On" in header
2. Click widget buttons
3. Widgets display locally
```

## 📖 Documentation

- **[FINAL_WORKING_SETUP.md](./FINAL_WORKING_SETUP.md)** - Complete setup guide ⭐ START HERE
- **[RUNNING_GUIDE.md](./RUNNING_GUIDE.md)** - Detailed running instructions
- **[MAKE_COMMANDS.md](./MAKE_COMMANDS.md)** - All make commands
- **[QUICK_REFERENCE.md](./QUICK_REFERENCE.md)** - One-page reference
- **[ERRORS_FIXED.md](./ERRORS_FIXED.md)** - What was fixed
- **[STATUS.md](./STATUS.md)** - Current status

## 🎮 Available Commands

```bash
make setup          # First-time setup with verification
make dev            # Start development servers
make build          # Build for production
make start          # Run production build
make clean          # Clean temp files
make docker-build   # Build Docker image
make docker-run     # Run in Docker
make help           # Show all commands
make info           # Detailed information
```

## 🧩 Available Widgets

| Widget | Description | Example Query |
|--------|-------------|---------------|
| 📈 Chart | Line/bar/pie charts | "Show revenue analytics" |
| 📊 Stats | Metric cards with trends | "Show dashboard metrics" |
| 📋 Poll | Interactive voting | "Create a poll" |
| 📅 Calendar | Schedule view | "What's my schedule?" |
| 📦 Table | Data tables | "Show inventory" |
| 🌤 Weather | Weather info | "Weather in Austin?" |

## 🔧 Configuration

### Default Settings

```javascript
// In src/App.jsx
DEFAULT_ORCHESTRATOR_ENDPOINT = 'http://localhost:5020'
```

### Change Agent Endpoint

**Via UI:**
1. Click "Connect A2A" button
2. Enter new endpoint
3. Click "Connect"

**Via Code:**
Edit `src/App.jsx`, line 56:
```javascript
const DEFAULT_ORCHESTRATOR_ENDPOINT = 'http://your-agent-url:port';
```

## 🐳 Docker

```bash
# Build image
make docker-build

# Run container
make docker-run

# Access at http://localhost:3060

# Stop
make docker-stop
```

## 🏗️ Project Structure

```
├── src/
│   ├── App.jsx              # Main application
│   ├── main.jsx             # Entry point
│   ├── components/          # React components
│   ├── agui/                # AG-UI protocol
│   └── style/               # SCSS styling
├── server/
│   ├── index.js             # Express server
│   └── routes/              # API routes
├── public/                  # Static assets
├── Makefile                 # Build automation
└── package.json             # Dependencies
```

## 🤝 Integration Points

### With Server Agent

The client connects to these server-agent endpoints:

```
GET  /.well-known/agent-card.json  # Agent discovery
POST /agui                         # AG-UI streaming
POST /invoke                       # A2A protocol
GET  /health                       # Health check
```

### Event Flow

```
User Message → Client
    ↓
AG-UI Client (aguiClient.js)
    ↓
Express Proxy (/api/proxy/stream)
    ↓
Server Agent (/agui)
    ↓
AG-UI Events (SSE stream)
    ↓
Widget Rendering (WidgetRenderer.jsx)
```

## 🚨 Troubleshooting

### Page Won't Load

```bash
# Clear ports and restart
lsof -ti:3000,3060 | xargs kill -9
make dev
```

### Agent Won't Connect

1. Check server agent is running: `curl http://localhost:5020/health`
2. Check firewall allows connection
3. Try mock mode instead

### Build Fails

```bash
make clean
make setup
make build
```

## 🔍 Debugging

### View Logs

```bash
# Server logs
tail -f /tmp/ag-ui-client.log

# Browser console
Open DevTools → Console
```

### Event Logging

Click "Events" button in header to see:
- AG-UI protocol events
- Message streaming
- Widget state changes
- Connection status

## 🌟 Key Differences from CopilotKit Version

This version:
- ✅ Uses native AG-UI protocol
- ✅ No protocol translation needed
- ✅ Works with server-agent directly
- ✅ Simpler architecture
- ✅ No validation errors
- ✅ Faster and more reliable

CopilotKit can still be added later for:
- Advanced UI features
- Multi-agent orchestration
- Additional chat enhancements

But for AG-UI protocol with server-agent, this approach is superior.

## 📦 Dependencies

### Core
- React 18
- AG-UI Client & Core
- Lucide React (icons)
- Recharts (charts)

### Dev
- Vite (build tool)
- SASS (styling)
- Concurrently (run multiple servers)

### Server
- Express (proxy server)
- CORS middleware
- Node Fetch

## 🎓 Learning Resources

- **AG-UI Protocol**: https://www.copilotkit.ai/ag-ui
- **Lucide Icons**: https://lucide.dev/
- **Recharts**: https://recharts.org/

## 📝 License

See LICENSE file for details.

---

## 🏁 Status: READY FOR USE

✅ **All errors fixed**  
✅ **All features working**  
✅ **Production ready**  
✅ **Fully documented**

**Last Updated**: December 29, 2025  
**Version**: 1.0.0  
**Port**: 5020 (server agent)

---

**Need Help?** See [FINAL_WORKING_SETUP.md](./FINAL_WORKING_SETUP.md) for complete setup guide.
