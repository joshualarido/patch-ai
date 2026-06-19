import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import Home from "./page";

describe("Home", () => {
  it("introduces PATCH.AI as a personal operating layer", () => {
    render(<Home />);

    expect(
      screen.getByRole("heading", { name: /your day, patched together/i }),
    ).toBeInTheDocument();
    expect(
      screen.getByText(/personal assistant for tasks, context, and habits/i),
    ).toBeInTheDocument();
    expect(screen.getByText(/phase 1 complete/i)).toBeInTheDocument();
  });
});
