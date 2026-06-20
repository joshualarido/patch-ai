import { render, screen, within } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { PatchMessageContent } from "./patch-message-content";

describe("PatchMessageContent", () => {
  it("renders GitHub-Flavored Markdown including tables", () => {
    render(
      <PatchMessageContent
        content={[
          "# Summary",
          "",
          "- First",
          "- Second",
          "",
          "| Task | Status |",
          "| --- | --- |",
          "| Ship | Done |",
          "",
          "[OpenAI](https://openai.com)",
          "",
          "```ts",
          "const ready = true;",
          "```",
        ].join("\n")}
      />,
    );

    expect(screen.getByRole("heading", { name: "Summary" })).toBeInTheDocument();
    expect(screen.getByRole("list")).toBeInTheDocument();
    const table = screen.getByRole("table");
    expect(within(table).getByText("Task")).toBeInTheDocument();
    expect(within(table).getByText("Done")).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "OpenAI" })).toHaveAttribute(
      "rel",
      "noreferrer noopener",
    );
    expect(screen.getByRole("link", { name: "OpenAI" })).toHaveAttribute(
      "target",
      "_blank",
    );
    expect(screen.getByText("const ready = true;")).toBeInTheDocument();
  });

  it("does not interpret raw HTML", () => {
    const { container } = render(
      <PatchMessageContent content={'<script>alert("nope")</script>'} />,
    );

    expect(container.querySelector("script")).not.toBeInTheDocument();
    expect(screen.getByText(/alert\("nope"\)/)).toBeInTheDocument();
  });
});
