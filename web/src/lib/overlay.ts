/** Pure logic of the phone overlays (full-screen drawers). No React or DOM here. */

/** Width under which drawers and the Assistant are full-screen overlays; the same 768px as `useIsMobile` and the `md:` breakpoint. */
export const PHONE_QUERY = "(max-width: 767px)"

/** The part of `window.visualViewport` the overlay needs. */
export interface ViewportBox {
  height: number
  offsetTop: number
  scale: number
}

/**
 * Where a fixed full-screen overlay sits so it stays above the on-screen keyboard: the visual viewport, which shrinks
 * when the keyboard opens (the layout viewport does not, as the viewport meta has no `interactive-widget`).
 * Null means "use the CSS `dvh` height", for no `visualViewport`, or a pinch zoom, where its size is not the page's.
 */
export function overlayBox(viewport: ViewportBox | null): { height: number; top: number } | null {
  if (!viewport || Math.abs(viewport.scale - 1) > 0.01) return null
  return { height: Math.round(viewport.height), top: Math.round(viewport.offsetTop) }
}

/** Key of the history state that marks an entry an overlay pushed for itself. */
export const OVERLAY_KEY = "fairway-overlay"

/** Whether the current history state belongs to the overlay with this id (so Back has not left it yet). */
export function ownsEntry(state: unknown, id: string): boolean {
  return typeof state === "object" && state !== null && (state as Record<string, unknown>)[OVERLAY_KEY] === id
}
