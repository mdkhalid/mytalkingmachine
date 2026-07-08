import express, { type Express } from "express";
import cors from "cors";
import { loadConfig } from "./config/env";
import { logger, envLog } from "./config/logger";
import { createLlmProvider } from "./providers";
import { ConversationService } from "./services/conversation.service";
import { ModelService } from "./services/model.service";
import { LlmService } from "./services/llm.service";
import { ChatController } from "./controllers/chat.controller";
import { ModelController } from "./controllers/model.controller";
import { createChatRouter } from "./routes/chat.routes";
import { createModelRouter } from "./routes/model.routes";
import { errorHandler, notFoundHandler } from "./middleware/error.middleware";

export function createApp(): Express {
  const config = loadConfig();
  envLog(config);

  const provider = createLlmProvider(config);
  const modelService = new ModelService(config.openRouter.models, config.openRouter.activeModel);
  modelService.onActiveChange((active) => provider.setModel(active));

  const conversationService = new ConversationService(config.conversationHistoryLimit);
  const llmService = new LlmService(provider, conversationService, modelService);
  const chatController = new ChatController(llmService);
  const modelController = new ModelController(modelService);

  const app = express();
  app.use(cors());
  app.use(express.json({ limit: "1mb" }));

  app.get("/health", (_req, res) => {
    res.status(200).json({ status: "ok" });
  });

  app.use("/api/chat", createChatRouter(chatController));
  app.use("/api/models", createModelRouter(modelController));

  app.use(notFoundHandler);
  app.use(errorHandler);

  return app;
}

export function startServer(): void {
  const app = createApp();
  const port = Number(process.env.PORT ?? 5000);
  app.listen(port, () => {
    logger.info(`Server listening on http://localhost:${port}`);
  });
}
