"use client";

import { ArrowUp, Paperclip } from "lucide-react";
import type { FormEvent, KeyboardEvent } from "react";
import { useState } from "react";
import type { ChatActionState } from "../actions/submit-chat-message-action";
import { chatColumnClassName } from "./chat-layout";

type ChatComposerProps = {
  action: (formData: FormData) => void;
  pending: boolean;
  state: ChatActionState;
};

function SendButton({ disabled }: { disabled: boolean }) {
  return (
    <button aria-label="Send message" className="flex size-9 items-center justify-center rounded-lg bg-primary text-primary-foreground disabled:cursor-not-allowed disabled:opacity-40" disabled={disabled} type="submit">
      <ArrowUp aria-hidden="true" className="size-4" />
    </button>
  );
}

export function ChatComposer({ action, pending, state }: ChatComposerProps) {
  const [message, setMessage] = useState("");
  const empty = !message.trim();
  const errorId = state.error ? "chat-composer-error" : undefined;

  function handleKeyDown(event: KeyboardEvent<HTMLTextAreaElement>) {
    if (
      event.key !== "Enter"
      || event.shiftKey
      || event.nativeEvent.isComposing
    ) {
      return;
    }

    event.preventDefault();
    if (!empty && !pending) {
      event.currentTarget.form?.requestSubmit();
    }
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    if (empty || pending) {
      event.preventDefault();
      return;
    }
    setMessage("");
  }

  return (
    <div
      className={`${chatColumnClassName} pb-4 sm:pb-6`}
      data-testid="chat-composer"
    >
      <form action={action} className="rounded-2xl border bg-card p-2 shadow-sm focus-within:ring-2 focus-within:ring-ring/30" data-testid="chat-composer-form" onSubmit={handleSubmit}>
        <textarea aria-describedby={errorId} aria-label="Message Patch" className="max-h-40 min-h-16 w-full resize-none bg-transparent px-3 py-2 text-sm leading-6 outline-none placeholder:text-muted-foreground" disabled={pending} maxLength={8000} name="message" onChange={(event) => setMessage(event.target.value)} onKeyDown={handleKeyDown} placeholder="Message Patch…" rows={2} value={message} />
        <div className="flex items-center justify-between px-1 pb-1">
          <button aria-label="Attach a file" className="flex size-9 items-center justify-center rounded-lg text-muted-foreground" disabled type="button"><Paperclip aria-hidden="true" className="size-4" /></button>
          <SendButton disabled={empty || pending} />
        </div>
      </form>
      {state.error ? <p className="mt-2 text-center text-xs text-destructive" id={errorId} role="alert">{state.error}</p> : null}
      <p className="mt-2 text-center text-xs text-muted-foreground">Patch can make mistakes. Review important actions before confirming.</p>
    </div>
  );
}
