import { Layers3 } from "lucide-react";

export default function SignInPage() {
  return (
    <main className="flex min-h-screen items-center justify-center px-4">
      <section className="flex w-full max-w-md flex-col gap-6 rounded-2xl border bg-card p-8 shadow-sm">
        <span className="flex size-10 items-center justify-center rounded-xl bg-primary text-primary-foreground">
          <Layers3 aria-hidden="true" className="size-5" />
        </span>
        <div className="flex flex-col gap-2">
          <h1 className="text-2xl font-semibold tracking-tight">
            Sign in to PATCH.AI
          </h1>
          <p className="text-sm leading-6 text-muted-foreground">
            Supabase Auth will be connected in Phase 11. Until then, use
            <code className="mx-1 rounded bg-muted px-1.5 py-0.5 font-mono text-xs">
              AUTH_MODE=mock
            </code>
            for local development.
          </p>
        </div>
      </section>
    </main>
  );
}
