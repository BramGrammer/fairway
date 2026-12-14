import { useState, type ReactNode } from "react"
import { EllipsisIcon, SearchIcon, SlidersHorizontalIcon, XIcon, type LucideIcon } from "lucide-react"

import { SearchField } from "@/components/search-field"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Drawer, DrawerClose, DrawerContent, DrawerHeader, DrawerTitle, DrawerTrigger } from "@/components/ui/drawer"
import { DropdownMenu, DropdownMenuContent, DropdownMenuTrigger } from "@/components/ui/dropdown-menu"

/**
 * The controls a top bar keeps on a phone. Each page renders them next to its desktop controls: the desktop set
 * inside `DesktopOnly`, the phone set inside `PhoneOnly`, and the media query picks one, so nothing flashes.
 */
export function DesktopOnly({ children }: { children: ReactNode }) {
  return <div className="hidden md:contents">{children}</div>
}

export function PhoneOnly({ children }: { children: ReactNode }) {
  return <div className="contents md:hidden">{children}</div>
}

/** A button that opens a menu of the actions a phone's top bar has no room for. Needs a name: it is an icon. */
export function ToolbarMenu({
  label,
  icon: Icon = EllipsisIcon,
  children,
}: {
  label: string
  icon?: LucideIcon
  children: ReactNode
}) {
  return (
    <DropdownMenu>
      <DropdownMenuTrigger render={<Button variant="outline" size="icon" aria-label={label} />}>
        <Icon />
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="min-w-52">
        {children}
      </DropdownMenuContent>
    </DropdownMenu>
  )
}

/** A search icon that opens the search field on its own row of the top bar; the same button closes and clears it. */
export function ToolbarSearch({
  value,
  onChange,
  placeholder,
  label,
}: {
  value: string
  onChange: (value: string) => void
  placeholder: string
  label: string
}) {
  const [open, setOpen] = useState(value !== "")
  return (
    <>
      <Button
        variant="outline"
        size="icon"
        aria-label={open ? `Close ${label.toLowerCase()}` : label}
        aria-expanded={open}
        onClick={() => {
          if (open) onChange("")
          setOpen(!open)
        }}
      >
        {open ? <XIcon /> : <SearchIcon />}
      </Button>
      {open && (
        <SearchField
          className="order-last h-11 w-full"
          value={value}
          onChange={onChange}
          placeholder={placeholder}
          label={label}
          autoFocus
        />
      )}
    </>
  )
}

/** A button, with the number of filters in use, that opens the filters in a bottom sheet. */
export function ToolbarFilters({ count, title, children }: { count: number; title: string; children: ReactNode }) {
  return (
    <Drawer>
      <DrawerTrigger
        render={
          <Button
            variant="outline"
            size="icon"
            className="relative"
            aria-label={count > 0 ? `${title}, ${count} in use` : title}
          />
        }
      >
        <SlidersHorizontalIcon />
        {count > 0 && (
          <Badge className="absolute -top-1.5 -right-1.5 h-4 min-w-4 justify-center px-1 text-[10px]" aria-hidden>
            {count}
          </Badge>
        )}
      </DrawerTrigger>
      <DrawerContent>
        <DrawerHeader>
          <DrawerTitle>{title}</DrawerTitle>
        </DrawerHeader>
        <div className="flex flex-col gap-3 px-4 pb-2">{children}</div>
        <div className="px-4 pb-2">
          <DrawerClose render={<Button className="w-full" />}>Done</DrawerClose>
        </div>
      </DrawerContent>
    </Drawer>
  )
}
