/** Under this width (px) a data table stacks each row into a card instead of scrolling sideways. Matches the `lg` breakpoint: between 768 and 1024px the sidebar leaves a table about 500px, too narrow for most of them. */
export const STACKED_BREAKPOINT = 1024

/** The media query that is true while rows are stacked. */
export const STACKED_QUERY = `(max-width: ${STACKED_BREAKPOINT - 1}px)`

/** Whether a table that is `width` px wide stacks its rows. */
export function isStacked(width: number): boolean {
  return width < STACKED_BREAKPOINT
}

/** The lines of a card without the empty ones (nothing, false, or an empty string), so no blank line is left. */
export function presentLines<T>(lines: readonly (T | null | undefined | false | "")[]): T[] {
  return lines.filter((line): line is T => line !== null && line !== undefined && line !== false && line !== "")
}
