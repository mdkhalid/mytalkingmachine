import { Router } from "express";
import { ChatController } from "../controllers/chat.controller";
import { asyncHandler } from "../utils/asyncHandler";

export function createChatRouter(controller: ChatController): Router {
  const router = Router();
  router.post("/", asyncHandler(controller.sendMessage));
  return router;
}
