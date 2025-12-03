# Quick Start Guide

## Installation

```bash
npm install
```

## Development

### Start Everything (Recommended)
```bash
npm run dev
```
- Client: http://localhost:3000 (with HMR)
- Server: http://localhost:3001 (API proxy)

### Start Individually
```bash
# Terminal 1: Start Express server
npm run dev:server

# Terminal 2: Start Webpack dev server
npm run dev:client
```

## Production

### Build and Start
```bash
npm run build    # Build client to dist/
npm start        # Start Express server
```
Access at: http://localhost:3000

## Docker

### Using npm scripts
```bash
npm run docker-build     # Build image
npm run docker-run       # Run container
npm run docker-logs      # View logs
npm run docker-stop      # Stop and remove
```

### Using docker-compose
```bash
npm run docker-compose-up
npm run docker-compose-down
```

### Manual Docker commands
```bash
# Build
docker build -t ag-ui-prototype-wc:latest .

# Run
docker run -d -p 3000:3000 --name ag-ui-prototype-wc ag-ui-prototype-wc:latest

# Logs
docker logs -f ag-ui-prototype-wc

# Stop
docker stop ag-ui-prototype-wc && docker rm ag-ui-prototype-wc
```

## Connecting to A2A Agent

1. Start the application (`npm run dev` or `npm start`)
2. Open http://localhost:3000
3. Click the settings icon in the top right
4. Enter your A2A agent endpoint (e.g., `http://localhost:5015`)
5. Click "Connect to Agent"
6. The app will discover the agent via `/.well-known/agent-card.json`
7. Start chatting!

## Port Configuration

### Development
- **3000**: Webpack dev server (client with HMR)
- **3001**: Express server (API proxy)

### Production
- **3000**: Express server (serves both static files and API)

### Docker
- **3000**: Container exposes port 3000

## Environment Variables

### Development
```bash
PORT=3001           # Express server port (default: 3001 in dev)
NODE_ENV=development
```

### Production
```bash
PORT=3000           # Express server port (default: 3000 in prod)
NODE_ENV=production
```

## Troubleshooting

### Port already in use
```bash
# Find process using port
lsof -i :3000
lsof -i :3001

# Kill process
kill -9 <PID>

# Or change ports
PORT=3002 npm run dev:server  # Change server port
# Edit webpack.config.js to change client port
```

### Build errors
```bash
# Clean install
rm -rf node_modules package-lock.json
npm install
npm run build
```

### Client can't connect to server
- Ensure both dev:client and dev:server are running
- Check webpack proxy config in `webpack.config.js`
- Check browser console for errors

### A2A connection fails
- Verify agent is running and accessible
- Check agent endpoint URL (must be accessible from server, not just client)
- Check server logs: `npm run dev:server` or `docker logs`
- Verify agent card at `<endpoint>/.well-known/agent-card.json`

## Common Commands Reference

| Command | Description |
|---------|-------------|
| `npm install` | Install dependencies |
| `npm run dev` | Start dev (client + server) |
| `npm run dev:client` | Start client only |
| `npm run dev:server` | Start server only |
| `npm run build` | Build for production |
| `npm start` | Start production server |
| `npm run lint` | Run ESLint |
| `npm run docker-build` | Build Docker image |
| `npm run docker-run` | Run Docker container |

## Architecture

```
┌─────────────────────────────────────────────┐
│           Development Mode                   │
│                                             │
│  Browser ──► Webpack Dev (3000)            │
│                   │                         │
│                   │ proxy /api/*            │
│                   ▼                         │
│              Express (3001) ──► A2A Agent   │
└─────────────────────────────────────────────┘

┌─────────────────────────────────────────────┐
│           Production Mode                    │
│                                             │
│  Browser ──► Express (3000)                 │
│              ├─ /api/* ──► A2A Agent        │
│              └─ /* ──► Static files (dist/) │
└─────────────────────────────────────────────┘
```

## Getting Help

- See `SETUP.md` for detailed setup instructions
- See `CLAUDE.md` for architecture and coding guidelines
- See `MIGRATION_NOTES.md` for Vite → Node.js migration details
