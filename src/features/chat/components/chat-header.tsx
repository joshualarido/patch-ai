import { MoreHorizontal } from "lucide-react";

export function ChatHeader() {
  return (
    <header className="flex h-16 shrink-0 items-center justify-between border-b bg-background px-4 sm:px-6">
      <div>
        <h1 className="text-sm font-semibold tracking-tight">
          New conversation
        </h1>
        <p className="text-xs text-muted-foreground">Chat with Patch</p>
      </div>
      <button
        aria-label="Conversation options"
        className="flex size-9 items-center justify-center rounded-lg text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
        disabled
        type="button"
      >
        <MoreHorizontal aria-hidden="true" className="size-5" />
      </button>
    </header>
  );
}
