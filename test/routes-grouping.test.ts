import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { groupParamFor, groupingFor } from "../web/src/lib/routes-grouping.js";
import { parseParams } from "../web/src/lib/router.js";

describe("routes grouping", () => {
  it("opens the graph on wide screens and the table on phones", () => {
    assert.equal(groupingFor(undefined, false), "graph");
    assert.equal(groupingFor(undefined, true), "site");
  });

  it("lets an explicit choice win on either screen", () => {
    assert.equal(groupingFor("graph", true), "graph");
    assert.equal(groupingFor("table", true), "site");
    assert.equal(groupingFor("table", false), "site");
    assert.equal(groupingFor("graph", false), "graph");
  });

  it("opens the graph for a link to a node, unless the table was chosen", () => {
    assert.equal(groupingFor(undefined, true, true), "graph");
    assert.equal(groupingFor("table", true, true), "site");
  });

  it("stores only what differs from the default of the screen", () => {
    assert.equal(groupParamFor("graph", false), undefined);
    assert.equal(groupParamFor("site", false), "table");
    assert.equal(groupParamFor("site", true), undefined);
    assert.equal(groupParamFor("graph", true), "graph");
  });

  it("reads the graph choice from a link", () => {
    assert.deepEqual(parseParams("?group=graph", "routes"), { group: "graph" });
  });
});
