import { StrictMode } from "react"
import { createPortal } from "react-dom"
import { createRoot } from "react-dom/client"
import "@fontsource-variable/geist"
import "@fontsource-variable/geist-mono"

import "./index.css"
import App from "./App.tsx"
import { ThemeProvider } from "@/components/theme-provider.tsx"
import { Toaster } from "@/components/ui/sonner"
import { TooltipProvider } from "@/components/ui/tooltip"
import { useIsDark } from "@/hooks/use-is-dark"
import { useIsPhone } from "@/hooks/use-overlay"

/** Clears the bottom tab bar (56px) and the home indicator, with a little air. */
const ABOVE_TAB_BAR = "calc(4.5rem + env(safe-area-inset-bottom))"

function Shell() {
  const dark = useIsDark()
  const phone = useIsPhone()
  return (
    <TooltipProvider>
      <App />
      {/* Outside #root: an open overlay makes the app inert, and a toast inside it could not be read or tapped. */}
      {createPortal(
        <Toaster
          theme={dark ? "dark" : "light"}
          position="bottom-right"
          offset={phone ? { bottom: ABOVE_TAB_BAR } : undefined}
          mobileOffset={phone ? { bottom: ABOVE_TAB_BAR } : undefined}
        />,
        document.body,
      )}
    </TooltipProvider>
  )
}

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <ThemeProvider>
      <Shell />
    </ThemeProvider>
  </StrictMode>
)
