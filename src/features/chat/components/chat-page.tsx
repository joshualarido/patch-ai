"use client";

import { useActionState, useOptimistic } from "react";
import { ChatComposer } from "./chat-composer";
import { ChatEmptyState } from "./chat-empty-state";
import { ChatHeader } from "./chat-header";
import { ChatTranscript } from "./chat-transcript";
import type { Database } from "@/shared/db/supabase/database.types";
import { DisplayState } from "@/shared/components/display/display-state";
import {
  submitChatMessageAction,
  type ChatActionState,
} from "../actions/submit-chat-message-action";

type Message = Database["public"]["Tables"]["messages"]["Row"];
export function ChatPage({ messages = [], unavailable = false }: { messages?: Message[]; unavailable?: boolean }) {
  const [optimisticMessage, setOptimisticMessage] = useOptimistic<string | null>(
    null,
  );
  const [state, action, pending] = useActionState(
    async (previousState: ChatActionState, formData: FormData) => {
      const content = String(formData.get("message") ?? "").trim();
      if (content) {
        setOptimisticMessage(content);
      }
      return submitChatMessageAction(previousState, formData);
    },
    { error: null },
  );
  const hasTranscript = messages.length > 0 || Boolean(optimisticMessage) || pending;

  return (
    <div className="flex h-[calc(100dvh-4rem)] min-h-[32rem] flex-col lg:h-dvh">
      <ChatHeader />
      <div className={`flex flex-1 overflow-y-auto [scrollbar-gutter:stable_both-edges] ${hasTranscript ? "" : "items-center justify-center py-12"}`} data-testid="chat-viewport">
        {unavailable ? <div className="mx-auto w-full max-w-3xl px-4"><DisplayState title="Conversation unavailable" description="Patch could not load your recent messages." variant="unavailable" /></div> : hasTranscript ? <ChatTranscript messages={messages} optimisticMessage={optimisticMessage} pending={pending} /> : <ChatEmptyState />}
      </div>
      <ChatComposer action={action} pending={pending} state={state} />
    </div>
  );
}
