import { redirect } from "next/navigation";

import { readServerEnv } from "@/shared/config/env";
import { createServerSupabaseClient } from "@/shared/db/supabase/server";

import { getCurrentUser } from "./get-current-user";
import type { AppUser } from "../types/app-user";

async function loadSupabaseUser(): Promise<AppUser | null> {
  const supabase = await createServerSupabaseClient();
  const {
    data: { user },
    error,
  } = await supabase.auth.getUser();

  if (error || !user) {
    return null;
  }

  return {
    id: user.id,
    email: user.email ?? null,
    name:
      typeof user.user_metadata.name === "string"
        ? user.user_metadata.name
        : null,
  };
}

export async function requireCurrentUser(): Promise<AppUser> {
  const environment = readServerEnv();
  const user = await getCurrentUser(
    environment.AUTH_MODE === "mock"
      ? {
          authMode: "mock",
          mockUser: {
            id: environment.MOCK_USER_ID,
            email: environment.MOCK_USER_EMAIL,
            name: environment.MOCK_USER_NAME,
          },
        }
      : {
          authMode: "supabase",
          loadSupabaseUser,
        },
  );

  if (!user) {
    redirect("/sign-in");
  }

  return user;
}
