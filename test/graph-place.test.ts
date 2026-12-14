import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { placeColumns, settle, type PlaceBlock } from "../web/src/lib/graph-place.js";

const block = (id: string, height = 40): PlaceBlock => ({ id, height, nodes: [{ id, offset: height / 2 }] });
const centre = (tops: Map<string, number>, b: PlaceBlock) => (tops.get(b.id) ?? NaN) + b.height / 2;

describe("settle", () => {
  it("gives every box what it wants when there is room", () => {
    assert.deepEqual(settle([20, 200], [1, 1], [40, 40], 16, 400), [20, 200]);
  });

  it("keeps the order and the gap when two boxes want the same place", () => {
    const [a, b] = settle([100, 100], [1, 1], [40, 40], 16, 400);
    assert.equal(b - a, 40 + 16);
    // Neither gets its wish, so they share the difference.
    assert.equal((a + b) / 2, 100);
  });

  it("lets the box with more lines move less", () => {
    const [a, b] = settle([100, 100], [1, 9], [40, 40], 16, 400);
    assert.ok(Math.abs(b - 100) < Math.abs(a - 100));
  });

  it("stays inside the canvas", () => {
    const tops = settle([-50, 900], [1, 1], [40, 40], 16, 300);
    assert.equal(tops[0], 16);
    assert.equal(tops[1], 300 - 16 - 40);
  });
});

describe("placeColumns", () => {
  it("lines up a chain so every line is straight", () => {
    const columns = [[block("a")], [block("b")], [block("c")]];
    const pulls = new Map([["a", ["b"]], ["b", ["a", "c"]], ["c", ["b"]]]);
    const tops = placeColumns(columns, pulls, 300, 16);
    assert.equal(centre(tops, columns[0][0]), centre(tops, columns[1][0]));
    assert.equal(centre(tops, columns[1][0]), centre(tops, columns[2][0]));
  });

  it("moves the outer columns too, not only the middle", () => {
    // A tall left column forces the canvas height; the single right box should end up level with its host, not centred.
    const left = [block("h1"), block("h2"), block("h3"), block("h4")];
    const right = [block("d")];
    const pulls = new Map([["h1", ["d"]], ["d", ["h1"]]]);
    const tops = placeColumns([left, right], pulls, 400, 16);
    assert.equal(centre(tops, right[0]), centre(tops, left[0]));
  });

  it("never reorders a column or lets boxes touch", () => {
    const column = [block("a"), block("b"), block("c")];
    const other = [block("x")];
    const pulls = new Map([["a", ["x"]], ["b", ["x"]], ["c", ["x"]], ["x", ["a", "b", "c"]]]);
    const tops = placeColumns([column, other], pulls, 400, 16);
    const [a, b, c] = column.map((blk) => tops.get(blk.id) as number);
    assert.ok(a + 40 + 16 <= b && b + 40 + 16 <= c);
  });

  it("moves the rows of a panel together", () => {
    const panel: PlaceBlock = { id: "p", height: 200, nodes: [{ id: "r1", offset: 50 }, { id: "r2", offset: 150 }] };
    const target = [block("t")];
    const tops = placeColumns([[panel], target], new Map([["r1", ["t"]], ["t", ["r1"]]]), 500, 16);
    const top = tops.get("p") as number;
    assert.equal(top + 50, centre(tops, target[0]));
  });

  it("keeps a box that nothing connects to where it started", () => {
    const columns = [[block("a"), block("lonely")]];
    const before = placeColumns(columns, new Map(), 300, 16);
    const after = placeColumns(columns, new Map(), 300, 16, 5);
    assert.deepEqual([...before], [...after]);
  });
});
