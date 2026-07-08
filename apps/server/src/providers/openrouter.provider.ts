import axios, { type AxiosInstance } from "axios";
import type { ChatMessage } from "@voice-ai-friend/shared";
import type { LlmProvider, LlmCompletionOptions } from "../interfaces/llm.provider.interface";
import type { ServerConfig } from "../config/env";
import { createLogger, type Logger } from "../config/logger";

interface OpenRouterMessage {
  role: ChatMessage["role"];
  content: string;
}

interface OpenRouterResponse {
  choices?: Array<{ message?: { content?: string } }>;
  error?: { message?: string };
}

export class OpenRouterProvider implements LlmProvider {
  public readonly name = "openrouter";
  private readonly client: AxiosInstance;
  private currentModel: string;
  private readonly logger: Logger;

  constructor(config: ServerConfig) {
    this.currentModel = config.openRouter.activeModel;
    this.logger = createLogger("openrouter");
    this.client = axios.create({
      baseURL: config.openRouter.baseUrl,
      timeout: 60_000,
      headers: {
        Authorization: `Bearer ${config.openRouter.apiKey}`,
        "Content-Type": "application/json",
        "HTTP-Referer": "http://localhost:5000",
        "X-Title": "Voice AI Friend",
      },
    });
  }

  get model(): string {
    return this.currentModel;
  }

  setModel(model: string): void {
    this.currentModel = model;
    this.logger.info(`Active model set to "${model}"`);
  }

  async complete(options: LlmCompletionOptions): Promise<string> {
    const payload = {
      model: options.model ?? this.currentModel,
      messages: options.messages.map((m: ChatMessage) => ({
        role: m.role,
        content: m.content,
      })) as OpenRouterMessage[],
      temperature: 0.9,
      max_tokens: 300,
    };

    try {
      const { data } = await this.client.post<OpenRouterResponse>(
        "/chat/completions",
        payload,
        { signal: options.signal },
      );

      const reply = data.choices?.[0]?.message?.content?.trim();
      if (!reply) {
        throw new Error(data.error?.message ?? "OpenRouter returned an empty response.");
      }
      return reply;
    } catch (err) {
      const message = err instanceof Error ? err.message : "Unknown OpenRouter error";
      this.logger.error("OpenRouter completion failed", message);
      throw new Error(`AI provider error: ${message}`);
    }
  }
}
