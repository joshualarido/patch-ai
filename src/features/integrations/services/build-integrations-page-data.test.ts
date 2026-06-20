import { describe, expect, it } from "vitest";
import { buildIntegrationsPageData } from "./build-integrations-page-data";

describe("buildIntegrationsPageData", () => {
  it("attaches resources and actions to their connection", () => {
    const connections = [{ id: "c", user_id: "u", provider: "notion", status: "expired", scopes: [], expires_at: null, last_synced_at: null, created_at: "x", updated_at: "x", metadata: {} }];
    const resources = [{ id: "r", connection_id: "c", user_id: "u", provider: "notion", resource_type: "page", external_id: "e", title: "Roadmap", url: null, last_synced_at: null, metadata: {}, created_at: "x", updated_at: "x" }];
    const actions = [{ id: "l", user_id: "u", connection_id: "c", provider: "notion", action_type: "read", resource_type: null, resource_id: null, status: "failed", input_summary: null, output_summary: null, error: "expired", created_at: "x", metadata: {} }];
    expect(buildIntegrationsPageData(connections, resources, actions)[0]).toMatchObject({ status: "expired", resources: [{ title: "Roadmap" }], recentActions: [{ error: "expired" }] });
  });
});
