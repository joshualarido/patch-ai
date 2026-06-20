import { z } from "zod";

const credentialsSchema = z.object({
  email: z.email(),
  password: z.string().min(6),
});

type Credentials = z.infer<typeof credentialsSchema>;

type SignInWithPassword = (credentials: Credentials) => Promise<{
  error: unknown | null;
}>;

export type AuthenticationResult =
  | { ok: true }
  | { ok: false; error: string };

const genericError = "Unable to sign in with those credentials.";

export async function authenticateWithPassword(
  credentials: Credentials,
  signInWithPassword: SignInWithPassword,
): Promise<AuthenticationResult> {
  const parsed = credentialsSchema.safeParse(credentials);

  if (!parsed.success) {
    return { ok: false, error: genericError };
  }

  const { error } = await signInWithPassword(parsed.data);

  return error ? { ok: false, error: genericError } : { ok: true };
}
