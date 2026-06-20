import { createServerSupabaseClient } from "@/shared/db/supabase/server";

import { loadCurrentUser } from "./load-current-user";

export async function getCurrentUser() {
  const supabase = await createServerSupabaseClient();

  return loadCurrentUser({
    getClaims: async () => {
      const { data, error } = await supabase.auth.getClaims();

      return {
        data: data
          ? {
              claims: {
                sub: data.claims.sub,
                email:
                  typeof data.claims.email === "string"
                    ? data.claims.email
                    : undefined,
              },
            }
          : null,
        error,
      };
    },
    loadProfile: async (userId) => {
      const { data, error } = await supabase
        .from("users")
        .select("email, name")
        .eq("id", userId)
        .maybeSingle();

      return error ? null : data;
    },
  });
}
