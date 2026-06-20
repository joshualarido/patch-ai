import "server-only";

import type { AIServerEnv } from "@/shared/config/env";
import type { AIProvider } from "../types/ai-provider";
import { createConfiguredGeminiProvider } from "./gemini/create-gemini-provider";
import type { GeminiClient } from "./gemini/gemini-provider";

type ProviderDependencies = {
  geminiClient?: GeminiClient;
};

export function createAIProvider(
  config: AIServerEnv,
  dependencies: ProviderDependencies = {},
): AIProvider {
  return createConfiguredGeminiProvider(config, dependencies.geminiClient);
}
