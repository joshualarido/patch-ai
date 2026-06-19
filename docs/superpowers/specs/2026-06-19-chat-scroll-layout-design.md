# Chat Scroll and Layout Design

## Goal

Keep the newest chat activity visible and align the transcript and composer into one clean, consistently spaced column.

## Design

- Add an end-of-transcript marker inside the chat transcript.
- Scroll that marker into view immediately when an existing conversation first opens.
- Smoothly scroll it into view whenever persisted messages, the optimistic user message, or Patch's thinking state changes.
- Keep scrolling scoped to the chat viewport rather than the browser document.
- Give the transcript additional bottom padding so the final bubble retains visible space above the composer.
- Use the same `max-w-3xl` width and responsive horizontal padding for both the transcript and composer.

## Component Boundaries

- `ChatPage` continues to own the scrollable viewport and submission state.
- `ChatTranscript` owns the end marker and reacts to changes in its rendered message state.
- A shared chat-column class constant supplies identical width and horizontal padding to the transcript and composer without adding a general-purpose layout abstraction.

## Testing

- Verify an existing transcript scrolls to its end on mount.
- Verify adding a persisted message triggers a smooth scroll.
- Verify optimistic and thinking states trigger scrolling.
- Verify the transcript includes bottom spacing above the composer.
- Verify transcript and composer use the same width and horizontal padding classes.
