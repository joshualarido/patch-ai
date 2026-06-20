import { fireEvent, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";
import { ChatComposer } from "./chat-composer";

const defaultProps = {
  action: vi.fn(),
  pending: false,
  state: { error: null },
};

describe("ChatComposer", () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it("enables send after entering a message", async () => {
    render(<ChatComposer {...defaultProps} />);
    const send = screen.getByRole("button", { name: "Send message" });
    expect(send).toBeDisabled();
    await userEvent.type(screen.getByLabelText("Message Patch"), "Hello");
    expect(send).toBeEnabled();
  });

  it("submits with Enter and uses Shift+Enter for a newline", async () => {
    const requestSubmit = vi
      .spyOn(HTMLFormElement.prototype, "requestSubmit")
      .mockImplementation(() => undefined);
    render(<ChatComposer {...defaultProps} />);
    const input = screen.getByLabelText("Message Patch");

    await userEvent.type(input, "Hello");
    fireEvent.keyDown(input, { key: "Enter", shiftKey: true });
    expect(requestSubmit).not.toHaveBeenCalled();
    expect(input).toHaveValue("Hello");

    fireEvent.keyDown(input, { key: "Enter" });
    expect(requestSubmit).toHaveBeenCalledOnce();
  });

  it("does not submit blank, pending, or composing messages", async () => {
    const requestSubmit = vi
      .spyOn(HTMLFormElement.prototype, "requestSubmit")
      .mockImplementation(() => undefined);
    const { rerender } = render(<ChatComposer {...defaultProps} />);
    const input = screen.getByLabelText("Message Patch");

    fireEvent.keyDown(input, { key: "Enter" });
    await userEvent.type(input, "Hello");
    fireEvent.keyDown(input, {
      key: "Enter",
      isComposing: true,
    });
    rerender(<ChatComposer {...defaultProps} pending />);
    fireEvent.keyDown(screen.getByLabelText("Message Patch"), { key: "Enter" });

    expect(requestSubmit).not.toHaveBeenCalled();
  });

  it("clears the input when a valid message is submitted", async () => {
    render(<ChatComposer {...defaultProps} />);
    const input = screen.getByLabelText("Message Patch");
    await userEvent.type(input, "Hello");

    fireEvent.submit(input.closest("form")!);

    expect(input).toHaveValue("");
  });

  it("uses the shared chat column sizing and retains composer spacing", () => {
    render(<ChatComposer {...defaultProps} />);

    const composer = screen.getByTestId("chat-composer");
    expect(composer).toHaveClass(
      "mx-auto",
      "w-full",
      "max-w-3xl",
      "px-4",
      "sm:px-6",
      "pb-4",
      "sm:pb-6",
    );
    expect(screen.getByTestId("chat-composer-form").parentElement).toBe(
      composer,
    );
  });

  it("announces submission errors and associates them with the input", () => {
    render(
      <ChatComposer
        {...defaultProps}
        state={{ error: "Patch could not send that message." }}
      />,
    );

    expect(screen.getByRole("alert")).toHaveTextContent(
      "Patch could not send that message.",
    );
    expect(screen.getByLabelText("Message Patch")).toHaveAttribute(
      "aria-describedby",
      "chat-composer-error",
    );
  });
});
