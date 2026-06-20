import { describe, expect, it } from "vitest";

import type { Database } from "./database.types";

type TaskRow = Database["public"]["Tables"]["tasks"]["Row"];
type MemoryInsert = Database["public"]["Tables"]["memories"]["Insert"];
type IntegrationConnectionRow =
  Database["public"]["Tables"]["integration_connections"]["Row"];

describe("generated Supabase database types", () => {
  it("exposes representative PATCH.AI table contracts", () => {
    const taskStatus: TaskRow["status"] = "open";
    const memoryContent: MemoryInsert["content"] = "Remember this";
    const provider: IntegrationConnectionRow["provider"] = "notion";

    expect({ taskStatus, memoryContent, provider }).toEqual({
      taskStatus: "open",
      memoryContent: "Remember this",
      provider: "notion",
    });
  });
});
