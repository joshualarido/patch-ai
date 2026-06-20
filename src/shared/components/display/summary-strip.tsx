export function SummaryStrip({
  items,
}: {
  items: { label: string; value: string }[];
}) {
  return (
    <dl className="mt-6 grid grid-cols-2 divide-x rounded-xl border bg-card sm:grid-cols-4">
      {items.map((item) => (
        <div className="px-4 py-3" key={item.label}>
          <dt className="text-xs text-muted-foreground">{item.label}</dt>
          <dd className="mt-1 text-sm font-semibold">{item.value}</dd>
        </div>
      ))}
    </dl>
  );
}
