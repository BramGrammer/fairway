/** The maths behind the graph canvas: where the content sits and how big it is, for fit, zoom, pan and pinch. */

export interface View {
  /** Where the content's top left corner is, in pixels from the viewport's. */
  x: number
  y: number
  /** Scale. */
  k: number
}

export interface Point {
  x: number
  y: number
}

export interface Size {
  width: number
  height: number
}

export const MIN_K = 0.25
export const MAX_K = 2.5
export const MARGIN = 24
/** Below this viewport width the content is fitted to the width, however small that makes it. */
export const NARROW = 640

export const clamp = (value: number, min: number, max: number) => Math.min(Math.max(value, min), max)

/**
 * The scale that fits the content in the viewport. A wide viewport fits both sides, within 0.4 to 1.2. A narrow one
 * (a phone) fits the width only and lets the height scroll, at whatever scale that takes: the user zooms in from there.
 */
export function fitScale(box: Size, content: Size): number {
  const byWidth = (box.width - MARGIN) / content.width
  if (box.width < NARROW) return clamp(byWidth, 0.05, 1.2)
  return clamp(Math.min(byWidth, (box.height - MARGIN) / content.height), 0.4, 1.2)
}

/** The view that fits the content: smaller content sits in the middle, larger content starts at the top left. */
export function fitView(box: Size, content: Size): View {
  const k = fitScale(box, content)
  return {
    k,
    x: content.width * k < box.width ? (box.width - content.width * k) / 2 : 0,
    y: content.height * k < box.height ? (box.height - content.height * k) / 2 : 0,
  }
}

/** The smallest scale a user can zoom out to: the usual floor, or the fit when the fit is smaller still. */
export const minScale = (box: Size, content: Size) => Math.min(MIN_K, fitScale(box, content))

/** Zooms to `k` while the point under (px, py) stays where it is. */
export function zoomAt(view: View, k: number, px: number, py: number, min = MIN_K): View {
  const next = clamp(k, min, MAX_K)
  return { k: next, x: px - ((px - view.x) * next) / view.k, y: py - ((py - view.y) * next) / view.k }
}

export const distance = (a: Point, b: Point) => Math.hypot(a.x - b.x, a.y - b.y)
export const midpoint = (a: Point, b: Point): Point => ({ x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 })

/** One finger (or the mouse) moved by (dx, dy) since the gesture began. */
export const panView = (start: View, dx: number, dy: number): View => ({ ...start, x: start.x + dx, y: start.y + dy })

/**
 * Two fingers moved from (a0, b0) to (a1, b1). The content point that was under the first midpoint ends up under the
 * second, and the scale changes by the ratio of the finger distances, so the content follows the fingers.
 */
export function pinchView(start: View, a0: Point, b0: Point, a1: Point, b1: Point, min = MIN_K): View {
  const before = distance(a0, b0)
  const ratio = before < 1 ? 1 : distance(a1, b1) / before
  const k = clamp(start.k * ratio, min, MAX_K)
  const c0 = midpoint(a0, b0)
  const c1 = midpoint(a1, b1)
  const anchor = { x: (c0.x - start.x) / start.k, y: (c0.y - start.y) / start.k }
  return { k, x: c1.x - anchor.x * k, y: c1.y - anchor.y * k }
}

/** Keeps at least `keep` pixels of the content inside the viewport, so a fling cannot lose it. */
export function clampView(view: View, box: Size, content: Size, keep = MARGIN * 2): View {
  const w = content.width * view.k
  const h = content.height * view.k
  const reach = (size: number, area: number) => Math.min(keep, size, area)
  return {
    k: view.k,
    x: clamp(view.x, reach(w, box.width) - w, box.width - reach(w, box.width)),
    y: clamp(view.y, reach(h, box.height) - h, box.height - reach(h, box.height)),
  }
}
