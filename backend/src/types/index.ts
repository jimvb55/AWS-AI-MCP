export interface ChatMessage {
  role: 'user' | 'assistant' | 'system';
  content: string;
  timestamp?: string;
}

export interface ChatRequest {
  message: string;
  history?: ChatMessage[];
}

export interface ChatResponse {
  response: string;
  timestamp: string;
}

export interface ResourceQueryRequest {
  command: string;
  region?: string;
}

export interface ResourceQueryResponse {
  success: boolean;
  data?: any;
  error?: string;
  timestamp: string;
}

export interface DiagramRequest {
  description: string;
  diagramType?: 'architecture' | 'flow' | 'sequence';
}

export interface DiagramResponse {
  success: boolean;
  diagramUrl?: string;
  error?: string;
  timestamp: string;
}

export interface CostQueryRequest {
  startDate?: string;
  endDate?: string;
  granularity?: 'DAILY' | 'MONTHLY';
  groupBy?: string;
  service?: string;
}

export interface CostQueryResponse {
  success: boolean;
  data?: any;
  error?: string;
  timestamp: string;
}

export interface MCPToolCall {
  server: string;
  tool: string;
  arguments: Record<string, any>;
}

export interface WebSocketMessage {
  type: 'chat' | 'status' | 'error';
  payload: any;
}
