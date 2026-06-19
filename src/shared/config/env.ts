import { z } from "zod";

const serverEnvSchema = z.object({
  AUTH_MODE: z.enum(["mock", "supabase"]).default("mock"),
  MOCK_USER_ID: z
    .string()
    .default("00000000-0000-4000-8000-000000000001"),
  MOCK_USER_EMAIL: z.email().default("developer@patch.local"),
  MOCK_USER_NAME: z.string().min(1).default("Patch Developer"),
});

const supabasePublicEnvSchema = z.object({
  NEXT_PUBLIC_SUPABASE_URL: z.url(),
  NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY: z.string().min(1),
});

type Environment = Record<string, string | undefined>;

export function readServerEnv(
  environment: Environment = {
    AUTH_MODE: process.env.AUTH_MODE,
    MOCK_USER_ID: process.env.MOCK_USER_ID,
    MOCK_USER_EMAIL: process.env.MOCK_USER_EMAIL,
    MOCK_USER_NAME: process.env.MOCK_USER_NAME,
  },
) {
  return serverEnvSchema.parse(environment);
}

export function readSupabasePublicEnv(
  environment: Environment = {
    NEXT_PUBLIC_SUPABASE_URL: process.env.NEXT_PUBLIC_SUPABASE_URL,
    NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY:
      process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY,
  },
) {
  return supabasePublicEnvSchema.parse(environment);
}
