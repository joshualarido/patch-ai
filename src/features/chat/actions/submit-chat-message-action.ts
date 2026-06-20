"use server";

import { revalidatePath } from "next/cache";
import { requireCurrentUser } from "@/features/auth/services/require-current-user";
import { createServerSupabaseClient } from "@/shared/db/supabase/server";
import { readAIServerEnv } from "@/shared/config/env";
import { createAIProvider } from "@/features/ai/providers/provider-factory";
import { listConversations, createConversation } from "../services/conversation-service";
import { createMessage, listMessages } from "../services/message-service";
import { createTask, deleteTask, getTask, listTasks, updateTask } from "@/features/tasks/services/task-service";
import {
  createHabit,
  createHabitCheckin,
  deleteHabit,
  deleteHabitCheckin,
  getHabit,
  listHabitCheckins,
  listHabits,
  updateHabit,
} from "@/features/habits/services/habit-service";
import { createMemory, deleteMemory, getMemory, listMemories, updateMemory } from "@/features/memory/services/memory-service";
import {
  createAutomation,
  deleteAutomation,
  getAutomation,
  listAutomations,
  updateAutomation,
} from "@/features/automations/services/automation-service";
import { createAgentRun, createToolCall, updateAgentRun } from "@/features/agent/services/log-service";
import { loadHermesContext } from "@/features/agent/services/load-hermes-context";
import { runHermesAgent } from "@/features/agent/services/hermes-agent";
import { createInternalActionRegistry } from "@/features/agent/tools/internal-action-registry";
import { submitChatMessage } from "../services/submit-chat-message";
import type { Database } from "@/shared/db/supabase/database.types";

export type ChatActionState = { error: string | null; success?: boolean };

export async function submitChatMessageAction(_: ChatActionState, formData: FormData): Promise<ChatActionState> {
  try {
    const user = await requireCurrentUser();
    const client = await createServerSupabaseClient();
    const provider = createAIProvider(readAIServerEnv());
    const row = <T,>(value: T) => value as unknown as Record<string, unknown>;
    const internalActions = createInternalActionRegistry({
      tasks: {
        list: async () => (await listTasks(client, user.id)).map(row),
        get: async (id) => row(await getTask(client, user.id, id)),
        create: async (input) => row(await createTask(client, user.id, input as Parameters<typeof createTask>[2])),
        update: async (id, input) => row(await updateTask(client, user.id, id, input)),
        delete: (id) => deleteTask(client, user.id, id),
      },
      memories: {
        list: async () => (await listMemories(client, user.id)).map(row),
        get: async (id) => row(await getMemory(client, user.id, id)),
        create: async (input) => row(await createMemory(client, user.id, input as Parameters<typeof createMemory>[2])),
        update: async (id, input) => row(await updateMemory(client, user.id, id, input)),
        delete: (id) => deleteMemory(client, user.id, id),
      },
      habits: {
        list: async () => (await listHabits(client, user.id)).map(row),
        get: async (id) => row(await getHabit(client, user.id, id)),
        create: async (input) => row(await createHabit(client, user.id, input as Parameters<typeof createHabit>[2])),
        update: async (id, input) => row(await updateHabit(client, user.id, id, input)),
        delete: (id) => deleteHabit(client, user.id, id),
        listCheckins: async (habitId) => (await listHabitCheckins(client, user.id, habitId)).map(row),
        createCheckin: async (habitId, input) => row(await createHabitCheckin(client, user.id, habitId, input)),
        deleteCheckin: (id) => deleteHabitCheckin(client, user.id, id),
      },
      automations: {
        list: async () => (await listAutomations(client, user.id)).map(row),
        get: async (id) => row(await getAutomation(client, user.id, id)),
        create: async (input) => row(await createAutomation(client, user.id, input as Parameters<typeof createAutomation>[2])),
        update: async (id, input) => row(await updateAutomation(client, user.id, id, input)),
        delete: (id) => deleteAutomation(client, user.id, id),
      },
    });
    await submitChatMessage(user.id, String(formData.get("message") ?? ""), {
      listConversations: (id) => listConversations(client, id),
      createConversation: async (id, value) => await createConversation(client, id, value) as unknown as Database["public"]["Tables"]["conversations"]["Row"],
      createMessage: async (id, cid, value) => await createMessage(client, id, cid, value) as unknown as Database["public"]["Tables"]["messages"]["Row"],
      runHermes: (input) => runHermesAgent(input, {
        provider,
        createRun: async (id, value) => await createAgentRun(client, id, value) as unknown as Database["public"]["Tables"]["agent_runs"]["Row"],
        updateRun: (id, runId, value) => updateAgentRun(client, id, runId, value),
        createToolCall: (id, runId, value) => createToolCall(
          client,
          id,
          runId,
          value as Parameters<typeof createToolCall>[3],
        ),
        internalActions,
        createMessage: async (id, cid, value) => await createMessage(client, id, cid, value as Parameters<typeof createMessage>[3]) as unknown as Database["public"]["Tables"]["messages"]["Row"],
        loadContext: (id, cid) => loadHermesContext(id, cid, {
          listMessages: (uid, conversationId) => listMessages(client, uid, conversationId),
          listTasks: (uid) => listTasks(client, uid),
          listHabits: (uid) => listHabits(client, uid),
          listMemories: (uid) => listMemories(client, uid),
        }),
      }),
    });
    return { error: null, success: true };
  } catch (error) {
    return { error: error instanceof Error ? error.message : "Patch could not send that message." };
  } finally {
    revalidatePath("/chat");
  }
}
