import { WebSocketServer, WebSocket } from 'ws';
import { aiService } from './aiService';
import { mcpClient } from './mcpClient';
import { ChatMessage, WebSocketMessage } from '../types';

interface ClientConnection {
  ws: WebSocket;
  history: ChatMessage[];
}

const clients = new Map<string, ClientConnection>();

export function setupWebSocket(wss: WebSocketServer) {
  wss.on('connection', (ws: WebSocket) => {
    const clientId = Math.random().toString(36).substring(7);
    clients.set(clientId, { ws, history: [] });

    console.log(`Client connected: ${clientId}`);

    ws.on('message', async (data: Buffer) => {
      try {
        const message: WebSocketMessage = JSON.parse(data.toString());
        await handleMessage(clientId, message);
      } catch (error) {
        console.error('WebSocket message error:', error);
        sendMessage(ws, {
          type: 'error',
          payload: { error: 'Failed to process message' },
        });
      }
    });

    ws.on('close', () => {
      console.log(`Client disconnected: ${clientId}`);
      clients.delete(clientId);
    });

    ws.on('error', (error) => {
      console.error(`WebSocket error for ${clientId}:`, error);
    });

    // Send welcome message
    sendMessage(ws, {
      type: 'status',
      payload: { message: 'Connected to AWS AI Assistant' },
    });
  });
}

async function handleMessage(clientId: string, message: WebSocketMessage) {
  const client = clients.get(clientId);
  if (!client) return;

  const { ws, history } = client;

  try {
    if (message.type === 'chat') {
      const userMessage = message.payload.message;

      // Add user message to history
      const userMsg: ChatMessage = {
        role: 'user',
        content: userMessage,
        timestamp: new Date().toISOString(),
      };
      history.push(userMsg);

      // Send status update
      sendMessage(ws, {
        type: 'status',
        payload: { message: 'Analyzing your query...' },
      });

      // Analyze query with AI
      const analysis = await aiService.analyzeQuery(userMessage, history);

      let responseContent: string;

      // Execute MCP action if needed
      if (analysis.mcpAction) {
        sendMessage(ws, {
          type: 'status',
          payload: { message: `Executing ${analysis.mcpAction.tool}...` },
        });

        const mcpResult = await mcpClient.callTool(
          analysis.mcpAction.server,
          analysis.mcpAction.tool,
          analysis.mcpAction.args
        );

        // Format MCP result with AI
        responseContent = await aiService.formatResponse(mcpResult, userMessage);
      } else if (analysis.response) {
        responseContent = analysis.response;
      } else {
        // Fallback to direct chat
        responseContent = await aiService.chat(userMessage, history);
      }

      // Add assistant response to history
      const assistantMsg: ChatMessage = {
        role: 'assistant',
        content: responseContent,
        timestamp: new Date().toISOString(),
      };
      history.push(assistantMsg);

      // Send response
      sendMessage(ws, {
        type: 'chat',
        payload: {
          message: responseContent,
          timestamp: new Date().toISOString(),
        },
      });
    }
  } catch (error) {
    console.error('Error handling message:', error);
    sendMessage(ws, {
      type: 'error',
      payload: {
        error: error instanceof Error ? error.message : 'Unknown error occurred',
      },
    });
  }
}

function sendMessage(ws: WebSocket, message: WebSocketMessage) {
  if (ws.readyState === WebSocket.OPEN) {
    ws.send(JSON.stringify(message));
  }
}
