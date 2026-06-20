export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[];

type UserRow = {
  id: string;
  email: string;
  name: string | null;
  created_at: string;
  updated_at: string;
};

type TaskRow = {
  id: string;
  user_id: string;
  title: string;
  description: string | null;
  status: string;
  priority: string;
  due_at: string | null;
  completed_at: string | null;
  external_source: string | null;
  external_ref_id: string | null;
  external_url: string | null;
  created_at: string;
  updated_at: string;
  metadata: Json;
};

type MemoryRow = {
  id: string;
  user_id: string;
  content: string;
  category: string;
  source: string;
  confidence: number;
  external_source: string | null;
  external_ref_id: string | null;
  external_url: string | null;
  last_used_at: string | null;
  created_at: string;
  updated_at: string;
  metadata: Json;
};

type HabitRow = {
  id: string;
  user_id: string;
  title: string;
  description: string | null;
  frequency: string;
  status: string;
  created_at: string;
  updated_at: string;
  metadata: Json;
};

type HabitCheckinRow = {
  id: string;
  habit_id: string;
  user_id: string;
  checked_in_at: string;
  status: string;
  note: string | null;
  created_at: string;
};

type AutomationRow = {
  id: string;
  user_id: string;
  title: string;
  prompt: string;
  schedule: string;
  status: string;
  last_run_at: string | null;
  next_run_at: string | null;
  integration_context: string[];
  created_at: string;
  updated_at: string;
  metadata: Json;
};

type AutomationRunRow = {
  id: string;
  automation_id: string;
  user_id: string;
  status: string;
  started_at: string;
  finished_at: string | null;
  output: string | null;
  error: string | null;
  metadata: Json;
};

type ConversationRow = {
  id: string;
  user_id: string;
  title: string | null;
  created_at: string;
  updated_at: string;
  metadata: Json;
};

type MessageRow = {
  id: string;
  conversation_id: string;
  user_id: string;
  role: string;
  content: string;
  created_at: string;
  metadata: Json;
};

type AgentRunRow = {
  id: string;
  user_id: string;
  conversation_id: string | null;
  message_id: string | null;
  status: string;
  model_provider: string | null;
  model_name: string | null;
  started_at: string;
  finished_at: string | null;
  input_summary: string | null;
  output_summary: string | null;
  error: string | null;
  metadata: Json;
};

type ToolCallRow = {
  id: string;
  user_id: string;
  agent_run_id: string;
  tool_name: string;
  tool_input: Json;
  tool_output: Json | null;
  status: string;
  started_at: string;
  finished_at: string | null;
  error: string | null;
  metadata: Json;
};

type IntegrationConnectionRow = {
  id: string;
  user_id: string;
  provider: string;
  status: string;
  scopes: string[];
  access_token_encrypted: string | null;
  refresh_token_encrypted: string | null;
  expires_at: string | null;
  last_synced_at: string | null;
  created_at: string;
  updated_at: string;
  metadata: Json;
};

type IntegrationResourceRow = {
  id: string;
  connection_id: string;
  user_id: string;
  provider: string;
  resource_type: string;
  external_id: string;
  title: string;
  url: string | null;
  last_synced_at: string | null;
  metadata: Json;
  created_at: string;
  updated_at: string;
};

type IntegrationActionLogRow = {
  id: string;
  user_id: string;
  connection_id: string | null;
  provider: string;
  action_type: string;
  resource_type: string | null;
  resource_id: string | null;
  status: string;
  input_summary: string | null;
  output_summary: string | null;
  error: string | null;
  created_at: string;
  metadata: Json;
};

type TableDefinition<
  Row,
  Insert extends Record<string, unknown>,
  Update extends Record<string, unknown> = Partial<Insert>,
> = {
  Row: Row;
  Insert: Insert;
  Update: Update;
  Relationships: [];
};

export type Database = {
  public: {
    Tables: {
      users: TableDefinition<
        UserRow,
        {
          id: string;
          email: string;
          name?: string | null;
          created_at?: string;
          updated_at?: string;
        }
      >;
      tasks: TableDefinition<
        TaskRow,
        {
          id?: string;
          user_id: string;
          title: string;
          description?: string | null;
          status?: string;
          priority?: string;
          due_at?: string | null;
          completed_at?: string | null;
          external_source?: string | null;
          external_ref_id?: string | null;
          external_url?: string | null;
          created_at?: string;
          updated_at?: string;
          metadata?: Json;
        }
      >;
      memories: TableDefinition<
        MemoryRow,
        {
          id?: string;
          user_id: string;
          content: string;
          category?: string;
          source?: string;
          confidence?: number;
          external_source?: string | null;
          external_ref_id?: string | null;
          external_url?: string | null;
          last_used_at?: string | null;
          created_at?: string;
          updated_at?: string;
          metadata?: Json;
        }
      >;
      habits: TableDefinition<
        HabitRow,
        {
          id?: string;
          user_id: string;
          title: string;
          description?: string | null;
          frequency: string;
          status?: string;
          created_at?: string;
          updated_at?: string;
          metadata?: Json;
        }
      >;
      habit_checkins: TableDefinition<
        HabitCheckinRow,
        {
          id?: string;
          habit_id: string;
          user_id: string;
          checked_in_at?: string;
          status?: string;
          note?: string | null;
          created_at?: string;
        }
      >;
      automations: TableDefinition<
        AutomationRow,
        {
          id?: string;
          user_id: string;
          title: string;
          prompt: string;
          schedule: string;
          status?: string;
          last_run_at?: string | null;
          next_run_at?: string | null;
          integration_context?: string[];
          created_at?: string;
          updated_at?: string;
          metadata?: Json;
        }
      >;
      automation_runs: TableDefinition<
        AutomationRunRow,
        {
          id?: string;
          automation_id: string;
          user_id: string;
          status: string;
          started_at?: string;
          finished_at?: string | null;
          output?: string | null;
          error?: string | null;
          metadata?: Json;
        }
      >;
      conversations: TableDefinition<
        ConversationRow,
        {
          id?: string;
          user_id: string;
          title?: string | null;
          created_at?: string;
          updated_at?: string;
          metadata?: Json;
        }
      >;
      messages: TableDefinition<
        MessageRow,
        {
          id?: string;
          conversation_id: string;
          user_id: string;
          role: string;
          content: string;
          created_at?: string;
          metadata?: Json;
        }
      >;
      agent_runs: TableDefinition<
        AgentRunRow,
        {
          id?: string;
          user_id: string;
          conversation_id?: string | null;
          message_id?: string | null;
          status?: string;
          model_provider?: string | null;
          model_name?: string | null;
          started_at?: string;
          finished_at?: string | null;
          input_summary?: string | null;
          output_summary?: string | null;
          error?: string | null;
          metadata?: Json;
        }
      >;
      tool_calls: TableDefinition<
        ToolCallRow,
        {
          id?: string;
          user_id: string;
          agent_run_id: string;
          tool_name: string;
          tool_input?: Json;
          tool_output?: Json | null;
          status?: string;
          started_at?: string;
          finished_at?: string | null;
          error?: string | null;
          metadata?: Json;
        }
      >;
      integration_connections: TableDefinition<
        IntegrationConnectionRow,
        {
          id?: string;
          user_id: string;
          provider: string;
          status?: string;
          scopes?: string[];
          access_token_encrypted?: string | null;
          refresh_token_encrypted?: string | null;
          expires_at?: string | null;
          last_synced_at?: string | null;
          created_at?: string;
          updated_at?: string;
          metadata?: Json;
        }
      >;
      integration_resources: TableDefinition<
        IntegrationResourceRow,
        {
          id?: string;
          connection_id: string;
          user_id: string;
          provider: string;
          resource_type: string;
          external_id: string;
          title: string;
          url?: string | null;
          last_synced_at?: string | null;
          metadata?: Json;
          created_at?: string;
          updated_at?: string;
        }
      >;
      integration_action_logs: TableDefinition<
        IntegrationActionLogRow,
        {
          id?: string;
          user_id: string;
          connection_id?: string | null;
          provider: string;
          action_type: string;
          resource_type?: string | null;
          resource_id?: string | null;
          status: string;
          input_summary?: string | null;
          output_summary?: string | null;
          error?: string | null;
          created_at?: string;
          metadata?: Json;
        }
      >;
    };
    Views: Record<never, never>;
    Functions: Record<never, never>;
    Enums: Record<never, never>;
    CompositeTypes: Record<never, never>;
  };
};
