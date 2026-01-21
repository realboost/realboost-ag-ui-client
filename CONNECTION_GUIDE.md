# AG-UI Connection Guide

## Overview

The AG-UI client now automatically connects to the backend agent server through the Express proxy server.

## Architecture

```
Browser (http://localhost:3000)
    ↓
Vite Dev Server (port 3000)
    ↓
Express Proxy Server (port 3060)
    ↓ proxies /agui requests
Backend AG Agent Server (port 5020)
```

## Auto-Connect

The application **automatically attempts to connect** on startup to:
- **Default endpoint**: `http://localhost:3060`
- This endpoint is saved to browser localStorage for persistence

## Manual Connection

If auto-connect fails or you want to connect to a different endpoint:

1. Click the **"Connect A2A"** button in the top-right header
2. Enter the agent endpoint URL (default: `http://localhost:3060`)
3. Click **"Connect to Agent"**

## Connection Flow

1. **Discovery**: Fetches agent card from `/.well-known/agent-card.json`
2. **Validation**: Checks for AG-UI protocol support
3. **Connection**: Creates AG-UI client with streaming support
4. **Ready**: Shows green "Connected" indicator in header

## Mock Mode vs Connected Mode

### Mock Mode (Beaker Icon)
- Uses local widget generators
- No backend connection required
- Great for UI testing

### Connected Mode (Default)
- Connects to real backend agent
- Streams responses via SSE
- Requires backend server running

## Endpoints

### Express Proxy Server (port 3060)
- `GET /.well-known/agent-card.json` - Agent card endpoint
- `POST /agui` - AG-UI streaming endpoint (proxies to backend)
- `GET /health` - Health check

### Backend Agent Server (port 5020)
- `POST /agui` - Real AG-UI endpoint
- Requires Auth0 authentication for direct access
- Accessed via proxy from Express server

## Troubleshooting

### Auto-connect fails
- Check that all servers are running: `npm run dev`
- Verify Express server is on port 3060
- Verify backend agent is on port 5020
- Check browser console for errors

### "Mock mode enabled" shows when connected
- Toggle mock mode off using the Beaker icon
- Mock mode overrides real connections

### Connection button not working
- Check that endpoint URL is correct
- Ensure backend agent server is running
- Look for CORS errors in browser console

## Testing the Connection

```bash
# Test agent card endpoint
curl http://localhost:3060/.well-known/agent-card.json

# Test health endpoint
curl http://localhost:3060/health

# Test backend agent directly (requires auth)
curl -X POST http://localhost:5020/agui \
  -H "Content-Type: application/json" \
  -d '{"messages":[{"role":"user","content":"hello"}]}'
```

## Starting Fresh

To clear saved connection and start fresh:

```javascript
// In browser console:
localStorage.removeItem('agui_a2a_endpoint');
location.reload();
```
