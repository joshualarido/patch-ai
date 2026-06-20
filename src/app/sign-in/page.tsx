import { Layers3 } from "lucide-react";
import { redirect } from "next/navigation";

import { signIn } from "@/features/auth/actions/auth-actions";
import { SignInForm } from "@/features/auth/components/sign-in-form";
import { getCurrentUser } from "@/features/auth/services/get-current-user";

export default async function SignInPage() {
  const user = await getCurrentUser();

  if (user) {
    redirect("/chat");
  }

  return (
    <main className="flex min-h-screen items-center justify-center px-4">
      <section className="flex w-full max-w-md flex-col gap-6 rounded-2xl border bg-card p-8 shadow-sm">
        <span className="flex size-10 items-center justify-center rounded-xl bg-primary text-primary-foreground">
          <Layers3 aria-hidden="true" className="size-5" />
        </span>
        <div className="flex flex-col gap-2">
          <h1 className="text-2xl font-semibold tracking-tight">
            Sign in to PATCH.AI
          </h1>
          <p className="text-sm leading-6 text-muted-foreground">
            Enter the email and password for your private PATCH.AI account.
          </p>
        </div>
        <SignInForm action={signIn} />
      </section>
    </main>
  );
}
