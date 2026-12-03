import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import { buildIndexes } from "../src/data/indexes.js";
import { createAnalysisStore } from "../src/state/store.js";
import { getBrushedPeriod } from "../src/views/timeline.js";

test("period selection publishes one consistent model to both views", () => {
    const dataset = JSON.parse(readFileSync(new URL("../public/data/events_1.json", import.meta.url)));
    const data = buildIndexes(dataset);
    const store = createAnalysisStore(data);
    const timeline = [];
    const details = [];
    store.subscribe(model => timeline.push(model));
    store.subscribe(model => details.push(model));

    const peak = getBrushedPeriod(1987.25, 1987.75, data.minYear, data.maxYear);
    store.setPeriod(peak);
    store.setPeriod({ ...peak });
    const emptyYear = data.minYear + data.globalDistribution.indexOf(0);
    store.setPeriod(getBrushedPeriod(emptyYear, emptyYear + 1, data.minYear, data.maxYear));
    store.setPeriod({ startYear: data.minYear, endYear: data.maxYear });

    assert.equal(timeline.length, 4);
    assert.equal(details.length, timeline.length);
    assert.deepEqual(details.map(model => model.contextualEvents.length), [267, 13, 0, 267]);
    for (const [index, model] of timeline.entries()) {
        assert.strictEqual(model, details[index]);
        const { startYear, endYear } = model.state.temporal;
        const selectedYears = model.relationalDistribution.slice(startYear - data.minYear, endYear - data.minYear + 1);
        assert.equal(selectedYears.reduce((total, count) => total + count, 0), model.contextualEvents.length);
    }
});
