export type AIProviderName = 'mock' | string;

export interface AISettings {
  enabled: boolean;
  provider?: AIProviderName;
  systemPrompt?: string;
  conversationLogging?: boolean;
  allowedCategories?: string[]; // categories the AI can use
}

export interface AIKnowledgeEntry {
  id?: string;
  title: string;
  content: string;
  category?: string;
  tags?: string[];
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface AIMessage {
  id?: string;
  role: 'user' | 'assistant' | 'system';
  text: string;
  createdAt?: unknown;
}

export interface AIConversation {
  id?: string;
  symposiumId?: string;
  messages: AIMessage[];
  createdAt?: unknown;
  updatedAt?: unknown;
}
