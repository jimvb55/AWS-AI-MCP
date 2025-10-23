import { create } from 'zustand';

export interface ChatMessage {
  role: 'user' | 'assistant' | 'system';
  content: string;
  timestamp: string;
}

interface AWSAccount {
  name: string;
  region: string;
}

interface AppState {
  // Chat state
  messages: ChatMessage[];
  isLoading: boolean;
  addMessage: (message: ChatMessage) => void;
  clearMessages: () => void;
  setLoading: (loading: boolean) => void;

  // WebSocket state
  ws: WebSocket | null;
  isConnected: boolean;
  setWebSocket: (ws: WebSocket | null) => void;
  setConnected: (connected: boolean) => void;

  // AWS Account state
  currentAccount: string;
  accounts: AWSAccount[];
  setCurrentAccount: (account: string) => void;
  setAccounts: (accounts: AWSAccount[]) => void;

  // UI state
  sidebarOpen: boolean;
  toggleSidebar: () => void;
}

export const useAppStore = create<AppState>((set) => ({
  // Chat state
  messages: [],
  isLoading: false,
  addMessage: (message) => set((state) => ({ messages: [...state.messages, message] })),
  clearMessages: () => set({ messages: [] }),
  setLoading: (loading) => set({ isLoading: loading }),

  // WebSocket state
  ws: null,
  isConnected: false,
  setWebSocket: (ws) => set({ ws }),
  setConnected: (connected) => set({ isConnected: connected }),

  // AWS Account state
  currentAccount: '',
  accounts: [],
  setCurrentAccount: (account) => set({ currentAccount: account }),
  setAccounts: (accounts) => set({ accounts }),

  // UI state
  sidebarOpen: true,
  toggleSidebar: () => set((state) => ({ sidebarOpen: !state.sidebarOpen })),
}));
