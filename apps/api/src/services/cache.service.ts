import { redis } from "@repo/redis";

const TTL = 60;

export async function getCache(key: string) {
  const data = await redis.get(key);
  return data ? JSON.parse(data) : null;
}

export async function setCache(
  key: string,
  value: unknown
) {
  await redis.set(
    key,
    JSON.stringify(value),
    "EX",
    TTL
  );
}

export function buildSearchKey(
  tenantId: string,
  query: string
) {
  return `search:${tenantId}:${query}`;
}

export async function invalidateTenantCache(
  tenantId: string
) {
  const keys = await redis.keys(
    `search:${tenantId}:*`
  );

  if (keys.length) {
    await redis.del(...keys);
  }
}