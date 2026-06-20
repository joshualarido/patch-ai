export type HermesContext = {
  messages: Array<{ role: string; content: string }>;
  tasks: Array<{ title: string; status: string; priority: string; due_at: string | null }>;
  habits: Array<{ title: string; frequency: string }>;
  memories: Array<{ content: string; category: string; confidence: number }>;
  pendingActions: Array<{
    id: string;
    toolName: string;
    input: Record<string, unknown>;
    summary: string;
  }>;
};
