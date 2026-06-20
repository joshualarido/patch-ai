import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { FeaturePageLoading } from "./feature-page-loading";

describe("FeaturePageLoading", () => {
  it("announces which page is loading", () => {
    render(<FeaturePageLoading label="Memory" />);

    expect(screen.getByRole("status")).toHaveTextContent("Loading Memory");
  });
});
