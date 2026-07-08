import { Router } from "express";
import { ModelController } from "../controllers/model.controller";
import { asyncHandler } from "../utils/asyncHandler";

export function createModelRouter(controller: ModelController): Router {
  const router = Router();
  router.get("/", asyncHandler(controller.list));
  router.post("/toggle", asyncHandler(controller.toggle));
  router.post("/select", asyncHandler(controller.select));
  return router;
}
