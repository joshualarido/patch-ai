"use client";

import type { Database } from "@/shared/db/supabase/database.types";
import { useLayoutEffect, useRef } from "react";
import { chatColumnClassName } from "./chat-layout";
import { PatchMessageContent } from "./patch-message-content";
import { PatchThinkingBubble } from "./patch-thinking-bubble";

type Message = Database["public"]["Tables"]["messages"]["Row"];
type ChatTranscriptProps = {
  messages: Message[];
  optimisticMessage?: string | null;
  pending?: boolean;
};

const userBubbleClassName =
  "ml-auto w-fit max-w-[85%] break-words whitespace-pre-wrap rounded-2xl bg-primary px-4 py-3 text-sm text-primary-foreground";
const patchBubbleClassName =
  "mr-auto w-fit max-w-[85%] min-w-0 break-words rounded-2xl bg-muted px-4 py-3";

export function ChatTranscript({
  messages,
  optimisticMessage = null,
  pending = false,
}: ChatTranscriptProps) {
  const endMarkerRef = useRef<HTMLDivElement>(null);
  const previousActivityKeyRef = useRef<string | undefined>(undefined);
  const lastMessage = messages.at(-1);
  const activityKey = [
    lastMessage?.conversation_id ?? "",
    lastMessage?.id ?? "",
    optimisticMessage ?? "",
    pending ? "pending" : "idle",
  ].join(":");

  useLayoutEffect(() => {
    const previousActivityKey = previousActivityKeyRef.current;
    endMarkerRef.current?.scrollIntoView?.({
      behavior:
        previousActivityKey === undefined || previousActivityKey === activityKey
          ? "auto"
          : "smooth",
      block: "end",
    });
    previousActivityKeyRef.current = activityKey;
  }, [activityKey]);

  return (
    <div
      className={`${chatColumnClassName} pt-8`}
      data-testid="chat-transcript"
    >
      <div className="space-y-4" data-testid="chat-message-list">
        {messages.map((message) => (
          <article
            className={
              message.role === "user"
                ? userBubbleClassName
                : patchBubbleClassName
            }
            data-testid={
              message.role === "user" ? undefined : "patch-message-bubble"
            }
            key={message.id}
          >
            {message.role === "user" ? (
              message.content
            ) : (
              <PatchMessageContent content={message.content} />
            )}
          </article>
        ))}
        {optimisticMessage ? (
          <article className={userBubbleClassName}>{optimisticMessage}</article>
        ) : null}
        {pending ? <PatchThinkingBubble /> : null}
      </div>
      <div
        aria-hidden="true"
        className="h-8 shrink-0"
        data-testid="chat-transcript-spacer"
      />
      <div data-testid="chat-transcript-end" ref={endMarkerRef} />
    </div>
  );
}
