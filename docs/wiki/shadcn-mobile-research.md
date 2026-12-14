# Research: shadcn mobile patterns

Source: [shadcn-mobile-patterns](../research/shadcn-mobile-patterns.md), read 2026-12-14 by a research subagent. Each claim there is tagged verified, inferred or secondary; this page only records what we decided from it.

- On 2026-12-14, the research found nothing that contradicts the plan in [mobile decisions](mobile-decisions.md): a bottom tab bar under 768px, and a full-screen Assistant overlay.
- On 2026-12-14, we took these points from it:
  - The "More" tab is the weak spot (Apple advises against overflow tabs). Build the sheet as a swipeable Base UI Drawer (stable since Base UI 1.3.0; Fairway had 1.9.0 at `0a202e7`), not a Sheet. If Reviews or Logs matter on phones, promote them into the bar later.
  - Show the unsaved-edits badge on the Editor tab and an alert dot on More.
  - Neither shadcn nor Base UI handles the Back button. Overlays (side drawer, Assistant, More sheet) need their own `pushState`/`popstate`; `side-drawer.tsx` has none as of `0a202e7`.
  - For a composer above the on-screen keyboard use `dvh`, `visualViewport` or `Drawer.VirtualKeyboardProvider` (Base UI 1.6.0 and later).
  - Touch targets: 44px (Apple), 48px (Android, web.dev), 24px minimum (WCAG 2.5.8). Tailwind v4 has `pointer-coarse:`.
  - Tables: TanStack Table has no responsive behaviour; drive `columnVisibility` from the mobile hook, or render cards.
- Not verified in the research: Material 3 pages (empty), the iOS 16px input-zoom threshold (secondary sources only), and any real device.
