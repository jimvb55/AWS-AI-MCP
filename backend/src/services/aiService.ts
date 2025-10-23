import OpenAI from 'openai';
import { ChatMessage } from '../types';

class AIService {
  private openai: OpenAI;
  private model: string;

  constructor() {
    this.openai = new OpenAI({
      apiKey: process.env.OPENAI_API_KEY,
    });
    this.model = process.env.OPENAI_MODEL || 'gpt-4-turbo-preview';
  }

  async analyzeQuery(message: string, history: ChatMessage[] = []): Promise<{
    intent: string;
    mcpAction?: {
      server: string;
      tool: string;
      args: Record<string, any>;
    };
    response?: string;
  }> {
    const systemPrompt = `You are an AWS AI assistant that helps users understand and manage their AWS environments.
You have access to the following MCP servers and their tools:

1. aws-core: AWS operations, documentation, cost analysis, pricing
   - Tools: aws_api_call_aws, aws_api_suggest_aws_commands, aws_knowledge_aws___search_documentation, 
     cost_explorer_get_cost_and_usage, pricing_get_pricing, diagram_generate_diagram, etc.

2. aws-diagram: Architecture diagram generation
   - Tools: generate_diagram, get_diagram_examples, list_icons

3. firecrawl: Web scraping for additional context
   - Tools: firecrawl_scrape, firecrawl_search

Analyze the user's query and determine:
1. The intent (query, diagram, cost_analysis, general_help)
2. If an MCP tool should be called, specify: server, tool, and arguments
3. If no tool is needed, provide a direct response

Respond in JSON format:
{
  "intent": "query|diagram|cost_analysis|general_help",
  "mcpAction": {
    "server": "aws-core|aws-diagram|firecrawl",
    "tool": "tool_name",
    "args": { /* tool arguments */ }
  },
  "response": "optional direct response if no tool needed"
}`;

    try {
      const messages: OpenAI.ChatCompletionMessageParam[] = [
        { role: 'system', content: systemPrompt },
        ...history.map(msg => ({
          role: msg.role as 'user' | 'assistant' | 'system',
          content: msg.content,
        })),
        { role: 'user', content: message },
      ];

      const completion = await this.openai.chat.completions.create({
        model: this.model,
        messages,
        temperature: 0.7,
        response_format: { type: 'json_object' },
      });

      const responseText = completion.choices[0]?.message?.content || '{}';
      return JSON.parse(responseText);
    } catch (error) {
      console.error('AI Service Error:', error);
      throw error;
    }
  }

  async formatResponse(mcpResult: any, userQuery: string): Promise<string> {
    const systemPrompt = `You are an AWS AI assistant. Format the MCP tool result into a clear, 
helpful response for the user. Use markdown formatting for better readability.
Include relevant details, code snippets, and explanations as needed.`;

    try {
      const completion = await this.openai.chat.completions.create({
        model: this.model,
        messages: [
          { role: 'system', content: systemPrompt },
          {
            role: 'user',
            content: `User asked: "${userQuery}"\n\nMCP Result:\n${JSON.stringify(mcpResult, null, 2)}\n\nFormat this into a helpful response.`,
          },
        ],
        temperature: 0.7,
      });

      return completion.choices[0]?.message?.content || 'No response generated.';
    } catch (error) {
      console.error('AI Service Error:', error);
      throw error;
    }
  }

  async chat(message: string, history: ChatMessage[] = []): Promise<string> {
    try {
      const messages: OpenAI.ChatCompletionMessageParam[] = [
        {
          role: 'system',
          content: 'You are a helpful AWS AI assistant. Provide clear, concise answers about AWS services and help users manage their AWS environments.',
        },
        ...history.map(msg => ({
          role: msg.role as 'user' | 'assistant' | 'system',
          content: msg.content,
        })),
        { role: 'user', content: message },
      ];

      const completion = await this.openai.chat.completions.create({
        model: this.model,
        messages,
        temperature: 0.7,
      });

      return completion.choices[0]?.message?.content || 'No response generated.';
    } catch (error) {
      console.error('AI Service Error:', error);
      throw error;
    }
  }
}

export const aiService = new AIService();
