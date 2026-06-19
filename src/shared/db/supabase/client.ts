"use client";

import { createBrowserClient } from "@supabase/ssr";

import { readSupabasePublicEnv } from "@/shared/config/env";

export function createBrowserSupabaseClient() {
  const environment = readSupabasePublicEnv();

  return createBrowserClient(
    environment.NEXT_PUBLIC_SUPABASE_URL,
    environment.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY,
  );
}
