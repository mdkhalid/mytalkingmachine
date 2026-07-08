import type { Request, Response } from "express";
import type { ModelService } from "../services/model.service";
import { HttpError } from "../middleware/error.middleware";

export class ModelController {
  constructor(private readonly modelService: ModelService) {}

  list = (_req: Request, res: Response): void => {
    res.status(200).json({ active: this.modelService.getActive(), models: this.modelService.listModels() });
  };

  toggle = (req: Request, res: Response): void => {
    const { model, enabled } = req.body as { model?: unknown; enabled?: unknown };
    if (typeof model !== "string" || typeof enabled !== "boolean") {
      throw new HttpError(400, "Body must be { model: string, enabled: boolean }.");
    }
    try {
      this.modelService.setEnabled(model, enabled);
    } catch (err) {
      throw new HttpError(400, err instanceof Error ? err.message : "Invalid model.");
    }
    res.status(200).json({ active: this.modelService.getActive(), models: this.modelService.listModels() });
  };

  select = (req: Request, res: Response): void => {
    const { model } = req.body as { model?: unknown };
    if (typeof model !== "string") {
      throw new HttpError(400, "Body must be { model: string }.");
    }
    try {
      this.modelService.setActive(model);
    } catch (err) {
      throw new HttpError(400, err instanceof Error ? err.message : "Invalid model.");
    }
    res.status(200).json({ active: this.modelService.getActive(), models: this.modelService.listModels() });
  };
}
