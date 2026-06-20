import { describe, expect, it } from "vitest";
import { buildMemoryPageData } from "./build-memory-page-data";

describe("buildMemoryPageData", () => {
  it("preserves supported database categories and falls back to other", () => {
    const rows = [
      { id: "1", user_id: "u", content: "Prefers tea", category: "preference", source: "user", confidence: 1, external_source: null, external_ref_id: null, external_url: null, last_used_at: null, created_at: "2026-01-01", updated_at: "2026-01-01", metadata: {} },
      { id: "2", user_id: "u", content: "Imported note", category: "instruction", source: "import", confidence: 0.8, external_source: null, external_ref_id: null, external_url: null, last_used_at: null, created_at: "2026-01-01", updated_at: "2026-01-01", metadata: {} },
    ];
    const result = buildMemoryPageData(rows);
    expect(result[0].category).toBe("preference");
    expect(result[1].category).toBe("other");
  });
});
