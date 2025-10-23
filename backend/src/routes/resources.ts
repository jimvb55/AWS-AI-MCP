import { Router, Request, Response } from 'express';
import { mcpClient } from '../services/mcpClient';
import { ResourceQueryRequest, ResourceQueryResponse } from '../types';

const router = Router();

router.post('/query', async (req: Request, res: Response) => {
  try {
    const { command, region }: ResourceQueryRequest = req.body;

    if (!command) {
      return res.status(400).json({ error: 'Command is required' });
    }

    // Call AWS API via MCP
    const result = await mcpClient.callTool('aws-core', 'aws_api_call_aws', {
      cli_command: command,
    });

    const response: ResourceQueryResponse = {
      success: true,
      data: result,
      timestamp: new Date().toISOString(),
    };

    res.json(response);
  } catch (error) {
    console.error('Resource query error:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to query resources',
      message: error instanceof Error ? error.message : 'Unknown error',
      timestamp: new Date().toISOString(),
    });
  }
});

router.post('/suggest', async (req: Request, res: Response) => {
  try {
    const { query } = req.body;

    if (!query) {
      return res.status(400).json({ error: 'Query is required' });
    }

    // Suggest AWS commands via MCP
    const result = await mcpClient.callTool('aws-core', 'aws_api_suggest_aws_commands', {
      query,
    });

    res.json({
      success: true,
      data: result,
      timestamp: new Date().toISOString(),
    });
  } catch (error) {
    console.error('Command suggestion error:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to suggest commands',
      message: error instanceof Error ? error.message : 'Unknown error',
      timestamp: new Date().toISOString(),
    });
  }
});

export default router;
