import type { HermesContext } from "../types/hermes-context";
import type { Database } from "@/shared/db/supabase/database.types";

type Deps = {
  listMessages(userId: string, conversationId: string): Promise<Database["public"]["Tables"]["messages"]["Row"][]>;
  listTasks(userId: string): Promise<Database["public"]["Tables"]["tasks"]["Row"][]>;
  listHabits(userId: string): Promise<Database["public"]["Tables"]["habits"]["Row"][]>;
  listMemories(userId: string): Promise<Database["public"]["Tables"]["memories"]["Row"][]>;
};

export async function loadHermesContext(userId: string, conversationId: string, deps: Deps): Promise<HermesContext> {
  const [messages, tasks, habits, memories] = await Promise.all([
    deps.listMessages(userId, conversationId), deps.listTasks(userId), deps.listHabits(userId), deps.listMemories(userId),
  ]);
  const recentMessages = messages.slice(-20);
  const resolvedActionIds = new Set(recentMessages.flatMap((message) => {
    const metadata = message.metadata;
    if (typeof metadata !== "object" || metadata === null || Array.isArray(metadata)) return [];
    const value = (metadata as Record<string, unknown>).resolvedActionIds;
    return Array.isArray(value) ? value.filter((item): item is string => typeof item === "string") : [];
  }));
  const pendingActions = recentMessages.flatMap((message) => {
    const metadata = message.metadata;
    if (typeof metadata !== "object" || metadata === null || Array.isArray(metadata)) return [];
    const value = (metadata as Record<string, unknown>).pendingActions;
    if (!Array.isArray(value)) return [];
    return value.flatMap((item) => {
      if (typeof item !== "object" || item === null || Array.isArray(item)) return [];
      const action = item as Record<string, unknown>;
      if (
        typeof action.id !== "string"
        || typeof action.toolName !== "string"
        || typeof action.input !== "object"
        || action.input === null
        || Array.isArray(action.input)
        || typeof action.summary !== "string"
      ) return [];
      if (resolvedActionIds.has(action.id)) return [];
      return [{
        id: action.id,
        toolName: action.toolName,
        input: action.input as Record<string, unknown>,
        summary: action.summary,
      }];
    });
  });
  return {
    messages: messages.slice(-20).map(({ role, content }) => ({ role, content })),
    tasks: tasks.filter((x) => ["open", "in_progress"].includes(x.status)).slice(0, 20).map(({ title, status, priority, due_at }) => ({ title, status, priority, due_at })),
    habits: habits.filter((x) => x.status === "active").slice(0, 10).map(({ title, frequency }) => ({ title, frequency })),
    memories: memories.filter((x) => x.confidence >= 0.5).slice(0, 15).map(({ content, category, confidence }) => ({ content, category, confidence })),
    pendingActions,
  };
}
