import type { AIProvider } from "@/features/ai/types/ai-provider";
import type { AIMessage, GenerateResponseResult } from "@/features/ai/types/ai-provider";
import { buildHermesModelInput } from "./build-hermes-model-input";
import type { HermesContext } from "../types/hermes-context";
import type { InternalActionRegistry, PendingAction } from "../tools/internal-action-registry";

type Input = { userId: string; conversationId: string; messageId: string };
type Dependencies = {
  createRun(userId: string, input: Record<string, unknown>): Promise<{ id: string }>;
  updateRun(userId: string, id: string, input: Record<string, unknown>): Promise<unknown>;
  loadContext(userId: string, conversationId: string): Promise<HermesContext>;
  createMessage(userId: string, conversationId: string, input: Record<string, unknown>): Promise<{ content: string }>;
  createToolCall(userId: string, agentRunId: string, input: Record<string, unknown>): Promise<unknown>;
  internalActions: InternalActionRegistry;
  provider: AIProvider;
};

export class HermesAgentError extends Error {}
const MAX_MODEL_CALLS = 5;

function isPendingAction(value: unknown): value is PendingAction {
  if (typeof value !== "object" || value === null) return false;
  const item = value as Record<string, unknown>;
  return typeof item.id === "string"
    && typeof item.toolName === "string"
    && typeof item.input === "object"
    && item.input !== null
    && typeof item.summary === "string";
}

export async function runHermesAgent(input: Input, deps: Dependencies) {
  const startedAt = new Date().toISOString();
  const run = await deps.createRun(input.userId, {
    conversationId: input.conversationId, messageId: input.messageId,
    status: "running", startedAt, inputSummary: "Chat message",
  });
  try {
    const context = await deps.loadContext(input.userId, input.conversationId);
    const modelInput = buildHermesModelInput(context);
    const messages: AIMessage[] = [...modelInput.messages];
    const pendingActions: PendingAction[] = [];
    const resolvedActionIds: string[] = [];
    let response: GenerateResponseResult | undefined;

    for (let modelCall = 0; modelCall < MAX_MODEL_CALLS; modelCall += 1) {
      response = await deps.provider.generateResponse({
        ...modelInput,
        messages,
        tools: deps.internalActions.tools,
      });
      if (!response.toolCalls?.length) break;

      messages.push({
        role: "assistant",
        content: response.text,
        toolCalls: response.toolCalls,
      });
      for (const toolCall of response.toolCalls) {
        const startedAt = new Date().toISOString();
        let result: Record<string, unknown>;
        try {
          result = await deps.internalActions.execute(
            toolCall.name,
            toolCall.input,
            { pendingActions: context.pendingActions ?? [] },
          );
          if (isPendingAction(result.pendingAction)) {
            pendingActions.push(result.pendingAction);
          }
          if (typeof result.resolvedActionId === "string") {
            resolvedActionIds.push(result.resolvedActionId);
          }
          await deps.createToolCall(input.userId, run.id, {
            toolName: toolCall.name,
            toolInput: toolCall.input,
            toolOutput: result,
            status: "success",
            startedAt,
            finishedAt: new Date().toISOString(),
          });
        } catch (cause) {
          const error = "Internal action failed.";
          result = { ok: false, code: "execution_failed", message: error };
          await deps.createToolCall(input.userId, run.id, {
            toolName: toolCall.name,
            toolInput: toolCall.input,
            toolOutput: result,
            status: "failed",
            startedAt,
            finishedAt: new Date().toISOString(),
            error,
            metadata: {
              errorType: cause instanceof Error ? cause.name : "UnknownError",
            },
          });
        }
        messages.push({
          role: "tool",
          toolCallId: toolCall.id,
          name: toolCall.name,
          result,
        });
      }
      response = undefined;
    }

    if (!response?.text.trim()) {
      throw new Error("Hermes exceeded the internal action loop limit.");
    }
    const message = await deps.createMessage(input.userId, input.conversationId, {
      role: "assistant", content: response.text,
      metadata: {
        provider: response.provider,
        model: response.model,
        ...(pendingActions.length > 0 ? { pendingActions } : {}),
        ...(resolvedActionIds.length > 0 ? { resolvedActionIds } : {}),
      },
    });
    await deps.updateRun(input.userId, run.id, {
      status: "success", finishedAt: new Date().toISOString(),
      modelProvider: response.provider, modelName: response.model,
      outputSummary: response.text.slice(0, 500),
      metadata: { usage: response.usage ?? {}, finishReason: response.finishReason ?? null },
    });
    return message;
  } catch (cause) {
    await deps.updateRun(input.userId, run.id, {
      status: "failed", finishedAt: new Date().toISOString(),
      error: "AI response generation failed.",
    }).catch(() => undefined);
    throw new HermesAgentError("Patch could not generate a response. Please try again.", { cause });
  }
}
