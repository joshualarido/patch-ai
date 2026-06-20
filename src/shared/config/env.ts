import { z } from "zod";

const supabasePublicEnvSchema = z.object({
  NEXT_PUBLIC_SUPABASE_URL: z.url(),
  NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY: z.string().min(1),
});

type Environment = Record<string, string | undefined>;

const optionalNumber = (minimum: number, maximum?: number) => {
  let schema = z.coerce.number().min(minimum);
  if (maximum !== undefined) {
    schema = schema.max(maximum);
  }
  return z.preprocess(
    (value) => (value === "" || value === undefined ? undefined : value),
    schema.optional(),
  );
};

const aiServerEnvSchema = z.object({
  AI_PROVIDER: z.literal("gemini").default("gemini"),
  AI_MODEL: z.string().trim().min(1).default("gemini-3.1-flash-lite"),
  GEMINI_API_KEY: z.string().trim().min(1),
  AI_TEMPERATURE: optionalNumber(0, 2),
  AI_MAX_OUTPUT_TOKENS: z.preprocess(
    (value) => (value === "" || value === undefined ? undefined : value),
    z.coerce.number().int().positive().optional(),
  ),
});

export type AIServerEnv = z.infer<typeof aiServerEnvSchema>;

export function readSupabasePublicEnv(
  environment: Environment = {
    NEXT_PUBLIC_SUPABASE_URL: process.env.NEXT_PUBLIC_SUPABASE_URL,
    NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY:
      process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY,
  },
) {
  return supabasePublicEnvSchema.parse(environment);
}

export function readAIServerEnv(
  environment: Environment = {
    AI_PROVIDER: process.env.AI_PROVIDER,
    AI_MODEL: process.env.AI_MODEL,
    GEMINI_API_KEY: process.env.GEMINI_API_KEY,
    AI_TEMPERATURE: process.env.AI_TEMPERATURE,
    AI_MAX_OUTPUT_TOKENS: process.env.AI_MAX_OUTPUT_TOKENS,
  },
): AIServerEnv {
  return aiServerEnvSchema.parse(environment);
}
