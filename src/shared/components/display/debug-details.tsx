export function DebugDetails({
  summary = "Debug metadata",
  items,
}: {
  summary?: string;
  items: { label: string; value: React.ReactNode }[];
}) {
  return (
    <details className="group mt-4 border-t pt-3 text-xs">
      <summary className="cursor-pointer select-none font-medium text-muted-foreground hover:text-foreground">
        {summary}
      </summary>
      <dl className="mt-3 grid gap-2 rounded-lg bg-muted/50 p-3 sm:grid-cols-2">
        {items.map((item) => (
          <div className="min-w-0" key={item.label}>
            <dt className="text-muted-foreground">{item.label}</dt>
            <dd className="mt-0.5 break-words font-mono text-[11px] text-foreground">
              {item.value}
            </dd>
          </div>
        ))}
      </dl>
    </details>
  );
}
