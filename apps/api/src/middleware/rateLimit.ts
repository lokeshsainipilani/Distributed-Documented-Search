import { Request, Response, NextFunction } from "express";
import { redis } from "@repo/redis";

const LIMIT = 1000;
const WINDOW = 60; // seconds

export async function tenantRateLimit(
  req: Request,
  res: Response,
  next: NextFunction
) {
  const tenantId = req.tenantId!;

  const key = `rate:${tenantId}`;

  const count = await redis.incr(key);

  if (count === 1) {
    await redis.expire(key, WINDOW);
  }

  if (count > LIMIT) {
    return res.status(429).json({
      error: "Rate limit exceeded",
    });
  }

  next();
}