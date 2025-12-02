/**
 * A2A Agent Discovery Service
 *
 * Discovers A2A agents via the .well-known/agent.json endpoint
 * as per the A2A Protocol specification.
 *
 * @see https://a2a-protocol.org/latest/specification/
 */

/**
 * Agent card endpoint path
 */
const AGENT_CARD_PATH = '/.well-known/agent-card.json';

/**
 * Fetch and parse an Agent Card from a given base URL
 * @param {string} baseUrl - The base URL of the agent server (e.g., http://localhost:5015)
 * @returns {Promise<{success: boolean, agentCard?: object, error?: string}>}
 */
export async function discoverAgent(baseUrl) {
  // Normalize URL - remove trailing slash
  const normalizedUrl = baseUrl.replace(/\/$/, '');
  const agentCardUrl = `${normalizedUrl}${AGENT_CARD_PATH}`;

  try {
    console.log(`[A2A Discovery] Fetching: ${agentCardUrl}`);

    const response = await fetch(agentCardUrl, {
      method: 'GET',
      headers: {
        'Accept': 'application/json',
      },
    });

    if (!response.ok) {
      return {
        success: false,
        error: `Failed to fetch agent card: ${response.status} ${response.statusText}`,
      };
    }

    const agentCard = await response.json();

    // Validate required fields per A2A spec
    if (!agentCard.name) {
      return {
        success: false,
        error: 'Invalid agent card: missing required "name" field',
      };
    }

    console.log(`[A2A Discovery] Success: Found agent "${agentCard.name}"`);
    return {
      success: true,
      agentCard,
    };
  } catch (error) {
    return {
      success: false,
      error: `Discovery failed: ${error.message}`,
    };
  }
}

/**
 * Check if an agent supports AG-UI protocol
 * @param {object} agentCard - The agent card JSON
 * @returns {{supported: boolean, capabilities: string[]}}
 */
export function checkAgUiSupport(agentCard) {
  const capabilities = [];

  // Check for AG-UI in capabilities/protocols
  const protocols = agentCard.protocols || agentCard.capabilities?.protocols || [];
  const hasAgUi = protocols.some(p =>
    typeof p === 'string'
      ? p.toLowerCase().includes('ag-ui') || p.toLowerCase().includes('agui')
      : p.name?.toLowerCase().includes('ag-ui') || p.name?.toLowerCase().includes('agui')
  );

  if (hasAgUi) {
    capabilities.push('ag-ui');
  }

  // Check for streaming support (SSE)
  if (agentCard.capabilities?.streaming || agentCard.streaming) {
    capabilities.push('streaming');
  }

  // Check for push notifications
  if (agentCard.capabilities?.pushNotifications || agentCard.pushNotifications) {
    capabilities.push('push-notifications');
  }

  // Check input/output modes
  const inputModes = agentCard.defaultInputModes || agentCard.inputModes || [];
  const outputModes = agentCard.defaultOutputModes || agentCard.outputModes || [];

  if (inputModes.includes('text')) capabilities.push('text-input');
  if (outputModes.includes('text')) capabilities.push('text-output');
  if (inputModes.includes('file') || inputModes.includes('data')) capabilities.push('file-input');

  return {
    supported: hasAgUi || capabilities.length > 0,
    capabilities,
  };
}

/**
 * Get the service endpoint URL from an agent card
 * @param {object} agentCard - The agent card JSON
 * @param {string} baseUrl - The base URL used for discovery
 * @returns {string} The service endpoint URL
 */
export function getServiceEndpoint(agentCard, baseUrl) {
  // Check for explicit URL field
  if (agentCard.url) return agentCard.url;
  if (agentCard.serviceEndpoint) return agentCard.serviceEndpoint;
  if (agentCard.endpoint) return agentCard.endpoint;

  // Fall back to base URL
  return baseUrl;
}

/**
 * Format agent card info for display
 * @param {object} agentCard - The agent card JSON
 * @returns {object} Formatted agent info
 */
export function formatAgentInfo(agentCard) {
  return {
    name: agentCard.name || 'Unknown Agent',
    description: agentCard.description || 'No description available',
    version: agentCard.version || '1.0.0',
    provider: agentCard.provider?.organization || agentCard.provider || 'Unknown',
    skills: (agentCard.skills || []).map(s => ({
      id: s.id || s.name,
      name: s.name || s.id,
      description: s.description || '',
    })),
    documentationUrl: agentCard.documentationUrl || null,
  };
}

export default {
  discoverAgent,
  checkAgUiSupport,
  getServiceEndpoint,
  formatAgentInfo,
};
