import type { ChatMessage } from "@voice-ai-friend/shared";
import type { LlmProvider } from "../interfaces/llm.provider.interface";
import type { ConversationService } from "./conversation.service";
import type { ModelService } from "./model.service";
import { SYSTEM_PROMPT } from "../config/systemPrompt";
import { createLogger, type Logger } from "../config/logger";

export class LlmService {
  private readonly logger: Logger;

  constructor(
    private readonly provider: LlmProvider,
    private readonly conversationService: ConversationService,
    private readonly modelService: ModelService,
  ) {
    this.logger = createLogger("llm");
  }

  async reply(userMessage: string, conversationId?: string, signal?: AbortSignal): Promise<string> {
    this.conversationService.addMessage(conversationId, {
      role: "user",
      content: userMessage,
    });

    const history = this.conversationService.getHistory(conversationId);
    const messages: ChatMessage[] = [{ role: "system", content: SYSTEM_PROMPT }, ...history];

    const model = this.modelService.getActive();
    this.logger.debug(`Calling provider "${this.provider.name}" with model "${model}"`);
    const reply = await this.provider.complete({ messages, signal, model });

    this.conversationService.addMessage(conversationId, {
      role: "assistant",
      content: reply,
    });

    return reply;
  }
}
