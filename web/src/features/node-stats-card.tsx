import { useId } from "react"

import type { HostStats } from "@/lib/api"
import { codeSplit } from "@/lib/traffic"
import { cn } from "@/lib/utils"
import { SPLIT_COLORS, fmtPercent } from "@/features/traffic-tab"

const compact = (n: number) =>
  n >= 1e6 ? `${(n / 1e6).toFixed(1)}M` : n >= 1e4 ? `${Math.round(n / 1e3)}k` : n >= 1e3 ? `${(n / 1e3).toFixed(1)}k` : String(Math.round(n))
const rate = (perSecond: number) =>
  perSecond >= 10 ? `${Math.round(perSecond)}/s` : perSecond >= 0.1 ? `${perSecond.toFixed(1)}/s` : perSecond > 0 ? "<0.1/s" : "idle"
const bytes = (n: number) => {
  const units = ["B", "kB", "MB", "GB", "TB"]
  let value = n
  let unit = 0
  while (value >= 1000 && unit < units.length - 1) {
    value /= 1000
    unit++
  }
  return `${value >= 100 || unit === 0 ? Math.round(value) : value.toFixed(1)} ${units[unit]}`
}

/** Requests over the window as a small filled line, drawn edge to edge. */
function History({ values, windowPhrase }: { values: number[]; windowPhrase: string }) {
  const gradient = useId()
  if (values.length < 2 || !values.some((v) => v > 0)) return null
  const height = 36
  const max = Math.max(...values, 1)
  const line = values.map((v, i) => `${i},${(height - 2 - (v / max) * (height - 6)).toFixed(2)}`).join(" ")
  return (
    <div className="flex flex-col gap-1">
      <svg
        viewBox={`0 0 ${values.length - 1} ${height}`}
        preserveAspectRatio="none"
        className="h-9 w-full overflow-visible"
        fill="none"
        aria-hidden="true"
      >
        <defs>
          <linearGradient id={gradient} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="var(--primary)" stopOpacity={0.28} />
            <stop offset="100%" stopColor="var(--primary)" stopOpacity={0} />
          </linearGradient>
        </defs>
        <polygon points={`${line} ${values.length - 1},${height} 0,${height}`} fill={`url(#${gradient})`} />
        <polyline points={line} stroke="var(--primary)" strokeWidth={1.5} strokeLinejoin="round" vectorEffect="non-scaling-stroke" />
      </svg>
      <div className="flex justify-between text-[10px] text-muted-foreground">
        <span>{windowPhrase} ago</span>
        <span>now</span>
      </div>
    </div>
  )
}

function Fact({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex min-w-0 flex-col gap-0.5 px-3.5 py-2.5 first:pl-3.5">
      <span className="text-[10px] font-medium tracking-wider text-muted-foreground uppercase">{label}</span>
      <span className="truncate text-sm font-medium tabular-nums">{value}</span>
    </div>
  )
}

/** What a hovered box tells about its traffic: how much, how it went, and how fast. Meant to sit in a popover. */
export function NodeStatsCard({
  title,
  detail,
  stats,
  windowPhrase,
  className,
}: {
  title: string
  /** Under the title, before the window: how many sites a group holds, how many aliases a site has. */
  detail?: string
  stats: HostStats
  windowPhrase: string
  /** Replaces the default width. */
  className?: string
}) {
  const split = codeSplit(stats)
  const serverErrors = stats.requests > 0 ? stats.codes["5xx"] / stats.requests : 0
  return (
    <div className={cn("flex flex-col text-left", className ?? "w-72")}>
      <div className="flex items-start gap-2 px-3.5 pt-3 pb-2.5">
        <div className="min-w-0 flex-1">
          <p className="truncate text-sm leading-tight font-semibold">{title}</p>
          <p className="mt-0.5 truncate text-xs text-muted-foreground">
            {[detail, `Last ${windowPhrase}`].filter(Boolean).join(" · ")}
          </p>
        </div>
        {serverErrors > 0.01 && (
          <span className="shrink-0 rounded-full bg-destructive/15 px-2 py-0.5 text-[11px] font-medium text-destructive tabular-nums">
            {fmtPercent(serverErrors)} errors
          </span>
        )}
      </div>

      <div className="flex flex-col gap-2.5 px-3.5 pb-3">
        <div className="flex items-end justify-between gap-3">
          <div className="flex items-baseline gap-1.5">
            <span className="text-2xl leading-none font-semibold tracking-tight tabular-nums">{Math.round(stats.requests).toLocaleString()}</span>
            <span className="text-xs text-muted-foreground">requests</span>
          </div>
          <div className="flex items-baseline gap-1 text-right">
            <span className="text-sm font-medium tabular-nums">{rate(stats.rate)}</span>
            <span className="text-[11px] text-muted-foreground">now</span>
          </div>
        </div>
        <History values={stats.history} windowPhrase={windowPhrase} />
      </div>

      <div className="flex flex-col gap-2.5 border-t px-3.5 py-3">
        <span className="text-[10px] font-medium tracking-wider text-muted-foreground uppercase">Responses</span>
        <div className="flex h-2 gap-px overflow-hidden rounded-full bg-muted" role="presentation">
          {split.map(({ key, count, share }) =>
            count > 0 ? <div key={key} className={SPLIT_COLORS[key]} style={{ width: `${share * 100}%`, minWidth: 3 }} /> : null,
          )}
        </div>
        <ul className="grid grid-cols-2 gap-x-4 gap-y-1.5 text-xs tabular-nums">
          {split.map(({ key, count, share }) => (
            <li key={key} className={cn("flex items-center gap-1.5", count === 0 && "opacity-45")}>
              <span className={cn("size-2 shrink-0 rounded-full", SPLIT_COLORS[key])} />
              <span className="font-medium">{key}</span>
              <span className="ml-auto text-muted-foreground">{compact(count)}</span>
              <span className="w-8 text-right text-muted-foreground">{fmtPercent(share)}</span>
            </li>
          ))}
        </ul>
      </div>

      <div className="grid grid-cols-3 divide-x border-t">
        <Fact label="Avg time" value={`${Math.round(stats.avgMs)} ms`} />
        <Fact label="In flight" value={String(Math.round(stats.inFlight))} />
        <Fact label="Sent" value={bytes(stats.bytes)} />
      </div>
    </div>
  )
}
