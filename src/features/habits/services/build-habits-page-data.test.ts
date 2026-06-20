import { describe, expect, it } from "vitest";
import { buildHabitsPageData } from "./build-habits-page-data";

describe("buildHabitsPageData", () => {
  it("calculates a daily streak and recent completions", () => {
    const habits = [{ id: "h", user_id: "u", title: "Walk", description: null, frequency: "Daily", status: "active", created_at: "2026-01-01", updated_at: "2026-01-01", metadata: {} }];
    const checkins = [
      { id: "c1", habit_id: "h", user_id: "u", checked_in_at: "2026-06-19T08:00:00Z", status: "completed", note: null, created_at: "2026-06-19" },
      { id: "c2", habit_id: "h", user_id: "u", checked_in_at: "2026-06-18T08:00:00Z", status: "completed", note: null, created_at: "2026-06-18" },
    ];
    expect(buildHabitsPageData(habits, checkins, new Date("2026-06-19T12:00:00Z"))[0]).toMatchObject({ currentStreak: 2, completedLast7Days: 2 });
  });
});
