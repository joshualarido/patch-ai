# Chat Scroll and Layout Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Automatically keep the newest chat activity visible while aligning the transcript and composer widths and preserving space above the composer.

**Architecture:** `ChatTranscript` will own a DOM end marker and scroll it into view on mount and whenever its rendered message state changes. A feature-local chat-column style constant will keep transcript and composer width/padding identical without introducing a broad layout abstraction.

**Tech Stack:** React 19, TypeScript, Tailwind CSS, Vitest, Testing Library

---

### Task 1: Shared Chat Column Layout

**Files:**
- Create: `src/features/chat/components/chat-layout.ts`
- Modify: `src/features/chat/components/chat-transcript.tsx`
- Modify: `src/features/chat/components/chat-composer.tsx`
- Test: `src/features/chat/components/chat-transcript.test.tsx`
- Test: `src/features/chat/components/chat-composer.test.tsx`

- [ ] **Step 1: Write failing alignment and spacing tests**

Add assertions that the transcript and composer wrappers both contain the exported `chatColumnClassName`, and that the transcript includes `pb-12`:

```tsx
expect(screen.getByTestId("chat-transcript")).toHaveClass(
  "mx-auto",
  "w-full",
  "max-w-3xl",
  "px-4",
  "sm:px-6",
  "pb-12",
);
expect(screen.getByTestId("chat-composer")).toHaveClass(
  "mx-auto",
  "w-full",
  "max-w-3xl",
  "px-4",
  "sm:px-6",
);
```

- [ ] **Step 2: Verify the tests fail**

Run:

```powershell
npm.cmd test -- src/features/chat/components/chat-transcript.test.tsx src/features/chat/components/chat-composer.test.tsx
```

Expected: FAIL because the test IDs and shared layout contract do not exist.

- [ ] **Step 3: Add the shared feature-local layout constant**

Create:

```ts
export const chatColumnClassName =
  "mx-auto w-full max-w-3xl px-4 sm:px-6";
```

Use it in both wrappers with focused vertical spacing:

```tsx
<div
  className={`${chatColumnClassName} space-y-4 pb-12 pt-8`}
  data-testid="chat-transcript"
>
```

```tsx
<div
  className={`${chatColumnClassName} pb-4 sm:pb-6`}
  data-testid="chat-composer"
>
```

- [ ] **Step 4: Verify layout tests pass**

Run the command from Step 2. Expected: PASS.

### Task 2: Transcript Auto-Scroll

**Files:**
- Modify: `src/features/chat/components/chat-transcript.tsx`
- Test: `src/features/chat/components/chat-transcript.test.tsx`

- [ ] **Step 1: Write failing auto-scroll tests**

Mock `Element.prototype.scrollIntoView`, render an existing transcript, then rerender with a new message and transient pending state:

```tsx
const scrollIntoView = vi.fn();
Element.prototype.scrollIntoView = scrollIntoView;

const { rerender } = render(<ChatTranscript messages={[firstMessage]} />);
expect(scrollIntoView).toHaveBeenLastCalledWith({
  behavior: "auto",
  block: "end",
});

rerender(<ChatTranscript messages={[firstMessage, secondMessage]} />);
expect(scrollIntoView).toHaveBeenLastCalledWith({
  behavior: "smooth",
  block: "end",
});

rerender(
  <ChatTranscript
    messages={[firstMessage, secondMessage]}
    optimisticMessage="Next"
    pending
  />,
);
expect(scrollIntoView).toHaveBeenCalledTimes(3);
```

- [ ] **Step 2: Verify the auto-scroll tests fail**

Run:

```powershell
npm.cmd test -- src/features/chat/components/chat-transcript.test.tsx
```

Expected: FAIL because no end marker calls `scrollIntoView`.

- [ ] **Step 3: Implement the end marker**

Make `ChatTranscript` a client component. Add a ref and an initial-render ref:

```tsx
const endRef = useRef<HTMLDivElement>(null);
const initialScrollRef = useRef(true);

useEffect(() => {
  endRef.current?.scrollIntoView({
    behavior: initialScrollRef.current ? "auto" : "smooth",
    block: "end",
  });
  initialScrollRef.current = false;
}, [messages.length, optimisticMessage, pending]);
```

Render the marker after all persisted and transient bubbles:

```tsx
<div aria-hidden="true" ref={endRef} />
```

This keeps scrolling inside the nearest scrollable chat viewport and covers initial load, persisted replies, optimistic messages, and the thinking bubble.

- [ ] **Step 4: Verify focused tests pass**

Run:

```powershell
npm.cmd test -- src/features/chat/components/chat-transcript.test.tsx src/features/chat/components/chat-composer.test.tsx src/features/chat/components/chat-page.test.tsx
```

Expected: PASS.

### Task 3: Full Verification

**Files:**
- Verify all modified chat files and tests.

- [ ] **Step 1: Run static checks**

```powershell
npm.cmd run typecheck
npm.cmd run lint
```

Expected: both commands exit successfully.

- [ ] **Step 2: Run the complete test suite**

```powershell
npm.cmd test
```

Expected: all tests pass.

- [ ] **Step 3: Run the production build**

```powershell
npm.cmd run build
```

Expected: Next.js compiles and generates all routes successfully.
