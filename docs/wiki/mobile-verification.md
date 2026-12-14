# Mobile layout: verification

Dated record, 2026-12-14. Everything below is what was seen in Chrome at commit `8525bfd` (branch `feat/mobile-layout`, before the touch-target/tables and drawer/Assistant branches were merged), against the throwaway stack with login on. It is not a statement about what is true of later commits.

## Method

- Chrome's window cannot go below about 500px, so the app (Vite on 5185) was loaded in a same-origin iframe of exactly 390, 360 and 768px; 768 and 1280 were seen after the window was widened to 1320px.
- For each page the document width was compared with the iframe width, and elements that stick out of the viewport without a scrolling or clipping parent were listed.
- For the graph's traffic cards, `fetch` for `/api/metrics` was replaced in the page with fake per-host stats built from the routes. Page only; it vanished on reload and no config was changed.

## Seen at 390 and 360

- No horizontal page overflow (document width equal to the viewport) on Editor, Routes, History (list and a version), Events, Logs, Reviews, the More sheet, the Filters sheet of Logs and the Settings dialog.
- Routes opened as a table without a URL parameter. `?group=graph` opened the graph. The View menu holds both choices.
- The bottom bar was visible on every page; list and table content ended above it.
- The More sheet: Reviews, Logs, Settings, user, Dark mode switch, Log out; the "Dark mode" label was left aligned. Opened from `?more=open`.
- The Filters sheet of Logs (search, level, status classes, Done) sat at the bottom edge with its last button above the screen edge.
- Ctrl+B on a phone width opened nothing; no sidebar node was in the DOM.
- A version in History showed "Back to versions", "Load into editor" and the menu in two rows, with the diff below. The diff of an unchanged version showed one line, "349 unchanged lines", with a dark strip on its left.

## Problems seen

1. Routes graph, phone width, fitted: the graph is about 0.2 scale and unreadable. Zoomed in with the + button or the wheel it reads well. With the table now the phone default, this only shows when someone picks Graph.
2. Tap card of a graph node (the rule drawer, with fake traffic: "Last 5 minutes", rate, requests): it is a side panel about 270px wide, so about 70% of a 390px screen, and the graph behind it stays partly visible. Its strip of "Rules / Sites / Destinations" counters was cut at the right edge (the third counter showed "DESTINA" and a clipped number). At 360 not looked at again. This is the side drawer branch's area.
3. Routes table at 390 and 360: only Host and the start of Path were visible; the rest sits behind a horizontal scroll inside the table. The summary chips ("22 sites", "26 routes", "23 upstreams", "Running config") wrapped to two lines and the Columns button sat beside them.
4. Reviews table at 390 and 360: the "Observations" column header was clipped at the right edge, again inside the table's own scroll.
5. Settings dialog at 360: the category tabs run past the right edge ("AI" was cut, "Access" not visible without scrolling the strip).
6. 768px, Logs: the top bar is too small for its controls beside the 256px sidebar. The level select was cut off at the top of the header and the status buttons wrapped to a row of their own below it, overlapping the page. At 1280 the same bar was one clean row.
7. 768px, Routes: the search field was squeezed to a placeholder showing one letter. Events at 768 cut the "Status change" column at the right inside the table's scroll.

## Seen at 1280

Editor, Routes (graph by default), History, Logs, Events and Reviews: no horizontal overflow, sidebar visible, no bottom bar, no mobile sheet mounted. The layouts looked as they did before this work.

## Not verified

- Real touch gestures (pinch, drag), swipe to close a sheet, and the on-screen keyboard. Mouse clicks only.
- Any real device, Safari or Firefox.
- The merged touch-target, table, drawer and Assistant branches; the Assistant panel.
- Real traffic: the cards used invented numbers.

## Second run, 2026-12-14, at commit `a91f160` (branch `feat/mobile-layout`, all feature branches merged)

This section re-checks the findings above against the merged tree and the fixes made after them. The claims above stay as the record of `8525bfd`; where a later commit changed the result, the old claim is marked superseded here.

Method as above: same-origin iframes of exactly 390, 360, 770 and 1280px (height 740, so the bottom bar was in view), the throwaway stack with login on, no config changed. For each page the document width was compared with the viewport and every element past the right edge without a scrolling parent was listed.

### Fixes, and what superseded what

- Superseded problem 6 (768, Logs top bar clipped) and the first half of problem 7 (Routes search squeezed): fixed in `12dfe04`. From 768 to 1023px the header wraps and the page controls sit beside the title and wrap onto more rows; from 1024px it is the single 56px row, unchanged (header height 56px at 1280 on Editor, Routes, History, Events, Reviews and Logs). At 770 Logs is three rows (169px high) and Routes two (89px).
- Superseded the second half of problem 7 (Events clips "Status change" at 768) and problem 3/4 for 768: tables now stack as cards up to 1023px (`STACKED_BREAKPOINT` is 1024), because the sidebar leaves a table about 500px and the Events table needs about 800. At 770 Events, Routes and Reviews show cards with no horizontal scroll region wider than the viewport.
- Routes cards had no whole-row target: `9efcb25` adds a stretched button under each card (own links, popovers and the badge sit above it), so a tap opens the route drawer (`?node=`). Checked at 390: the tap opened the full-screen drawer, Back returned to the card list. A link to a node now opens the graph on phones too (before, `?node=` on the phone's default table showed no drawer).
- Toasts: `1166df8` mounts the toaster on `body`, outside `#root`. With the route drawer open (root inert) and with Settings open, a toast was visible and the hit test at its centre returned the toast. At 390 its bottom edge was 15px above the bottom bar.
- `a91f160` removes redundant `touch-target` classes from UI components (not behaviour; sizes come from `pointer-coarse:` in the components). Not seen with a coarse pointer, see below.

### Seen on the merged tree

- 390 and 360: no horizontal overflow on Editor, Routes (table and graph), History (list and Version 5), Events, Reviews, Logs, the More sheet, the Logs Filters sheet (both sheets end exactly at the bottom edge), the review overlay, the findings drawer, the Assistant overlay and Settings. The bottom bar was visible at y=763 of 820 on every page. 770 and 1280: no overflow on any page.
- Still seen: problem 1 (graph fitted at phone width is about 0.2 scale and unreadable; the table is the default there). At 390 with fake traffic the graph's two control rows each end in a stray divider.
- Settings at 360 and 390: the category strip is 479px wide and scrolls sideways inside the dialog, so "Security"/"Access" start half hidden until scrolled; the dialog itself does not overflow. Left as is: it is a scrolling strip by design.
- At 770 Logs the Assistant button keeps a divider to its left that sits at a row end.

### Not verified

- The graph's tap card (it shows for a touch pointer; a mouse click opens the drawer, which is what was seen at 390). Problem 2's old claims about it are not re-checked.
- Real touch: whether `pointer-coarse:` sizes reach 44px, swipe to close, the on-screen keyboard, safe-area insets (no notch in desktop Chrome), and the toast offset above a real home indicator.
- Any real device, Safari or Firefox.

## 2026-12-14, summary rows at 320, 360 and 390 (commit `fc8ed6c`)

This note supersedes problem 3's claim above that the Routes summary chips wrap onto two lines at 390 and 360 (fixed in `fc8ed6c`); the earlier text is left as written.

- Seen in Chrome in iframes of 390, 360 and 320px: before the fix, the Routes summary was 48px high in a 40px strip at all three widths. After: a single 20px line that scrolls sideways (content 394px in 358, 328 and 288px), the last badge fading out at the edge; screenshot at 320 checked. The Events and Reviews counts and the Reviews status strip are one line and need no scrolling at 320. At 770 and 1280 the rows have the same single-line height and no page overflow.
- Not verified: the Reviews status strip with a running review and a "Next review" text at 320 (nothing was running); the Routes row beside the Columns button on the table at 320; real touch swiping and snap feel; Safari and Firefox (the fade uses `mask-image`).
