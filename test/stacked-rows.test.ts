import assert from "node:assert/strict";
import { test } from "node:test";
import { isStacked, presentLines, STACKED_QUERY } from "../web/src/lib/stacked-rows.js";

test("rows stack under 1024px and not from 1024px up", () => {
  assert.equal(isStacked(390), true);
  assert.equal(isStacked(767), true);
  assert.equal(isStacked(768), true);
  assert.equal(isStacked(1023), true);
  assert.equal(isStacked(1024), false);
  assert.equal(STACKED_QUERY, "(max-width: 1023px)");
});

test("presentLines drops empty lines but keeps 0", () => {
  assert.deepEqual(presentLines(["a", null, undefined, false, "", 0, "b"]), ["a", 0, "b"]);
});
