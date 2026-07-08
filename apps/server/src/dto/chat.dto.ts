import type { ChatRequest } from "@voice-ai-friend/shared";

export interface ValidatedChatInput {
  message: string;
  conversationId?: string;
}

export function validateChatRequest(body: unknown): ValidatedChatInput {
  if (typeof body !== "object" || body === null) {
    throw new Error("Request body must be a JSON object.");
  }
  const { message, conversationId } = body as Partial<ChatRequest>;
  if (typeof message !== "string" || message.trim().length === 0) {
    throw new Error("Field 'message' is required and must be a non-empty string.");
  }
  if (message.length > 4000) {
    throw new Error("Field 'message' is too long (max 4000 characters).");
  }
  if (conversationId !== undefined && typeof conversationId !== "string") {
    throw new Error("Field 'conversationId' must be a string when provided.");
  }
  return { message: message.trim(), conversationId };
}
