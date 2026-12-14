import { useEffect, useRef, useState, useSyncExternalStore } from "react"

import { OVERLAY_KEY, overlayBox, ownsEntry, PHONE_QUERY } from "@/lib/overlay"

function subscribePhone(onChange: () => void) {
  const query = window.matchMedia(PHONE_QUERY)
  query.addEventListener("change", onChange)
  return () => query.removeEventListener("change", onChange)
}

/** Whether the screen is under 768px. Right on the first render, unlike `useIsMobile`, so nothing flashes. */
export function useIsPhone(): boolean {
  return useSyncExternalStore(
    subscribePhone,
    () => window.matchMedia(PHONE_QUERY).matches,
    () => false
  )
}

/**
 * Makes the Back button (and the swipe-back gesture) close an overlay whose open state is not in the URL.
 * Pushes one history entry while active; Back pops it and calls `onClose`. Closing by other means takes the entry off again.
 * Overlays whose state is a router parameter (`node`, `review`) do not need this: the router already pushed their entry.
 */
export function useBackEntry(active: boolean, onClose: () => void) {
  const close = useRef(onClose)
  useEffect(() => {
    close.current = onClose
  })

  useEffect(() => {
    if (!active) return
    const id = crypto.randomUUID()
    let popped = false
    // Deferred so React's StrictMode mount, unmount, mount does not push and pop an entry for nothing.
    const timer = window.setTimeout(() => {
      window.history.pushState({ ...(window.history.state as object | null), [OVERLAY_KEY]: id }, "")
    }, 0)
    const onPop = () => {
      if (ownsEntry(window.history.state, id)) return
      popped = true
      close.current()
    }
    window.addEventListener("popstate", onPop)
    return () => {
      window.clearTimeout(timer)
      window.removeEventListener("popstate", onPop)
      // Closed by something other than Back (the close button, a page change that kept our entry on top): drop the entry.
      if (!popped && ownsEntry(window.history.state, id)) window.history.back()
    }
  }, [active])
}

let locks = 0

/** Stops the page behind an overlay from scrolling, for as long as `active`. Several overlays count up. */
export function useScrollLock(active: boolean) {
  useEffect(() => {
    if (!active) return
    const root = document.documentElement
    if (locks++ === 0) root.style.overflow = "hidden"
    return () => {
      if (--locks === 0) root.style.overflow = ""
    }
  }, [active])
}

/**
 * Modal behaviour for a full-screen overlay mounted outside `#root`: the app behind is inert (no focus, no taps for
 * assistive technology), and focus goes back to what had it when the overlay closes.
 */
export function useModalFocus(active: boolean, panel: React.RefObject<HTMLElement | null>) {
  useEffect(() => {
    if (!active) return
    const app = document.getElementById("root")
    const previous = document.activeElement instanceof HTMLElement ? document.activeElement : null
    app?.setAttribute("inert", "")
    panel.current?.focus({ preventScroll: true })
    return () => {
      app?.removeAttribute("inert")
      if (previous?.isConnected) previous.focus({ preventScroll: true })
    }
  }, [active, panel])
}

/** The visual viewport's box, so a full-screen overlay stays above the on-screen keyboard. Null: use `dvh`. */
export function useOverlayBox(active: boolean) {
  const [box, setBox] = useState(() => (active ? overlayBox(window.visualViewport) : null))
  useEffect(() => {
    const viewport = window.visualViewport
    if (!active || !viewport) return
    const update = () => setBox(overlayBox(viewport))
    update()
    viewport.addEventListener("resize", update)
    viewport.addEventListener("scroll", update)
    return () => {
      viewport.removeEventListener("resize", update)
      viewport.removeEventListener("scroll", update)
    }
  }, [active])
  return active ? box : null
}
