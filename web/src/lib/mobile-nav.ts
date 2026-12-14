/** Which pages the phone bottom bar shows and which live under its "More" sheet. No React or DOM here. */
import type { Page } from "./router.js"

/** The pages that have a tab of their own, in order. */
export const TAB_PAGES = ["editor", "routes", "history", "events"] as const satisfies readonly Page[]

/** The pages behind "More", in order. */
export const MORE_PAGES = ["reviews", "logs"] as const satisfies readonly Page[]

export type TabId = (typeof TAB_PAGES)[number] | "more"

/** The tab to mark as current: the page's own, or "More" for a page that lives under it. */
export function currentTab(page: Page): TabId {
  return (TAB_PAGES as readonly Page[]).includes(page) ? (page as TabId) : "more"
}

/** The pages listed in the More sheet. Reviews are left out while they are not offered. */
export function morePages(reviewsOffered: boolean): Page[] {
  return MORE_PAGES.filter((page) => page !== "reviews" || reviewsOffered)
}
