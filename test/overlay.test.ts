import assert from "node:assert/strict"
import { test } from "node:test"
import { OVERLAY_KEY, overlayBox, ownsEntry } from "../web/src/lib/overlay.js"

test("the overlay follows the visual viewport, so it sits above the keyboard", () => {
  assert.deepEqual(overlayBox({ height: 410.4, offsetTop: 0, scale: 1 }), { height: 410, top: 0 })
  assert.deepEqual(overlayBox({ height: 410, offsetTop: 96.2, scale: 1 }), { height: 410, top: 96 })
})

test("without a visual viewport, or while pinch-zoomed, the CSS dvh height is used", () => {
  assert.equal(overlayBox(null), null)
  assert.equal(overlayBox({ height: 300, offsetTop: 10, scale: 2 }), null)
})

test("an overlay recognises only its own history entry", () => {
  assert.equal(ownsEntry({ [OVERLAY_KEY]: "a" }, "a"), true)
  assert.equal(ownsEntry({ [OVERLAY_KEY]: "a" }, "b"), false)
  assert.equal(ownsEntry(null, "a"), false)
  assert.equal(ownsEntry("a", "a"), false)
})
