/** How the Routes page shows its routes, and which URL parameter keeps a choice. No React or DOM here. */

export type Grouping = "graph" | "site"

/**
 * The view for a URL: an explicit choice wins; with none, phones get the table (a fitted graph is unreadably small on
 * a narrow screen) and wider screens the graph. A link to a node (`?node=`) needs the graph, which holds the drawer, so
 * with no explicit choice it opens the graph on any screen.
 */
export function groupingFor(param: "table" | "graph" | undefined, isPhone: boolean, hasNode = false): Grouping {
  if (param) return param === "table" ? "site" : "graph"
  if (hasNode) return "graph"
  return isPhone ? "site" : "graph"
}

/** The parameter to store for a choice: none when it is the default of the current screen, so the URL stays short. */
export function groupParamFor(value: Grouping, isPhone: boolean): "table" | "graph" | undefined {
  const isDefault = value === groupingFor(undefined, isPhone)
  if (isDefault) return undefined
  return value === "site" ? "table" : "graph"
}
