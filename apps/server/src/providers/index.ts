import type { LlmProvider } from "../interfaces/llm.provider.interface";
import type { ServerConfig } from "../config/env";
import { OpenRouterProvider } from "./openrouter.provider";

export type ProviderName = "openrouter";

/**
 * Factory that resolves the configured LLM provider.
 * To add another vendor (Whisper, Kokoro, ElevenLabs, etc.) implement
 * LlmProvider and register it here — nothing else in the app changes.
 */
export function createLlmProvider(config: ServerConfig): LlmProvider {
  const name: ProviderName = "openrouter";
  switch (name) {
    case "openrouter":
      return new OpenRouterProvider(config);
    default:
      throw new Error(`Unknown LLM provider: ${name}`);
  }
}
