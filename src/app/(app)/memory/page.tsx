import { MemoryPage } from "@/features/memory/components/memory-page";
import { buildMemoryPageData } from "@/features/memory/services/build-memory-page-data";
import { listMemories } from "@/features/memory/services/memory-service";
import { requireCurrentUser } from "@/features/auth/services/require-current-user";
import { createServerSupabaseClient } from "@/shared/db/supabase/server";
import type { MemoryRecord } from "@/features/memory/types/memory-record";
import type { PageDataState } from "@/shared/types/page-data-state";

export default async function MemoryRoute() {
  const user = await requireCurrentUser();
  const client = await createServerSupabaseClient();
  let state: PageDataState<MemoryRecord[]>;
  try {
    const data = buildMemoryPageData(await listMemories(client, user.id));
    state = data.length ? { status: "ready", data } : { status: "empty" };
  } catch {
    state = { status: "error" };
  }
  return <MemoryPage state={state} />;
}
