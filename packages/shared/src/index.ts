export type Role = "user" | "assistant" | "system";

export interface ChatMessage {
  role: Role;
  content: string;
}

export interface ChatRequest {
  message: string;
  /** Optional conversation id to keep separate sessions isolated. */
  conversationId?: string;
}

export interface ChatResponse {
  reply: string;
}

export interface ApiError {
  error: string;
  message?: string;
}

export interface ModelInfo {
  name: string;
  enabled: boolean;
  active: boolean;
}

export interface ModelsResponse {
  active: string;
  models: ModelInfo[];
}
