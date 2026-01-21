import express from 'express';
import cors from 'cors';
import path from 'path';
import { fileURLToPath } from 'url';
import proxyRouter from './routes/proxy.js';
import copilotkitRouter from './routes/copilotkit.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const NODE_ENV = process.env.NODE_ENV || 'development';
const PORT = process.env.PORT || (NODE_ENV === 'development' ? 3060 : 3000);

app.use(cors());
app.use(express.json());

// CopilotKit runtime endpoint
app.use('/api/copilotkit', copilotkitRouter);

// Proxy routes for A2A agent communication
app.use('/api/proxy', proxyRouter);

// Direct AG-UI endpoint proxy - forward to backend agent
app.post('/agui', async (req, res) => {
  const BACKEND_AGENT_URL = process.env.BACKEND_AGENT_URL || 'http://localhost:5020';
  
  try {
    console.log('[AG-UI Proxy] Forwarding request to:', `${BACKEND_AGENT_URL}/agui`);
    
    const fetch = (await import('node-fetch')).default;
    
    // Forward the request to the backend agent
    const response = await fetch(`${BACKEND_AGENT_URL}/agui`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Accept': 'text/event-stream',
      },
      body: JSON.stringify(req.body),
    });

    if (!response.ok) {
      console.error(`[AG-UI Proxy] Backend error: ${response.status}`);
      return res.status(response.status).json({
        error: `Backend agent error: ${response.status} ${response.statusText}`
      });
    }

    // Set up SSE headers
    res.setHeader('Content-Type', 'text/event-stream');
    res.setHeader('Cache-Control', 'no-cache');
    res.setHeader('Connection', 'keep-alive');
    res.setHeader('X-Accel-Buffering', 'no');

    // Pipe the stream to the client
    response.body.pipe(res);

    // Handle client disconnect
    req.on('close', () => {
      console.log('[AG-UI Proxy] Client disconnected');
      response.body.destroy();
    });

  } catch (error) {
    console.error('[AG-UI Proxy] Error:', error.message);
    res.status(500).json({ error: error.message });
  }
});

// Health check endpoint
app.get('/health', (req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

// Mock agent card endpoint for local development (bypasses auth requirement)
app.get('/.well-known/agent-card.json', (req, res) => {
  res.json({
    name: 'RealBoost AG-UI Agent',
    description: 'Real estate intelligence agent with AG-UI protocol support',
    version: '1.0.0',
    provider: {
      organization: 'RealBoost'
    },
    protocols: ['ag-ui', 'a2a'],
    capabilities: {
      streaming: true,
      protocols: ['ag-ui']
    },
    defaultInputModes: ['text'],
    defaultOutputModes: ['text'],
    skills: [
      {
        id: 'weather',
        name: 'Weather Information',
        description: 'Get weather information for any location'
      },
      {
        id: 'analytics',
        name: 'Analytics & Charts',
        description: 'Generate data visualizations and analytics'
      },
      {
        id: 'polls',
        name: 'Polls & Surveys',
        description: 'Create interactive polls and surveys'
      }
    ]
  });
});

// Debug endpoint to test external connectivity
app.get('/api/proxy/test', async (req, res) => {
  const { url } = req.query;
  if (!url) {
    return res.status(400).json({ error: 'Missing url parameter' });
  }

  try {
    const fetch = (await import('node-fetch')).default;
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 5000);
    
    console.log(`[Test] Testing connection to: ${url}`);
    
    const response = await fetch(url, {
      method: 'GET',
      signal: controller.signal,
      headers: {
        'User-Agent': 'AG-UI-Proxy-Test/1.0',
      },
    });
    
    clearTimeout(timeout);
    
    const body = await response.text();
    
    res.json({
      success: true,
      status: response.status,
      statusText: response.statusText,
      headers: Object.fromEntries(response.headers.entries()),
      bodyPreview: body.substring(0, 500),
    });
  } catch (error) {
    console.error(`[Test] Connection test failed:`, error.message);
    res.json({
      success: false,
      error: error.message,
      type: error.name,
    });
  }
});

// Serve static files in production
if (NODE_ENV === 'production') {
  const distPath = path.join(__dirname, '../dist');
  app.use(express.static(distPath));

  app.get('*', (req, res) => {
    res.sendFile(path.join(distPath, 'index.html'));
  });
}

// Error handling middleware
app.use((err, req, res, next) => {
  console.error('Server error:', err);
  res.status(err.status || 500).json({
    error: err.message || 'Internal server error',
    ...(NODE_ENV === 'development' && { stack: err.stack }),
  });
});

app.listen(PORT, () => {
  console.log(`[Server] Running in ${NODE_ENV} mode`);
  console.log(`[Server] Listening on http://localhost:${PORT}`);
  if (NODE_ENV === 'production') {
    console.log(`[Server] Serving static files from dist/`);
  }
});
