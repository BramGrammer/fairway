import { useEffect, useMemo, useState } from "react"
import {
  getCoreRowModel,
  getSortedRowModel,
  useReactTable,
  type ColumnDef,
  type SortingState,
  type VisibilityState,
} from "@tanstack/react-table"
import { ArrowRightIcon } from "lucide-react"

import { DataTableColumnHeader } from "@/components/data-table/column-header"
import { DataTable, type DataTableCard } from "@/components/data-table/data-table"
import { DataTableViewOptions } from "@/components/data-table/view-options"
import { useRouter } from "@/hooks/use-router"
import { SummaryRow } from "@/components/summary-row"
import { Badge } from "@/components/ui/badge"
import { formatAge } from "@/lib/age"
import { EVENT_STATE_LABELS, type Delivery, type EventRecord, type StateName } from "@/lib/events"
import {
  clockLabel,
  DEFAULT_SORTING,
  eventName,
  eventType,
  parsePersistedEvents,
  sortKeys,
  TYPE_LABELS,
} from "@/lib/events-table"
import { loadTableState, saveTableState } from "@/lib/table-state"
import { cn } from "@/lib/utils"
import { formatSpan } from "@/lib/timeline"

const STORAGE_KEY = "fairway.events-table"

const TITLES: Record<string, string> = {
  time: "Time",
  type: "Type",
  name: "Name",
  status: "Status change",
  alert: "Alert",
}

const DELIVERY: Record<Delivery, { label: string; variant: "secondary" | "destructive" | "outline" }> = {
  sent: { label: "Sent", variant: "secondary" },
  failed: { label: "Failed", variant: "destructive" },
  pending: { label: "Pending", variant: "outline" },
}

const STATE_VARIANT: Record<StateName, "success" | "warning" | "destructive"> = {
  ok: "success",
  warning: "warning",
  down: "destructive",
}

/** A State as a tinted badge; no State at all means the Subject was new or is no longer watched. */
function StateBadge({ state }: { state: StateName | null | undefined }) {
  return state ? (
    <Badge variant={STATE_VARIANT[state]}>{EVENT_STATE_LABELS[state]}</Badge>
  ) : (
    <Badge variant="secondary">New</Badge>
  )
}

function StatusCell({ event, wrap = false }: { event: EventRecord; wrap?: boolean }) {
  if (event.kind === "state" && event.state) {
    return (
      <span className="inline-flex items-center gap-2">
        <StateBadge state={event.previous} />
        <ArrowRightIcon className="size-3.5 text-muted-foreground" />
        <StateBadge state={event.state} />
      </span>
    )
  }
  if (event.kind === "gap") {
    return (
      <span className="text-muted-foreground">
        Not watching{event.until ? ` for ${formatSpan(event.until - event.at)}` : ""}
      </span>
    )
  }
  return (
    <span className={wrap ? "block min-w-0 break-words" : "block max-w-lg truncate"} title={event.message}>
      {event.message}
    </span>
  )
}

/**
 * How long ago it was. With a mouse the time of day takes its place while the row is hovered (both sit in the
 * same spot, so the column keeps its width). Where there is no hover (touch) the time of day is always shown as a
 * second line. The full date is in the title and, as a machine-readable value, in the `time` element.
 */
function TimeCell({ at, now }: { at: number; now: number }) {
  return (
    <time dateTime={new Date(at).toISOString()} className="inline-grid" title={new Date(at).toLocaleString()}>
      <span className="col-start-1 row-start-1 [@media(hover:hover)]:group-hover/row:invisible">{formatAge(at, now)}</span>
      <span className="col-start-1 row-start-1 [@media(hover:hover)]:invisible [@media(hover:hover)]:group-hover/row:visible [@media(hover:none)]:row-start-2 [@media(hover:none)]:text-xs [@media(hover:none)]:text-muted-foreground">
        {clockLabel(at, now)}
      </span>
    </time>
  )
}

/** A link to the Review an Event is about. */
function ReviewLink({ id, children, stretch = false }: { id: number; children: React.ReactNode; stretch?: boolean }) {
  const { linkProps } = useRouter()
  return (
    <a className={cn("text-xs underline-offset-2 hover:underline", stretch && "after:absolute after:inset-0")} {...linkProps("reviews", { review: String(id) })}>
      {children}
    </a>
  )
}

/** The list of events as a data table: when, what kind, which one, and what changed. */
export function EventsTable({ events, now, notice }: { events: EventRecord[]; now: number; notice?: string }) {
  const [initial] = useState(() => loadTableState(STORAGE_KEY, parsePersistedEvents))
  const [sorting, setSorting] = useState<SortingState>(initial.sorting.length > 0 ? initial.sorting : DEFAULT_SORTING)
  const [visibility, setVisibility] = useState<VisibilityState>(initial.visibility)

  useEffect(() => saveTableState(STORAGE_KEY, sorting, visibility), [sorting, visibility])

  const columns = useMemo<ColumnDef<EventRecord>[]>(
    () => [
      {
        id: "time",
        accessorFn: sortKeys.time,
        header: ({ column }) => <DataTableColumnHeader column={column} title={TITLES.time} />,
        cell: ({ row }) => <TimeCell at={row.original.at} now={now} />,
      },
      {
        id: "type",
        accessorFn: sortKeys.type,
        header: ({ column }) => <DataTableColumnHeader column={column} title={TITLES.type} />,
        cell: ({ row }) => <Badge variant="outline">{TYPE_LABELS[eventType(row.original)]}</Badge>,
      },
      {
        id: "name",
        accessorFn: sortKeys.name,
        header: ({ column }) => <DataTableColumnHeader column={column} title={TITLES.name} />,
        cell: ({ row }) => {
          const name = eventName(row.original)
          return row.original.review ? (
            <ReviewLink id={row.original.review.id}>{name}</ReviewLink>
          ) : name ? <span className="font-mono text-xs">{name}</span> : <span className="text-muted-foreground">–</span>
        },
      },
      {
        id: "status",
        accessorFn: sortKeys.status,
        header: ({ column }) => <DataTableColumnHeader column={column} title={TITLES.status} />,
        cell: ({ row }) => <StatusCell event={row.original} />,
      },
      {
        id: "alert",
        accessorFn: sortKeys.alert,
        header: ({ column }) => <DataTableColumnHeader column={column} title={TITLES.alert} />,
        cell: ({ row }) => {
          const delivery = row.original.delivery
          return delivery ? <Badge variant={DELIVERY[delivery].variant}>{DELIVERY[delivery].label}</Badge> : null
        },
      },
    ],
    [now],
  )

  // Under 1024px each Event is a card: its name on top (a review opens from anywhere on the card), the alert at the
  // right, then the type with when it happened, and what changed.
  const card = useMemo<DataTableCard<EventRecord>>(
    () => ({
      titles: TITLES,
      primary: (event) => {
        const name = eventName(event)
        if (event.review) {
          return (
            <ReviewLink id={event.review.id} stretch>
              {name}
            </ReviewLink>
          )
        }
        return name ? <span className="font-mono text-xs break-all">{name}</span> : <span>{TYPE_LABELS[eventType(event)]}</span>
      },
      secondary: (event) => [
        <>
          <Badge variant="outline">{TYPE_LABELS[eventType(event)]}</Badge>
          <time dateTime={new Date(event.at).toISOString()} title={new Date(event.at).toLocaleString()}>
            {formatAge(event.at, now)} · {clockLabel(event.at, now)}
          </time>
        </>,
        <StatusCell key="status" event={event} wrap />,
      ],
      badge: (event) => {
        const delivery = event.delivery
        return delivery ? <Badge variant={DELIVERY[delivery].variant}>{DELIVERY[delivery].label}</Badge> : null
      },
    }),
    [now],
  )

  // TanStack's table instance is intentionally not memoized.
  // eslint-disable-next-line react-hooks/incompatible-library
  const table = useReactTable({
    data: events,
    columns,
    getRowId: (event) => String(event.id),
    state: { sorting, columnVisibility: visibility },
    onSortingChange: setSorting,
    onColumnVisibilityChange: setVisibility,
    enableSortingRemoval: true,
    getCoreRowModel: getCoreRowModel(),
    getSortedRowModel: getSortedRowModel(),
  })

  return (
    <div className="flex h-full flex-col">
      <div className="flex h-10 shrink-0 items-center justify-between gap-2 border-b px-4">
        <SummaryRow label="Events summary" className="flex-1 md:flex-nowrap">
          <Badge variant="outline" className="gap-1 font-normal text-muted-foreground">
            <span className="font-medium text-foreground tabular-nums">{events.length}</span>
            {events.length === 1 ? "event" : "events"}
          </Badge>
          {notice && <span className="text-xs text-muted-foreground">{notice}</span>}
        </SummaryRow>
        <DataTableViewOptions table={table} titles={TITLES} />
      </div>
      <DataTable table={table} label="Events" empty="No events." card={card} />
    </div>
  )
}
