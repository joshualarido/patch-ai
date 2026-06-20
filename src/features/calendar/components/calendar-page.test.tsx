import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { CalendarPage } from "./calendar-page";

describe("CalendarPage", () => {
  it("renders overdue tasks before date-grouped calendar items", () => {
    render(<CalendarPage now={new Date("2026-06-19T08:00:00.000Z")} />);

    const overdue = screen.getByRole("heading", { name: "Overdue" });
    const today = screen.getByRole("heading", { name: /Today/ });

    expect(overdue.compareDocumentPosition(today)).toBe(
      Node.DOCUMENT_POSITION_FOLLOWING,
    );
    expect(screen.getByText("Submit expense report")).toBeInTheDocument();
    expect(screen.getByText("Design review")).toBeInTheDocument();
    expect(screen.getByText("09:30–10:15")).toBeInTheDocument();
  });

  it("shows a safe error state when payload metadata is malformed", () => {
    render(
      <CalendarPage
        now={new Date("2026-06-19T08:00:00.000Z")}
        payload={{ generatedAt: "invalid", items: [] }}
      />,
    );

    expect(
      screen.getByRole("heading", { name: "Calendar data unavailable" }),
    ).toBeInTheDocument();
  });

  it("keeps valid items visible and warns when individual items are rejected", () => {
    render(
      <CalendarPage
        now={new Date("2026-06-19T08:00:00.000Z")}
        payload={{
          timeZone: "UTC",
          generatedAt: "2026-06-19T08:00:00.000Z",
          items: [
            {
              id: "task-valid",
              sourceId: "google-task-valid",
              kind: "task",
              title: "Valid task",
              dueDate: "2026-06-19",
              status: "needsAction",
            },
            { kind: "event", title: "" },
          ],
        }}
      />,
    );

    expect(screen.getByText("Valid task")).toBeInTheDocument();
    expect(screen.getByText(/1 calendar item could not be loaded/)).toBeInTheDocument();
  });
});
