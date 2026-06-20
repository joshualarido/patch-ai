import { describe, expect, it } from "vitest";
import { buildAutomationsPageData } from "./build-automations-page-data";

describe("buildAutomationsPageData", () => {
  it("attaches the newest run to each automation", () => {
    const automations = [{ id: "a", user_id: "u", title: "Brief", prompt: "Summarize", schedule: "Daily", status: "active", last_run_at: null, next_run_at: null, integration_context: [], created_at: "2026-01-01", updated_at: "2026-01-01", metadata: {} }];
    const runs = [
      { id: "old", automation_id: "a", user_id: "u", status: "failed", started_at: "2026-01-01", finished_at: null, output: null, error: "old", metadata: {} },
      { id: "new", automation_id: "a", user_id: "u", status: "success", started_at: "2026-02-01", finished_at: null, output: "ok", error: null, metadata: {} },
    ];
    expect(buildAutomationsPageData(automations, runs)[0].latestRun?.id).toBe("new");
  });
});
