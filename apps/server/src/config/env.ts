import dotenv from "dotenv";

dotenv.config();

export interface ServerConfig {
  port: number;
  nodeEnv: "development" | "production" | "test";
  openRouter: {
    baseUrl: string;
    apiKey: string;
    /** All configured models (comma-separated in env). */
    models: string[];
    /** The model used by default / currently active. */
    activeModel: string;
  };
  conversationHistoryLimit: number;
}

class ConfigValidationError extends Error {
  constructor(missing: string[]) {
    super(`Missing required environment variables: ${missing.join(", ")}`);
    this.name = "ConfigValidationError";
  }
}

function required(name: string, value: string | undefined): string {
  if (value === undefined || value.trim() === "") {
    throw new ConfigValidationError([name]);
  }
  return value.trim();
}

function toInteger(name: string, value: string | undefined, fallback: number): number {
  if (value === undefined || value.trim() === "") {
    return fallback;
  }
  const parsed = Number.parseInt(value, 10);
  if (Number.isNaN(parsed)) {
    throw new ConfigValidationError([`${name} must be a valid integer`]);
  }
  return parsed;
}

function toModelList(value: string | undefined): string[] {
  if (value === undefined) return [];
  return value
    .split(",")
    .map((m) => m.trim())
    .filter((m) => m.length > 0);
}

export function loadConfig(): ServerConfig {
  const nodeEnvRaw = process.env.NODE_ENV ?? "development";
  const nodeEnv = (
    ["development", "production", "test"].includes(nodeEnvRaw) ? nodeEnvRaw : "development"
  ) as ServerConfig["nodeEnv"];

  const openRouterApiKey = required("OPENROUTER_API_KEY", process.env.OPENROUTER_API_KEY);
  const openRouterBaseUrl = required("OPENROUTER_BASE_URL", process.env.OPENROUTER_BASE_URL);
  const models = toModelList(process.env.OPENROUTER_MODELS);
  if (models.length === 0) {
    throw new ConfigValidationError(["OPENROUTER_MODELS (at least one model required)"]);
  }

  const activeModel = process.env.OPENROUTER_MODEL?.trim() || models[0]!;
  if (!models.includes(activeModel)) {
    throw new ConfigValidationError([
      `OPENROUTER_MODEL ("${activeModel}") must be one of: ${models.join(", ")}`,
    ]);
  }

  const config: ServerConfig = {
    port: toInteger("PORT", process.env.PORT, 5000),
    nodeEnv,
    openRouter: {
      baseUrl: openRouterBaseUrl,
      apiKey: openRouterApiKey,
      models,
      activeModel,
    },
    conversationHistoryLimit: toInteger(
      "CONVERSATION_HISTORY_LIMIT",
      process.env.CONVERSATION_HISTORY_LIMIT,
      20,
    ),
  };

  return config;
}
