import { render, screen } from "@testing-library/react";
import { HiOutlineCircleStack } from "react-icons/hi2";
import { describe, expect, it } from "vitest";

import { DebugDetails } from "./debug-details";
import { DisplayState } from "./display-state";
import { FeaturePageHeader } from "./feature-page-header";
import { SummaryStrip } from "./summary-strip";

describe("display primitives", () => {
  it("renders headers and summary values", () => {
    render(
      <>
        <FeaturePageHeader
          description="Inspectable context."
          icon={HiOutlineCircleStack}
          title="Memory"
          tone="purple"
        />
        <SummaryStrip items={[{ label: "Saved", value: "4" }]} />
      </>,
    );

    expect(screen.getByRole("heading", { name: "Memory" })).toBeInTheDocument();
    expect(screen.getByText("Saved")).toBeInTheDocument();
    expect(screen.getByText("4")).toBeInTheDocument();
  });

  it("renders native debug disclosures and accessible states", () => {
    render(
      <>
        <DebugDetails
          items={[{ label: "Record ID", value: "memory-1" }]}
          summary="Debug metadata"
        />
        <DisplayState
          description="No records yet."
          title="Nothing saved"
          variant="empty"
        />
      </>,
    );

    expect(screen.getByText("Debug metadata").closest("details")).toBeTruthy();
    expect(
      screen.getByRole("heading", { name: "Nothing saved" }),
    ).toBeInTheDocument();
  });
});
