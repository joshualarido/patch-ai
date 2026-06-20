import { createServerClient } from "@supabase/ssr";
import { cookies } from "next/headers";

import { readSupabasePublicEnv } from "@/shared/config/env";
import type { Database } from "@/shared/db/supabase/database.types";

export async function createServerSupabaseClient() {
  const environment = readSupabasePublicEnv();
  const cookieStore = await cookies();

  return createServerClient<Database>(
    environment.NEXT_PUBLIC_SUPABASE_URL,
    environment.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY,
    {
      cookies: {
        getAll() {
          return cookieStore.getAll();
        },
        setAll(cookiesToSet) {
          try {
            cookiesToSet.forEach(({ name, value, options }) => {
              cookieStore.set(name, value, options);
            });
          } catch {
            // Server Components cannot always write cookies. Session refresh
            // will be handled by the auth proxy when real auth is enabled.
          }
        },
      },
    },
  );
}
