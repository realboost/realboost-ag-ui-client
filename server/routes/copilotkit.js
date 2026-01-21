import express from 'express';

const router = express.Router();

/**
 * CopilotKit Info Endpoint
 * Required by CopilotKit to discover available agents
 */
router.get('/info', async (req, res) => {
  try {
    res.json({
      agents: [
        {
          name: 'ag-ui-agent',
          description: 'AG-UI Protocol Agent with AgentMachine widgets',
          capabilities: ['chat', 'widgets', 'ag-ui-protocol'],
        }
      ],
      runtime: {
        version: '1.0.0',
        protocol: 'ag-ui',
      },
    });
  } catch (error) {
    console.error('[CopilotKit] Info error:', error);
    res.status(500).json({ error: error.message });
  }
});

/**
 * CopilotKit Runtime Endpoint
 * 
 * This endpoint handles CopilotKit requests and forwards them to the AG-UI agent.
 * It bridges CopilotKit's protocol with the existing AG-UI protocol implementation.
 */
router.post('/', async (req, res) => {
  try {
    const { messages, state, agentName } = req.body;
    
    // Set up SSE headers for streaming
    res.setHeader('Content-Type', 'text/event-stream');
    res.setHeader('Cache-Control', 'no-cache');
    res.setHeader('Connection', 'keep-alive');
    
    // Get the agent endpoint from request or use default (realboost-ag-ui-server-agent on 5020)
    const agentEndpoint = req.headers['x-agent-endpoint'] || process.env.AGENT_ENDPOINT || 'http://localhost:5020';
    
    console.log('[CopilotKit] Processing request with', messages?.length || 0, 'messages');
    console.log('[CopilotKit] Agent endpoint:', agentEndpoint);
    console.log('[CopilotKit] Agent name:', agentName);
    
    // Forward to AG-UI agent through our proxy
    const fetch = (await import('node-fetch')).default;
    
    try {
      // Direct connection to AG-UI server agent on port 5020
      const aguiEndpoint = `${agentEndpoint}/agui`;
      
      console.log('[CopilotKit] Connecting to AG-UI endpoint:', aguiEndpoint);
      
      // Extract last user message
      const lastMessage = messages && messages.length > 0 
        ? messages[messages.length - 1]
        : null;
      
      if (!lastMessage || !lastMessage.content) {
        console.warn('[CopilotKit] No message content found');
        res.write(`data: ${JSON.stringify({
          type: 'TEXT_MESSAGE_CONTENT',
          content: "Please send a message to get started.",
        })}\n\n`);
        res.end();
        return;
      }
      
      const agentResponse = await fetch(aguiEndpoint, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Accept': 'text/event-stream',
        },
        body: JSON.stringify({
          message: lastMessage.content,
          context: {
            conversation_history: messages.slice(0, -1).map(m => ({
              role: m.role === 'user' ? 'user' : 'assistant',
              content: m.content,
            })),
            state,
          },
        }),
      });
      
      if (!agentResponse.ok) {
        console.warn(`[CopilotKit] Agent not available: ${agentResponse.status} ${agentResponse.statusText}`);
        
        // Send proper CopilotKit formatted response
        res.write(`data: ${JSON.stringify({
          type: 'TEXT_MESSAGE_CONTENT',
          content: "I'm currently in demo mode. The AgentMachine backend on port 5020 is not available. You can:\n\n1. Toggle 'Mock On' in the header to test widgets\n2. Click the widget buttons to see examples\n3. Start the agent server: `cd ../realboost-ag-ui-server-agent && make dev`\n\nFor more help, type 'help' in the chat.",
        })}\n\n`);
        res.end();
        return;
      }
      
      // Stream the AG-UI response to client, converting to CopilotKit format
      const reader = agentResponse.body;
      let buffer = '';
      
      reader.on('data', (chunk) => {
        buffer += chunk.toString();
        const lines = buffer.split('\n');
        buffer = lines.pop() || '';
        
        for (const line of lines) {
          if (line.startsWith('data: ')) {
            const jsonStr = line.slice(6);
            try {
              const event = JSON.parse(jsonStr);
              
              // Convert AG-UI events to CopilotKit events
              if (event.type === 'TEXT_MESSAGE_CONTENT') {
                res.write(`data: ${JSON.stringify(event)}\n\n`);
              } else if (event.type === 'STATE_SNAPSHOT' && event.state?.widget) {
                // Send widget as a separate message
                res.write(`data: ${JSON.stringify({
                  type: 'TEXT_MESSAGE_CONTENT',
                  content: `[Widget: ${event.state.widget.type}]`,
                })}\n\n`);
                
                // Also send as state update
                res.write(`data: ${JSON.stringify(event)}\n\n`);
              } else {
                // Forward other events as-is
                res.write(`data: ${JSON.stringify(event)}\n\n`);
              }
            } catch (e) {
              console.error('[CopilotKit] Parse error:', e);
            }
          }
        }
      });
      
      reader.on('end', () => {
        res.end();
      });
      
      reader.on('error', (error) => {
        console.error('[CopilotKit] Stream error:', error);
        res.end();
      });
      
    } catch (error) {
      console.error('[CopilotKit] Agent connection error:', error);
      
      // Send error event
      res.write(`data: ${JSON.stringify({
        type: 'error',
        error: error.message,
      })}\n\n`);
      res.end();
    }
    
  } catch (error) {
    console.error('[CopilotKit] Request error:', error);
    res.status(500).json({ error: error.message });
  }
});

export default router;
