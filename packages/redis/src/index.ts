import {Redis} from "ioredis";
// import { enqueueJob } from "./producer.js";

export const redis = new Redis(process.env.REDIS_URL || "redis://localhost:6379");

redis.on("connect", () => {
  console.log("Redis connected");
});

redis.on("error", (err) => {
  console.error("Redis error:", err);
});

export const STREAM_NAME = "document-stream-name";
export const GROUP_NAME = "indexer-group";


export * from "./consumer.js";
export * from "./producer.js";
export {enqueueJob} from "./producer.js"

