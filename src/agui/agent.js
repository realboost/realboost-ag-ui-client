/**
 * A2A Agent Simulator
 * 
 * Simulates an Agent-to-Agent communication pattern where
 * a coordinator agent discovers and invokes specialized agents
 * (Weather Agent, Analytics Agent, etc.) and returns AG-UI
 * formatted events for the frontend to consume.
 * 
 * In production, this would be replaced with actual A2A protocol
 * communication over HTTP/SSE/WebSocket.
 */

import { v4 as uuidv4 } from 'uuid';
import { EventType, createEvent, WidgetType, ChartVariant } from './types';
import { generateWeatherData, generateChartData, generatePollData, 
         generateStatsData, generateCalendarData, generateTableData } from './dataGenerators';
import { getOpportunityById } from '../data/mockOpportunities';

/**
 * A2A Agent class that processes queries and emits AG-UI events
 */
export class A2AAgent {
  constructor(onEvent) {
    this.onEvent = onEvent;
    this.runId = null;
    this.threadId = uuidv4();
  }

  /**
   * Generate unique IDs for AG-UI events
   */
  generateId(prefix = 'id') {
    return `${prefix}_${uuidv4().slice(0, 8)}`;
  }

  /**
   * Emit an AG-UI event with optional delay (simulates network latency)
   */
  async emit(type, payload = {}, delay = 50) {
    await new Promise(resolve => setTimeout(resolve, delay));
    const event = createEvent(type, payload, this.runId, this.threadId);
    this.onEvent(event);
    return event;
  }

  /**
   * Stream text character by character (simulates LLM token streaming)
   */
  async streamText(text, messageId) {
    await this.emit(EventType.TEXT_MESSAGE_START, { 
      messageId, 
      role: 'assistant' 
    });

    // Stream in chunks of ~5 characters
    const chunkSize = 5;
    for (let i = 0; i < text.length; i += chunkSize) {
      await this.emit(
        EventType.TEXT_MESSAGE_CONTENT, 
        { messageId, delta: text.slice(i, i + chunkSize) },
        18 // Fast streaming delay
      );
    }

    await this.emit(EventType.TEXT_MESSAGE_END, { messageId });
    return text;
  }

  /**
   * Parse user query to determine intent
   */
  parseIntent(query) {
    const q = query.toLowerCase();

    // Weather intent
    if (/weather|temperature|forecast|climate|rain|sunny/.test(q)) {
      const cities = {
        'austin': 'Austin, TX',
        'new york': 'New York, NY',
        'san francisco': 'San Francisco, CA',
        'seattle': 'Seattle, WA',
        'miami': 'Miami, FL',
        'chicago': 'Chicago, IL',
        'denver': 'Denver, CO',
        'london': 'London, UK',
        'tokyo': 'Tokyo, JP',
        'paris': 'Paris, FR',
        'los angeles': 'Los Angeles, CA',
        'boston': 'Boston, MA',
      };
      const foundCity = Object.keys(cities).find(city => q.includes(city));
      return { 
        type: WidgetType.WEATHER, 
        location: foundCity ? cities[foundCity] : 'Austin, TX' 
      };
    }

    // Chart intent
    if (/chart|graph|analytics|revenue|sales|trend|visualization/.test(q)) {
      let variant = ChartVariant.LINE;
      if (q.includes('bar')) variant = ChartVariant.BAR;
      if (q.includes('pie') || q.includes('donut')) variant = ChartVariant.PIE;
      if (q.includes('area')) variant = ChartVariant.AREA;
      return { type: WidgetType.CHART, variant };
    }

    // Poll intent
    if (/poll|vote|survey|opinion|choose/.test(q)) {
      return { type: WidgetType.POLL };
    }

    // Stats/Dashboard intent
    if (/stats|metric|dashboard|kpi|performance/.test(q)) {
      return { type: WidgetType.STATS };
    }

    // Calendar intent
    if (/calendar|schedule|meeting|appointment|agenda/.test(q)) {
      return { type: WidgetType.CALENDAR };
    }

    // Table intent
    if (/table|inventory|list|products|data/.test(q)) {
      return { type: WidgetType.TABLE };
    }

    // Opportunity selection intent
    if (/show.*opportunit|my opportunit|list.*opportunit|view.*opportunit|select.*opportunit/i.test(q)) {
      return { type: 'opportunity_selection' };
    }

    // Opportunity summary intent
    if (/opportunity.*summary|full.*details|detailed.*summary|properties.*interest/.test(q)) {
      return { type: 'opportunity_summary' };
    }

    // Help/unknown intent
    return { type: 'help' };
  }

  /**
   * Generate widget data based on intent
   */
  generateWidgetData(intent, context = {}) {
    switch (intent.type) {
      case WidgetType.WEATHER:
        return generateWeatherData(intent.location);
      case WidgetType.CHART:
        return generateChartData(intent.variant);
      case WidgetType.POLL:
        return generatePollData();
      case WidgetType.STATS:
        return generateStatsData();
      case WidgetType.CALENDAR:
        return generateCalendarData();
      case WidgetType.TABLE:
        return generateTableData();
      case 'opportunity_selection':
        return {}; // OpportunitySelectionWidget gets data from mockOpportunities directly
      case 'opportunity_summary':
        return this.generateOpportunitySummary(context);
      default:
        return null;
    }
  }

  /**
   * Generate opportunity summary with properties of interest
   */
  generateOpportunitySummary(context) {
    const opportunityId = context?.opportunity?.id || 'opp_001';
    const opportunity = getOpportunityById(opportunityId);
    
    if (!opportunity) return null;

    // Add mock properties of interest
    const propertiesOfInterest = [
      {
        address: '456 Willow Creek Drive, Austin TX 78701',
        type: 'Single Family Home',
        price: '$485,000',
        status: 'toured',
        notes: 'Toured last Tuesday, client loved the backyard'
      },
      {
        address: '789 Mountain View Lane, Austin TX 78702',
        type: 'Single Family Home',
        price: '$495,000',
        status: 'scheduled',
        notes: 'Showing scheduled for next Friday'
      },
      {
        address: '321 Lake Shore Boulevard, Austin TX 78703',
        type: 'Single Family Home',
        price: '$460,000',
        status: 'interested',
        notes: 'Client requested more photos'
      }
    ];

    return {
      ...opportunity,
      propertiesOfInterest
    };
  }

  /**
   * Generate response text based on intent
   */
  getResponseText(intent, context = {}) {
    const clientName = context?.opportunity?.clientName || 'the client';
    
    const responses = {
      [WidgetType.WEATHER]: `Connected to Weather Agent via A2A protocol. Here's the current forecast for ${intent.location}:`,
      [WidgetType.CHART]: `Analytics Agent returned your ${intent.variant} chart with the latest data:`,
      [WidgetType.POLL]: `Created an interactive poll widget. Click on any option to cast your vote:`,
      [WidgetType.STATS]: `Here's your KPI dashboard with real-time metrics from the Analytics Agent:`,
      [WidgetType.CALENDAR]: `Retrieved your schedule for today from the Calendar Agent:`,
      [WidgetType.TABLE]: `Here's the inventory data table from the Data Agent:`,
      'opportunity_selection': `Here are your current opportunities. Click the pin icon next to any opportunity to set it as your working context:`,
      'opportunity_summary': `Here's the complete opportunity summary for ${clientName}, including all properties they've shown interest in:`,
      'help': `I can help you visualize data with interactive widgets! Try asking:

• "Show my opportunities" - Select and pin an opportunity
• "What's the weather in Seattle?"
• "Show me a revenue line chart"
• "Create a bar chart of sales"
• "Show a pie chart breakdown"
• "Create a poll"
• "Show dashboard metrics"
• "What's my schedule today?"`,
    };
    return responses[intent.type] || responses.help;
  }

  /**
   * Main processing method - orchestrates the full AG-UI event flow
   */
  async process(query, context = {}) {
    this.runId = this.generateId('run');

    // 1. RUN_STARTED - Begin the agent run
    await this.emit(EventType.RUN_STARTED);

    // 2. Parse user intent
    const intent = this.parseIntent(query);

    // 3. STEP_STARTED - A2A Agent Discovery phase
    await this.emit(EventType.STEP_STARTED, { 
      stepName: 'a2a_agent_discovery',
      metadata: { intent: intent.type, context }
    }, 80);

    await this.emit(EventType.STEP_FINISHED, { 
      stepName: 'a2a_agent_discovery' 
    }, 200);

    // 4. Generate widget data
    const widgetData = this.generateWidgetData(intent, context);

    // 5. TOOL_CALL events - Invoke specialized agent
    if (widgetData) {
      const toolCallId = this.generateId('tool');

      await this.emit(EventType.TOOL_CALL_START, {
        toolCallId,
        toolCallName: `${intent.type}_agent.generate_widget`,
        parentMessageId: null,
      }, 100);

      // Stream tool arguments
      const args = JSON.stringify({ 
        intent: intent.type, 
        params: intent 
      });
      await this.emit(EventType.TOOL_CALL_ARGS, {
        toolCallId,
        delta: args,
      }, 150);

      await this.emit(EventType.TOOL_CALL_END, { toolCallId }, 100);

      await this.emit(EventType.TOOL_CALL_RESULT, {
        toolCallId,
        result: { success: true, widgetType: intent.type },
      }, 80);
    }

    // 6. Stream response message
    const messageId = this.generateId('msg');
    const responseText = this.getResponseText(intent, context);
    await this.streamText(responseText, messageId);

    // 7. STATE_SNAPSHOT - Send widget data to frontend
    if (widgetData) {
      await this.emit(EventType.STATE_SNAPSHOT, {
        state: {
          widget: {
            type: intent.type,
            variant: intent.variant,
            data: widgetData,
          },
          lastQuery: query,
          lastIntent: intent.type,
        },
      });
    }

    // 8. RUN_FINISHED - Complete the agent run
    await this.emit(EventType.RUN_FINISHED);

    return {
      text: responseText,
      widget: widgetData ? {
        type: intent.type,
        variant: intent.variant,
        data: widgetData,
      } : null,
    };
  }
}

export default A2AAgent;
