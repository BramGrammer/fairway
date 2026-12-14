# Mobile top bar: what stays on a phone

Dated 2026-12-14. Inventory of the top bar at `003041b` (changed in `d8d7bc8`) (before the change) and the decision per control for widths under 768px. From 768px the bar is unchanged. Nothing is removed from the app; "secondary" means it moved into a menu, sheet or the page body. Rule used: at most one primary action plus one icon button per page, related toggles combined, filters in a sheet with a count, status in the page body.

The bar on every page: page title (kept, one clear title), the Assistant toggle (kept, first level when the Assistant is offered), and the sidebar trigger (dropped under 768px by chunk 3, the bottom bar navigates).

| Page | Control | Decision | Why |
| --- | --- | --- | --- |
| Editor | "Unsaved changes" badge | drop on phones | The Editor tab shows an edited dot and Deploy enables only when there is something to deploy. |
| Editor | Deploy | first level | The one primary action. |
| Editor | Discard changes, Format, Validate | secondary (a "More actions" menu) | Used less often than Deploy; icon only buttons have no tooltips on touch. |
| Routes | Search | first level, as one icon that opens the field on its own row | Needed often, but a 256px field does not fit. |
| Routes | Graph/Table toggle, Running/Editor toggle, Refresh | secondary, combined in one "View" menu (two radio groups and Refresh) | Four icon buttons became one control. |
| Routes | Summary pills (sites, routes, upstreams) | stay where they are | They were in the page body already. |
| History | Load into editor | first level | The safe, common action. |
| History | Roll back to this | secondary ("More actions" menu) | Destructive, rare, and a menu item asks for the extra tap. It still opens its confirm dialog. |
| Events | Subject select | first level, in the title row | The page's only control; it fits next to the title. |
| Reviews | Review now | first level, now with a label on phones | The primary action; an icon alone says nothing without a tooltip. |
| Reviews | "Review running" badge, "Next Review in ..." text | secondary (a strip above the list on phones) | Status, not an action. |
| Logs | Search, level select, 2xx to 5xx toggle | secondary, in one "Filters" sheet with a count badge | Three controls in one; the badge counts the filters in use. |
| Logs | Pause, Follow, Clear | secondary ("Stream actions" menu, check items for Pause and Follow) | Rarely needed on a phone. |
| Settings | (no top bar; a dialog opened from the More sheet) | unchanged | Its own mobile pass is chunk 10. |

Open choices the Owner may overrule: Logs hides search inside Filters (it could be a search icon like Routes); History makes Load into editor the primary and Roll back the menu item (the reverse is possible); the Editor badge is dropped, not moved.
