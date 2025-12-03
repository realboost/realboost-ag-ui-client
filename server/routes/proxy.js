import express from 'express';
import fetch from 'node-fetch';

const router = express.Router();

// Timeout wrapper for fetch
const fetchWithTimeout = async (url, options = {}, timeoutMs = 10000) => {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), timeoutMs);
  
  try {
    const response = await fetch(url, {
      ...options,
      signal: controller.signal,
    });
    clearTimeout(timeout);
    return response;
  } catch (error) {
    clearTimeout(timeout);
    if (error.name === 'AbortError') {
      throw new Error(`Request timeout after ${timeoutMs}ms`);
    }
    throw error;
  }
};

// Agent card discovery endpoint
router.get('/discover', async (req, res) => {
  const { endpoint } = req.query;

  if (!endpoint) {
    console.error('[Proxy] Discovery error: Missing endpoint parameter');
    return res.status(400).json({ 
      success: false,
      error: 'Missing endpoint parameter' 
    });
  }

  try {
    const normalizedUrl = endpoint.replace(/\/$/, '');
    const agentCardUrl = `${normalizedUrl}/.well-known/agent-card.json`;

    console.log(`[Proxy] Discovering agent: ${agentCardUrl}`);

    const response = await fetchWithTimeout(agentCardUrl, {
      method: 'GET',
      headers: {
        'Accept': 'application/json',
        'User-Agent': 'AG-UI-Proxy/1.0',
      },
    }, 10000);

    console.log(`[Proxy] Response status: ${response.status} ${response.statusText}`);

    if (!response.ok) {
      const errorText = await response.text().catch(() => '');
      console.error(`[Proxy] Discovery failed: ${response.status} ${response.statusText}`, errorText);
      return res.status(response.status).json({
        success: false,
        error: `Failed to fetch agent card: ${response.status} ${response.statusText}`,
        details: errorText,
      });
    }

    const contentType = response.headers.get('content-type');
    console.log(`[Proxy] Response content-type: ${contentType}`);

    const agentCard = await response.json();

    if (!agentCard.name) {
      console.error('[Proxy] Invalid agent card: missing name field', agentCard);
      return res.status(400).json({
        success: false,
        error: 'Invalid agent card: missing required "name" field',
      });
    }

    console.log(`[Proxy] Discovery success: ${agentCard.name}`);

    res.json({
      success: true,
      agentCard,
    });
  } catch (error) {
    console.error('[Proxy] Discovery error:', error.message, error.stack);
    res.status(500).json({
      success: false,
      error: `Discovery failed: ${error.message}`,
    });
  }
});

// AG-UI agent endpoint (SSE streaming)
router.post('/agent', async (req, res) => {
  const { endpoint, request } = req.body;

  if (!endpoint || !request) {
    console.error('[Proxy] Agent error: Missing parameters');
    return res.status(400).json({ error: 'Missing endpoint or request parameters' });
  }

  try {
    const agentEndpoint = `${endpoint}/agent`;

    console.log(`[Proxy] Agent streaming to: ${agentEndpoint}`);
    console.log(`[Proxy] Request payload:`, JSON.stringify(request, null, 2));

    // Set up SSE headers
    res.setHeader('Content-Type', 'text/event-stream');
    res.setHeader('Cache-Control', 'no-cache');
    res.setHeader('Connection', 'keep-alive');
    res.setHeader('X-Accel-Buffering', 'no');

    const response = await fetch(agentEndpoint, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Accept': 'text/event-stream',
        'User-Agent': 'AG-UI-Proxy/1.0',
      },
      body: JSON.stringify(request),
    });

    console.log(`[Proxy] Agent response status: ${response.status} ${response.statusText}`);

    if (!response.ok) {
      const errorText = await response.text();
      console.error(`[Proxy] Agent error: ${response.status}`, errorText);
      res.write(`data: ${JSON.stringify({
        error: {
          message: `HTTP ${response.status}: ${response.statusText}`,
          code: response.status,
          details: errorText,
        },
      })}\n\n`);
      res.end();
      return;
    }

    // Pipe the stream to the client
    response.body.on('data', (chunk) => {
      res.write(chunk);
    });

    response.body.on('end', () => {
      console.log('[Proxy] Agent stream completed');
      res.end();
    });

    response.body.on('error', (error) => {
      console.error('[Proxy] Agent stream error:', error.message, error.stack);
      res.write(`data: ${JSON.stringify({
        error: {
          message: error.message,
          code: 'STREAM_ERROR',
        },
      })}\n\n`);
      res.end();
    });

    // Handle client disconnect
    req.on('close', () => {
      console.log('[Proxy] Client disconnected from agent stream');
      response.body.destroy();
    });
  } catch (error) {
    console.error('[Proxy] Agent setup error:', error.message, error.stack);
    res.write(`data: ${JSON.stringify({
      error: {
        message: error.message,
        code: 'SETUP_ERROR',
      },
    })}\n\n`);
    res.end();
  }
});

export default router;
