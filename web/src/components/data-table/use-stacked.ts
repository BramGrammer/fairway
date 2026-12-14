import { useSyncExternalStore } from "react"

import { STACKED_QUERY } from "@/lib/stacked-rows"

function subscribe(onChange: () => void) {
  const query = window.matchMedia(STACKED_QUERY)
  query.addEventListener("change", onChange)
  return () => query.removeEventListener("change", onChange)
}

const read = () => window.matchMedia(STACKED_QUERY).matches

/** Whether the viewport is narrow enough that tables stack their rows. Read synchronously, so there is no first paint of the wide table. */
export function useStacked(): boolean {
  return useSyncExternalStore(subscribe, read, () => false)
}
