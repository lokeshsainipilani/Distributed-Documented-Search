import { STREAM_NAME, redis } from "./index.js";

type QueueEvent = | {
    type:"INDEX_DOCUMENT";
    documentId: string;
    tenantId: string;
} | {
    type: "DELETE_DOCUMENT";
    documentId: string;
    tenantId: string;
};

export async function enqueueJob(event: QueueEvent){
    await redis.xadd(
        STREAM_NAME,
        "*",
        "payload",
        JSON.stringify(event)
    );
    console.log("job queued", event.type);
}