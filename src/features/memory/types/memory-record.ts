export type MemoryCategory = "preference" | "project" | "habit" | "personal_context" | "instruction" | "other";

export type MemoryRecord = {
  id: string;
  userId: string;
  content: string;
  category: MemoryCategory;
  source: "user" | "assistant" | "integration" | "import";
  confidence: number;
  externalSource?: "notion" | "google_calendar";
  externalRefId?: string;
  externalUrl?: string;
  createdAt: string;
  updatedAt: string;
  lastUsedAt?: string;
  metadata?: Record<string, unknown>;
};
