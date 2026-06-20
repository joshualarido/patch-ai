import { HiOutlineCog6Tooth } from "react-icons/hi2";
import type { AppUser } from "@/features/auth/types/app-user";
import { DebugDetails } from "@/shared/components/display/debug-details";
import { FeaturePageHeader } from "@/shared/components/display/feature-page-header";
import { StatusBadge } from "@/shared/components/display/status-badge";
import { dummySettings } from "../data/dummy-settings";
import { ThemeSelector } from "./theme-selector";

function SettingSection({ title, children }: { title: string; children: React.ReactNode }) {
  return <section className="rounded-xl border bg-card p-4 sm:p-5"><h2 className="text-base font-semibold">{title}</h2><div className="mt-4">{children}</div></section>;
}

export function SettingsPage({ user }: { user: AppUser }) {
  const accountName = user.name ?? user.email ?? "Signed in";

  return (
    <div className="min-h-[calc(100dvh-4rem)] px-4 py-8 sm:px-6 lg:min-h-dvh lg:px-8 lg:py-10">
      <div className="mx-auto max-w-4xl">
        <FeaturePageHeader title="Settings" description="Manage local appearance and inspect PATCH.AI's current operating preferences." icon={HiOutlineCog6Tooth} tone="slate" />
        <div className="mt-8 grid gap-4">
          <SettingSection title="Appearance"><p className="mb-3 text-sm text-muted-foreground">Theme preference is stored locally on this device.</p><ThemeSelector /></SettingSection>
          <SettingSection title="Assistant identity"><div className="flex items-center justify-between gap-4"><div><p className="text-sm text-muted-foreground">Default assistant name</p><p className="mt-1 text-lg font-semibold">{dummySettings.assistantName}</p></div><StatusBadge tone="info">Fixed</StatusBadge></div></SettingSection>
          <SettingSection title="Account and locale"><dl className="grid gap-4 sm:grid-cols-2"><div><dt className="text-xs text-muted-foreground">Account</dt><dd className="mt-1 text-sm font-medium">{accountName}</dd>{user.email ? <dd className="text-xs text-muted-foreground">{user.email}</dd> : null}</div><div><dt className="text-xs text-muted-foreground">Timezone</dt><dd className="mt-1 text-sm font-medium">{dummySettings.timeZone}</dd></div></dl><DebugDetails items={[{ label: "Auth mode", value: "supabase" }, { label: "User ID", value: user.id }]} /></SettingSection>
          <SettingSection title="Permission policies"><div className="divide-y">{dummySettings.permissions.map((permission) => <div className="flex flex-col gap-1 py-3 first:pt-0 last:pb-0 sm:flex-row sm:items-center sm:justify-between" key={permission.label}><span className="text-sm font-medium">{permission.label}</span><span className="text-sm text-muted-foreground">{permission.value}</span></div>)}</div></SettingSection>
        </div>
      </div>
    </div>
  );
}
