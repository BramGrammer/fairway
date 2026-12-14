/** Vertical placement for the routes graph: where each box sits in its column, given the order the columns already have. */

/** A box in a column. A group panel is one block with a node for each of its rows, so the rows move together. */
export interface PlaceBlock {
  id: string
  height: number
  /** What lines attach to, and how far each is from the block's top. */
  nodes: { id: string; offset: number }[]
}

const median = (values: number[]) => {
  const sorted = [...values].sort((a, b) => a - b)
  const mid = sorted.length >> 1
  return sorted.length % 2 ? sorted[mid] : (sorted[mid - 1] + sorted[mid]) / 2
}

/**
 * The tops closest to `wanted` (weighted least squares) that keep the order, leave `gap` between boxes and
 * stay between `gap` and `total - gap`. Boxes that cannot all have their wish are pooled and move together.
 */
export function settle(wanted: number[], weights: number[], heights: number[], gap: number, total: number): number[] {
  const n = wanted.length
  if (n === 0) return []
  // With each top shifted by the room the boxes above it take, the order constraint becomes "never decreases".
  const shift: number[] = []
  let used = 0
  for (const height of heights) {
    shift.push(used)
    used += height + gap
  }
  const pools: { sum: number; weight: number; count: number }[] = []
  wanted.forEach((value, i) => {
    pools.push({ sum: weights[i] * (value - shift[i]), weight: weights[i], count: 1 })
    while (pools.length > 1) {
      const b = pools[pools.length - 1]
      const a = pools[pools.length - 2]
      if (a.sum / a.weight <= b.sum / b.weight) break
      pools.splice(pools.length - 2, 2, { sum: a.sum + b.sum, weight: a.weight + b.weight, count: a.count + b.count })
    }
  })
  const low = gap
  const high = Math.max(low, total - gap - heights[n - 1] - shift[n - 1])
  const tops: number[] = []
  for (const pool of pools) {
    const level = Math.min(Math.max(pool.sum / pool.weight, low), high)
    for (let i = 0; i < pool.count; i++) tops.push(level + shift[tops.length])
  }
  return tops
}

/**
 * Sweeps back and forth over the columns, each box moving to the median of what its lines lead to, so the
 * lines get as short as the order allows. `pulls` lists, for each node, the nodes it wants to be level with.
 * Returns the top of each block.
 */
export function placeColumns(
  columns: PlaceBlock[][],
  pulls: Map<string, string[]>,
  total: number,
  gap: number,
  passes = 24,
): Map<string, number> {
  const tops = new Map<string, number>()
  const where = new Map<string, { block: string; offset: number }>()
  for (const column of columns) {
    // Start spread over the full height, so a short column sits centred between long ones.
    const free = total - column.reduce((sum, block) => sum + block.height, 0)
    const space = Math.max(gap, free / (column.length + 1))
    let y = space
    for (const block of column) {
      tops.set(block.id, y)
      y += block.height + space
      for (const node of block.nodes) where.set(node.id, { block: block.id, offset: node.offset })
    }
  }
  const level = (id: string) => {
    const at = where.get(id)
    const top = at && tops.get(at.block)
    return at && top !== undefined ? top + at.offset : undefined
  }

  const sweep = (column: PlaceBlock[]) => {
    const wanted: number[] = []
    const weights: number[] = []
    for (const block of column) {
      const targets: number[] = []
      for (const node of block.nodes) {
        for (const other of pulls.get(node.id) ?? []) {
          const at = level(other)
          if (at !== undefined) targets.push(at - node.offset)
        }
      }
      wanted.push(targets.length > 0 ? median(targets) : (tops.get(block.id) ?? 0))
      // A box with many lines holds its place against one with few.
      weights.push(Math.max(1, targets.length))
    }
    const next = settle(wanted, weights, column.map((block) => block.height), gap, total)
    column.forEach((block, i) => tops.set(block.id, next[i]))
  }

  for (let pass = 0; pass < passes; pass++) {
    const order = columns.map((_, i) => i)
    if (pass % 2 === 1) order.reverse()
    for (const i of order) sweep(columns[i])
  }
  return tops
}
