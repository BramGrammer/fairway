# Mobile patterns for shadcn/ui apps (Base UI flavour)

Research date 2026-12-14. Read-only research; no app code was changed. Every web request was a generic question about shadcn/ui, Base UI, Tailwind or web platform behaviour; nothing about Fairway was sent out.

**Legend.** **[V]** verified: read in the primary source on 2026-12-14 (shadcn/ui source and docs on GitHub `main`, Base UI docs and release notes, Tailwind docs, MDN, web.dev, Chrome developers, Android developers, W3C, Apple HIG JSON feed). **[I]** inferred: my reasoning from verified facts, or a widely held practice I did not trace to an owning source. **[S]** secondary: forum/search material, treated as a hint only.

**Method caveat.** Doc pages (not Git sources) were read through a fetch tool that summarises with a small model, so quoted wording from those pages is as that tool returned it. Raw GitHub files, the Base UI `.md` pages, the CodeMirror changelog and the Apple JSON were read as raw text. Pages that failed or came back empty are named in "Not verified". Fairway's versions at read time: `@base-ui/react` 1.9.0 installed, `@codemirror/view` ^6.43.15 declared.

## Summary

1. Phone navigation: the **shadcn Sidebar becomes an off-canvas Sheet under 768px** [V]; shadcn ships **no bottom tab bar** [V: no such component in the docs or registry bases I read; absence is from reading, not an exhaustive search]. Platform guidance (Android, Apple) puts primary destinations in a **bottom bar on phones** [V]. So a bottom tab bar is a good fit but is hand-built, not a shadcn default.
2. Responsive dialogs: shadcn documents **Dialog on desktop, Drawer on mobile** [V]. In the **Base** flavour the Drawer is **Base UI's own Drawer, not vaul** (stable since Base UI 1.3.0, 2026-03-12) [V]. Fairway already has Base UI 1.9.0, so no new dependency is needed.
3. Full-screen panels and the virtual keyboard: Base UI's Drawer has a **`Drawer.VirtualKeyboardProvider`** (added in 1.6.0) and a `--drawer-keyboard-inset` variable [V]. Use `dvh`, `viewport-fit=cover` and `env(safe-area-inset-*)`. The browser Back button needs **your own** `pushState`/`popstate` handling; neither shadcn nor Base UI does it [V for the APIs, I for the conclusion].
4. Touch targets: Apple 44pt, Material 48dp, web.dev 48px, WCAG 2.2 AA floor 24px [V]. shadcn **nova** controls are `h-8` (32px) with no coarse-pointer sizing [V]; Tailwind v4 has `pointer-coarse:` and `any-pointer-coarse:` variants [V].
5. iOS input zoom: fields under 16px rendered size zoom on focus [S]. shadcn's `Input` already uses `text-base md:text-sm` [V], which is 16px on phones; check the other text inputs.

## 1. Mobile navigation in shadcn apps

### What shadcn does
- **Sidebar.** `useIsMobile()` is a `matchMedia("(max-width: 767px)")` hook with `MOBILE_BREAKPOINT = 768`. (shadcn-ui/ui `apps/v4/registry/new-york-v4/hooks/use-mobile.ts`, read 2026-12-14 [V].)
- `Sidebar` branches on `isMobile`: when true it renders a `Sheet` (`open={openMobile}`) whose `SheetContent` is `w-(--sidebar-width)` set to `SIDEBAR_WIDTH_MOBILE = "18rem"`, with a screen-reader-only title "Sidebar". `toggleSidebar()` flips `openMobile` on mobile and `open` on desktop. (`registry/bases/base/ui/sidebar.tsx` L165-205; docs `content/docs/components/radix/sidebar.mdx` "useSidebar" table with `openMobile`, `setOpenMobile`, `isMobile`, read 2026-12-14 [V].)
- The `Sheet` is the Base UI `Dialog` styled as an edge panel; sides `top|right|bottom|left`, left/right panels use `w-3/4` by default (`style-nova.css` `.cn-sheet-content`, read 2026-12-14 [V]). The sidebar docs say nothing about a bottom bar, and I found no tab-bar or bottom-nav component in the docs index read [V as to what I read].

### What the platforms say
- Android: "In compact windows, such as a standard phone display, the destinations are typically displayed in a navigation bar at the bottom of the window", and a navigation rail in expanded windows; `NavigationSuiteScaffold` defaults to the bar when width or height is compact. (developer.android.com, "Build adaptive navigation", read 2026-12-14 [V].) The Material 3 pages themselves came back empty (JS-rendered), so the window-size-class pixel boundaries are **not verified here**.
- Apple HIG, Tab bars (Apple JSON feed `tutorials/data/design/human-interface-guidelines/tab-bars.json`, read 2026-12-14 [V]): if horizontal space limits the visible tabs "the trailing tab becomes a More tab"; "The More tab makes it harder for people to reach and notice content on tabs that are hidden"; "Avoid overflow tabs"; for a complex structure "consider a sidebar or a tab bar that adapts to a sidebar"; "Make sure the tab bar is visible when people navigate to different sections", because hiding it makes people forget where they are, except under a modal. Aim for five or fewer default tabs.

### Which is the common default, and when
- **[I] Sidebar-as-Sheet (hamburger) is the shadcn default** because it comes for free with the component; it is the pattern of most shadcn dashboards. A bottom tab bar appears when the app has 3-5 peer destinations used often and is meant to feel like an app. A hamburger fits many destinations or a deep tree.
- **[V + I]** Platform guidance backs the bottom bar for few, frequent destinations, and warns against overflow ("More"). Where there is overflow, Apple says to limit it.
- Tailwind v4 default breakpoints: `sm` 640px, `md` 768px (`@media (width >= 48rem)`), `max-md` is `width < 48rem`. (tailwindcss.com/docs/responsive-design, read 2026-12-14 [V].) shadcn's 768 and Tailwind's `md` agree, so `max-md:` and `useIsMobile()` switch at the same width.

## 2. Sheet vs Drawer vs Dialog on mobile

- **Dialog** (Base UI Dialog): centred modal. `modal` defaults to `true` (focus trapped, document scroll locked, outside interaction blocked), also `false` or `'trap-focus'`. Base UI says "Dialog doesn't support gestures" and points to Drawer for that. (base-ui.com/react/components/dialog.md, read 2026-12-14 [V].)
- **Sheet** (shadcn): a Dialog positioned at an edge, no gestures. This is what the Sidebar uses on mobile [V]. No swipe-to-dismiss.
- **Drawer.** Radix flavour: "built on top of Vaul" (docs `radix/drawer.mdx`) [V]. **Base flavour: "The drawer component now uses Base UI instead of Vaul"**, with a migration guide (`direction="bottom"` becomes `swipeDirection="down"`, `asChild` becomes `render`) (docs `base/drawer.mdx`, read 2026-12-14 [V]). Base UI: "Drawer extends Dialog: It adds gesture support, snap points, and indent effects. If you don't need these, use Dialog instead. A panel that slides in from the edge of the screen and doesn't need gesture support is a positioned Dialog." [V]
- **Status in Base UI.** Release notes (base-ui.com/react/overview/releases.md, read 2026-12-14 [V]): Drawer preview in v1.2.0 (2026-02-12); **stable in v1.3.0 (2026-03-12)**, with a new `SwipeArea` part; `Drawer.VirtualKeyboardProvider` added in v1.6.0 (2026-06-18); swipe and virtual-keyboard improvements in v1.9.0 (2026-10-09, latest at read time). Fairway has 1.9.0 installed [V].
- **Responsive dialog pattern.** shadcn docs: "You can combine the `Dialog` and `Drawer` components to create a responsive dialog. This renders a `Dialog` component on desktop and a `Drawer` on mobile." (`base/drawer.mdx` "Responsive", demo `drawer-dialog`, read 2026-12-14 [V]; I did not read the demo's source, only the sentence.) Implementation is a `useIsMobile()` switch between two component trees [I, from the shape of the docs].
- **[I]** Rule of thumb: confirmations and short forms become bottom Drawers; list-and-detail panels and anything with a lot of content become full-screen; a Sheet stays for edge panels on desktop.

## 3. Full-screen overlays for chat and settings on phones

- **Pattern [I].** Under the breakpoint, a Dialog/Sheet popup gets `inset-0 h-dvh w-screen rounded-none` (a "full-screen dialog" with an explicit close button in the header). Base UI's Dialog supplies the focus trap, scroll lock and Esc; the Drawer adds swipe-down.
- **Focus.** Base UI Dialog: focus placement via `initialFocus` / `finalFocus` on the popup (`false` disables, or a function); with `modal={true}` focus is trapped [V]. On phones, set `initialFocus={false}` (or a non-input element) for chat panels so opening does not pop the keyboard [I].
- **Back button.** MDN: without History API calls, Back after an in-app change "goes to the previous real page"; with `pushState()` each state gets an entry and `popstate` fires on Back; `pushState`/`replaceState` do not fire `popstate` themselves (MDN, Working with the History API, read 2026-12-14 [V]). The tool also said browsers may restrict entries added without a user gesture; that was **its general knowledge, not the page**, so treat as unverified. **[I]** Pattern: on open, `pushState({overlay:id})`; on `popstate`, close; on programmatic close, `history.back()` if the entry is still ours. Neither shadcn nor Base UI documents this [V as to what I read].
- **Safe areas.** `env(safe-area-inset-top|right|bottom|left)` are `0` on a rectangular viewport and positive otherwise; always give a fallback; `safe-area-max-inset-*` are the static maxima (MDN `env()`, read 2026-12-14 [V]). Needs `viewport-fit=cover` in the viewport meta to be non-zero (stated from general knowledge by the fetch tool, not the MDN page [S]). Fairway's `web/index.html` line 5 already has `viewport-fit=cover` [V, working tree 2026-12-14].
- **Keyboard-aware composers.** The facts:
  - `visualViewport` shrinks when the on-screen keyboard opens without changing the layout viewport; listen to its `resize`; it exposes `height`, `offsetTop`, `scale` (MDN VisualViewport, read 2026-12-14 [V]).
  - `interactive-widget` viewport key: `resizes-visual` (default on Chrome Android 108+, and what iOS Safari does), `resizes-content` (old Chrome Android behaviour), `overlays-content` (Chrome developers, "Viewport resize behavior", read 2026-12-14 [V]). Safari does not support the meta key; it just always behaves like `resizes-visual` [V as stated: iOS browsers "resize only the Visual Viewport"].
  - Base UI Drawer: wrap with `Drawer.VirtualKeyboardProvider` for "keyboard-aware focus and scroll handling"; it sets `--drawer-keyboard-inset`, and you offset a pinned footer input with `var(--drawer-keyboard-inset, 0px)`; always include the `0px` fallback (base-ui.com/react/components/drawer.md, read 2026-12-14 [V]).
  - Practical consequence [I]: with the default `resizes-visual`, a composer that is `fixed bottom-0` or lives in an `h-dvh` flex column can end up behind the keyboard on iOS because the layout viewport does not shrink; size the overlay from `visualViewport.height` (a small hook that sets a CSS variable) or use the Drawer's provider. `h-svh` (static small viewport) does not react to the keyboard at all.

## 4. Tables on mobile

- shadcn's Table is a plain `<table>` in a wrapper that scrolls horizontally; the data-table docs wrap in `overflow-hidden rounded-md border` and show TanStack **column visibility** (`columnVisibility` state, `column.toggleVisibility`, `enableHiding`), but contain no responsive section (`data-table.mdx`, grep for "mobile|responsive" returned nothing, read 2026-12-14 [V]). TanStack Table v8 "doesn't describe any built-in responsive behavior": visibility is only state you control (tanstack.com/table/v8 column-visibility guide, read 2026-12-14 [V]).
- Three approaches [I, no primary source ranks them]:
  1. **Horizontal scroll** in a wrapper (cheapest; keep the first column sticky). Fine for wide, comparison-style tables.
  2. **Column hiding** by breakpoint: drive `columnVisibility` from `useIsMobile()` (hide secondary columns, keep identity plus status). Works with TanStack natively.
  3. **Stacked cards**: render the same row model as a list of cards under the breakpoint (`table.getRowModel().rows.map(...)`), best when rows have 4+ fields and a primary action. Costs a second renderer.
- Rule of thumb: card or list when rows are scanned and tapped (Routes, History, Events); scroll when columns are compared (Logs) [I].

## 5. Touch targets

| Source | Minimum | Notes |
|---|---|---|
| Apple HIG, Accessibility (JSON feed, read 2026-12-14 [V]) | iOS/iPadOS default control **44x44 pt**, minimum 28x28 pt | Plus "consider spacing between controls" |
| Android developers, Compose accessibility (read 2026-12-14 [V]) | **48dp** | Material components pad to 48dp when interactive; `minimumInteractiveComponentSize` |
| web.dev, Accessible tap targets (read 2026-12-14 [V]) | **about 48 CSS px**, targets about 8px apart | Pad a 24px icon to 48px |
| WCAG 2.2 SC 2.5.8 Target Size (Minimum), AA (W3C Understanding, read 2026-12-14 [V]) | **24x24 CSS px** | Exceptions: spacing (24px circle rule), equivalent control, inline, user-agent, essential |
| WCAG SC 2.5.5 Target Size (Enhanced) | 44x44 CSS px | W3C page confirmed the 44 value; the AAA level was not stated on the page I read, I know it as AAA [I] |

- **shadcn sizes.** Nova `Button` default is `h-8` (32px), `icon` is `size-8`, `sm` `h-7`, `lg` `h-9`; nova `Input` is `h-8` with `text-base ... md:text-sm` (`style-nova.css` lines 182-203, 693-694, read 2026-12-14 [V]). So the defaults pass WCAG 2.5.8 but miss 44/48. I found **no `pointer-coarse` usage** in the Button, Input, Select, Dropdown, Dialog or Tabs sources I grepped [V as to those files].
- **Tailwind v4 variants.** `pointer-fine`, `pointer-coarse`, `pointer-none` and the `any-pointer-*` versions exist (tailwindcss.com/docs/hover-focus-and-other-states, read 2026-12-14 [V]). Tailwind's own example enlarges targets with `pointer-coarse:p-4`. v4's `hover:` is `@media (hover: hover) { &:hover }` [V], so hover styles already no-op on touch.
- **`pointer` vs `any-pointer`.** `pointer` tests only the primary pointer; `any-pointer` tests all (MDN, read 2026-12-14 [V]). The MDN example uses `any-pointer: coarse` with `min-height: 44px`. Hybrid-device advice (use `any-pointer` to enlarge targets) came from the fetch tool's general knowledge, not the page [S].
- **[I]** Recommended recipe: keep desktop density, add `pointer-coarse:min-h-11 pointer-coarse:min-w-11` (44px) to icon buttons/toggles/menu rows, or enlarge with a pseudo-element hit area (`after:absolute after:-inset-2`) where layout cannot grow. Do not key it to width alone: an iPad at 820px is coarse but not "mobile".

## 6. Dense tool UIs (graphs, code, logs) on mobile

- **Pinch and pan.** `touch-action` decides what the browser keeps: `none` takes everything away; `pan-x pan-y` leaves one-finger scroll to the browser and your code owns pinch; `manipulation` (= `pan-x pan-y pinch-zoom`) keeps browser pinch. Set it before the gesture starts. When the browser starts a pinch your pointer listeners get `pointercancel`. `touch-action: none` can block zoom for low-vision users, so scope it to the canvas (MDN touch-action, read 2026-12-14 [V]). Custom pinch is the standard two-pointer map: store `pointerId`s, compute distance ratio.
- **[I]** For a graph: keep one-finger pan, add two-pointer pinch around the midpoint, keep +/- and fit buttons (they are the accessible fallback, and the audit notes Fairway already has them), and make hover cards tap-to-pin.
- **Read-only fallback [I].** For small screens a legitimate pattern is a list/summary view of the same data (the graph's nodes as a grouped list) and the graph as an optional "view graph" sub-page. No primary source prescribes this; it is a design choice.
- **CodeMirror 6.** Mobile support exists but is a long tail of IME bugs. From the `@codemirror/view` changelog (cdn.jsdelivr.net, read 2026-12-14 [V]): 6.39.17 (2026-03-10) "Make `drawSelection` draw our own selection handles on iOS" and improved tap-selection at wrap boundaries; repeated Android fixes (composition events, Gboard Enter detection, Samsung keyboard autocomplete, "scrolling the cursor into view sometimes wouldn't work on Chrome Android"); an older fix "touch selection on mobile platforms to not work in an uneditable editor". Forum threads (discuss.codemirror.net) report remaining Android issues (backspace beside widgets, autocomplete stuck after fast backspace, placeholder tap not opening the keyboard) [S, unconfirmed whether still open].
  - **[I]** Practical: leave editing on by default, but test on a real phone; consider `EditorView.lineWrapping` on phones (the audit measured 705px content in a 390px scroller), larger `fontSize` (16px+), and a read-only toggle via `EditorView.editable.of(false)` (a facet that sets whether the content DOM is editable, CodeMirror reference [V]) so a log or diff can be read without the keyboard.
  - A virtual keyboard is more than half a phone screen; show only the editor plus a short toolbar when it is open [I].
- **Logs viewer [I].** Virtualise rows (already likely), wrap or truncate lines, put filters in a collapsible bar, and keep tap targets at 44px.

## 7. Common pitfalls

- **100vh on iOS.** `vh` is fixed, so a `100vh` element "will bleed out of the viewport" while browser UI is expanded. Use `svh` (UI expanded, stable), `lvh` (UI retracted, stable) or `dvh` (changes, clamped between the two). Support: `sv/lv/dv` units Chrome 108, Edge 108, Firefox 101, Safari 15.4 (web.dev "The large, small, and dynamic viewport units", read 2026-12-14 [V]). Base UI's own Drawer backdrop uses `min-h-dvh` [V]. Note `dvh` resizes with the toolbar but **not** with the keyboard on iOS [I, follows from `resizes-visual`].
- **Input zoom.** Safari on iPhone zooms into a field whose rendered font size is under 16px; the fix is 16px or larger, and disabling zoom in the viewport meta is discouraged (and ignored since iOS 10) (web search results, 2026-12-14 [S]; I did not find a first-party Apple page stating the 16px threshold). shadcn's `Input` is `text-base md:text-sm` [V]; `Textarea`, `Select` triggers, `InputGroup` and CodeMirror content may differ: audit each [I].
- **Hover-only affordances.** Tooltips as the only label of an icon button, hover cards on graph nodes, hover-revealed row actions, 4px resize grips. Tailwind v4's `hover:` already ignores touch [V], but behaviour behind `onMouseEnter` does not [I]. Give every hover affordance a tap equivalent and put names in the visible UI or `aria-label`.
- **Sticky headers with the keyboard open.** With `resizes-visual`, `position: fixed/sticky` elements stay anchored to the layout viewport, so on iOS a sticky header or fixed composer can scroll away from or sit under the visible area (consequence of the behaviour in section 3 [I]). Mitigations: size the app shell with `dvh`, use Base UI's `VirtualKeyboardProvider` in drawers, or track `visualViewport`; keep headers non-sticky inside full-screen forms.
- **Double-tap and tap delay.** `touch-action: manipulation` removes double-tap zoom and the click delay (MDN, read 2026-12-14 [V]); apply to buttons and rows, not the whole page.
- **Safe-area at the bottom.** A bottom tab bar needs `padding-bottom: env(safe-area-inset-bottom, 0px)` (MDN's own footer example does this [V]).

## What this means for Fairway

Context: docs/wiki/mobile-decisions.md (2026-12-14) chose a bottom tab bar under 768px (Editor, Routes, History, Events plus a "More" sheet for Reviews, Logs, Settings, user), and an Assistant full-screen overlay under 768px.

### (a) Main navigation: bottom tab bar plus More sheet

**Recommendation: keep the bottom tab bar, with two adjustments.** The research supports it and finds no source for replacing it with a full-screen overlay.

- Supports: Android names a bottom navigation bar as the compact-window default [V]; Apple says keep the bar visible and warns about hidden content [V]; shadcn's own mobile Sidebar is the same hamburger-Sheet Fairway has today [V], which the audit already found slow (two taps, top-left, 28px trigger).
- **Adjustment 1: the More tab is the weak point.** Apple: the More tab "makes it harder for people to reach and notice content" and to "avoid overflow tabs" [V]. Four tabs plus More is five items, within the "five or fewer" guidance, but Reviews and Logs then sit two taps deep. If Reviews or Logs are used on a phone more than History or Events (check usage; I have none), swap them into the bar. Keep Settings and the user in More; that is a normal home for them [I].
- **Adjustment 2: surface the "edited" badge and alerts** on the Editor tab (dot badge) and on More (the audit says the dirty-buffer badge and "No authentication" alert are otherwise hidden on a phone) [I, from the audit].
- Implementation notes [I]: render the bar with `md:hidden` and hide the Sidebar's mobile Sheet trigger (or drop `SidebarTrigger` under 768 and keep `SidebarProvider` for desktop); use `max-md:` or `useIsMobile()` consistently (both switch at 768 [V]); pad with `env(safe-area-inset-bottom, 0px)`; each tab at least 44px high with `pointer-coarse`; give the active tab `aria-current="page"`; add bottom padding to page content equal to the bar height so the last row is reachable; hide the bar while an overlay is open (Apple's modal exception [V]). Build the "More" sheet from the Base UI Drawer (`swipeDirection="down"`) rather than a Sheet, so it can be swiped away [I]. Nothing in the sources contradicts the plan, so this is a refinement, not a reversal.
- The main Sidebar therefore does **not** need a full-screen overlay of its own on phones; it stays the 768px+ desktop pattern, and a tablet can keep the shadcn Sidebar (Android also moves to a rail or drawer at larger sizes [V]).

### (b) Assistant side panel: full-screen overlay on phones

**Recommendation: yes, full-screen under 768px.** A chat panel is a text-entry surface, and a partial-width panel next to a graph or editor leaves no room for a thumb keyboard [I]. Specifics:

- Build it on Base UI Dialog (focus trap, Esc, scroll lock [V]) or Drawer with `swipeDirection="down"` and `Drawer.VirtualKeyboardProvider`, so the composer stays above the keyboard via `--drawer-keyboard-inset, 0px` [V]. If the Assistant stays on the existing `side-drawer.tsx` instead, compute a `--vvh` variable from `visualViewport` because iOS only resizes the visual viewport [V].
- Size with `h-dvh` (not `h-svh`), pad with safe-area insets, use a header with a 44px back/close button; keep the composer text at 16px+ to avoid iOS focus zoom [S].
- Wire the Back button: push one history entry on open and close on `popstate` (MDN [V] for the mechanism; the audit says the current drawer does not do this). The same fix should apply to the Route, Review and Findings drawers that share `side-drawer.tsx` [I].
- Do not auto-focus the composer on open on phones (`initialFocus={false}` [V as an option]); let the user tap to bring up the keyboard.
- Keep it a **drawer-like panel** (not full-screen) at 768px and above, where the audit found the 353px drawer acceptable.

### Challenges to the existing plan
- None of the sources contradict the tab bar or the Assistant overlay.
- Worth reconsidering: **the "More" sheet should be a swipeable Base UI Drawer, not a Sheet**; Fairway already has Base UI 1.9.0 and its Drawer is stable since 1.3.0, and shadcn's Base flavour ships it [V]. Also, check whether `components/ui/sheet.tsx` should stay for desktop only.
- `viewport-fit=cover` is already present in `web/index.html` [V]; the audit's note that it was missing predates the current working-tree change.

## Not verified
- Material 3 component pages (navigation bar, window size classes) came back as titles only; Material numbers here come from the Android developers pages instead.
- The `drawer-dialog` demo's source was not read, only its docs sentence.
- Browser behaviour on real devices (iOS keyboard, Android IME, `VirtualKeyboardProvider` in practice) was not exercised.
- The 16px iOS zoom threshold has only secondary sources; no first-party Apple page was found.
- Whether CodeMirror's Android issues from forum threads are still open in `@codemirror/view` 6.43.15.
- `viewport-fit=cover` semantics and `pushState` throttling came from the fetch tool's general knowledge, not the MDN pages.

## Sources (all read 2026-12-14)
- shadcn/ui: https://github.com/shadcn-ui/ui (`apps/v4/registry/new-york-v4/hooks/use-mobile.ts`, `apps/v4/registry/bases/base/ui/sidebar.tsx`, `.../sheet.tsx`, `apps/v4/registry/styles/style-nova.css`, `apps/v4/content/docs/components/{radix,base}/{sidebar,drawer,sheet,dialog,data-table}.mdx`)
- Base UI: https://base-ui.com/react/components/drawer.md, https://base-ui.com/react/components/dialog.md, https://base-ui.com/react/overview/releases.md
- Tailwind: https://tailwindcss.com/docs/responsive-design, https://tailwindcss.com/docs/hover-focus-and-other-states
- MDN: VisualViewport, `env()`, `touch-action`, `@media pointer`, Working with the History API
- web.dev: https://web.dev/blog/viewport-units, https://web.dev/articles/accessible-tap-targets
- Chrome developers: https://developer.chrome.com/blog/viewport-resize-behavior
- W3C: https://www.w3.org/WAI/WCAG22/Understanding/target-size-minimum.html
- Android developers: https://developer.android.com/develop/ui/compose/layouts/adaptive/build-adaptive-navigation, https://developer.android.com/develop/ui/compose/accessibility/api-defaults
- Apple HIG (JSON feed): Tab bars, Accessibility
- TanStack Table v8 column visibility guide; CodeMirror reference and `@codemirror/view` CHANGELOG
- Secondary [S]: web search results on iOS input zoom and CodeMirror mobile issues (discuss.codemirror.net threads)
