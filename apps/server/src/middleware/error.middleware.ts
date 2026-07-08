import type { Request, Response, NextFunction } from "express";
import { logger } from "../config/logger";

export class HttpError extends Error {
  constructor(
    public readonly statusCode: number,
    message: string,
  ) {
    super(message);
    this.name = "HttpError";
  }
}

interface ErrorBody {
  error: string;
  message?: string;
}

export function notFoundHandler(_req: Request, res: Response): void {
  const body: ErrorBody = { error: "Not Found" };
  res.status(404).json(body);
}

// eslint-disable-next-line @typescript-eslint/no-unused-vars
export function errorHandler(
  err: unknown,
  _req: Request,
  res: Response,
  _next: NextFunction,
): void {
  if (err instanceof HttpError) {
    res.status(err.statusCode).json({ error: err.message } satisfies ErrorBody);
    return;
  }

  const message = err instanceof Error ? err.message : "Internal Server Error";
  logger.error("Unhandled error", message);

  const status = 500;
  const body: ErrorBody = {
    error: "Internal Server Error",
    message: process.env.NODE_ENV === "production" ? undefined : message,
  };
  res.status(status).json(body);
}
