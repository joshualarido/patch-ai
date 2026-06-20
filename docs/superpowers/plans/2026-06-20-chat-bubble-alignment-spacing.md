# Chat Bubble Alignment and Spacing Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Align assistant bubbles with the composer form’s outer border and preserve a visible gap between the latest bubble and the composer after auto-scrolling.

**Architecture:** Keep the existing shared chat column and auto-scroll mechanism. Add stable alignment hooks to the assistant bubble and composer form, then replace ineffective transcript bottom padding with an explicit spacer immediately before the end marker.

**Tech Stack:** React 19, TypeScript, Tailwind CSS, Vitest, Testing Library

---

### Task 1: Lock Alignment and Gap Behavior with Tests

**Files:**
- Modify: `src/features/chat/components/chat-transcript.test.tsx`
- Modify: `src/features/chat/components/chat-composer.test.tsx`

- [ ] Add a test asserting the assistant bubble and composer form are direct children of wrappers using the same shared column classes, with no additional horizontal offset.
- [ ] Add a test asserting `chat-transcript-spacer` follows every bubble/thinking state, precedes `chat-transcript-end`, and has `h-8 shrink-0`.
- [ ] Update the transcript layout assertion to remove `pb-12`.
- [ ] Run the focused tests and confirm they fail because the spacer/alignment hooks do not exist.

### Task 2: Implement Alignment and Real Inter-Section Spacing

**Files:**
- Modify: `src/features/chat/components/chat-transcript.tsx`
- Modify: `src/features/chat/components/chat-composer.tsx`

- [ ] Add stable test IDs to the assistant bubble and composer form without changing their visual styles.
- [ ] Remove `pb-12` from the transcript wrapper.
- [ ] Render `<div aria-hidden="true" className="h-8 shrink-0" data-testid="chat-transcript-spacer" />` after all bubbles and before the scroll marker.
- [ ] Keep the scroll marker last so `scrollIntoView` preserves the spacer above the composer.
- [ ] Run focused tests and confirm all chat component tests pass.

### Task 3: Verify

- [ ] Run `npm.cmd run typecheck`.
- [ ] Run `npm.cmd run lint`.
- [ ] Run `npm.cmd test`.
- [ ] Run `npm.cmd run build`.
- [ ] Confirm no unrelated files were changed.
