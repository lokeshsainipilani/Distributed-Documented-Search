import { redis, GROUP_NAME, STREAM_NAME } from "./index.js";

export async function ensureConsumerGroup(){
    try{
        await redis.xgroup(
            "CREATE",
            STREAM_NAME,
            GROUP_NAME,
            "$",
            "MKSTREAM"
        );

        console.log("consumer group created");
    } catch (error: any){
        if (error.message.includes("BUSYGROUP")) {
            console.log("Consumer group already exists");
            return;
        }
        throw error;
    }
}

export async function readMessages(
  consumerName: string
) {
  return redis.xreadgroup(
    "GROUP",
    GROUP_NAME,
    consumerName,
    "COUNT",
    10,
    "BLOCK",
    5000,
    "STREAMS",
    STREAM_NAME,
    ">"
  );
}

export async function ackMessage(id: string) {
  await redis.xack(
    STREAM_NAME,
    GROUP_NAME,
    id
  );
}