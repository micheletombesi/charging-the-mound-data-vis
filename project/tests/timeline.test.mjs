import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import { createAnalysis, updateAnalysis } from "../src/analysis/analysisModel.js";
import { buildIndexes } from "../src/data/indexes.js";
import { getAnnualSegments, getBrushedPeriod } from "../src/views/timeline.js";

test("annual brush includes partial years and excludes the next year at a boundary", () => {
    const period = (left, right) => getBrushedPeriod(left, right, 1950, 2026);
    assert.deepEqual(period(1980.5, 1987.5), { startYear: 1980, endYear: 1987 });
    assert.deepEqual(period(1980 - 1e-12, 1988 + 1e-12), { startYear: 1980, endYear: 1987 });
    assert.deepEqual(period(1951, 1952), { startYear: 1951, endYear: 1951 });
    assert.deepEqual(period(1987.5, 1987.5), { startYear: 1987, endYear: 1987 });
    assert.deepEqual(period(1950, 2027), { startYear: 1950, endYear: 2026 });
    assert.deepEqual(period(2027, 2027), { startYear: 2026, endYear: 2026 });
});

test("annual segments preserve global totals and keep focus outside the brushed period", () => {
    const dataset = JSON.parse(readFileSync(new URL("../public/data/events_1.json", import.meta.url)));
    const data = buildIndexes(dataset);
    const { overview, domains } = createAnalysis(data);
    const global = getAnnualSegments(data, overview);
    assert.equal(global.length, data.Y);
    assert.equal(Math.max(...global.map(segment => segment.total)), domains.maxAnnualCount);
    assert.ok(global.every(segment => segment.contextual === 0 && segment.other === segment.total));

    const relations = [
        { type: "team", teamId: "mets" },
        { type: "pair", teamA: "indians", teamB: "tigers" }
    ];
    const emptyYear = global.find(segment => segment.total === 0).year;
    const emptyPeriod = getBrushedPeriod(emptyYear, emptyYear + 1, data.minYear, data.maxYear);
    for (const relational of relations) {
        const focused = updateAnalysis(data, { ...overview.state, relational }, overview);
        const segments = getAnnualSegments(data, focused);
        assert.ok(segments.every(segment => segment.contextual + segment.other === segment.total));
        assert.ok(segments.some(segment => segment.contextual > 0));
        const restricted = updateAnalysis(data, { ...focused.state, temporal: emptyPeriod }, focused);
        assert.equal(restricted.contextualEvents.length, 0);
        assert.deepEqual(getAnnualSegments(data, restricted), segments);
        const cleared = updateAnalysis(data, { ...restricted.state, temporal: overview.state.temporal }, restricted);
        assert.deepEqual(cleared.state.relational, focused.state.relational);
        assert.deepEqual(cleared.contextualEvents, focused.contextualEvents);
    }

    for (const [teamId, year] of [["mets", 1966], ["cubs", 1995]]) {
        const team = updateAnalysis(data, { ...overview.state, relational: { type: "team", teamId } }, overview);
        const annualEvents = team.contextualEvents.filter(event => event.year === year);
        const { contextual } = getAnnualSegments(data, team)[year - data.minYear];
        assert.ok(annualEvents.some(event => !event.isInterTeam));
        assert.equal(contextual, annualEvents.length);
        assert.ok(contextual > annualEvents.filter(event => event.isInterTeam).length);
    }
});
