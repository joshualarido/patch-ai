# PATCH.AI

PATCH.AI is a personal AI assistant built to help manage tasks, automations, summaries, memory, and tool-based workflows.

PATCH stands for Personal Assistant for Tasks, Context, and Habits. 

## Local Development

Requirements:

- Node.js 22 or newer
- npm

Start the app:

```bash
npm install
npm run dev
```

The app uses mock authentication by default, so no external services are
required for local development.

To prepare Supabase mode, copy `.env.example` to `.env.local`, set
`AUTH_MODE=supabase`, and provide the project URL and publishable key. Real
Supabase Auth is intentionally deferred until its build phase.

## Description

PATCH.AI is designed as a personal operating layer for everyday work and life.

It should help the user capture tasks, remember useful context, summarize what matters, schedule recurring assistant actions, and eventually interact with external tools through MCP integrations.

The goal is not to build a generic chatbot. The goal is to build a practical assistant that becomes more useful over time through memory, routines, and connected tools.

## Core Features

### Chat Assistant

Patch should provide a conversational interface for interacting with the system.

The assistant should be able to answer questions, manage tasks, recall memory, summarize information, and use connected tools when available.

### Task Management

PATCH.AI should support basic task workflows:

- Create tasks
- Update tasks
- Complete tasks
- Delete tasks
- View open tasks
- Prioritize tasks
- Attach due dates

### Scheduled Automations

PATCH.AI should support scheduled assistant actions, including:

- Daily recaps
- Task reminders
- Periodic summaries
- Repeating assistant prompts
- Future notifications

### Daily Recaps

Patch should generate useful summaries of the user’s day, including:

- Open tasks
- Completed tasks
- Upcoming deadlines
- Important reminders
- Suggested priorities
- Relevant memory/context updates

### Personal Memory

PATCH.AI should maintain useful memory about the user, including:

- Preferences
- Work habits
- Personal goals
- Project context
- Recurring routines
- Important facts the user wants remembered

Memory must be inspectable, editable, and deletable by the user.

### MCP Tool Integration

PATCH.AI should integrate with MCP-compatible tools so Patch can safely interact with external systems.

Initial MCP support should include:

- Tool discovery
- Tool execution
- Permission boundaries
- Structured tool results
- Tool usage logging
