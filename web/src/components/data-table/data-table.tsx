import type { ReactNode } from "react"
import { flexRender, type Table as TanstackTable } from "@tanstack/react-table"

import { DataTableSortMenu } from "@/components/data-table/sort-menu"
import { useStacked } from "@/components/data-table/use-stacked"
import { ScrollArea } from "@/components/ui/scroll-area"
import { TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { presentLines } from "@/lib/stacked-rows"

/**
 * How one row looks as a card under 1024px: a primary line, secondary lines and a badge at the top right.
 * Anything in a card that is a link or a button stays tappable on its own; the rest of the card opens the row.
 */
export interface DataTableCard<TData> {
  /** Column titles, for the sort menu. */
  titles: Record<string, string>
  /** The main line. With `onRowClick` it is wrapped in a button whose hit area is the whole card. */
  primary: (row: TData) => ReactNode
  /** Further lines, each a small wrapping row; empty ones are left out. */
  secondary?: (row: TData) => ReactNode[]
  /** A status badge beside the primary line. */
  badge?: (row: TData) => ReactNode
  /**
   * Makes the whole card a tap target that opens the row, without wrapping the card in a button (the card can hold
   * links and buttons of its own, which stay tappable above it). `openLabel` names the target for assistive technology.
   */
  open?: (row: TData) => void
  openLabel?: (row: TData) => string
}

interface DataTableProps<TData> {
  table: TanstackTable<TData>
  /** Names the scrolling region for assistive technology, e.g. "Events". */
  label: string
  /** Shown when there are no rows. */
  empty?: string
  /** Makes each row clickable, for opening its details. */
  onRowClick?: (row: TData) => void
  /** Under 1024px rows are drawn as cards instead of a table that scrolls sideways. */
  card?: DataTableCard<TData>
}

/** Interactive parts of a card sit above the stretched hit area of the primary button. */
const CARD_INTERACTIVE = "[&_a]:relative [&_a]:z-10 [&_button]:relative [&_button]:z-10"

/**
 * Renders a TanStack table with the shadcn table parts in a scroll area of its own, whose scroller is a named,
 * focusable region (so a keyboard can scroll it sideways). The header sticks to the top of that scroller.
 */
export function DataTable<TData>({ table, label, empty = "No results.", onRowClick, card }: DataTableProps<TData>) {
  const stacked = useStacked()
  const rows = table.getRowModel().rows
  return (
    <ScrollArea horizontal className="min-h-0 flex-1" viewportProps={{ role: "region", "aria-label": label, tabIndex: 0 }}>
      {card && stacked ? (
        <div>
          <div className="sticky top-0 z-10 flex justify-end border-b bg-background px-2">
            <DataTableSortMenu table={table} titles={card.titles} />
          </div>
          {rows.length > 0 ? (
            <ul>
              {rows.map((row) => {
                const lines = presentLines(card.secondary?.(row.original) ?? [])
                const badge = card.badge?.(row.original)
                return (
                  <li key={row.id} className="relative border-b px-4 py-2.5 hover:bg-muted/50">
                    {card.open ? (
                      <button
                        type="button"
                        aria-label={card.openLabel?.(row.original) ?? "Open details"}
                        className="absolute inset-0 outline-none focus-visible:ring-3 focus-visible:ring-inset focus-visible:ring-ring/50"
                        onClick={() => card.open?.(row.original)}
                      />
                    ) : null}
                    <div className="flex items-start justify-between gap-3">
                      <div className={`min-w-0 text-sm font-medium break-words ${card.open ? CARD_INTERACTIVE : ""}`}>
                        {onRowClick ? (
                          <button
                            type="button"
                            className="text-left outline-none after:absolute after:inset-0 focus-visible:after:ring-3 focus-visible:after:ring-inset focus-visible:after:ring-ring/50"
                            onClick={() => onRowClick(row.original)}
                          >
                            {card.primary(row.original)}
                          </button>
                        ) : (
                          card.primary(row.original)
                        )}
                      </div>
                      {badge ? <div className={`shrink-0 ${CARD_INTERACTIVE}`}>{badge}</div> : null}
                    </div>
                    {lines.map((line, i) => (
                      <div key={i} className={`mt-1 flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-muted-foreground ${CARD_INTERACTIVE}`}>
                        {line}
                      </div>
                    ))}
                  </li>
                )
              })}
            </ul>
          ) : (
            <p className="h-24 px-4 pt-9 text-center text-sm text-muted-foreground">{empty}</p>
          )}
        </div>
      ) : (
        <table data-slot="table" className="w-full caption-bottom text-sm">
          <TableHeader className="sticky top-0 z-10 bg-background">
            {table.getHeaderGroups().map((group) => (
              <TableRow key={group.id} className="hover:bg-transparent">
                {group.headers.map((header) => (
                  <TableHead key={header.id} className="first:pl-4 last:pr-4">
                    {header.isPlaceholder ? null : flexRender(header.column.columnDef.header, header.getContext())}
                  </TableHead>
                ))}
              </TableRow>
            ))}
          </TableHeader>
          <TableBody>
            {rows.length > 0 ? (
              rows.map((row) => (
                <TableRow
                  key={row.id}
                  className={onRowClick ? "group/row cursor-pointer" : "group/row"}
                  onClick={onRowClick && (() => onRowClick(row.original))}
                >
                  {row.getVisibleCells().map((cell) => (
                    <TableCell key={cell.id} className="h-10 py-0 whitespace-nowrap first:pl-4 last:pr-4">
                      {flexRender(cell.column.columnDef.cell, cell.getContext())}
                    </TableCell>
                  ))}
                </TableRow>
              ))
            ) : (
              <TableRow>
                <TableCell colSpan={table.getVisibleLeafColumns().length || 1} className="h-24 text-center text-muted-foreground">
                  {empty}
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </table>
      )}
    </ScrollArea>
  )
}
