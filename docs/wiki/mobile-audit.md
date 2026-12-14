# Mobile audit of the Fairway web app

Audit date: 2026-12-14. Code cited at commit `e1c95a5` (branch `feat/mobile-layout`). No app code was changed.
Line numbers refer to that commit and will drift; re-check against `git log` before acting on them.

## Method and limits (2026-12-14)

- Fairway was reached at `http://localhost:3000` (dekit task `fairway/stack`, left untouched). Login is enabled; the browser already held a session as `dev`, so no login was needed.
- Chrome's window cannot go below 500 CSS px wide (resize_window to 390x844 gave innerWidth 500). So 390 and 360 were measured by loading the app inside a same-origin iframe of exactly that width (real viewport, real media queries); 768 was an iframe scaled to 0.65 for the screenshot. Screenshots were 500x701.
- Per page I measured document scroll width, and every button/link/input under 44x44 CSS px (the touch target in the `form-factor-adaptation` guidance; 24x24 is the WCAG 2.5.8 floor).
- Not seen live on 2026-12-14: the Deploy/diff/conflict dialogs, the Review and Findings drawers (no Review data to open), Settings categories other than General, the login view, the status-code toast. Those are code-read only and marked "code only".
- Real touch behaviour (pinch, long-press, virtual keyboard) was not exercised; only the code was read for it.

## Summary of the current shell (commit `e1c95a5`)

- The page is one `h-svh` flex row: a shadcn `Sidebar` plus `SidebarInset` (`web/src/App.tsx:220`, `:282`). Below 768px (`web/src/hooks/use-mobile.ts:3`) the shadcn sidebar already renders as an off-canvas sheet opened by the `SidebarTrigger` in the header (`App.tsx:286`). It works: the sheet is full height with a scrim (about 290px wide in the screenshot). At 768px and above the full 256px sidebar is permanent.
- Pages mount their own actions into the header through a portal (`web/src/components/top-bar.tsx`), into a `flex` slot that has `overflow-x-auto` (`App.tsx:291`). This is the root of most problems: the slot is fixed-height (56px) and does not wrap, so every page's toolbar is cropped.
- No page uses a responsive breakpoint of its own. Only six `sm:`/`md:` uses exist in features/components outside `ui/` (settings dialog, alert settings grid, diff dialog, login form). The viewport meta (`web/index.html:5`) is the bare default.

## Per screen findings at 390px

Severity: S1 blocks use, S2 hard to use, S3 polish.

### App shell and top bar (all pages) - S1

- What I saw: on Editor, Routes, Logs and Reviews the right-hand toolbar is clipped by the 390px header. A thin white horizontal scrollbar appears under the header and the page's own controls are half off-screen: on Editor the Deploy button is cut at the right edge; on Routes the search field is reduced to a magnifier and the second toggle group is cut; on Logs only the search box shows and the level select and 2xx-5xx filters are scrolled away; on Reviews "Review now" is cut.
- Cause: `web/src/App.tsx:285-291` (a single non-wrapping 56px row with `overflow-x-auto`), fed by `TopBar` (`components/top-bar.tsx:9`) from `routes-tab.tsx:107-159`, `logs-tab.tsx:166-235`, `editor-tab.tsx:203+`, `events-tab.tsx:61-76`. Fixed widths inside it: `w-64` search (`routes-tab.tsx:109`), `w-48` + `w-44` (`logs-tab.tsx:171`, `:179`), `w-56` select (`events-tab.tsx:63`).
- Tap targets: the sidebar trigger is 28x28; toolbar buttons, toggles, selects and inputs are all 32px high (`components/ui/button.tsx:23,27` `h-8`/`size-8`, `toggle.tsx:17`, `input-group.tsx:15`, `select.tsx:43`). Sidebar menu rows are `h-8` (`ui/sidebar.tsx:487`) and the sidebar group label and footer items are the same.
- Tooltips carry the only name of every icon-only toolbar button (`components/toolbar-action.tsx`). Touch has no hover, so the names are effectively invisible on a phone (aria-labels exist, so assistive tech is fine).
- Pressed, active and sidebar-collapse states have no safe-area handling; the viewport meta has no `viewport-fit=cover`, and nothing uses `env(safe-area-inset-*)`.

### Navigation (sidebar) - S2

- What I saw: the hamburger opens a decent off-canvas sheet listing Editor, Routes, History, Events, Reviews, Logs, plus Settings and the user menu at the bottom. It is reachable but is a two-tap, top-left, hard-to-reach-with-a-thumb drawer for the six primary destinations; the current page is only visible in the header title.
- Cause: `App.tsx:246-262` (nav items 32px high), `SidebarTrigger` at the top left (`App.tsx:286`, 28px).
- At 768px the permanent 256px sidebar takes half of the screen: the content area is about 510px and the page toolbars collapse (Routes search shows only an icon).
- The "edited" badge on Editor (`App.tsx:259`) is hidden whenever the drawer is closed, so a dirty buffer is not visible from other pages on a phone.
- The "No authentication" alert in the sidebar footer (`App.tsx:150-176`) is only seen in the drawer.

### Editor (`/editor`) - S1

- What I saw: CodeMirror fills the screen and works for reading, but the toolbar is cropped (see top bar), line numbers and code leave roughly 300px of text, the footer bar has a 24px-high "Shortcuts" button, and the status text "Ln 1, Col 1 · Tabs" is tiny. The editor's content measures 705px wide inside a 390px scroller (normal horizontal scroll of long lines).
- Cause: `web/src/features/editor-tab.tsx:200-300`, toolbar at `:203+`, footer at `:302` (`px-4 py-2 text-xs`), keyboard-shortcut button in `components/shortcuts-popover.tsx` (desktop-oriented content, code only).
- The code is wrapped in `overflow-hidden` (`editor-tab.tsx:281`); the virtual keyboard will use more than half a 844px screen with `h-svh` (static small viewport) and no `interactive-widget` setting, so the caret may sit under the keyboard (not tested on a device).
- Findings bar at `editor-tab.tsx:242` mixes text and a button with `ml-auto`; fine at 390 but tight at 360 (code only).

### Routes - graph view (`/routes`) - S1

- What I saw: the summary pills and "Running config" chip stack in the 390px area, the sub-tabs row (`Routes | Traffic`) is fine, then the graph renders at 1:1 scale, so only the first two columns (hosts, Headers, Compression) are visible and the Geo nodes are cut at the right edge. Host nodes show 8-9px text. Zoom controls (+, -, fit) are present at 32px.
- Cause: `web/src/features/graph-canvas.tsx` pans with a single pointer (`:144`), zooms with the wheel (`:95-107`) and the +/- buttons (`:169-172`); there is no pinch handler. The surface is `touch-none` (`:137`), so a one-finger drag pans (good) but a two-finger pinch does nothing. Node sizes come from a fixed layout (`routes-graph.tsx:903`, `:1133`, `:1175`, `:1319`, `:1334`) with a container of the full graph pixel width, so there is no initial fit-to-width.
- Hover-only: the traffic card on a node shows on `onMouseEnter` (`routes-graph.tsx:499`, `:969-970`). On touch only the tap-to-pin path (click, `:43` of that handler) works; nothing tells the user.
- Many node controls are 11-28px (`Open zjwik.nl` link 11x11, node chips 76x19-30). Nodes themselves are 109x18-23.
- Opening a node opens the Route drawer (next section).

### Route drawer / Side drawer (Routes, Reviews, Findings, Assistant) - S1

- What I saw: tapping a host node opens the drawer at 273px wide (70% of 390), starting at x=117; the table inside is cut off ("DETAIL" column clipped, "13 members · select one to" truncated), the title and Group badge are squeezed and the drawer's close X is 28px. The graph stays visible but cropped to 117px and cannot be used.
- Cause: `web/src/components/side-drawer.tsx:130` sets `style={{ width, maxWidth: docked ? "50%" : "70%" }}`; the stored width defaults to 520 (`lib/route-drawer.ts:5`) but `MIN_DRAWER_WIDTH = 380` (`:3`) is a minimum only for dragging, so on a phone the percent max-width wins. The resize handle (`side-drawer.tsx:147`, a 4px grip with `hover:` styling and pointer events) is a precision-pointer interaction; it still renders and takes a pointer-capture area on touch.
- At 768px the drawer is 353px over a 510px content area (graph squeezed to about 150px), acceptable but poor.
- Escape closes it (`:100-110`), but there is no touch-native dismissal (swipe down, back gesture, tap on a scrim) and it does not push a history entry, so the browser Back button leaves the page rather than closing it. The same component is used by `review-drawer.tsx`, `findings-drawer.tsx` and the Assistant.

### Routes - table view (`/routes?group=table`) - S2

- What I saw: the table is 961px wide in a 390px area. It scrolls inside its own region, which is the correct fallback, but only the Host column plus a sliver of Path is visible; sort icons and "Columns" button (89x28) are small. The sticky header works. Rows are 40px high, the external-link icon buttons are 24x24 (`routes-table.tsx`) and the destination/middleware cells are 174x28 and 35-38x28 hit areas.
- Cause: `web/src/components/ui/table.tsx:8` (the generic `overflow-x-auto` wrapper) and `web/src/components/data-table/data-table.tsx:21-27` (a plain `<table>` with no stacked or priority-column layout); column visibility is user-managed through `view-options.tsx` only. Cells: `routes-table.tsx:63,151` (`max-w-56`, `max-w-64` badges).
- The scroll region has no `tabindex`/`role="region"`/name (code only; per the `responsive-table` guide).

### History (`/history`) - S1

- What I saw: a two-pane layout stays side by side; the version list is about 110px wide and the diff pane about 280px. The "Kept" badge on "Original" is cut off, dates wrap onto four lines, and the diff is shown side by side with truncated text and red/green markers. "Load into editor" (145x32) and "Roll back" (149x32) sit in a header that gets clipped. The pane divider is a drag handle.
- Cause: `web/src/features/history-tab.tsx:163-205` `ResizablePanelGroup orientation="horizontal"` with percentage sizes `defaultSize="28%" minSize="20%" maxSize="45%"` (`:164`) and a second panel at `72%` (`:205`). No stacked/master-detail mode below a breakpoint.
- The diff view is CodeMirror merge (`components/diff-view.tsx`), the merge view's content measures 512px in a ~280px pane.

### Events (`/events`) - S2

- What I saw: the Subject select (181x32) fits in the header; the table is 806px wide in a 390px area, so Time, Type and the start of Name are visible and Status change and Alert are off to the right. 500 rows.
- Cause: `web/src/features/events-table.tsx` + `data-table.tsx`; `events-tab.tsx:63` (`w-56`).
- Hover-only: the relative time ("24 min ago") swaps to a clock time only while the row is hovered (`events-table.tsx:115-116`, `group-hover/row`), plus a `title` tooltip. On touch the absolute time is not reachable.

### Reviews (`/reviews`) - S2

- What I saw: header title plus "Next Review in about 4 days" squeeze the actions out (the "Review now" button is cut), table is 591px wide in 390px (Started, Period visible; Observations cut; Tokens and Status off-screen). Opening a row opens `review-drawer.tsx` (code only, same SideDrawer problem).
- Cause: `web/src/features/reviews-tab.tsx`, `reviews-table.tsx`; the header text comes from `TopBarTitle` (`components/top-bar.tsx:19`) into `App.tsx:290`.

### Logs (`/logs`) - S1

- What I saw (no entries at the time, so only the toolbar and empty state were seen): the toolbar shows only the 48-wide search box; the level select (176x32), the All/2xx/3xx/4xx/5xx group (35-42x32) and pause/follow/clear buttons (32x32) are off-screen.
- Cause: `web/src/features/logs-tab.tsx:166-235`. Log rows are `grid` rows with a fixed time column and `truncate` (`:257-270`), code only; the expanded detail is a `pre` with `overflow-x-auto` (`:271`).
- Host logs inside the route drawer (`host-logs-tab.tsx`) have the same filter row and a `min-w-40` search (`:379`), inside a 273px drawer.

### Settings dialog - S2

- What I saw: the dialog is a centered 358px-wide card (16px margin), correct. Category tabs (General, Monitoring, Alerts, AI, Access) are a single `flex` row that does not scroll or wrap; "Access" is cut at the right edge (a partly visible shield icon). Content has `pr-12` asymmetric padding, and the field "This instance" input and Save button are 226x32 and 52x28. The theme toggle is three buttons of 66-84x32. Close X is 28x28.
- Cause: `web/src/features/settings-dialog.tsx:135` (`h-[85vh]`, `max-w-[calc(100%-2rem)]`), `:162` (`p-6 pr-12`), `:174-188` (the `md:hidden` tablist, no overflow handling, buttons `size="sm"` 28px).
- `85vh` is the large viewport on a phone: when the browser bar shows, the dialog's bottom can sit under it (use `dvh`). The AI and Alerts panels have denser forms (`ai-settings-panel.tsx` 397 lines, `alert-settings-panel.tsx:56` `sm:grid-cols-2` is the only responsive rule) - code only.

### Assistant panel - S1

- What I saw: opening the Assistant (toolbar toggle) docks a panel taking 50% of the viewport (195px) beside the editor, leaving about 195px for the code, with the header toolbar behind it. Text is still readable but the composer is 163px wide and the Send button is 32px.
- Cause: `web/src/features/assistant-panel.tsx:602-606` uses `SideDrawer docked`, with `maxWidth: "50%"` (`side-drawer.tsx:130`) and `h-svh` (`:127`); the page behind remains interactive but unusable. Proposal accept/reject controls (`assistant-panel.tsx:234`) are code only.

### Login view - not seen

- `web/src/components/login-form.tsx:38` uses `min-h-svh`, `p-6`, a centered card; probably fine at 390 (code only, not viewed because a session existed).

### Page-wide / cross-cutting

- Document-level horizontal overflow: none. `documentElement.scrollWidth` equalled the viewport on every page at 390 and 360 (only inner scrollers overflow). The fixed-width pieces are inside `overflow-hidden`/scroll regions, so the damage is clipping, not page scroll.
- Tap targets under 44px: practically every control (counts per page at 390: Editor 7, Routes graph 25+, Routes table 25+, Events 10, Reviews 10, Logs 13, Settings 17). The app uses `h-8`/`size-8` (32px) everywhere and has no `pointer: coarse` rule (`web/src/index.css` has no coarse-pointer, safe-area or touch-action rules).
- Hover-only: events time swap (`events-table.tsx:115`), graph traffic card (`routes-graph.tsx:969`), the toolbar tooltips (`toolbar-action.tsx`), drawer resize grip hover (`side-drawer.tsx:147`).
- Viewport units: `h-svh` for the shell (`App.tsx:220,282`), `h-[85vh]` in Settings (`settings-dialog.tsx:135`) and `max-h-[50vh]` in the diff dialog (`diff-dialog.tsx:43`); no `dvh`, no `interactive-widget`, no `env(safe-area-inset-*)`.
- Diff dialog and conflict dialog: `sm:max-w-4xl` (`diff-dialog.tsx:38`) so below 640px they use the shadcn default; side-by-side diff inside a 358px card is cramped (code only).
- At 360px nothing new breaks beyond 390 (document width stayed 360); the toolbar is clipped slightly more.
- At 768px: permanent 256px sidebar leaves 510px for content (Routes toolbar collapses to icons, graph drawer covers most of the page).

## Proposed plan

### Navigation pattern

Default go-to mobile approach: a bottom tab bar for the three to five primary destinations, with the rest behind a "More" sheet (the pattern iOS, Android and Material use), above a slim top app bar that shows the page title and page actions. A navigation drawer (the current sidebar sheet) is the secondary pattern for apps with many sections; Fairway has six destinations plus Settings, which fits a tab bar with More.

Recommendation: bottom tab bar under 768px with Editor, Routes, History, Events and "More" (Reviews, Logs, Settings, user, theme, status) opening a bottom sheet; keep the current sidebar from 768px up (collapsing it to the 48px icon rail at tablet widths). Why: the six destinations are all page-level and used one-handed on a phone, the drawer is two taps and top-left, the existing `Sheet` and `useIsMobile` are already in the code base so no new dependency is needed, and the current page and the "edited" dot get a permanent, visible home on the tab bar. Use one semantic `<nav>` (as in the `navbar` guide), `aria-current="page"`, 44px+ targets, and `env(safe-area-inset-bottom)` padding with `viewport-fit=cover`.

Related pattern choices:

- Page actions: on mobile, keep a primary action in the top bar (Deploy) and move the rest into an overflow menu or a second, wrapping/scrollable row; stop portalling an unbounded row into a 56px slot.
- Detail views (Route drawer, Review drawer, Findings, Assistant): full-screen stack drill-down (`stack-drill-down` guide) or a bottom sheet under 768px with a back button, pushing a history entry so the system back gesture closes it; keep the side drawer at 768px and up.
- Tables: keep the semantic table scroller at wide sizes, and under a container-query width stack each row into a card (`responsive-table` guide) with the label on each value; priority columns first.
- Graph: fit to width on load, add pinch zoom, tap-to-open instead of hover, and offer the table view as the mobile default.
- Master-detail (History): list screen then detail screen, not two columns.

### Ordered work chunks (each a small commit)

1. Foundations: add `viewport-fit=cover` to `web/index.html`, a coarse-pointer target-size token (44px) in `web/src/index.css`, `dvh` for the shell and Settings, and `env(safe-area-inset-*)` helpers. (`chore`/`refactor`; no visible feature yet.)
2. Responsive top bar: let the toolbar slot wrap or overflow into an actions menu on mobile and give the header a mobile layout (title, primary action, overflow); remove the fixed `w-*` widths on search and selects at narrow sizes. Fixes Editor, Routes, Logs, Events, Reviews headers together.
3. Mobile navigation: bottom tab bar plus More sheet under 768px, sidebar unchanged above; carry the "edited" indicator and Caddy status to the tab bar and More sheet. (`feat`.)
4. Touch target pass: apply the 44px minimum under `pointer: coarse` to buttons, toggles, selects, inputs, sidebar rows and table links in the shared `ui` components, without changing desktop density.
5. Drawers on mobile: `SideDrawer` becomes a full-screen or bottom-sheet surface under 768px with a back/close button, a history entry for back-gesture dismissal, and no resize grip; fixes Route, Review, Findings and Assistant drawers at once.
6. Assistant on mobile: full-screen conversation instead of a 50% docked column, composer above the keyboard (`interactive-widget=resizes-content`).
7. Tables as cards: a shared stacked-row layout for `DataTable` under a container width, then adopt it in Routes table, Events and Reviews; add `role="region"`, `tabindex`, an accessible name to the scroller.
8. Events: make the absolute time reachable without hover (show both, or tap).
9. History master/detail: a stacked list-then-detail layout below 768px.
10. Settings: scrollable or wrapping category tabs, symmetric padding, `dvh` height, 44px controls.
11. Graph on touch: pinch zoom, fit-to-width on load, tap equivalents for hover cards, larger node hit areas; make the table view the phone default.
12. Editor on mobile: compact toolbar into an overflow menu, bigger footer targets, keyboard-aware height, findings bar wrapping.
13. Logs: filters in a sheet or a wrapping second row; log rows that wrap on narrow widths.
14. Tablet (768 to 1023): collapse the sidebar to its icon rail by default and size drawers as sheets.

(Chunks 2 and 3 are the ones that unblock everything else; 4 can land any time after 1.)

### Environment improvements for agents

- A viewport check script (Playwright, or `npm run check:viewport`) that loads each route at 360, 390 and 768, fails on `documentElement.scrollWidth > innerWidth`, on visible interactive controls under 24x24 (and 44x44 under `pointer: coarse` emulation), and on controls clipped by an ancestor; saves screenshots. This replaces the iframe trick used in this audit, which exists only because Chrome's window cannot go below 500px.
- Use Playwright device emulation (`iPhone 14`, `Pixel 7`) so `pointer: coarse`, `hover: none` and the true viewport are real; add it to `npm test`'s sibling script (the server tests run `tsx --test`, there is no browser test harness today).
- A fixture mode for the dev stack so Logs, Reviews and Events have deterministic data (this audit saw an empty Logs page, a single Review and 500 near-identical Events rows).
- A dekit task `fairway/viewport` (idle, manual) that runs the check against `fairway/stack`, per the repo's rule that processes go through dekit; keep it out of `autostart`.
- A lint rule or Tailwind grep guard against new fixed pixel widths (`w-\[`, `w-64`) inside `TopBar` children and against `h-8` on new interactive elements without a coarse-pointer variant; and against `vh` in favour of `dvh`/`svh`.
- Add a short "Mobile" section to `AGENTS.md`/`CONTEXT.md` (breakpoints, 44px rule, which component owns navigation) so later work follows one convention; add the browser support policy line suggested by the modern-web-guidance skill.
- Update the skill: `modern-web-guidance` reported a newer SKILL.md (2026_12_03-43a3eefc vs the installed 2026_11_16-268fb9ea).

## Guides consulted (modern-web-guidance, 2026-12-14)

`navbar` (one `<nav>`, popover, `aria-current`), `form-factor-adaptation` (44px targets, safe areas, `scroll-padding`), `responsive-table` (sticky headers, container-query stacking, scroller semantics). Searched but not retrieved: `stack-drill-down`, `navigation-drawer`, `dialog`, `platform-controls-dismiss-dialog`.
