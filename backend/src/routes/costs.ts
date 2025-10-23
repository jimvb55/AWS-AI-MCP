import { Router, Request, Response } from 'express';
import { mcpClient } from '../services/mcpClient';
import { CostQueryRequest, CostQueryResponse } from '../types';

const router = Router();

router.post('/query', async (req: Request, res: Response) => {
  try {
    const {
      startDate,
      endDate,
      granularity = 'MONTHLY',
      groupBy = 'SERVICE',
      service,
    }: CostQueryRequest = req.body;

    // Build date range
    const dateRange = {
      start_date: startDate || new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
      end_date: endDate || new Date().toISOString().split('T')[0],
    };

    // Build filter if service is specified
    const filterExpression = service
      ? {
          Dimensions: {
            Key: 'SERVICE',
            Values: [service],
            MatchOptions: ['EQUALS'],
          },
        }
      : undefined;

    // Query costs via MCP
    const result = await mcpClient.callTool('aws-core', 'cost_explorer_get_cost_and_usage', {
      date_range: dateRange,
      granularity,
      group_by: groupBy,
      filter_expression: filterExpression,
    });

    const response: CostQueryResponse = {
      success: true,
      data: result,
      timestamp: new Date().toISOString(),
    };

    res.json(response);
  } catch (error) {
    console.error('Cost query error:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to query costs',
      message: error instanceof Error ? error.message : 'Unknown error',
      timestamp: new Date().toISOString(),
    });
  }
});

router.post('/forecast', async (req: Request, res: Response) => {
  try {
    const { startDate, endDate, granularity = 'MONTHLY' } = req.body;

    const dateRange = {
      start_date: startDate || new Date().toISOString().split('T')[0],
      end_date: endDate || new Date(Date.now() + 90 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
    };

    // Get cost forecast via MCP
    const result = await mcpClient.callTool('aws-core', 'cost_explorer_get_cost_forecast', {
      date_range: dateRange,
      granularity,
    });

    res.json({
      success: true,
      data: result,
      timestamp: new Date().toISOString(),
    });
  } catch (error) {
    console.error('Cost forecast error:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to get cost forecast',
      message: error instanceof Error ? error.message : 'Unknown error',
      timestamp: new Date().toISOString(),
    });
  }
});

router.get('/services', async (req: Request, res: Response) => {
  try {
    const { startDate, endDate } = req.query;

    const dateRange = {
      start_date: (startDate as string) || new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
      end_date: (endDate as string) || new Date().toISOString().split('T')[0],
    };

    // Get available services via dimension values
    const result = await mcpClient.callTool('aws-core', 'cost_explorer_get_dimension_values', {
      date_range: dateRange,
      dimension: { dimension_key: 'SERVICE' },
    });

    res.json({
      success: true,
      data: result,
      timestamp: new Date().toISOString(),
    });
  } catch (error) {
    console.error('Get services error:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to get services',
      message: error instanceof Error ? error.message : 'Unknown error',
      timestamp: new Date().toISOString(),
    });
  }
});

export default router;
