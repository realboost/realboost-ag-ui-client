# Running Guide - AG-UI + CopilotKit

## Quick Start

```bash
# Complete setup
make setup

# Start development
make dev

# Open browser to http://localhost:3000
```

## Understanding the Architecture

### Development Mode (2 servers)

When you run `make dev`, two servers start:

1. **Vite Dev Server (Client)** - Port 3000
   - Serves the React frontend
   - Provides hot module replacement (HMR)
   - Proxies `/api/*` requests to Express server

2. **Express Server (Backend)** - Port 3060
   - Handles CopilotKit runtime endpoint (`/api/copilotkit`)
   - Provides AG-UI proxy (`/api/proxy`)
   - Health check endpoint (`/health`)

```
┌─────────────────────────────────┐
│  Browser: http://localhost:3000 │
└────────────┬────────────────────┘
             │
             ↓
┌────────────────────────────────────┐
│  Vite Dev Server (Port 3000)       │
│  - Serves React app                │
│  - Hot module reload               │
│  - Proxies /api → port 3060        │
└────────────┬───────────────────────┘
             │ /api/* requests
             ↓
┌────────────────────────────────────┐
│  Express Server (Port 3060)        │
│  - /api/copilotkit                 │
│  - /api/proxy                      │
│  - /health                         │
└────────────┬───────────────────────┘
             │ (if connected)
             ↓
┌────────────────────────────────────┐
│  AgentMachine Orchestrator         │
│  (Optional: Port 5015)             │
└────────────────────────────────────┘
```

### Production Mode (1 server)

When you run `make build && make start`:

```bash
npm run build   # Builds to dist/
npm start       # Express serves static files + API
```

Single Express server (Port 3000):
- Serves static files from `dist/`
- Provides API endpoints
- No separate Vite server

## Current Status Indicators

### ✅ Everything Working

You should see:

```bash
🚀 AG-UI + CopilotKit Demo
═══════════════════════════════════════════
Starting development servers...

📍 Client (Vite):       http://localhost:3000
📍 Server (Express):    http://localhost:3060
📍 Health Check:        http://localhost:3000/health

🎯 Features:
  • CopilotKit chat interface on the left
  • Widget display in the main area
  • Mock mode for testing (toggle in header)
  • Event log for debugging (button in header)
```

### ⚠️ Expected Warnings (Not Errors!)

These are **NORMAL** and **NOT ERRORS**:

```
[CopilotKit] Agent connection error: Error: Agent request failed: Not Found
[CopilotKit] Agent endpoint: http://localhost:5015
```

**Why?** The app tries to connect to an AgentMachine orchestrator on localhost:5015. If you don't have one running, that's fine! The app still works in mock mode.

### 🚫 Real Errors (Need Fixing)

These indicate problems:

```
❌ Port already in use
❌ Module not found
❌ Cannot find module
❌ EADDRINUSE
```

**Solution:** See [Troubleshooting](#troubleshooting) below

## Using the Application

### Without AgentMachine Backend (Mock Mode)

1. Start the app: `make dev`
2. Open browser: http://localhost:3000
3. **Toggle "Mock On"** in the header (important!)
4. Click any widget button to test
5. Or type queries in chat

**Mock Mode Features:**
- All widgets work locally
- No backend connection needed
- Perfect for UI development
- Fast testing

### With AgentMachine Backend

1. Start your AgentMachine orchestrator on port 5015
2. Start the app: `make dev`
3. Open browser: http://localhost:3000
4. Click "Connect A2A" in header
5. Enter endpoint (default: http://localhost:5015)
6. Click "Connect"
7. Type queries in chat

**Connected Mode Features:**
- Real agent responses
- Dynamic widget generation
- Full AG-UI protocol support
- Production-like behavior

## Testing Checklist

### Basic Functionality
- [ ] App loads at http://localhost:3000
- [ ] CopilotKit chat visible on left
- [ ] Widget area visible on right
- [ ] Header buttons work (Mock, Events, Connect)
- [ ] Browser console shows no critical errors

### Mock Mode Testing
- [ ] Toggle "Mock On" button
- [ ] Click each widget button (8 widgets)
- [ ] Each widget displays correctly
- [ ] Type "help" in chat - shows suggestions
- [ ] Click suggestion chips - widgets display

### Agent Connection Testing
- [ ] Click "Connect A2A"
- [ ] Connection panel opens
- [ ] Enter agent endpoint
- [ ] Click "Connect"
- [ ] Green indicator appears in header
- [ ] Type query - agent responds
- [ ] Widget displays from agent response

### Event Log Testing
- [ ] Click "Events" button
- [ ] Event log panel appears
- [ ] Events appear when actions happen
- [ ] Can expand/collapse events
- [ ] Can copy event JSON

## Troubleshooting

### Port Already in Use

**Problem:** `Error: listen EADDRINUSE: address already in use :::3000`

**Solution:**
```bash
# Kill processes on ports 3000 and 3060
lsof -ti:3000,3060 | xargs kill -9

# Or use make clean to start fresh
make clean && make dev
```

### Module Not Found

**Problem:** `Cannot find module '@copilotkit/react-core'`

**Solution:**
```bash
# Reinstall dependencies
make clean
make setup
```

### Page Not Loading

**Problem:** Browser shows blank page or "Cannot GET /"

**Check:**
1. Is Vite running on port 3000? `lsof -i:3000`
2. Is Express running on port 3060? `lsof -i:3060`
3. Check logs: `tail -50 /tmp/dev-output.log`

**Solution:**
```bash
# Restart everything
lsof -ti:3000,3060 | xargs kill -9
make dev
```

### CopilotKit Errors Flooding Console

**Problem:** Too many "[CopilotKit] Agent connection error" messages

**This is NORMAL!** CopilotKit tries to connect to the agent backend. If none is running, it will retry. This doesn't break anything.

**To reduce noise:**
1. Use Mock Mode (toggle "Mock On")
2. Or connect a real agent backend
3. Or ignore - they're just warnings

### Widgets Not Displaying

**Check:**
1. Is Mock Mode enabled? (for testing without agent)
2. Is agent connected? (green indicator in header)
3. Check Events panel - are STATE_SNAPSHOT events appearing?

**Solution:**
```bash
# Try mock mode first
1. Toggle "Mock On" in header
2. Click a widget button
3. Should display immediately

# If still not working:
- Check browser console for errors
- Check Events panel for AG-UI events
- Restart: make dev
```

### Build Fails

**Problem:** `npm run build` fails

**Solution:**
```bash
# Full rebuild
make clean
npm install
npm run build

# If still fails, check for:
- Syntax errors in JSX files
- Missing imports
- TypeScript errors (if using TS)
```

## Environment Variables

### Development
```bash
# .env.development (optional)
PORT=3060                    # Express server port
VITE_PORT=3000              # Vite client port (set in vite.config.js)
AGENT_ENDPOINT=http://localhost:5015
```

### Production
```bash
# .env.production
NODE_ENV=production
PORT=3000
AGENT_ENDPOINT=https://your-agent.example.com
```

## Common Workflows

### Daily Development
```bash
# Start servers
make dev

# Make changes - hot reload handles updates
# Press Ctrl+C when done
```

### Testing Specific Widget
```bash
# Start in mock mode
make dev

# In browser:
1. Toggle "Mock On"
2. Click widget button
3. Edit widget file (e.g., src/components/widgets/PollWidget.jsx)
4. Save - page refreshes automatically
5. Test again
```

### Testing with Agent
```bash
# Terminal 1: Start your agent
cd /path/to/agent
python agent.py --port 5015

# Terminal 2: Start app
make dev

# Browser:
1. Click "Connect A2A"
2. Enter http://localhost:5015
3. Click "Connect"
4. Type queries
```

### Debugging Issues
```bash
# Start with verbose logging
npm run dev

# Or check logs
tail -f /tmp/dev-output.log

# Check specific endpoint
curl http://localhost:3000/health
curl http://localhost:3060/health
```

## Performance Tips

### Faster Development
1. Keep both servers running (don't restart unless needed)
2. Use Mock Mode for widget development (faster than agent)
3. Use browser DevTools React extension
4. Enable source maps (already configured)

### Faster Builds
```bash
# Use Vite's preview mode
npm run build
npm run preview
```

## Next Steps

1. **Develop Widgets**: Edit files in `src/components/widgets/`
2. **Customize Chat**: Edit `src/AppWithCopilot.jsx`
3. **Add Actions**: Register new CopilotKit actions
4. **Connect Agent**: Point to your AgentMachine backend
5. **Deploy**: Build and deploy to your hosting platform

## Resources

- **Quick Reference**: [QUICK_REFERENCE.md](./QUICK_REFERENCE.md)
- **Make Commands**: [MAKE_COMMANDS.md](./MAKE_COMMANDS.md)
- **Full Guide**: [COPILOTKIT_INTEGRATION_COMPLETE.md](./COPILOTKIT_INTEGRATION_COMPLETE.md)
- **CopilotKit Docs**: https://docs.copilotkit.ai/
- **AG-UI Protocol**: https://www.copilotkit.ai/ag-ui

## Getting Help

### Check Logs
```bash
# Server logs
tail -f /tmp/dev-output.log

# Browser console
Open DevTools → Console tab
```

### Common Issues
1. Port conflicts → `lsof -ti:3000,3060 | xargs kill -9`
2. Module errors → `make clean && make setup`
3. Agent errors → **Normal! Use Mock Mode**
4. Build errors → Check syntax, imports

### Still Stuck?
1. Check documentation in this repo
2. Review CopilotKit docs
3. Check browser console for errors
4. Review server logs

---

**Last Updated:** December 29, 2025
**Version:** 1.0.0
