import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { MARGIN, clampView, fitScale, fitView, minScale, panView, pinchView, zoomAt } from "../web/src/lib/graph-view.js";

const close = (a: number, b: number) => assert.ok(Math.abs(a - b) < 1e-9, `${a} is not ${b}`);

describe("fitScale", () => {
  it("fits both sides on a wide viewport, never below 0.4", () => {
    close(fitScale({ width: 1000, height: 600 }, { width: 1200, height: 400 }), 976 / 1200);
    close(fitScale({ width: 1000, height: 600 }, { width: 3000, height: 2000 }), 0.4);
    close(fitScale({ width: 1000, height: 600 }, { width: 100, height: 100 }), 1.2);
  });

  it("fits the width on a phone, however small that is", () => {
    const k = fitScale({ width: 390, height: 500 }, { width: 1300, height: 1500 });
    close(k, (390 - MARGIN) / 1300);
    assert.ok(k < 0.4);
  });
});

describe("fitView", () => {
  it("centres small content and starts large content at the top left", () => {
    const small = fitView({ width: 1000, height: 600 }, { width: 400, height: 200 });
    assert.equal(small.k, 1.2);
    close(small.x, (1000 - 480) / 2);
    const phone = fitView({ width: 390, height: 400 }, { width: 1300, height: 1500 });
    // The width fits with half the margin on each side; the height runs past the bottom.
    close(phone.x, MARGIN / 2);
    assert.equal(phone.y, 0);
  });

  it("lets a phone zoom out to the fit", () => {
    const box = { width: 360, height: 500 };
    const content = { width: 2000, height: 1500 };
    assert.equal(minScale(box, content), fitScale(box, content));
    assert.equal(minScale({ width: 1000, height: 600 }, content), 0.25);
  });
});

describe("zoomAt", () => {
  it("keeps the point under the cursor in place", () => {
    const v = zoomAt({ x: 10, y: 20, k: 1 }, 2, 110, 120);
    close((110 - v.x) / v.k, (110 - 10) / 1);
    close((120 - v.y) / v.k, (120 - 20) / 1);
  });

  it("stays between the limits", () => {
    assert.equal(zoomAt({ x: 0, y: 0, k: 1 }, 99, 0, 0).k, 2.5);
    assert.equal(zoomAt({ x: 0, y: 0, k: 1 }, 0.01, 0, 0).k, 0.25);
    assert.equal(zoomAt({ x: 0, y: 0, k: 1 }, 0.01, 0, 0, 0.1).k, 0.1);
  });
});

describe("panView", () => {
  it("moves by the finger's distance", () => {
    assert.deepEqual(panView({ x: 5, y: 6, k: 2 }, 10, -3), { x: 15, y: 3, k: 2 });
  });
});

describe("pinchView", () => {
  const start = { x: 40, y: 10, k: 1 };

  it("scales by the ratio of the finger distances", () => {
    const v = pinchView(start, { x: 100, y: 100 }, { x: 200, y: 100 }, { x: 50, y: 100 }, { x: 250, y: 100 });
    close(v.k, 2);
  });

  it("keeps the content between the fingers between them", () => {
    const a0 = { x: 100, y: 100 };
    const b0 = { x: 200, y: 140 };
    const a1 = { x: 80, y: 90 };
    const b1 = { x: 260, y: 150 };
    const v = pinchView(start, a0, b0, a1, b1);
    // The content point under the first midpoint is under the second midpoint afterwards.
    const anchor = { x: (150 - start.x) / start.k, y: (120 - start.y) / start.k };
    close(v.x + anchor.x * v.k, 170);
    close(v.y + anchor.y * v.k, 120);
  });

  it("drags the content along when the fingers move together", () => {
    const v = pinchView(start, { x: 100, y: 100 }, { x: 200, y: 100 }, { x: 130, y: 120 }, { x: 230, y: 120 });
    assert.deepEqual(v, { k: 1, x: 70, y: 30 });
  });

  it("respects the scale limits and ignores fingers on the same spot", () => {
    assert.equal(pinchView(start, { x: 0, y: 0 }, { x: 10, y: 0 }, { x: 0, y: 0 }, { x: 1000, y: 0 }).k, 2.5);
    assert.equal(pinchView(start, { x: 0, y: 0 }, { x: 100, y: 0 }, { x: 0, y: 0 }, { x: 1, y: 0 }).k, 0.25);
    assert.equal(pinchView(start, { x: 5, y: 5 }, { x: 5, y: 5 }, { x: 0, y: 0 }, { x: 90, y: 0 }).k, 1);
  });
});

describe("clampView", () => {
  const box = { width: 400, height: 600 };
  const content = { width: 1000, height: 1000 };

  it("leaves a view that shows the content alone", () => {
    const v = { x: -200, y: -100, k: 0.5 };
    assert.deepEqual(clampView(v, box, content), v);
  });

  it("stops the content leaving the viewport", () => {
    const far = clampView({ x: -9000, y: 9000, k: 0.5 }, box, content);
    assert.equal(far.x, 48 - 500);
    assert.equal(far.y, 600 - 48);
    const other = clampView({ x: 9000, y: -9000, k: 0.5 }, box, content);
    assert.equal(other.x, 400 - 48);
    assert.equal(other.y, 48 - 500);
  });
});
