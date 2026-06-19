import type { AppUser } from "../types/app-user";

type GetCurrentUserOptions =
  | {
      authMode: "mock";
      mockUser: AppUser;
      loadSupabaseUser?: never;
    }
  | {
      authMode: "supabase";
      mockUser?: never;
      loadSupabaseUser: () => Promise<AppUser | null>;
    };

export async function getCurrentUser(
  options: GetCurrentUserOptions,
): Promise<AppUser | null> {
  if (options.authMode === "mock") {
    return options.mockUser;
  }

  return options.loadSupabaseUser();
}
