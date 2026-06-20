import { redirect } from "next/navigation";

import { getCurrentUser } from "./get-current-user";
import type { AppUser } from "../types/app-user";

export async function requireCurrentUser(): Promise<AppUser> {
  const user = await getCurrentUser();

  if (!user) {
    redirect("/sign-in");
  }

  return user;
}
