import "server-only";

import { GoogleGenAI } from "@google/genai";

import type { AIServerEnv } from "@/shared/config/env";
import { createGeminiProvider, type GeminiClient } from "./gemini-provider";

export function createConfiguredGeminiProvider(
  config: AIServerEnv,
  client: GeminiClient = new GoogleGenAI({
    apiKey: config.GEMINI_API_KEY,
  }),
) {
  return createGeminiProvider({
    client,
    model: config.AI_MODEL,
    temperature: config.AI_TEMPERATURE,
    maxOutputTokens: config.AI_MAX_OUTPUT_TOKENS,
  });
}
