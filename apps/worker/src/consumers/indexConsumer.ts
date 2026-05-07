import {
  ensureConsumerGroup,
  readMessages,
  ackMessage,
} from "@repo/redis";

import { prisma } from "@repo/db";
import {
  createIndex,
  indexDocument,
  deleteDocument,
} from "@repo/elastic";

type QueueEvent =
  | {
      type: "INDEX_DOCUMENT";
      documentId: string;
      tenantId: string;
    }
  | {
      type: "DELETE_DOCUMENT";
      documentId: string;
      tenantId: string;
    };

export async function startConsumer() {
  await createIndex();
  await ensureConsumerGroup();

  console.log("Worker listening...");

  while (true) {
    const messages = await readMessages("worker-1");

    if (!messages) continue;

    for (const [, entries] of messages as any) {
      for (const [messageId, fields] of entries as any) {
        try {
          const payloadIndex =
            fields.findIndex((f:any) => f === "payload");

          const payload =
            fields[payloadIndex + 1];

          const event: QueueEvent =
            JSON.parse(payload);

          console.log("Processing:", event);

          if (event.type === "INDEX_DOCUMENT") {
            const doc =
              await prisma.document.findUnique({
                where: {
                  id: event.documentId,
                },
              });

            if (doc && !doc.deleted) {
              await indexDocument({
                id: doc.id,
                tenantId: doc.tenantId,
                title: doc.title,
                content: doc.content,
                createdAt: doc.createdAt,
              });
            }
          }

          if (event.type === "DELETE_DOCUMENT") {
            await deleteDocument(
              event.documentId
            );
          }

          await ackMessage(messageId);
        } catch (err) {
          console.error(
            "Worker processing failed:",
            err
          );
        }
      }
    }
  }
}