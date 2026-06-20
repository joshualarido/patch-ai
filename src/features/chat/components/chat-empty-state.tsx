import { Sparkles } from "lucide-react";

export function ChatEmptyState() {
  return (
    <div className="mx-auto flex max-w-md flex-col items-center px-6 text-center">
      <span className="mb-5 flex size-12 items-center justify-center rounded-2xl border bg-card text-primary shadow-sm">
        <Sparkles aria-hidden="true" className="size-5" />
      </span>
      <h2 className="text-2xl font-semibold tracking-tight sm:text-3xl">
        How can I help?
      </h2>
      <p className="mt-3 text-sm leading-6 text-muted-foreground sm:text-base">
        Plan your day, capture context, or turn an idea into a clear next
        action.
      </p>
    </div>
  );
}
