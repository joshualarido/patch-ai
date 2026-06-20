import { describe, expect, it } from "vitest";

import { appNavigation } from "./app-navigation";

describe("appNavigation", () => {
  it("contains every primary protected destination", () => {
    expect(appNavigation.map(({ href, label }) => ({ href, label }))).toEqual([
      { href: "/chat", label: "Chat" },
      { href: "/calendar", label: "Calendar" },
      { href: "/memory", label: "Memory" },
      { href: "/habits", label: "Habits" },
      { href: "/automations", label: "Automations" },
      { href: "/integrations", label: "Integrations" },
      { href: "/settings", label: "Settings" },
    ]);
  });

  it("uses one icon family for every destination", () => {
    expect(
      appNavigation.every(({ icon }) => icon.name.startsWith("Hi")),
    ).toBe(true);
  });
});
