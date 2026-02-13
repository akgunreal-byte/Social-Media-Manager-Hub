// functions/src/index.ts
import { logger } from "firebase-functions";
import { onRequest } from "firebase-functions/v2/https";

/**
 * Minimal Functions entry.
 *
 * Your production app uses Next.js Route Handlers under /app/api.
 * Keep Functions for future background jobs / scheduled tasks if needed.
 */
export const health = onRequest((req, res) => {
  logger.info("health check", { method: req.method, path: req.path });
  res.status(200).send("ok");
});
