import { ArrowUpRight } from "lucide-react";

type FeaturePlaceholderProps = {
  title: string;
  description: string;
};

export function FeaturePlaceholder({
  title,
  description,
}: FeaturePlaceholderProps) {
  return (
    <div className="min-h-[calc(100dvh-4rem)] px-4 py-8 sm:px-6 lg:min-h-dvh lg:px-8 lg:py-10">
      <div className="mx-auto flex w-full max-w-6xl flex-col gap-8">
        <header className="space-y-2">
          <h1 className="text-2xl font-semibold tracking-tight sm:text-3xl">
            {title}
          </h1>
          <p className="max-w-2xl text-sm leading-6 text-muted-foreground sm:text-base">
            {description}
          </p>
        </header>

        <section className="flex min-h-72 items-center justify-center rounded-2xl border border-dashed bg-card/50 p-8 text-center">
          <div className="max-w-sm space-y-4">
            <span className="mx-auto flex size-11 items-center justify-center rounded-xl bg-muted text-muted-foreground">
              <ArrowUpRight aria-hidden="true" className="size-5" />
            </span>
            <div className="space-y-1.5">
              <h2 className="text-lg font-semibold">Coming next</h2>
              <p className="text-sm leading-6 text-muted-foreground">
                This workspace is ready for its dedicated Phase 2 interface.
              </p>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}
