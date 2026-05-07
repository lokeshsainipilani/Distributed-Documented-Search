import { Router } from "express";
import { redis } from "@repo/redis";
import { prisma } from "@repo/db";
import { elastic } from "@repo/elastic";

const router = Router();

router.get("/", async (req, res) => {
  const health: any = {
    api: "ok",
    redis: "down",
    postgres: "down",
    elasticsearch: "down",
  };

  try {
    await redis.ping();
    health.redis = "ok";
  } catch {}

  try {
    await prisma.$queryRaw`SELECT 1`;
    health.postgres = "ok";
  } catch {}

  try {
    await elastic.ping();
    health.elasticsearch = "ok";
  } catch {}

  const allOk = Object.values(health).every(
    (v) => v === "ok" || v === "api"
  );

  return res.status(allOk ? 200 : 500).json(health);
});

export default router;