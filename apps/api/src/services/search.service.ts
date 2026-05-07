
import { searchDocuments } from "@repo/elastic";

export async function search(tenantId: string, query: string) {
  const results = await searchDocuments(tenantId, query);

  return results.map((r: any) => ({
    id: r.id,
    title: r.title,
    score: r.score,
    highlight: r.highlight,
  }));
}