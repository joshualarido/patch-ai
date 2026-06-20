"use client";

import { Menu, X } from "lucide-react";
import { usePathname } from "next/navigation";
import { useState } from "react";

import type { AppUser } from "@/features/auth/types/app-user";

import { AppBrand } from "./app-brand";
import { AppSidebar } from "./app-sidebar";

type AppShellProps = {
  children: React.ReactNode;
  user: AppUser;
};

export function AppShell({ children, user }: AppShellProps) {
  const pathname = usePathname();
  const [mobileNavigationOpen, setMobileNavigationOpen] = useState(false);

  return (
    <div className="min-h-dvh bg-background lg:grid lg:grid-cols-[256px_minmax(0,1fr)]">
      <aside className="hidden border-r border-sidebar-border lg:fixed lg:inset-y-0 lg:flex lg:w-64 lg:flex-col">
        <AppSidebar pathname={pathname} user={user} />
      </aside>

      <header className="sticky top-0 z-30 flex h-16 items-center justify-between border-b bg-background/95 px-4 backdrop-blur lg:hidden">
        <AppBrand />
        <button
          aria-label="Open navigation menu"
          className="flex size-10 items-center justify-center rounded-lg border bg-card text-foreground transition-colors hover:bg-muted focus-visible:outline-2 focus-visible:outline-offset-2"
          onClick={() => setMobileNavigationOpen(true)}
          type="button"
        >
          <Menu aria-hidden="true" className="size-5" />
        </button>
      </header>

      {mobileNavigationOpen ? (
        <div className="fixed inset-0 z-50 lg:hidden">
          <button
            aria-label="Close navigation menu"
            className="absolute inset-0 bg-slate-950/45"
            onClick={() => setMobileNavigationOpen(false)}
            type="button"
          />
          <aside
            aria-label="Navigation"
            className="relative h-full w-[min(86vw,288px)] border-r border-sidebar-border bg-sidebar shadow-xl"
            role="dialog"
          >
            <button
              aria-label="Close navigation menu"
              className="absolute top-5 right-4 z-10 flex size-9 items-center justify-center rounded-lg text-muted-foreground transition-colors hover:bg-sidebar-accent hover:text-sidebar-accent-foreground"
              onClick={() => setMobileNavigationOpen(false)}
              type="button"
            >
              <X aria-hidden="true" className="size-5" />
            </button>
            <AppSidebar
              pathname={pathname}
              user={user}
              onNavigate={() => setMobileNavigationOpen(false)}
            />
          </aside>
        </div>
      ) : null}

      <main className="min-w-0 lg:col-start-2">{children}</main>
    </div>
  );
}
