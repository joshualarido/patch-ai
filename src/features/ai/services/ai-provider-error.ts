export type AIProviderErrorCode =
  | "configuration"
  | "authentication"
  | "rate_limit"
  | "safety"
  | "invalid_response"
  | "upstream";

export class AIProviderError extends Error {
  constructor(
    public readonly code: AIProviderErrorCode,
    message: string,
    public readonly provider?: string,
    public readonly cause?: unknown,
  ) {
    super(message);
    this.name = "AIProviderError";
  }
}
