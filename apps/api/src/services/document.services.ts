import { prisma } from "@repo/db";
import { enqueueJob } from "@repo/redis";
import { redis } from "@repo/redis";
import { invalidateTenantCache } from "./cache.service.js";

type CreateDocumentInput = {
  tenantId: string;
  title: string;
  content: string;
};

export async function createDocument(
  input: CreateDocumentInput
) {
  const doc = await prisma.document.create({
    data: {
      tenantId: input.tenantId,
      title: input.title,
      content: input.content,
    },
  });

  await enqueueJob({
    type: "INDEX_DOCUMENT",
    documentId: doc.id,
    tenantId: doc.tenantId,
  });

  await invalidateTenantCache(
        input.tenantId
    );

  return doc;
}

export async function removeDocument(
  id: string,
  tenantId: string
) {
  const doc = await prisma.document.findFirst({
    where: {
      id,
      tenantId,
      deleted: false,
    },
  });

  if (!doc) {
    return null;
  }

  await prisma.document.update({
    where: {
      id,
    },
    data: {
      deleted: true,
    },
  });

  await enqueueJob({
    type: "DELETE_DOCUMENT",
    documentId: id,
    tenantId,
  });

  await invalidateTenantCache(
    tenantId
  );

  return doc;
}