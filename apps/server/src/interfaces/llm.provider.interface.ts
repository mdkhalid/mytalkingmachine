import type { ChatMessage } from "@voice-ai-friend/shared";

export interface LlmCompletionOptions {
  messages: ChatMessage[];
  signal?: AbortSignal;
  /** Optional model override for this completion (defaults to provider's active model). */
  model?: string;
}

export interface LlmProvider {
  readonly name: string;
  /** Currently active model id. */
  readonly model: string;
  setModel(model: string): void;
  complete(options: LlmCompletionOptions): Promise<string>;
}
