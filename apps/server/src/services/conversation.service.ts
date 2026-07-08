import type { ChatMessage } from "@voice-ai-friend/shared";
import { createLogger, type Logger } from "../config/logger";

const DEFAULT_CONVERSATION_ID = "default";

/**
 * In-memory conversation store. Keeps the most recent messages per session
 * so the AI can hold context. Designed to be swapped for a database later
 * without changing the calling code (interface stays the same).
 */
export class ConversationService {
  private readonly logger: Logger;
  private readonly store = new Map<string, ChatMessage[]>();

  constructor(private readonly historyLimit: number) {
    this.logger = createLogger("conversation");
  }

  private key(conversationId?: string): string {
    return conversationId?.trim() ? conversationId.trim() : DEFAULT_CONVERSATION_ID;
  }

  addMessage(conversationId: string | undefined, message: ChatMessage): void {
    const key = this.key(conversationId);
    const history = this.store.get(key) ?? [];
    history.push(message);
    if (history.length > this.historyLimit) {
      history.splice(0, history.length - this.historyLimit);
    }
    this.store.set(key, history);
    this.logger.debug(`Stored message for ${key} (${history.length} in window)`);
  }

  getHistory(conversationId: string | undefined): ChatMessage[] {
    return [...(this.store.get(this.key(conversationId)) ?? [])];
  }

  clear(conversationId?: string): void {
    this.store.delete(this.key(conversationId));
  }
}
