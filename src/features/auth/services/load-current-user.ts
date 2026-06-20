import type { AppUser } from "../types/app-user";

type ClaimsResult = {
  data: {
    claims: {
      sub?: string;
      email?: string;
    };
  } | null;
  error: unknown | null;
};

type UserProfile = {
  email: string;
  name: string | null;
};

type LoadCurrentUserOptions = {
  getClaims: () => Promise<ClaimsResult>;
  loadProfile: (userId: string) => Promise<UserProfile | null>;
};

export async function loadCurrentUser({
  getClaims,
  loadProfile,
}: LoadCurrentUserOptions): Promise<AppUser | null> {
  const { data, error } = await getClaims();
  const userId = data?.claims.sub;

  if (error || !userId) {
    return null;
  }

  const profile = await loadProfile(userId);

  return {
    id: userId,
    email: profile?.email ?? data.claims.email ?? null,
    name: profile?.name ?? null,
  };
}
