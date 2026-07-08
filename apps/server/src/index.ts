import { startServer } from "./app";
import { loadConfig } from "./config/env";

try {
  loadConfig();
  startServer();
} catch (err) {
  // eslint-disable-next-line no-console
  console.error("Failed to start server:", err instanceof Error ? err.message : err);
  process.exit(1);
}
