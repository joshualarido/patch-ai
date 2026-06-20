"use server";

import { redirect } from "next/navigation";

import { createServerSupabaseClient } from "@/shared/db/supabase/server";

import {
  authenticateWithPassword,
  type AuthenticationResult,
} from "../services/authenticate-with-password";
import type { SignInState } from "../components/sign-in-form";

export async function signIn(
  _previousState: SignInState,
  formData: FormData,
): Promise<SignInState> {
  const supabase = await createServerSupabaseClient();
  const result: AuthenticationResult = await authenticateWithPassword(
    {
      email: String(formData.get("email") ?? ""),
      password: String(formData.get("password") ?? ""),
    },
    (credentials) => supabase.auth.signInWithPassword(credentials),
  );

  if (!result.ok) {
    return { error: result.error };
  }

  redirect("/chat");
  return {};
}

export async function signOutCurrentUser() {
  const supabase = await createServerSupabaseClient();
  await supabase.auth.signOut({ scope: "local" });
  redirect("/sign-in");
}
