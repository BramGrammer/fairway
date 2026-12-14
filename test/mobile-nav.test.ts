import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { MORE_PAGES, TAB_PAGES, currentTab, morePages } from "../web/src/lib/mobile-nav.js";
import { PAGES, buildUrl, parseParams } from "../web/src/lib/router.js";

describe("mobile navigation", () => {
  it("marks a page with a tab as its own tab", () => {
    for (const page of TAB_PAGES) assert.equal(currentTab(page), page);
  });

  it("marks More for the pages that live under it", () => {
    assert.equal(currentTab("reviews"), "more");
    assert.equal(currentTab("logs"), "more");
  });

  it("covers every page exactly once, tabs and More together", () => {
    assert.deepEqual([...TAB_PAGES, ...MORE_PAGES].sort(), [...PAGES].sort());
  });

  it("leaves Reviews out of More while they are not offered", () => {
    assert.deepEqual(morePages(true), ["reviews", "logs"]);
    assert.deepEqual(morePages(false), ["logs"]);
  });

  it("keeps the open More sheet in the URL, so Back closes it, on every page", () => {
    for (const page of PAGES) {
      assert.equal(buildUrl(page, { more: "open" }), `/${page}?more=open`);
      assert.deepEqual(parseParams("?more=open", page), { more: "open" });
    }
    assert.deepEqual(parseParams("?more=x", "editor"), {});
  });
});
