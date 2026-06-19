import { Check } from "lucide-react";

const foundations = [
  "Next.js 16 + TypeScript",
  "Tailwind CSS + shadcn/ui",
  "Environment validation",
  "Mockable protected routes",
  "Supabase client placeholders",
];

export default function Home() {
  return (
    <main className="relative flex flex-1 items-center overflow-hidden px-4 py-16 sm:px-6 lg:px-8">
      <div
        aria-hidden="true"
        className="absolute inset-0 -z-10 bg-[radial-gradient(circle_at_top_left,var(--glow),transparent_42%)]"
      />

      <section className="mx-auto grid w-full max-w-6xl gap-12 lg:grid-cols-[1.2fr_0.8fr] lg:items-center">
        <div className="flex flex-col gap-8">
          <div className="flex max-w-3xl flex-col gap-5">
            <p className="w-fit rounded-full border bg-card px-3 py-1 text-xs font-medium tracking-wide text-muted-foreground uppercase">
              Phase 1 complete
            </p>
            <h1 className="text-4xl leading-tight font-bold tracking-tight text-balance sm:text-6xl">
              Your day, patched together.
            </h1>
            <p className="max-w-2xl text-lg leading-8 text-muted-foreground">
              PATCH.AI is your Personal Assistant for Tasks, Context, and
              Habits—built to quietly connect what you need to do with what you
              already know.
            </p>
          </div>

          <div className="flex flex-wrap gap-3 text-sm text-muted-foreground">
            <span className="rounded-lg border bg-card px-3 py-2">Tasks</span>
            <span className="rounded-lg border bg-card px-3 py-2">Memory</span>
            <span className="rounded-lg border bg-card px-3 py-2">Habits</span>
            <span className="rounded-lg border bg-card px-3 py-2">
              Automations
            </span>
          </div>
        </div>

        <aside className="rounded-2xl border bg-card p-6 shadow-sm sm:p-8">
          <div className="flex flex-col gap-2 border-b pb-6">
            <p className="text-sm font-medium text-muted-foreground">
              Project status
            </p>
            <h2 className="text-2xl font-semibold tracking-tight">
              Ready for the app shell
            </h2>
          </div>

          <ul className="flex flex-col gap-4 pt-6">
            {foundations.map((foundation) => (
              <li
                className="flex items-center gap-3 text-sm"
                key={foundation}
              >
                <span className="flex size-6 shrink-0 items-center justify-center rounded-full bg-success/10 text-success">
                  <Check aria-hidden="true" className="size-4" />
                </span>
                {foundation}
              </li>
            ))}
          </ul>
        </aside>
      </section>
    </main>
  );
}
