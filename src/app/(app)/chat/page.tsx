import { ChatPage } from "@/features/chat/components/chat-page";
import { listConversations } from "@/features/chat/services/conversation-service";
import { listMessages } from "@/features/chat/services/message-service";
import { requireCurrentUser } from "@/features/auth/services/require-current-user";
import { createServerSupabaseClient } from "@/shared/db/supabase/server";
import type { Database } from "@/shared/db/supabase/database.types";

export default async function ChatRoute() {
  const user = await requireCurrentUser();
  const client = await createServerSupabaseClient();
  let messages: Database["public"]["Tables"]["messages"]["Row"][] = [];
  let unavailable = false;
  try {
    const conversation = (await listConversations(client, user.id))[0];
    messages = conversation ? await listMessages(client, user.id, conversation.id) : [];
  } catch {
    unavailable = true;
  }
  return <ChatPage messages={messages} unavailable={unavailable} />;
}
