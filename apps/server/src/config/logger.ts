/* eslint-disable no-console */
import { ServerConfig } from "./env";

export interface Logger {
  info(message: string, meta?: unknown): void;
  warn(message: string, meta?: unknown): void;
  error(message: string, meta?: unknown): void;
  debug(message: string, meta?: unknown): void;
}

class ConsoleLogger implements Logger {
  constructor(private readonly service: string) {}

  private format(level: string, message: string): string {
    const ts = new Date().toISOString();
    return `[${ts}] [${level.toUpperCase()}] [${this.service}] ${message}`;
  }

  info(message: string, meta?: unknown): void {
    console.log(this.format("info", message), meta ?? "");
  }

  warn(message: string, meta?: unknown): void {
    console.warn(this.format("warn", message), meta ?? "");
  }

  error(message: string, meta?: unknown): void {
    console.error(this.format("error", message), meta ?? "");
  }

  debug(message: string, meta?: unknown): void {
    if (process.env.NODE_ENV !== "production") {
      console.debug(this.format("debug", message), meta ?? "");
    }
  }
}

export function createLogger(service: string): Logger {
  return new ConsoleLogger(service);
}

export const logger: Logger = createLogger("server");

export function envLog(config: ServerConfig): void {
  logger.info(`Environment: ${config.nodeEnv}`);
  logger.info(`Active model: ${config.openRouter.activeModel}`);
  logger.info(`Available models: ${config.openRouter.models.join(", ")}`);
  logger.info(`History limit: ${config.conversationHistoryLimit} messages`);
}
