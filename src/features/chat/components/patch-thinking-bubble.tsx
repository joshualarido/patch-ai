export function PatchThinkingBubble() {
  return (
    <div
      aria-live="polite"
      className="mr-auto flex w-fit items-center gap-1 rounded-2xl bg-muted px-4 py-3"
      role="status"
    >
      <span className="sr-only">Patch is thinking</span>
      {[0, 1, 2].map((index) => (
        <span
          aria-hidden="true"
          className="size-1.5 animate-pulse rounded-full bg-muted-foreground"
          key={index}
          style={{ animationDelay: `${index * 160}ms` }}
        />
      ))}
    </div>
  );
}
