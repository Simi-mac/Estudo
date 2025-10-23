export type MessageRole = 'user' | 'model';

export interface ChatMessage {
  role: MessageRole;
  text: string;
}

export interface Assessment {
  score: number;
  feedback: string[];
}
