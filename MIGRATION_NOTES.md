# Migration from Vite to Node.js + Express

## Summary

Successfully converted the AG-UI application from Vite to a full Node.js solution with Express server.

## Key Changes

### Architecture
- **Before**: Vite dev server (port 3000) → Direct A2A connections → CORS issues
- **After**: Webpack dev server (port 3000) → Express proxy (port 3001) → A2A agents

### Build System
- Replaced Vite with Webpack 5
- Added Babel for JSX/ES6 transpilation
- Configured MiniCssExtractPlugin for CSS extraction
- Setup Terser and CSS minimization for production

### Server Implementation
- Added Express server (`server/index.js`)
- Created proxy routes (`server/routes/proxy.js`) for:
  - Agent discovery: `GET /api/proxy/discover`
  - Streaming requests: `POST /api/proxy/stream` 
  - Synchronous requests: `POST /api/proxy/send`
- Health check endpoint: `GET /health`
- Ports: 3001 in dev, 3000 in production

### Client Updates
- Updated `a2aDiscovery.js` to use proxy endpoint
- Updated `a2aClient.js` streaming and sync methods to proxy through server
- All A2A communication now goes through `/api/proxy/*` endpoints

### Development Workflow
```bash
npm run dev          # Starts both client (3000) and server (3001)
npm run dev:client   # Client only with HMR on port 3000
npm run dev:server   # Server only with nodemon on port 3001
```

### Production Workflow
```bash
npm run build        # Build client to dist/
npm start            # Start Express server on port 3000
```

### Docker
- Multi-stage build: Node.js builder → Node.js runtime
- Port 3000 (changed from 8080)
- Health check uses Node.js HTTP instead of wget
- Runs as non-root user (10000)

## Benefits

1. **No CORS Issues**: Server-side proxy eliminates CORS problems
2. **Better Security**: Agent endpoints not exposed to client
3. **Single Production Server**: One process serves both static files and API
4. **Request Logging**: Server can log all A2A communication
5. **Future Extensibility**: Easy to add authentication, rate limiting, caching

## File Extensions Requirement

⚠️ **Important**: With `"type": "module"` in package.json, all relative imports MUST include file extensions:

```javascript
// ✅ Correct
import { A2AClient } from './a2aClient.js';
import ChatMessage from './ChatMessage.jsx';

// ❌ Wrong
import { A2AClient } from './a2aClient';
import ChatMessage from './ChatMessage';
```

## Testing Checklist

- [x] Build completes successfully
- [x] Dist folder generated with all assets
- [x] All ES module imports have extensions
- [x] Dockerfile updated for Node.js
- [x] docker-compose.yml updated
- [x] Documentation updated (CLAUDE.md, SETUP.md)
- [ ] Test dev mode (`npm run dev`)
- [ ] Test production mode (`npm run build && npm start`)
- [ ] Test Docker build and run
- [ ] Test A2A agent connection through proxy

## Next Steps

1. Test the application in development mode
2. Test A2A connection with a real agent
3. Verify Docker build and deployment
4. Update CI/CD pipelines if needed
5. Consider adding environment variables for configuration
