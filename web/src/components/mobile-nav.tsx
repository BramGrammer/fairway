import {
  ActivityIcon,
  ClipboardCheckIcon,
  FileCodeIcon,
  HistoryIcon,
  LogOutIcon,
  MenuIcon,
  MoonIcon,
  RouteIcon,
  ScrollTextIcon,
  SettingsIcon,
  type LucideIcon,
} from "lucide-react"

import { useTheme } from "@/components/theme-provider"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import { Button } from "@/components/ui/button"
import { Drawer, DrawerContent, DrawerDescription, DrawerHeader, DrawerTitle } from "@/components/ui/drawer"
import { Switch } from "@/components/ui/switch"
import { useIsDark } from "@/hooks/use-is-dark"
import { useRouter } from "@/hooks/use-router"
import { initials } from "@/lib/auth"
import { currentTab, morePages, TAB_PAGES } from "@/lib/mobile-nav"
import type { Page } from "@/lib/router"
import { cn } from "@/lib/utils"

const ICONS: Record<Page, { label: string; icon: LucideIcon }> = {
  editor: { label: "Editor", icon: FileCodeIcon },
  routes: { label: "Routes", icon: RouteIcon },
  history: { label: "History", icon: HistoryIcon },
  events: { label: "Events", icon: ActivityIcon },
  reviews: { label: "Reviews", icon: ClipboardCheckIcon },
  logs: { label: "Logs", icon: ScrollTextIcon },
}

const TAB = "touch-target relative flex min-h-14 flex-1 flex-col items-center justify-center gap-0.5 px-1 text-xs text-muted-foreground outline-none focus-visible:ring-3 focus-visible:ring-ring/50 aria-[current]:font-medium aria-[current]:text-primary [&_svg]:size-5"

/**
 * The navigation of a phone: a bar of the main pages at the bottom of the screen and a "More" sheet for the rest, Settings and the signed-in user.
 * It shows under 768px only; from 768px the sidebar navigates.
 */
export function MobileNav({
  user,
  onLogout,
  reviewsOffered,
  editorDirty,
}: {
  user: string | null
  onLogout: () => void
  reviewsOffered: boolean
  editorDirty: boolean
}) {
  const { page, params, linkProps, openPanel, closePanel, replaceParams } = useRouter()
  const tab = currentTab(page)
  const moreOpen = params.more === "open"
  const { setTheme } = useTheme()
  const dark = useIsDark()

  return (
    <nav aria-label="Main" className="pb-safe shrink-0 border-t bg-background md:hidden">
      <ul className="flex">
        {TAB_PAGES.map((id) => {
          const { label, icon: Icon } = ICONS[id]
          return (
            <li key={id} className="flex flex-1">
              <a {...linkProps(id)} className={TAB} aria-current={tab === id ? "page" : undefined}>
                <Icon aria-hidden />
                {label}
                {id === "editor" && editorDirty && (
                  <span className="absolute top-2 left-1/2 ml-2 size-2 rounded-full bg-primary ring-2 ring-background">
                    <span className="sr-only">Unsaved changes</span>
                  </span>
                )}
              </a>
            </li>
          )
        })}
        <li className="flex flex-1">
          <button
            type="button"
            className={TAB}
            aria-haspopup="dialog"
            aria-expanded={moreOpen}
            aria-current={tab === "more" ? "true" : undefined}
            onClick={() => openPanel({ more: "open" })}
          >
            <MenuIcon aria-hidden />
            More
          </button>
        </li>
      </ul>

      <Drawer open={moreOpen} onOpenChange={(open) => !open && closePanel(["more"])}>
        <DrawerContent>
          <DrawerHeader>
            <DrawerTitle>More</DrawerTitle>
            <DrawerDescription className="sr-only">The other pages, the settings and your account.</DrawerDescription>
          </DrawerHeader>
          <ul className="flex flex-col px-2">
            {morePages(reviewsOffered).map((id) => {
              const { label, icon: Icon } = ICONS[id]
              return (
                <li key={id}>
                  <a
                    {...linkProps(id)}
                    aria-current={page === id ? "page" : undefined}
                    className={cn(ROW, "aria-[current]:bg-accent aria-[current]:font-medium")}
                  >
                    <Icon aria-hidden />
                    {label}
                  </a>
                </li>
              )
            })}
            <li>
              {/* Replaces the sheet's history entry, so Back from Settings returns to the page, not the sheet. */}
              <button type="button" className={ROW} onClick={() => replaceParams({ more: undefined, settings: "general" })}>
                <SettingsIcon aria-hidden />
                Settings
              </button>
            </li>
          </ul>
          {user !== null && (
            <div className="mx-2 mb-2 flex flex-col border-t pt-2">
              <div className="flex items-center gap-2 px-3 py-2 text-sm font-medium">
                <Avatar>
                  <AvatarFallback>{initials(user)}</AvatarFallback>
                </Avatar>
                <span className="min-w-0 flex-1 truncate">{user}</span>
              </div>
              <button type="button" className={ROW} role="switch" aria-checked={dark} onClick={() => setTheme(dark ? "light" : "dark")}>
                <MoonIcon aria-hidden />
                <span className="flex-1">Dark mode</span>
                <Switch size="sm" checked={dark} tabIndex={-1} aria-hidden className="pointer-events-none" />
              </button>
              <Button variant="ghost" className={cn(ROW, "justify-start font-normal")} onClick={onLogout}>
                <LogOutIcon aria-hidden />
                Log out
              </Button>
            </div>
          )}
        </DrawerContent>
      </Drawer>
    </nav>
  )
}

const ROW =
  "touch-target flex min-h-11 w-full items-center text-left gap-3 rounded-md px-3 text-sm outline-none hover:bg-accent focus-visible:ring-3 focus-visible:ring-ring/50 [&_svg:not([class*='size-'])]:size-4"
