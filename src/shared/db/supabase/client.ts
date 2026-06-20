"use client";

import { createBrowserClient } from "@supabase/ssr";

import { readSupabasePublicEnv } from "@/shared/config/env";
import type { Database } from "@/shared/db/supabase/database.types";

export function createBrowserSupabaseClient() {
  const environment = readSupabasePublicEnv();

  return createBrowserClient<Database>(
    environment.NEXT_PUBLIC_SUPABASE_URL,
    environment.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY,
  );
}
