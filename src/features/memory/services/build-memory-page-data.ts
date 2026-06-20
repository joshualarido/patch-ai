import type { Database } from "@/shared/db/supabase/database.types";
import type { MemoryCategory, MemoryRecord } from "../types/memory-record";

type Row = Database["public"]["Tables"]["memories"]["Row"];
const categories = new Set<MemoryCategory>(["preference", "project", "habit", "personal_context"]);

export function buildMemoryPageData(rows: Row[]): MemoryRecord[] {
  return rows.map((row) => ({
    id: row.id, userId: row.user_id, content: row.content,
    category: categories.has(row.category as MemoryCategory) ? row.category as MemoryCategory : "other",
    source: row.source as MemoryRecord["source"], confidence: row.confidence,
    externalSource: row.external_source as MemoryRecord["externalSource"],
    externalRefId: row.external_ref_id ?? undefined, externalUrl: row.external_url ?? undefined,
    createdAt: row.created_at, updatedAt: row.updated_at, lastUsedAt: row.last_used_at ?? undefined,
    metadata: typeof row.metadata === "object" && !Array.isArray(row.metadata) && row.metadata ? row.metadata : undefined,
  }));
}
