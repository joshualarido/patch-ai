import { AIProviderError } from "../../services/ai-provider-error";
import type {
  AIMessage,
  AIProvider,
  AIToolCall,
  AIUsage,
  GenerateResponseInput,
} from "../../types/ai-provider";

type GeminiContent = {
  role: "user" | "model";
  parts: Array<
    | { text: string }
    | {
        functionCall: { id: string; name: string; args: Record<string, unknown> };
        thoughtSignature?: string;
      }
    | { functionResponse: { id: string; name: string; response: Record<string, unknown> } }
  >;
};

type GeminiResponse = {
  text?: string;
  candidates?: Array<{
    finishReason?: string;
    content?: {
      parts?: Array<{
        text?: string;
        thoughtSignature?: string;
        functionCall?: {
          id?: string;
          name?: string;
          args?: Record<string, unknown>;
        };
      }>;
    };
  }>;
  promptFeedback?: { blockReason?: string };
  usageMetadata?: {
    promptTokenCount?: number;
    candidatesTokenCount?: number;
    totalTokenCount?: number;
  };
};

export type GeminiClient = {
  models: {
    generateContent(input: {
      model: string;
      contents: GeminiContent[];
      config?: {
        systemInstruction?: string;
        temperature?: number;
        maxOutputTokens?: number;
        tools?: Array<{
          functionDeclarations: Array<{
            name: string;
            description: string;
            parametersJsonSchema: Record<string, unknown>;
          }>;
        }>;
      };
    }): Promise<GeminiResponse>;
  };
};

type GeminiProviderOptions = {
  client: GeminiClient;
  model: string;
  temperature?: number;
  maxOutputTokens?: number;
};

function buildSystemInstruction(messages: AIMessage[]) {
  const instructions = messages
    .flatMap((message) =>
      message.role === "system" && "content" in message
        ? [message.content.trim()]
        : [])
    .filter(Boolean);

  return instructions.length > 0 ? instructions.join("\n\n") : undefined;
}

function buildContents(messages: AIMessage[]): GeminiContent[] {
  return messages
    .filter((message) => message.role !== "system")
    .map((message) => {
      if (message.role === "tool") {
        return {
          role: "user" as const,
          parts: [{
            functionResponse: {
              id: message.toolCallId,
              name: message.name,
              response: message.result,
            },
          }],
        };
      }
      if ("toolCalls" in message) {
        return {
          role: "model" as const,
          parts: [
            ...(message.content ? [{ text: message.content }] : []),
            ...message.toolCalls.map((call) => ({
              functionCall: {
                id: call.id,
                name: call.name,
                args: call.input,
              },
              ...(typeof call.providerMetadata?.thoughtSignature === "string"
                ? { thoughtSignature: call.providerMetadata.thoughtSignature }
                : {}),
            })),
          ],
        };
      }
      return {
        role: message.role === "assistant" ? "model" as const : "user" as const,
        parts: [{ text: message.content }],
      };
    });
}

function mapToolCalls(response: GeminiResponse): AIToolCall[] {
  return (response.candidates?.[0]?.content?.parts ?? [])
    .flatMap((part, index) => {
      const call = part.functionCall;
      if (!call?.name) return [];
      return [{
        id: call.id ?? `${call.name}-${index}`,
        name: call.name,
        input: call.args ?? {},
        ...(part.thoughtSignature
          ? { providerMetadata: { thoughtSignature: part.thoughtSignature } }
          : {}),
      }];
    });
}

function mapText(response: GeminiResponse, hasToolCalls: boolean) {
  if (!hasToolCalls) return response.text?.trim() ?? "";
  return (response.candidates?.[0]?.content?.parts ?? [])
    .flatMap((part) => typeof part.text === "string" ? [part.text] : [])
    .join("")
    .trim();
}

function mapUsage(response: GeminiResponse): AIUsage | undefined {
  const metadata = response.usageMetadata;
  if (!metadata) return undefined;

  const usage = {
    inputTokens: metadata.promptTokenCount,
    outputTokens: metadata.candidatesTokenCount,
    totalTokens: metadata.totalTokenCount,
  };

  return Object.values(usage).some((value) => value !== undefined)
    ? usage
    : undefined;
}

function getStatus(error: unknown) {
  if (
    typeof error === "object" &&
    error !== null &&
    "status" in error &&
    typeof error.status === "number"
  ) {
    return error.status;
  }
  return undefined;
}

function normalizeGeminiError(error: unknown): AIProviderError {
  if (error instanceof AIProviderError) return error;

  const status = getStatus(error);
  if (status === 401 || status === 403) {
    return new AIProviderError(
      "authentication",
      "The AI provider rejected its credentials.",
      "gemini",
      error,
    );
  }
  if (status === 429) {
    return new AIProviderError(
      "rate_limit",
      "The AI provider rate limit was reached.",
      "gemini",
      error,
    );
  }
  return new AIProviderError(
    "upstream",
    "The AI provider request failed.",
    "gemini",
    error,
  );
}

export function createGeminiProvider(
  options: GeminiProviderOptions,
): AIProvider {
  return {
    async generateResponse(input: GenerateResponseInput) {
      try {
        const config = {
          systemInstruction: buildSystemInstruction(input.messages),
          temperature: input.temperature ?? options.temperature,
          maxOutputTokens:
            input.maxOutputTokens ?? options.maxOutputTokens,
          tools: input.tools?.length
            ? [{
                functionDeclarations: input.tools.map((tool) => ({
                  name: tool.name,
                  description: tool.description,
                  parametersJsonSchema: tool.inputSchema,
                })),
              }]
            : undefined,
        };
        const normalizedConfig = Object.fromEntries(
          Object.entries(config).filter(([, value]) => value !== undefined),
        );
        const response = await options.client.models.generateContent({
          model: options.model,
          contents: buildContents(input.messages),
          ...(Object.keys(normalizedConfig).length > 0
            ? { config: normalizedConfig }
            : {}),
        });

        if (response.promptFeedback?.blockReason) {
          throw new AIProviderError(
            "safety",
            "The AI provider blocked the response.",
            "gemini",
          );
        }

        const toolCalls = mapToolCalls(response);
        const text = mapText(response, toolCalls.length > 0);
        if (!text && toolCalls.length === 0) {
          throw new AIProviderError(
            "invalid_response",
            "The AI provider returned no text.",
            "gemini",
          );
        }

        return {
          text,
          ...(toolCalls.length > 0 ? { toolCalls } : {}),
          provider: "gemini",
          model: options.model,
          ...(response.candidates?.[0]?.finishReason
            ? { finishReason: response.candidates[0].finishReason }
            : {}),
          ...(mapUsage(response) ? { usage: mapUsage(response) } : {}),
        };
      } catch (error) {
        throw normalizeGeminiError(error);
      }
    },
  };
}
