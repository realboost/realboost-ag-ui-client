import express from 'express';
import cors from 'cors';
import path from 'path';
import { fileURLToPath } from 'url';
import proxyRouter from './routes/proxy.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const NODE_ENV = process.env.NODE_ENV || 'development';
const PORT = process.env.PORT || (NODE_ENV === 'development' ? 3060 : 3000);

app.use(cors());
app.use(express.json());

// Proxy routes for A2A agent communication
app.use('/api/proxy', proxyRouter);

// Health check endpoint
app.get('/health', (req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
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
