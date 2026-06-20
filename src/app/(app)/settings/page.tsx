import { requireCurrentUser } from "@/features/auth/services/require-current-user";
import { SettingsPage } from "@/features/settings/components/settings-page";

export default async function SettingsRoute() {
  const user = await requireCurrentUser();

  return <SettingsPage user={user} />;
}
