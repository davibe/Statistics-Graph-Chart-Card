import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import { runInNewContext } from "node:vm";

const source = readFileSync(new URL("../statistics-graph-chart-card.js", import.meta.url), "utf8");
const Card = runInNewContext(source.replaceAll("import.meta.url", "undefined") + "\nStatisticsGraphChartCard", {
  window: {}, HTMLElement: class {}, customElements: { get() {}, define() {} },
});

for (const ready of [false, true]) {
  test(ready ? "resume fresh history without reloading" : "retry incomplete history on return to foreground", () => {
    const calls = [];
    const card = Object.assign(Object.create(Card.prototype), {
      _config: {}, _baselineReady: ready, _lastUpdateDoneTs: Date.now(),
      _wasVisible: false, _ioVisible: true,
      _setupTimers() {},
      _scheduleUpdate() { calls.push("reload"); },
      _slideWindow() { calls.push("slide"); },
    });
    card._onVisChange();
    card._onVisChange();
    assert.deepEqual(calls, [ready ? "slide" : "reload"]);
  });
}
