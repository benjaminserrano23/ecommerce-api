import { Request, Response, NextFunction } from "express";
import { config } from "../config";

export function rateLimiter(
  req: Request,
  res: Response,
  next: NextFunction
): void {
  if (!config.RATE_LIMITER_URL) {
    next();
    return;
  }

  const key = req.ip || req.socket.remoteAddress || "unknown";
  const body = JSON.stringify({
    key,
    limit: 60,
    window: "1m",
    algorithm: "token_bucket",
  });

  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 500);

  fetch(`${config.RATE_LIMITER_URL}/check`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body,
    signal: controller.signal,
  })
    .then((resp) => {
      clearTimeout(timeout);
      if (resp.status === 429) {
        res.status(429).json({ error: "Rate limit exceeded" });
        return;
      }
      next();
    })
    .catch(() => {
      clearTimeout(timeout);
      // Fail open: allow request if ratelimiter is unreachable
      next();
    });
}
