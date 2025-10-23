import { Router, Request, Response } from 'express';
import { aiService } from '../services/aiService';
import { mcpClient } from '../services/mcpClient';
import { ChatRequest, ChatResponse } from '../types';

const router = Router();

router.post('/', async (req: Request, res: Response) => {
  try {
    const { message, history = [] }: ChatRequest = req.body;

    if (!message) {
      return res.status(400).json({ error: 'Message is required' });
    }

    // Analyze query with AI
    const analysis = await aiService.analyzeQuery(message, history);

    let responseContent: string;

    // Execute MCP action if needed
    if (analysis.mcpAction) {
      const mcpResult = await mcpClient.callTool(
        analysis.mcpAction.server,
        analysis.mcpAction.tool,
        analysis.mcpAction.args
      );

      // Format MCP result with AI
      responseContent = await aiService.formatResponse(mcpResult, message);
    } else if (analysis.response) {
      responseContent = analysis.response;
    } else {
      // Fallback to direct chat
      responseContent = await aiService.chat(message, history);
    }

    const response: ChatResponse = {
      response: responseContent,
      timestamp: new Date().toISOString(),
    };

    res.json(response);
  } catch (error) {
    console.error('Chat error:', error);
    res.status(500).json({
      error: 'Failed to process chat message',
      message: error instanceof Error ? error.message : 'Unknown error',
    });
  }
});

export default router;
