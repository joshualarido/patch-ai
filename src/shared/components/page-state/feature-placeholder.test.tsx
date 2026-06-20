import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { FeaturePlaceholder } from "./feature-placeholder";

describe("FeaturePlaceholder", () => {
  it("renders a consistent title and intentional empty state", () => {
    render(
      <FeaturePlaceholder
        title="Tasks"
        description="Keep track of what needs your attention."
      />,
    );

    expect(screen.getByRole("heading", { name: "Tasks" })).toBeInTheDocument();
    expect(
      screen.getByText("Keep track of what needs your attention."),
    ).toBeInTheDocument();
    expect(screen.getByText("Coming next")).toBeInTheDocument();
  });
});
