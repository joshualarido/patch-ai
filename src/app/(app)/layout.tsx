import { Layers3 } from "lucide-react";

import { requireCurrentUser } from "@/features/auth/services/require-current-user";

export default async function ProtectedAppLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const user = await requireCurrentUser();

  return (
    <div className="flex min-h-screen flex-col">
      <header className="border-b bg-card">
        <div className="mx-auto flex h-16 w-full max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
          <div className="flex items-center gap-3">
            <span className="flex size-9 items-center justify-center rounded-xl bg-primary text-primary-foreground">
              <Layers3 aria-hidden="true" className="size-4" />
            </span>
            <div>
              <p className="text-sm font-semibold tracking-tight">PATCH.AI</p>
              <p className="text-xs text-muted-foreground">
                Personal operating layer
              </p>
            </div>
          </div>

          <p className="text-sm text-muted-foreground">
            {user.name ?? user.email ?? "Signed in"}
          </p>
        </div>
      </header>

      <div className="flex flex-1 flex-col">{children}</div>
    </div>
  );
}
