import { act, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";

import { ChatPage } from "./chat-page";

const { submitChatMessageAction } = vi.hoisted(() => ({
  submitChatMessageAction: vi.fn(),
}));

vi.mock("../actions/submit-chat-message-action", () => ({
  submitChatMessageAction,
}));

describe("ChatPage", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("renders the structural chat experience", () => {
    render(<ChatPage />);

    expect(
      screen.getByRole("heading", { name: "New conversation" }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole("heading", { name: "How can I help?" }),
    ).toBeInTheDocument();
    expect(
      screen.getByPlaceholderText("Message Patch…"),
    ).toBeInTheDocument();
    expect(
      screen.getByRole("button", { name: "Attach a file" }),
    ).toBeDisabled();
    expect(screen.getByRole("button", { name: "Send message" })).toBeDisabled();
  });

  it("immediately shows the submitted user message and Patch thinking state", async () => {
    let resolveAction!: (value: { error: null; success: true }) => void;
    submitChatMessageAction.mockImplementation(
      () =>
        new Promise((resolve) => {
          resolveAction = resolve;
        }),
    );
    render(<ChatPage />);

    await userEvent.type(
      screen.getByLabelText("Message Patch"),
      "Plan my afternoon{enter}",
    );

    expect(screen.getByText("Plan my afternoon")).toBeInTheDocument();
    expect(screen.getByRole("status")).toHaveTextContent("Patch is thinking");
    expect(screen.getByLabelText("Message Patch")).toHaveValue("");
    expect(screen.getByRole("button", { name: "Send message" })).toBeDisabled();

    await act(async () => {
      resolveAction({ error: null, success: true });
    });
  });

  it("keeps the transcript end marker inside the scrollable chat viewport", () => {
    render(
      <ChatPage
        messages={[
          {
            id: "1",
            conversation_id: "c",
            user_id: "u",
            role: "user",
            content: "Existing message",
            created_at: "1",
            metadata: {},
          },
        ]}
      />,
    );

    const viewport = screen.getByTestId("chat-viewport");
    expect(viewport).toHaveClass(
      "overflow-y-auto",
      "[scrollbar-gutter:stable_both-edges]",
    );
    expect(viewport).toContainElement(
      screen.getByTestId("chat-transcript-end"),
    );
  });
});
