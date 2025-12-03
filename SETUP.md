# Node.js + Express Setup Guide

This application has been converted from Vite to a full Node.js solution with Express server.

## Architecture

### Client (React + Webpack)
- React application built with Webpack
- Runs on `http://localhost:3000` in development
- Path alias `@` points to `src/`

### Server (Node.js + Express)
- Express server with A2A proxy endpoints
- Runs on `http://localhost:3001` in development
- Runs on `http://localhost:3000` in production
- Handles all A2A agent communication server-side

### Development Mode
- **Webpack Dev Server** (port 3000): Serves client with HMR
- **Express Server** (port 3001): API proxy endpoints
- Both run concurrently with `npm run dev`
- Client proxies `/api/*` requests to Express server

### Production Mode
- Client built to `dist/` folder
- Express serves static files and handles API requests
- Single process on port 3000

## Commands

### Development
```bash
npm install              # Install dependencies
npm run dev              # Start both client (3000) and server (3001)
npm run dev:client       # Start only client dev server
npm run dev:server       # Start only Express server
```

### Production
```bash
npm run build            # Build client for production
npm start                # Start production server (port 3000)
```

### Docker
```bash
npm run docker-build     # Build Docker image
npm run docker-run       # Run container (http://localhost:3000)
npm run docker-stop      # Stop and remove container
npm run docker-logs      # View container logs

# Or use docker-compose
npm run docker-compose-up
npm run docker-compose-down
```

## Proxy Configuration

All A2A agent connections are now proxied through the Express server:

### Client → Server Proxy Endpoints
- `GET /api/proxy/discover?endpoint=<url>` - Discover agent card
- `POST /api/proxy/stream` - Stream A2A messages (SSE)
- `POST /api/proxy/send` - Send synchronous A2A request

### Benefits
- No CORS issues when connecting to A2A agents
- Server-side request handling
- Better security (agent endpoints not exposed to client)
- Ability to add authentication/authorization
- Request logging and monitoring

## Environment Variables

### Development
- `NODE_ENV=development` (default)
- `PORT=3001` (Express server port in dev)

### Production
- `NODE_ENV=production`
- `PORT=3000` (configurable)

## File Structure

```
.
├── src/                    # Client source code
│   ├── agui/              # AG-UI protocol implementation
│   ├── components/        # React components
│   ├── App.jsx            # Main app component
│   └── main.jsx           # Entry point
├── server/                # Server code
│   ├── index.js           # Express app
│   └── routes/
│       └── proxy.js       # A2A proxy routes
├── dist/                  # Built client files (generated)
├── webpack.config.js      # Webpack configuration
├── package.json           # Dependencies and scripts
└── Dockerfile            # Production container image
```

## Troubleshooting

### Port Conflicts
If ports 3000 or 3001 are in use:
- Change server port: `PORT=3002 npm run dev:server`
- Change webpack port in `webpack.config.js` devServer config

### Build Errors
```bash
rm -rf node_modules package-lock.json
npm install
npm run build
```

### Client Can't Connect to Server
- Ensure both dev:client and dev:server are running
- Check webpack proxy config points to correct port (3001)
- Check browser console for errors

### A2A Connection Issues
- Ensure the A2A agent endpoint is accessible from the server
- Check server logs: `npm run dev:server` or `npm run docker-logs`
- Verify agent card is available at `<endpoint>/.well-known/agent-card.json`
