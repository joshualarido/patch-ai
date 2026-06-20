import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";

const productionFiles = [
  "src/features/memory/components/memory-page.tsx",
  "src/features/habits/components/habits-page.tsx",
  "src/features/automations/components/automations-page.tsx",
  "src/features/integrations/components/integrations-page.tsx",
  "src/app/(app)/memory/page.tsx",
  "src/app/(app)/habits/page.tsx",
  "src/app/(app)/automations/page.tsx",
  "src/app/(app)/integrations/page.tsx",
];

describe("database-backed production pages", () => {
  it("do not import removed dummy domain data", () => {
    for (const file of productionFiles) {
      expect(readFileSync(resolve(file), "utf8")).not.toMatch(/dummy-(memories|habits|automations|integrations)/);
    }
  });
});
