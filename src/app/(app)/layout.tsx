import { requireCurrentUser } from "@/features/auth/services/require-current-user";
import { AppShell } from "@/shared/components/app-shell/app-shell";

export default async function ProtectedAppLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const user = await requireCurrentUser();

  return <AppShell user={user}>{children}</AppShell>;
}
