
export enum Role {
  USER = 'user',
  ASSISTANT = 'assistant',
}

export interface WidgetConfig {
  themeColor: string;
  avatarUrl: string;
  welcomeMessage: string;
}

export interface Message {
  id: string;
  conversationId: string;
  role: Role;
  content: string;
  createdAt: string;
}

export interface Conversation {
  id: string;
  chatbotId: string;
  visitorId: string;
  createdAt: string;
  updatedAt: string;
  messages: Message[];
  lastMessage?: Message;
}

export interface Chatbot {
  id: string;
  name: string;
  clientName: string;
  webhookUrl: string;
  widgetConfig: WidgetConfig;
  createdAt: string;
  updatedAt: string;
  conversationCount?: number;
}

export interface AuthSession {
  user: any;
  session: any;
}
