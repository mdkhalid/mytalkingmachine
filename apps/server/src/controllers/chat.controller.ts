import type { Request, Response } from "express";
import type { ChatResponse } from "@voice-ai-friend/shared";
import { LlmService } from "../services/llm.service";
import { validateChatRequest } from "../dto/chat.dto";
import { HttpError } from "../middleware/error.middleware";

export class ChatController {
  constructor(private readonly llmService: LlmService) {}

  sendMessage = async (req: Request, res: Response): Promise<void> => {
    let input;
    try {
      input = validateChatRequest(req.body);
    } catch (err) {
      throw new HttpError(400, err instanceof Error ? err.message : "Invalid request.");
    }

    const reply = await this.llmService.reply(input.message, input.conversationId);
    const body: ChatResponse = { reply };
    res.status(200).json(body);
  };
}
