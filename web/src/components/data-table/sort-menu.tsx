import type { Table } from "@tanstack/react-table"
import { ArrowDownIcon, ArrowUpDownIcon, ArrowUpIcon } from "lucide-react"

import { Button } from "@/components/ui/button"
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu"

/** Sorting for stacked rows, which have no column headers to tap: one menu that lists the sortable columns. */
export function DataTableSortMenu<TData>({ table, titles }: { table: Table<TData>; titles: Record<string, string> }) {
  const columns = table.getAllColumns().filter((column) => column.getCanSort())
  const current = columns.find((column) => column.getIsSorted())
  const direction = current?.getIsSorted()
  const Icon = direction === "asc" ? ArrowUpIcon : direction === "desc" ? ArrowDownIcon : ArrowUpDownIcon
  return (
    <DropdownMenu>
      <DropdownMenuTrigger render={<Button variant="ghost" size="sm" />}>
        Sort{current ? `: ${titles[current.id] ?? current.id}` : ""}
        <Icon data-icon="inline-end" />
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end">
        {columns.map((column) => {
          const sorted = column.getIsSorted()
          return (
            <DropdownMenuItem key={column.id} onClick={() => column.toggleSorting(sorted === "asc")}>
              {sorted === "asc" ? <ArrowUpIcon /> : sorted === "desc" ? <ArrowDownIcon /> : <ArrowUpDownIcon />}
              {titles[column.id] ?? column.id}
            </DropdownMenuItem>
          )
        })}
      </DropdownMenuContent>
    </DropdownMenu>
  )
}
