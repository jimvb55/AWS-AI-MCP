import { Router, Request, Response } from 'express';
import { mcpClient } from '../services/mcpClient';
import { DiagramRequest, DiagramResponse } from '../types';

const router = Router();

router.post('/generate', async (req: Request, res: Response) => {
  try {
    const { description, diagramType = 'architecture' }: DiagramRequest = req.body;

    if (!description) {
      return res.status(400).json({ error: 'Description is required' });
    }

    // Generate diagram via MCP
    const result = await mcpClient.callTool('aws-diagram', 'generate_diagram', {
      code: description,
      workspace_dir: '/app/diagrams',
    });

    const response: DiagramResponse = {
      success: true,
      diagramUrl: result.diagramUrl || result.path,
      timestamp: new Date().toISOString(),
    };

    res.json(response);
  } catch (error) {
    console.error('Diagram generation error:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to generate diagram',
      message: error instanceof Error ? error.message : 'Unknown error',
      timestamp: new Date().toISOString(),
    });
  }
});

router.get('/examples', async (req: Request, res: Response) => {
  try {
    const result = await mcpClient.callTool('aws-diagram', 'get_diagram_examples', {
      diagram_type: 'all',
    });

    res.json({
      success: true,
      data: result,
      timestamp: new Date().toISOString(),
    });
  } catch (error) {
    console.error('Get diagram examples error:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to get diagram examples',
      message: error instanceof Error ? error.message : 'Unknown error',
      timestamp: new Date().toISOString(),
    });
  }
});

router.get('/icons', async (req: Request, res: Response) => {
  try {
    const { provider, service } = req.query;

    const result = await mcpClient.callTool('aws-diagram', 'list_icons', {
      provider_filter: provider as string,
      service_filter: service as string,
    });

    res.json({
      success: true,
      data: result,
      timestamp: new Date().toISOString(),
    });
  } catch (error) {
    console.error('List icons error:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to list icons',
      message: error instanceof Error ? error.message : 'Unknown error',
      timestamp: new Date().toISOString(),
    });
  }
});

export default router;
