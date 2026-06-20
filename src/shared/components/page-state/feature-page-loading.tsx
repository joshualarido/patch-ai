type FeaturePageLoadingProps = {
  label: string;
};

function Skeleton({ className }: { className: string }) {
  return <div aria-hidden="true" className={`animate-pulse rounded-md bg-muted ${className}`} />;
}

export function FeaturePageLoading({ label }: FeaturePageLoadingProps) {
  return (
    <div
      aria-label={`Loading ${label}`}
      className="min-h-[calc(100dvh-4rem)] px-4 py-8 sm:px-6 lg:min-h-dvh lg:px-8 lg:py-10"
      role="status"
    >
      <span className="sr-only">Loading {label}</span>
      <div className="mx-auto w-full max-w-4xl">
        <div className="flex items-start gap-4 border-b pb-7">
          <Skeleton className="size-11 shrink-0 rounded-xl" />
          <div className="flex-1 space-y-3 pt-1">
            <Skeleton className="h-7 w-36" />
            <Skeleton className="h-4 w-full max-w-lg" />
          </div>
        </div>

        <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-4">
          {Array.from({ length: 4 }, (_, index) => (
            <div className="space-y-2 rounded-xl border bg-card p-4" key={index}>
              <Skeleton className="h-3 w-20" />
              <Skeleton className="h-6 w-12" />
            </div>
          ))}
        </div>

        <div className="mt-8 divide-y rounded-xl border bg-card px-4">
          {Array.from({ length: 3 }, (_, index) => (
            <div className="space-y-3 py-5" key={index}>
              <div className="flex items-center justify-between gap-4">
                <Skeleton className="h-5 w-48 max-w-[60%]" />
                <Skeleton className="h-6 w-16 rounded-full" />
              </div>
              <Skeleton className="h-4 w-full" />
              <Skeleton className="h-4 w-2/3" />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
