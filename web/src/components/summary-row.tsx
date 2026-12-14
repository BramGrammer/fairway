import type { ReactNode } from "react"

import { cn } from "cn"

/**
 * The row of counts, badges and status text under or beside a page's top bar.
 *
 * Under 768px it is one line that scrolls sideways (snapping to each item, with a fade on the end edge while more is
 * out of view), so a row of badges never wraps into the fixed-height strip it sits in or pushes its neighbours off
 * screen. From 768px it is the plain wrapping row it always was. Every item stays reachable and keeps its own name.
 * The trailing padding keeps the last item clear of the fade once scrolled to the end.
 */
export function SummaryRow({ label, className, children }: { label: string; className?: string; children: ReactNode }) {
  return (
    <div
      role="group"
      aria-label={label}
      // Focusable so a keyboard can scroll it (an overflow region without a focusable child is unreachable).
      tabIndex={0}
      className={cn(
        "flex min-w-0 items-center gap-2 overflow-x-auto overscroll-x-contain pr-6 whitespace-nowrap outline-none [scrollbar-width:none] snap-x snap-proximity *:shrink-0 *:snap-start [mask-image:linear-gradient(to_right,#000_calc(100%-1.5rem),transparent)] focus-visible:ring-[3px] focus-visible:ring-ring/50 md:flex-wrap md:overflow-visible md:pr-0 md:whitespace-normal md:[mask-image:none]",
        className
      )}
    >
      {children}
    </div>
  )
}
