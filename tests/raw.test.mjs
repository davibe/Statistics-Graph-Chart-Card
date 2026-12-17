import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { runInNewContext } from "node:vm";

const source = readFileSync(new URL("../statistics-graph-chart-card.js", import.meta.url), "utf8");
const Card = runInNewContext(source.replaceAll("import.meta.url", "undefined") + "\nStatisticsGraphChartCard", {
  window: {}, HTMLElement: class {}, customElements: { get() {}, define() {} },
});

test("raw timeline skips thinning regardless of width and returns to normal for Hour", () => {
  const card = Object.create(Card.prototype);
  card._config = { chart_mode: "timeline", group_by: "hour" };
  card._entities = [{ graph_type: "line" }];
  card._baseQuery = { gby: "hour", autoScale: true };
  card.offsetWidth = 250;
  card._overrideGroupBy = "raw";
  card._applyQueryOverrides(card._config);
  assert.equal(card._config.group_by, "raw");
  assert.equal(card._config.auto_scale_points, false);
  assert.equal(card._thinAt(), Infinity);
  card._overrideGroupBy = null;
  card._applyQueryOverrides(card._config);
  assert.equal(card._thinAt(), 500);
  assert.equal(card._config.auto_scale_points, true);
});
