import { create } from "zustand";

export interface ChatMessage {
  id: string;
  userId: string;
  username: string;
  displayName: string | null;
  avatar: string | null;
  content: string;
  timestamp: number;
  color?: string;
}

interface ChatState {
  messages: ChatMessage[];
  isConnected: boolean;

  addMessage: (msg: ChatMessage) => void;
  clearMessages: () => void;
  setConnected: (v: boolean) => void;
}

const MAX_MESSAGES = 200;

export const useChatStore = create<ChatState>((set) => ({
  messages: [],
  isConnected: false,

  addMessage: (msg) =>
    set((state) => ({
      messages: [...state.messages.slice(-MAX_MESSAGES + 1), msg],
    })),

  clearMessages: () => set({ messages: [] }),

  setConnected: (v) => set({ isConnected: v }),
}));
