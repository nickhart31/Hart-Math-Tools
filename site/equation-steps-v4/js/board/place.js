// Where the zoomed step goes on the screen. No DOM.
const GAP = 12;

/**
 * step: { left, right, top }, the step's writing on the board. size: { w, h } of the popover.
 * win: { w, h } of the window. The popover goes to the right of the writing, level with the
 * step's heading. Without room there it moves left as far as it has to, and it never leaves the window.
 */
export function placeZoom(step, size, win) {
  const clamp = (v, max) => Math.max(GAP, Math.min(v, max - GAP));
  return {
    left: clamp(step.right + GAP, win.w - size.w),
    top: clamp(step.top, win.h - size.h),
  };
}
