import type { ChatMessage, Role } from "@voice-ai-friend/shared";

export type { ChatMessage, Role };

export interface UiMessage {
  id: string;
  role: Role;
  content: string;
  /** Optional transient state for in-flight assistant messages. */
  pending?: boolean;
}

export type ConnectionStatus = "idle" | "listening" | "thinking" | "speaking";
