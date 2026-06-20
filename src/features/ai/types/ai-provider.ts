export type AIMessageRole = "system" | "user" | "assistant";

export type AIJsonSchema = {
  type: "object";
  properties?: Record<string, unknown>;
  required?: string[];
  additionalProperties?: boolean;
};

export type AIToolDefinition = {
  name: string;
  description: string;
  inputSchema: AIJsonSchema;
};

export type AIToolCall = {
  id: string;
  name: string;
  input: Record<string, unknown>;
  providerMetadata?: Record<string, unknown>;
};

export type AITextMessage = {
  role: AIMessageRole;
  content: string;
};

export type AIAssistantToolMessage = {
  role: "assistant";
  content: string;
  toolCalls: AIToolCall[];
};

export type AIToolResultMessage = {
  role: "tool";
  toolCallId: string;
  name: string;
  result: Record<string, unknown>;
};

export type AIMessage =
  | AITextMessage
  | AIAssistantToolMessage
  | AIToolResultMessage;

export type GenerateResponseInput = {
  messages: AIMessage[];
  tools?: AIToolDefinition[];
  temperature?: number;
  maxOutputTokens?: number;
};

export type AIUsage = {
  inputTokens?: number;
  outputTokens?: number;
  totalTokens?: number;
};

export type GenerateResponseResult = {
  text: string;
  toolCalls?: AIToolCall[];
  provider: string;
  model: string;
  finishReason?: string;
  usage?: AIUsage;
};

export type AIProvider = {
  generateResponse(
    input: GenerateResponseInput,
  ): Promise<GenerateResponseResult>;
};
