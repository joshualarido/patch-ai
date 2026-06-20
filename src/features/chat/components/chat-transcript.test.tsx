import { StrictMode } from "react";
import { render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { ChatTranscript } from "./chat-transcript";

const message = (id: string, content: string) => ({
  id,
  conversation_id: "c",
  user_id: "u",
  role: "user",
  content,
  created_at: id,
  metadata: {},
} as const);

describe("ChatTranscript", () => {
  const scrollIntoView = vi.fn();
  const originalScrollIntoView = Object.getOwnPropertyDescriptor(
    HTMLElement.prototype,
    "scrollIntoView",
  );

  beforeEach(() => {
    scrollIntoView.mockReset();
    Object.defineProperty(HTMLElement.prototype, "scrollIntoView", {
      configurable: true,
      value: scrollIntoView,
    });
  });

  afterEach(() => {
    if (originalScrollIntoView) {
      Object.defineProperty(
        HTMLElement.prototype,
        "scrollIntoView",
        originalScrollIntoView,
      );
    } else {
      Reflect.deleteProperty(HTMLElement.prototype, "scrollIntoView");
    }
  });

  it("renders messages in the supplied chronological order", () => {
    render(<ChatTranscript messages={[
      { id: "1", conversation_id: "c", user_id: "u", role: "user", content: "First", created_at: "1", metadata: {} },
      { id: "2", conversation_id: "c", user_id: "u", role: "assistant", content: "Second", created_at: "2", metadata: {} },
    ]} />);
    expect(screen.getAllByRole("article").map((node) => node.textContent)).toEqual(["First", "Second"]);
  });

  it("shrink-wraps bubbles up to a maximum width and wraps long text", () => {
    render(<ChatTranscript messages={[
      { id: "1", conversation_id: "c", user_id: "u", role: "user", content: "A long message", created_at: "1", metadata: {} },
    ]} />);

    expect(screen.getByRole("article")).toHaveClass(
      "w-fit",
      "max-w-[85%]",
      "break-words",
    );
  });

  it("shows an optimistic user message and accessible thinking bubble while pending", () => {
    render(
      <ChatTranscript
        messages={[]}
        optimisticMessage="Sending now"
        pending
      />,
    );

    expect(screen.getByText("Sending now")).toBeInTheDocument();
    expect(screen.getByRole("status")).toHaveTextContent("Patch is thinking");
  });

  it("does not show transient bubbles when no message is pending", () => {
    render(<ChatTranscript messages={[]} />);

    expect(screen.queryByRole("status")).not.toBeInTheDocument();
  });

  it("keeps user-authored Markdown as literal plain text", () => {
    const { container } = render(<ChatTranscript messages={[
      { id: "1", conversation_id: "c", user_id: "u", role: "user", content: "**literal**", created_at: "1", metadata: {} },
    ]} />);

    expect(screen.getByText("**literal**")).toBeInTheDocument();
    expect(container.querySelector("strong")).not.toBeInTheDocument();
  });

  it("uses the shared chat column sizing and transcript spacing", () => {
    render(<ChatTranscript messages={[]} />);

    expect(screen.getByTestId("chat-transcript")).toHaveClass(
      "mx-auto",
      "w-full",
      "max-w-3xl",
      "px-4",
      "sm:px-6",
      "pt-8",
    );
    expect(screen.getByTestId("chat-message-list")).toHaveClass("space-y-4");
    expect(screen.getByTestId("chat-transcript")).not.toHaveClass("pb-12");
  });

  it("aligns assistant bubbles to the shared column edge", () => {
    render(
      <ChatTranscript
        messages={[
          {
            ...message("1", "Assistant response"),
            role: "assistant",
          },
        ]}
      />,
    );

    const transcript = screen.getByTestId("chat-transcript");
    const messageList = screen.getByTestId("chat-message-list");
    const bubble = screen.getByTestId("patch-message-bubble");
    expect(messageList.parentElement).toBe(transcript);
    expect(bubble.parentElement).toBe(messageList);
    expect(bubble).toHaveClass("mr-auto");
  });

  it("scrolls to the end immediately when opening an existing conversation", () => {
    render(
      <ChatTranscript messages={[message("1", "Existing message")]} />,
    );

    expect(scrollIntoView).toHaveBeenCalledOnce();
    expect(scrollIntoView).toHaveBeenLastCalledWith({
      behavior: "auto",
      block: "end",
    });
  });

  it("keeps Strict Mode mount replays immediate", () => {
    render(
      <StrictMode>
        <ChatTranscript messages={[message("1", "Existing message")]} />
      </StrictMode>,
    );

    expect(scrollIntoView).toHaveBeenCalled();
    for (const [options] of scrollIntoView.mock.calls) {
      expect(options).toEqual({ behavior: "auto", block: "end" });
    }
  });

  it("smoothly scrolls when a persisted message is added", () => {
    const { rerender } = render(
      <ChatTranscript messages={[message("1", "First")]} />,
    );
    scrollIntoView.mockClear();

    rerender(
      <ChatTranscript
        messages={[
          message("1", "First"),
          message("2", "Second"),
        ]}
      />,
    );

    expect(scrollIntoView).toHaveBeenCalledOnce();
    expect(scrollIntoView).toHaveBeenLastCalledWith({
      behavior: "smooth",
      block: "end",
    });
  });

  it("smoothly scrolls when the active transcript changes at the same length", () => {
    const { rerender } = render(
      <ChatTranscript messages={[message("1", "First conversation")]} />,
    );
    scrollIntoView.mockClear();

    rerender(
      <ChatTranscript
        messages={[
          {
            ...message("2", "Second conversation"),
            conversation_id: "another-conversation",
          },
        ]}
      />,
    );

    expect(scrollIntoView).toHaveBeenCalledOnce();
    expect(scrollIntoView).toHaveBeenLastCalledWith({
      behavior: "smooth",
      block: "end",
    });
  });

  it("smoothly scrolls when optimistic and pending states change", () => {
    const { rerender } = render(<ChatTranscript messages={[]} />);
    scrollIntoView.mockClear();

    rerender(
      <ChatTranscript messages={[]} optimisticMessage="Sending now" />,
    );
    expect(scrollIntoView).toHaveBeenLastCalledWith({
      behavior: "smooth",
      block: "end",
    });

    scrollIntoView.mockClear();
    rerender(
      <ChatTranscript
        messages={[]}
        optimisticMessage="Sending now"
        pending
      />,
    );
    expect(scrollIntoView).toHaveBeenCalledOnce();
    expect(scrollIntoView).toHaveBeenLastCalledWith({
      behavior: "smooth",
      block: "end",
    });
  });

  it("places the scroll marker after persisted and transient bubbles", () => {
    render(
      <ChatTranscript
        messages={[message("1", "Persisted")]}
        optimisticMessage="Optimistic"
        pending
      />,
    );

    const transcript = screen.getByTestId("chat-transcript");
    const messageList = screen.getByTestId("chat-message-list");
    expect(transcript.lastElementChild).toBe(
      screen.getByTestId("chat-transcript-end"),
    );
    expect(messageList).toContainElement(screen.getByText("Persisted"));
    expect(messageList).toContainElement(screen.getByText("Optimistic"));
  });

  it("preserves a visible spacer between the final bubble and scroll marker", () => {
    render(
      <ChatTranscript
        messages={[message("1", "Persisted")]}
        optimisticMessage="Optimistic"
        pending
      />,
    );

    const transcript = screen.getByTestId("chat-transcript");
    const messageList = screen.getByTestId("chat-message-list");
    const spacer = screen.getByTestId("chat-transcript-spacer");
    const marker = screen.getByTestId("chat-transcript-end");
    expect(spacer).toHaveClass("h-8", "shrink-0");
    expect(messageList.lastElementChild).toHaveAttribute("role", "status");
    expect(spacer.previousElementSibling).toBe(messageList);
    expect(spacer.nextElementSibling).toBe(marker);
    expect(transcript.lastElementChild).toBe(marker);
  });
});
