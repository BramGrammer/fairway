import {
  DatabaseIcon,
  GaugeIcon,
  GlobeIcon,
  KeyRoundIcon,
  PackageIcon,
  PuzzleIcon,
  ReplaceIcon,
  RulerIcon,
  ShieldCheckIcon,
  ShieldIcon,
  TagsIcon,
  type LucideIcon,
} from "lucide-react"

import type { Chip } from "@/lib/api"
import { describeStep, fitBadges } from "@/lib/middleware-node"
import { cn } from "@/lib/utils"

const ICONS: [RegExp, LucideIcon][] = [
  [/^geo/i, GlobeIcon],
  [/^compression/i, PackageIcon],
  [/^headers/i, TagsIcon],
  [/^cache/i, DatabaseIcon],
  [/^rate limit/i, GaugeIcon],
  [/^waf/i, ShieldIcon],
  [/^auth/i, KeyRoundIcon],
  [/^rewrite/i, ReplaceIcon],
  [/^body limit/i, RulerIcon],
  [/^restricted/i, ShieldCheckIcon],
]

/** The inside of a middleware node: a header with its icon and title, then its values as pills that never spill out of the box. */
export function StepNode({ chip, available, meta }: { chip: Chip; available: number; meta?: string }) {
  const info = describeStep(chip)
  const Icon = ICONS.find(([pattern]) => pattern.test(info.title))?.[1] ?? PuzzleIcon
  const { shown, hidden } = fitBadges(info.items, available)
  const body = info.items.length > 0 || info.note
  return (
    <div className="flex h-full min-w-0 flex-col" title={chip.detail ?? chip.label}>
      <div className={cn("flex min-h-0 flex-1 items-center gap-1.5 px-3", body && "border-b border-(--frame-edge)")}>
        <Icon className="size-3.5 shrink-0 text-muted-foreground" />
        <span className="truncate text-[13px] leading-none font-medium">{info.title}</span>
        {meta && <span className="ml-auto shrink-0 text-xs text-muted-foreground tabular-nums">{meta}</span>}
      </div>
      {body && (
        <div className="flex min-h-0 flex-1 items-center gap-1 overflow-hidden px-3 whitespace-nowrap">
          {shown.map((item) => (
            <span key={item} className={PILL}>
              {item}
            </span>
          ))}
          {hidden > 0 && <span className={PILL}>+{hidden}</span>}
          {info.items.length === 0 && info.note && <span className="truncate text-xs text-muted-foreground">{info.note}</span>}
        </div>
      )}
    </div>
  )
}

const PILL =
  "flex h-5 shrink-0 items-center rounded-full border border-(--node-edge) px-2 text-[11px] font-medium text-muted-foreground"
