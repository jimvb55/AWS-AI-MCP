import { Client } from '@modelcontextprotocol/sdk/client/index.js';
import { StdioClientTransport } from '@modelcontextprotocol/sdk/client/stdio.js';
import { awsAccountManager } from '../utils/awsAccounts';

interface MCPServer {
  name: string;
  command: string;
  args: string[];
  client?: Client;
  accountName?: string; // Track which account this client is connected to
}

class MCPClientManager {
  private servers: Map<string, MCPServer> = new Map();
  private initialized = false;

  constructor() {
    this.initializeServers();
  }

  private initializeServers() {
    // AWS Core MCP Server
    this.servers.set('aws-core', {
      name: 'aws-core',
      command: 'uvx',
      args: ['awslabs.core-mcp-server@latest'],
    });

    // AWS Diagram MCP Server
    this.servers.set('aws-diagram', {
      name: 'aws-diagram',
      command: 'uvx',
      args: ['awslabs.aws-diagram-mcp-server'],
    });

    // Firecrawl MCP Server
    this.servers.set('firecrawl', {
      name: 'firecrawl',
      command: 'npx',
      args: ['-y', 'firecrawl-mcp'],
    });
  }

  async connectServer(serverName: string, accountName?: string): Promise<Client> {
    const serverConfig = this.servers.get(serverName);
    if (!serverConfig) {
      throw new Error(`Server ${serverName} not found`);
    }

    const currentAccountName = accountName || awsAccountManager.getCurrentAccountName();
    
    // If client exists and is for the same account, reuse it
    if (serverConfig.client && serverConfig.accountName === currentAccountName) {
      return serverConfig.client;
    }

    // If account changed, disconnect old client
    if (serverConfig.client && serverConfig.accountName !== currentAccountName) {
      await serverConfig.client.close();
      serverConfig.client = undefined;
    }

    try {
      const credentials = awsAccountManager.getCredentials(accountName);
      if (!credentials) {
        throw new Error(`No credentials found for account: ${currentAccountName}`);
      }

      const transport = new StdioClientTransport({
        command: serverConfig.command,
        args: serverConfig.args,
        env: {
          ...process.env,
          AWS_REGION: credentials.region,
          AWS_ACCESS_KEY_ID: credentials.accessKeyId,
          AWS_SECRET_ACCESS_KEY: credentials.secretAccessKey,
        },
      });

      const client = new Client({
        name: `aws-ai-assistant-${serverName}`,
        version: '1.0.0',
      }, {
        capabilities: {},
      });

      await client.connect(transport);
      serverConfig.client = client;
      serverConfig.accountName = currentAccountName;

      console.log(`✅ Connected to MCP server: ${serverName} (account: ${currentAccountName})`);
      return client;
    } catch (error) {
      console.error(`❌ Failed to connect to ${serverName}:`, error);
      throw error;
    }
  }

  async callTool(serverName: string, toolName: string, args: Record<string, any>): Promise<any> {
    try {
      const client = await this.connectServer(serverName);
      const result = await client.callTool({
        name: toolName,
        arguments: args,
      });

      return result;
    } catch (error) {
      console.error(`Error calling tool ${toolName} on ${serverName}:`, error);
      throw error;
    }
  }

  async listTools(serverName: string): Promise<any> {
    try {
      const client = await this.connectServer(serverName);
      const tools = await client.listTools();
      return tools;
    } catch (error) {
      console.error(`Error listing tools for ${serverName}:`, error);
      throw error;
    }
  }

  async disconnect(serverName: string): Promise<void> {
    const serverConfig = this.servers.get(serverName);
    if (serverConfig?.client) {
      await serverConfig.client.close();
      serverConfig.client = undefined;
      console.log(`Disconnected from ${serverName}`);
    }
  }

  async disconnectAll(): Promise<void> {
    const promises = Array.from(this.servers.keys()).map(name => this.disconnect(name));
    await Promise.all(promises);
  }
}

// Singleton instance
export const mcpClient = new MCPClientManager();
