# Chat Bubble Alignment and Spacing Design

## Goal

Align assistant bubbles with the input box’s outer border and preserve a visible gap between the final chat activity and the composer.

## Design

- Keep transcript and composer inside the same shared `max-w-3xl` responsive column.
- Ensure the assistant bubble’s left edge and the composer form’s left border originate at the same inner column edge.
- Replace transcript bottom padding with a dedicated spacer rendered after all persisted and transient bubbles.
- Render the auto-scroll marker after that spacer so scrolling to the marker preserves the gap above the composer.
- Leave the composer’s page-bottom padding unchanged.

## Testing

- Verify assistant bubbles and the composer form share the same column alignment contract.
- Verify the spacer is placed after all bubbles and before the end marker.
- Verify the spacer has a visible fixed height.
- Preserve existing initial and subsequent auto-scroll tests.
