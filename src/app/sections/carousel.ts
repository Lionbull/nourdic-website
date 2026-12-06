export type Step = -1 | 0 | 1;

/** Minimum horizontal travel in CSS pixels before a touch counts as a swipe. */
export const SWIPE_THRESHOLD = 50;

/** Moves `index` by `step`, wrapping around both ends. */
export function wrapIndex(index: number, step: number, count: number): number {
  if (count <= 0) return 0;
  return (((index + step) % count) + count) % count;
}

/** Swiping left shows the next item, swiping right the previous one; mostly-vertical moves are scrolls. */
export function swipeStep(dx: number, dy: number): Step {
  if (Math.abs(dx) < SWIPE_THRESHOLD || Math.abs(dx) <= Math.abs(dy)) return 0;
  return dx < 0 ? 1 : -1;
}

/** Arrow keys without modifiers (Alt+Left is "back" in most browsers). */
export function keyStep(event: Pick<KeyboardEvent, 'key' | 'altKey' | 'ctrlKey' | 'metaKey' | 'shiftKey'>): Step {
  if (event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return 0;
  if (event.key === 'ArrowLeft') return -1;
  if (event.key === 'ArrowRight') return 1;
  return 0;
}
