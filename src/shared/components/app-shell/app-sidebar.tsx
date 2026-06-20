import Link from "next/link";
import { LogOut } from "lucide-react";

import { signOutCurrentUser } from "@/features/auth/actions/auth-actions";
import type { AppUser } from "@/features/auth/types/app-user";

import { AppBrand } from "./app-brand";
import { appNavigation } from "./app-navigation";

type AppSidebarProps = {
  pathname: string;
  user: AppUser;
  onNavigate?: () => void;
};

function isActiveRoute(pathname: string, href: string) {
  return pathname === href || pathname.startsWith(`${href}/`);
}

export function AppSidebar({
  pathname,
  user,
  onNavigate,
}: AppSidebarProps) {
  const primaryItems = appNavigation.slice(0, -1);
  const settingsItem = appNavigation.at(-1);
  const userLabel = user.name ?? user.email ?? "Signed in";

  return (
    <div className="flex h-full flex-col bg-sidebar text-sidebar-foreground">
      <div className="px-5 py-5">
        <AppBrand />
      </div>

      <nav aria-label="Primary navigation" className="px-3">
        <ul className="space-y-1">
          {primaryItems.map((item) => {
            const active = isActiveRoute(pathname, item.href);
            const Icon = item.icon;

            return (
              <li key={item.href}>
                <Link
                  aria-current={active ? "page" : undefined}
                  className={`flex h-10 items-center gap-3 rounded-lg px-3 text-sm font-medium transition-colors ${
                    active
                      ? "bg-sidebar-accent text-sidebar-accent-foreground"
                      : "text-muted-foreground hover:bg-sidebar-accent/70 hover:text-sidebar-accent-foreground"
                  }`}
                  href={item.href}
                  onClick={onNavigate}
                >
                  <Icon aria-hidden="true" className="size-4" />
                  {item.label}
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>

      <div className="mt-auto border-t border-sidebar-border p-3">
        {settingsItem ? (
          <Link
            aria-current={
              isActiveRoute(pathname, settingsItem.href) ? "page" : undefined
            }
            className={`flex h-10 items-center gap-3 rounded-lg px-3 text-sm font-medium transition-colors ${
              isActiveRoute(pathname, settingsItem.href)
                ? "bg-sidebar-accent text-sidebar-accent-foreground"
                : "text-muted-foreground hover:bg-sidebar-accent/70 hover:text-sidebar-accent-foreground"
            }`}
            href={settingsItem.href}
            onClick={onNavigate}
          >
            <settingsItem.icon aria-hidden="true" className="size-4" />
            {settingsItem.label}
          </Link>
        ) : null}

        <div className="mt-2 flex items-center gap-3 px-3 py-2">
          <span className="flex size-8 shrink-0 items-center justify-center rounded-full bg-primary text-xs font-semibold text-primary-foreground">
            {userLabel.charAt(0).toUpperCase()}
          </span>
          <div className="min-w-0">
            <p className="truncate text-sm font-medium">{userLabel}</p>
            {user.name && user.email ? (
              <p className="truncate text-xs text-muted-foreground">
                {user.email}
              </p>
            ) : null}
          </div>
        </div>
        <form action={signOutCurrentUser}>
          <button
            className="mt-1 flex h-10 w-full items-center gap-3 rounded-lg px-3 text-sm font-medium text-muted-foreground transition-colors hover:bg-sidebar-accent/70 hover:text-sidebar-accent-foreground"
            type="submit"
          >
            <LogOut aria-hidden="true" className="size-4" />
            Sign out
          </button>
        </form>
      </div>
    </div>
  );
}
