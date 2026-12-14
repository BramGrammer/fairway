import { useCallback, useEffect, useImperativeHandle, useRef, useState, type ReactNode, type Ref } from "react"
import { MaximizeIcon, MinusIcon, PlusIcon } from "lucide-react"

import { Button } from "@/components/ui/button"
import {
  MARGIN,
  clampView,
  fitView,
  minScale,
  panView,
  pinchView,
  zoomAt,
  type Point,
  type View,
} from "@/lib/graph-view"

export interface CanvasHandle {
  /** Scales and positions the content to fit the visible area. */
  fit: () => void
  /** Pans just far enough to bring an element into view, keeping `rightInset` pixels on the right free. */
  reveal: (element: HTMLElement, rightInset: number) => void
}

/** How far a pointer travels before a press counts as a drag rather than a click; a finger shakes more than a mouse. */
const SLOP = { mouse: 4, touch: 10 }

/** What the gesture in progress started from: the view, and where each pointer (at most two) was. */
interface Gesture {
  view: View
  from: Map<number, Point>
}

interface GraphCanvasProps {
  /** Size of the content in pixels. */
  width: number
  height: number
  /** The view fits the content again whenever this changes. */
  fitKey?: string
  onBackgroundClick?: () => void
  ref?: Ref<CanvasHandle>
  children: ReactNode
}

/**
 * A pan and zoom surface: drag to move, scroll or pinch to zoom, buttons for zoom and fit. The content keeps its own
 * size. One finger pans and two pinch; the surface takes over all touch gestures (`touch-action: none`).
 */
export function GraphCanvas({ width, height, fitKey, onBackgroundClick, ref, children }: GraphCanvasProps) {
  const viewport = useRef<HTMLDivElement>(null)
  const size = useRef({ width, height })
  const moved = useRef(false)
  const [view, setViewState] = useState<View>({ x: 0, y: 0, k: 1 })
  const current = useRef(view)
  const pointers = useRef(new Map<number, Point & { touch: boolean }>())
  const gesture = useRef<Gesture | null>(null)
  const [smooth, setSmooth] = useState(false)

  const setView = useCallback((next: View | ((v: View) => View)) => {
    current.current = typeof next === "function" ? next(current.current) : next
    setViewState(current.current)
  }, [])

  useEffect(() => {
    size.current = { width, height }
  }, [width, height])

  const fit = useCallback(
    (animate: boolean) => {
      const box = viewport.current?.getBoundingClientRect()
      if (!box) return
      setSmooth(animate)
      setView(fitView(box, size.current))
    },
    [setView]
  )

  /** The scale limit for zooming out: the usual one, or the fit when the content is wider than a phone. */
  const floor = (box: DOMRect) => minScale(box, size.current)

  const zoomBy = (factor: number) => {
    const box = viewport.current?.getBoundingClientRect()
    if (!box) return
    setSmooth(true)
    setView((v) => zoomAt(v, v.k * factor, box.width / 2, box.height / 2, floor(box)))
  }

  useImperativeHandle(ref, () => ({
    fit: () => fit(true),
    reveal: (element, rightInset) => {
      const box = viewport.current?.getBoundingClientRect()
      if (!box) return
      const r = element.getBoundingClientRect()
      const [minX, maxX] = [box.left + MARGIN, box.right - rightInset - MARGIN]
      const [minY, maxY] = [box.top + MARGIN, box.bottom - MARGIN]
      const dx = r.left < minX ? minX - r.left : r.right > maxX ? maxX - r.right : 0
      const dy = r.top < minY ? minY - r.top : r.bottom > maxY ? maxY - r.bottom : 0
      if (dx === 0 && dy === 0) return
      setSmooth(true)
      setView((v) => ({ ...v, x: v.x + dx, y: v.y + dy }))
    },
  }))

  // First fit, and again when the key changes (a new search, say); adding or removing a group keeps the view.
  useEffect(() => {
    fit(false)
  }, [fitKey, fit])

  // Scrolling zooms towards the pointer; this needs a listener that can cancel the page scroll.
  useEffect(() => {
    const el = viewport.current
    if (!el) return
    const onWheel = (event: WheelEvent) => {
      event.preventDefault()
      const box = el.getBoundingClientRect()
      const factor = Math.exp(-event.deltaY * (event.ctrlKey ? 0.01 : 0.0015))
      setSmooth(false)
      setView((v) => zoomAt(v, v.k * factor, event.clientX - box.left, event.clientY - box.top, floor(box)))
    }
    el.addEventListener("wheel", onWheel, { passive: false })
    return () => el.removeEventListener("wheel", onWheel)
  }, [setView])

  /** Starts measuring from where things are now: the view, and where each pointer is. */
  const rebase = () => {
    gesture.current = {
      view: current.current,
      from: new Map([...pointers.current].map(([id, p]) => [id, { x: p.x, y: p.y }])),
    }
  }

  const startPointer = (event: React.PointerEvent<HTMLDivElement>) => {
    if (event.pointerType === "mouse" && event.button !== 0) return
    if (pointers.current.size >= 2) return
    if (pointers.current.size === 0) moved.current = false
    pointers.current.set(event.pointerId, { x: event.clientX, y: event.clientY, touch: event.pointerType !== "mouse" })
    rebase()
  }

  // Moves and releases are heard on the window, so a drag carries on when the pointer leaves the surface. The events
  // are not captured on the surface: that would turn the click on a node into a click on the surface.
  useEffect(() => {
    const move = (event: PointerEvent) => {
      const pointer = pointers.current.get(event.pointerId)
      const start = gesture.current
      const el = viewport.current
      if (!pointer || !start || !el) return
      pointer.x = event.clientX
      pointer.y = event.clientY
      const box = el.getBoundingClientRect()
      const local = (p: Point): Point => ({ x: p.x - box.left, y: p.y - box.top })
      const next = (() => {
        if (pointers.current.size >= 2) {
          const [a, b] = [...pointers.current.keys()]
          const [a0, b0, a1, b1] = [start.from.get(a), start.from.get(b), pointers.current.get(a), pointers.current.get(b)]
          if (!a0 || !b0 || !a1 || !b1) return null
          return pinchView(start.view, local(a0), local(b0), local(a1), local(b1), floor(box))
        }
        const from = start.from.get(event.pointerId)
        if (!from) return null
        const [dx, dy] = [event.clientX - from.x, event.clientY - from.y]
        if (!moved.current && Math.hypot(dx, dy) < (pointer.touch ? SLOP.touch : SLOP.mouse)) return null
        return panView(start.view, dx, dy)
      })()
      if (!next) return
      moved.current = true
      setSmooth(false)
      // A finger can fling the content out of sight with no wheel to bring it back; a mouse keeps its old freedom.
      setView(pointer.touch ? clampView(next, box, size.current) : next)
    }
    const stop = (event: PointerEvent) => {
      if (!pointers.current.delete(event.pointerId)) return
      // One finger left after a pinch carries on as a pan from where it is, without a jump.
      if (pointers.current.size > 0) rebase()
      else {
        gesture.current = null
        // The click that ends a drag arrives right after; it should not count as a click.
        setTimeout(() => (moved.current = false), 0)
      }
    }
    window.addEventListener("pointermove", move)
    window.addEventListener("pointerup", stop)
    window.addEventListener("pointercancel", stop)
    return () => {
      window.removeEventListener("pointermove", move)
      window.removeEventListener("pointerup", stop)
      window.removeEventListener("pointercancel", stop)
    }
  }, [setView])

  const grid = 24 * view.k
  return (
    <div
      ref={viewport}
      className="absolute inset-0 cursor-grab touch-none overflow-hidden select-none active:cursor-grabbing"
      style={{
        backgroundColor: "var(--canvas)",
        backgroundImage: "radial-gradient(circle, color-mix(in oklab, var(--foreground) 14%, transparent) 1px, transparent 1px)",
        backgroundSize: `${grid}px ${grid}px`,
        backgroundPosition: `${view.x}px ${view.y}px`,
      }}
      onPointerDown={startPointer}
      onClickCapture={(event) => {
        if (moved.current) {
          event.stopPropagation()
          event.preventDefault()
        }
      }}
      onClick={onBackgroundClick}
    >
      <div
        className="absolute top-0 left-0 origin-top-left"
        style={{
          width,
          height,
          transform: `translate(${view.x}px, ${view.y}px) scale(${view.k})`,
          transition: smooth ? "transform 300ms ease" : undefined,
        }}
      >
        {children}
      </div>
      <div
        className="absolute bottom-3 left-3 flex flex-col gap-1 pb-safe pl-safe"
        onPointerDown={(event) => event.stopPropagation()}
        onClick={(event) => event.stopPropagation()}
      >
        <Button variant="outline" size="icon-sm" aria-label="Zoom in" onClick={() => zoomBy(1.25)}>
          <PlusIcon />
        </Button>
        <Button variant="outline" size="icon-sm" aria-label="Zoom out" onClick={() => zoomBy(0.8)}>
          <MinusIcon />
        </Button>
        <Button variant="outline" size="icon-sm" aria-label="Fit to view" onClick={() => fit(true)}>
          <MaximizeIcon />
        </Button>
      </div>
    </div>
  )
}
