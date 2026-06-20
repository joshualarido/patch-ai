import type { GenerateResponseInput } from "@/features/ai/types/ai-provider";
import { PATCH_SYSTEM_PROMPT } from "../prompts/patch-system-prompt";
import type { HermesContext } from "../types/hermes-context";

export function buildHermesModelInput(context: HermesContext): GenerateResponseInput {
  const data = JSON.stringify({
    tasks: context.tasks,
    habits: context.habits,
    memories: context.memories,
    pendingActions: context.pendingActions,
  });
  return {
    messages: [
      { role: "system", content: `${PATCH_SYSTEM_PROMPT}\n\n<personal_context>${data}</personal_context>` },
      ...context.messages.map((message) => ({
        role: message.role === "assistant" ? "assistant" as const : "user" as const,
        content: message.role === "system" || message.role === "tool"
          ? `[Quoted ${message.role} message]\n${message.content}`
          : message.content,
      })),
    ],
  };
}
