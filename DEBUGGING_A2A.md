# Debugging A2A Connection Issues

## Common "Failed to Fetch" Errors

When you see "failed to fetch" errors, it's usually one of these issues:

### 1. Agent Endpoint Not Accessible from Server

**Problem**: The Express server (running on 3001) can't reach your A2A agent endpoint.

**Test it**:
```bash
# From your terminal where the server is running
curl https://agent-orchestrator-python-test-01-dev-lhcdt.agentic-system-design.002.eastus2.containers.sbp.eyclienthub.com/.well-known/agent-card.json
```

**Or use the built-in test endpoint**:
```bash
# Start your dev server first
npm run dev:server

# In another terminal, test the connection
curl "http://localhost:3001/api/proxy/test?url=https://agent-orchestrator-python-test-01-dev-lhcdt.agentic-system-design.002.eastus2.containers.sbp.eyclienthub.com/.well-known/agent-card.json"
```

**Solutions**:
- Ensure your agent endpoint is publicly accessible
- Check firewall rules
- Verify DNS resolution
- Check for VPN/network restrictions

### 2. HTTPS/SSL Certificate Issues

**Problem**: The agent endpoint uses HTTPS with an invalid or self-signed certificate.

**Check server logs**: Look for messages like "certificate verify failed" or "self signed certificate"

**Temporary Solution** (development only):
```javascript
// In server/routes/proxy.js, add to fetch options:
import https from 'https';

const agent = new https.Agent({  
  rejectUnauthorized: false
});

// In fetch calls:
await fetch(url, {
  agent,
  // ... other options
});
```

**⚠️ WARNING**: Only use `rejectUnauthorized: false` in development! Never in production!

### 3. Agent Card Not Found (404)

**Problem**: The agent doesn't have the required `.well-known/agent-card.json` file.

**Test it**:
```bash
curl -v https://YOUR-AGENT-ENDPOINT/.well-known/agent-card.json
```

**Expected response**: JSON with at least a `name` field:
```json
{
  "name": "My Agent",
  "version": "1.0.0",
  "description": "Agent description"
}
```

**Solution**: Ensure your A2A agent implements the agent card endpoint.

### 4. CORS (shouldn't happen with proxy)

**Problem**: Even though we're using a server-side proxy, CORS headers might be missing.

**Check**: The Express server has CORS enabled:
```javascript
app.use(cors());
```

**If still failing**: Check browser console for CORS errors.

### 5. Timeout Issues

**Problem**: Agent takes too long to respond.

**Default timeouts**:
- Discovery: 10 seconds
- Streaming: No timeout (uses streaming)
- Sync requests: 30 seconds

**Increase timeout** (in `server/routes/proxy.js`):
```javascript
// For discovery
const response = await fetchWithTimeout(agentCardUrl, {
  // options
}, 30000); // Increase to 30 seconds

// For sync requests
const response = await fetchWithTimeout(sendEndpoint, {
  // options
}, 60000); // Increase to 60 seconds
```

## Step-by-Step Debugging

### Step 1: Check Server Logs

Start the dev server with logging:
```bash
npm run dev:server
```

Watch for log messages like:
- `[Proxy] Discovering agent: <url>`
- `[Proxy] Response status: 200 OK`
- `[Proxy] Discovery success: <agent-name>`

### Step 2: Test Direct Connection

From your server machine:
```bash
# Test agent card endpoint
curl -v https://YOUR-AGENT-ENDPOINT/.well-known/agent-card.json

# Expected: 200 OK with JSON response
```

### Step 3: Test Through Proxy

```bash
# Make sure server is running on 3001
curl "http://localhost:3001/api/proxy/discover?endpoint=https://YOUR-AGENT-ENDPOINT"

# Expected: {"success": true, "agentCard": {...}}
```

### Step 4: Check Browser Network Tab

1. Open browser DevTools (F12)
2. Go to Network tab
3. Try connecting to agent
4. Look for requests to `/api/proxy/discover`
5. Check:
   - Request status (should be 200)
   - Response body (should have `success: true`)
   - Any error messages

### Step 5: Enable Verbose Logging

Add more logging in `server/routes/proxy.js`:

```javascript
// At the start of /discover route
console.log('[Proxy] Request headers:', req.headers);
console.log('[Proxy] Query params:', req.query);

// After fetch
console.log('[Proxy] Response headers:', Object.fromEntries(response.headers.entries()));
```

## Common Solutions

### Solution 1: Agent Behind Authentication

If your agent requires authentication:

```javascript
// In server/routes/proxy.js
const response = await fetchWithTimeout(agentCardUrl, {
  method: 'GET',
  headers: {
    'Accept': 'application/json',
    'User-Agent': 'AG-UI-Proxy/1.0',
    'Authorization': 'Bearer YOUR-TOKEN', // Add auth header
  },
}, 10000);
```

### Solution 2: Custom Headers Required

Some agents may require specific headers:

```javascript
headers: {
  'Accept': 'application/json',
  'User-Agent': 'AG-UI-Proxy/1.0',
  'X-Custom-Header': 'value',
  'X-API-Key': 'your-api-key',
}
```

### Solution 3: Network Connectivity Issues

If running in Docker or on a different network:

```bash
# Test from inside the container
docker exec -it ag-ui-prototype-wc sh
curl https://YOUR-AGENT-ENDPOINT/.well-known/agent-card.json

# Or test DNS resolution
docker exec -it ag-ui-prototype-wc nslookup agent-orchestrator-python-test-01-dev-lhcdt.agentic-system-design.002.eastus2.containers.sbp.eyclienthub.com
```

### Solution 4: Agent URL Format

Make sure the agent URL is correct:
- ✅ `https://agent.example.com`
- ✅ `https://agent.example.com:8080`
- ❌ `https://agent.example.com/` (remove trailing slash - proxy will handle it)
- ❌ `https://agent.example.com/.well-known/agent-card.json` (don't include the path)

## Testing Your Specific Endpoint

For your endpoint:
```
https://agent-orchestrator-python-test-01-dev-lhcdt.agentic-system-design.002.eastus2.containers.sbp.eyclienthub.com
```

**Test commands**:
```bash
# 1. Test agent card directly
curl -v https://agent-orchestrator-python-test-01-dev-lhcdt.agentic-system-design.002.eastus2.containers.sbp.eyclienthub.com/.well-known/agent-card.json

# 2. Test through proxy (with dev server running)
curl "http://localhost:3001/api/proxy/test?url=https://agent-orchestrator-python-test-01-dev-lhcdt.agentic-system-design.002.eastus2.containers.sbp.eyclienthub.com/.well-known/agent-card.json"

# 3. Test discovery endpoint
curl "http://localhost:3001/api/proxy/discover?endpoint=https://agent-orchestrator-python-test-01-dev-lhcdt.agentic-system-design.002.eastus2.containers.sbp.eyclienthub.com"
```

## Environment-Specific Issues

### Corporate Network / VPN

- Check if you need to be on VPN to access the agent
- Check proxy settings: `echo $HTTP_PROXY $HTTPS_PROXY`
- May need to configure Node.js to use corporate proxy

### Docker

- Ensure container can access external networks
- Use `host.docker.internal` if agent is on host machine
- Check Docker network settings

### Cloud Deployment

- Ensure security groups allow outbound HTTPS
- Check NAT gateway configuration
- Verify service mesh / network policies

## Getting Help

When reporting issues, include:

1. **Server logs**: Full output from `npm run dev:server`
2. **Browser console**: Any errors from browser DevTools
3. **Network tab**: Screenshot of failed request
4. **Curl output**: Results of direct curl tests
5. **Environment**: OS, Node version, Docker version (if applicable)

## Quick Checklist

- [ ] Agent endpoint is accessible from server machine
- [ ] Agent has `.well-known/agent-card.json` endpoint
- [ ] Agent returns valid JSON with `name` field
- [ ] No firewall blocking the connection
- [ ] HTTPS certificate is valid (or development workaround in place)
- [ ] Server logs show the discovery attempt
- [ ] No CORS errors in browser console
- [ ] Correct agent URL format (no trailing slash, no path)
