import {
  createIndex,
} from "./setup.js";
import { indexDocument } from "./document.js";
import { searchDocuments } from "./search.js";

async function main() {
  await createIndex();

  await indexDocument({
    id: "1",
    tenantId: "tenant1",
    title: "Redis Scaling",
    content: "Redis Streams are excellent for queues",
    createdAt: new Date(),
  });

  const results = await searchDocuments(
    "tenant1",
    "Redis"
  );

  console.log(results);
}

main();