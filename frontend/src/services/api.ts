const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3001';

export interface ChatMessage {
  role: 'user' | 'assistant' | 'system';
  content: string;
  timestamp?: string;
}

export const api = {
  // Chat endpoints
  async sendMessage(message: string, history: ChatMessage[] = []) {
    const response = await fetch(`${API_URL}/api/chat`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ message, history }),
    });

    if (!response.ok) {
      throw new Error('Failed to send message');
    }

    return response.json();
  },

  // Resource endpoints
  async queryResources(command: string, region?: string) {
    const response = await fetch(`${API_URL}/api/resources/query`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ command, region }),
    });

    if (!response.ok) {
      throw new Error('Failed to query resources');
    }

    return response.json();
  },

  async suggestCommands(query: string) {
    const response = await fetch(`${API_URL}/api/resources/suggest`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ query }),
    });

    if (!response.ok) {
      throw new Error('Failed to suggest commands');
    }

    return response.json();
  },

  // Diagram endpoints
  async generateDiagram(description: string, diagramType?: string) {
    const response = await fetch(`${API_URL}/api/diagrams/generate`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ description, diagramType }),
    });

    if (!response.ok) {
      throw new Error('Failed to generate diagram');
    }

    return response.json();
  },

  async getDiagramExamples() {
    const response = await fetch(`${API_URL}/api/diagrams/examples`);

    if (!response.ok) {
      throw new Error('Failed to get diagram examples');
    }

    return response.json();
  },

  async listIcons(provider?: string, service?: string) {
    const params = new URLSearchParams();
    if (provider) params.append('provider', provider);
    if (service) params.append('service', service);

    const response = await fetch(`${API_URL}/api/diagrams/icons?${params}`);

    if (!response.ok) {
      throw new Error('Failed to list icons');
    }

    return response.json();
  },

  // Cost endpoints
  async queryCosts(params: {
    startDate?: string;
    endDate?: string;
    granularity?: string;
    groupBy?: string;
    service?: string;
  }) {
    const response = await fetch(`${API_URL}/api/costs/query`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(params),
    });

    if (!response.ok) {
      throw new Error('Failed to query costs');
    }

    return response.json();
  },

  async getCostForecast(params: {
    startDate?: string;
    endDate?: string;
    granularity?: string;
  }) {
    const response = await fetch(`${API_URL}/api/costs/forecast`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(params),
    });

    if (!response.ok) {
      throw new Error('Failed to get cost forecast');
    }

    return response.json();
  },

  async getServices(startDate?: string, endDate?: string) {
    const params = new URLSearchParams();
    if (startDate) params.append('startDate', startDate);
    if (endDate) params.append('endDate', endDate);

    const response = await fetch(`${API_URL}/api/costs/services?${params}`);

    if (!response.ok) {
      throw new Error('Failed to get services');
    }

    return response.json();
  },

  // Account endpoints
  async getAccounts() {
    const response = await fetch(`${API_URL}/api/accounts`);

    if (!response.ok) {
      throw new Error('Failed to get accounts');
    }

    return response.json();
  },

  async switchAccount(accountName: string) {
    const response = await fetch(`${API_URL}/api/accounts/switch`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ accountName }),
    });

    if (!response.ok) {
      throw new Error('Failed to switch account');
    }

    return response.json();
  },

  async getCurrentAccount() {
    const response = await fetch(`${API_URL}/api/accounts/current`);

    if (!response.ok) {
      throw new Error('Failed to get current account');
    }

    return response.json();
  },
};

export function createWebSocket(): WebSocket {
  const wsUrl = API_URL.replace('http', 'ws');
  return new WebSocket(`${wsUrl}/ws`);
}
