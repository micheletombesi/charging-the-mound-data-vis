import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import { buildIndexes, canonicalPair } from "../src/data/indexes.js";
import { measureNetworkGeometry, refineNetworkLayout } from "../src/layout/refineNetworkLayout.js";
import { createAnalysisStore } from "../src/state/store.js";
import { networkMarks, networkScales, orientNetworkHorizontally } from "../src/views/network.js";
import { getAnnualSegments } from "../src/views/timeline.js";

const data = buildIndexes(JSON.parse(readFileSync(new URL("../public/data/events_1.json", import.meta.url))));
const teams = data.teamRegistry;

test("horizontal orientation preserves distances between nodes", () => {
    const diagonal = new Map([
        ["a", { x: 1, y: 1 }], ["b", { x: 3, y: 3 }], ["c", { x: 6, y: 6 }]
    ]);
    const horizontal = orientNetworkHorizontally(diagonal);
    for (const [id, point] of horizontal) {
        assert.ok(Math.abs(point.y - horizontal.get("a").y) < 1e-10);
        for (const [otherId, other] of horizontal) {
            const a = diagonal.get(id), b = diagonal.get(otherId);
            assert.ok(Math.abs(Math.hypot(a.x - b.x, a.y - b.y) -
                Math.hypot(point.x - other.x, point.y - other.y)) < 1e-10);
        }
    }
});

test("layout refinement reduces a crossing without introducing node overlaps", () => {
    const graph = {
        nodes: ["a", "b", "c", "d"].map(teamId => ({ teamId, weightedDegree: 1 })),
        edges: [{ source: "a", target: "c", weight: 1 }, { source: "b", target: "d", weight: 1 }]
    };
    const input = new Map([
        ["a", { x: 0, y: 0 }], ["b", { x: 20, y: 0 }],
        ["c", { x: 20, y: 20 }], ["d", { x: 0, y: 20 }]
    ]);
    const scales = { radius: () => 1, thickness: () => 1 };
    const original = structuredClone(input);
    const before = measureNetworkGeometry(graph, input, scales);
    assert.deepEqual(before, { nodeOverlaps: 0, crossings: 1, nodeEdgeOverlaps: 0, edgeOverlaps: 0 });

    const limit = 48;
    const refined = refineNetworkLayout(graph, input, scales, limit);
    assert.deepEqual(measureNetworkGeometry(graph, refined, scales),
        { nodeOverlaps: 0, crossings: 0, nodeEdgeOverlaps: 0, edgeOverlaps: 0 });
    assert.deepEqual(input, original);
    assert.deepEqual(refineNetworkLayout(graph, input, scales, limit), refined);
    for (const [id, point] of refined) {
        const old = input.get(id);
        assert.ok(Math.hypot(point.x - old.x, point.y - old.y) <= limit);
    }

    // Incident edges are excluded from both crossing and node–edge checks.
    const incident = { ...graph, edges: [...graph.edges, { source: "a", target: "b", weight: 1 }] };
    assert.deepEqual(measureNetworkGeometry(incident, input, scales), before);
});

test("layout refinement separates overlapping strokes, including edges from the same node", () => {
    const graph = {
        nodes: ["a", "b", "c"].map(teamId => ({ teamId, weightedDegree: 1 })),
        edges: [{ source: "a", target: "b", weight: 1 }, { source: "a", target: "c", weight: 1 }]
    };
    const input = new Map([
        ["a", { x: 0, y: 0 }], ["b", { x: 70, y: 0 }], ["c", { x: 100, y: 3 }]
    ]);
    const scales = { radius: () => 1, thickness: () => 4 };
    const before = measureNetworkGeometry(graph, input, scales);
    assert.equal(before.edgeOverlaps, 1);
    assert.equal(before.crossings, 0);

    const refined = refineNetworkLayout(graph, input, scales, 48);
    assert.deepEqual(measureNetworkGeometry(graph, refined, scales),
        { nodeOverlaps: 0, crossings: 0, nodeEdgeOverlaps: 0, edgeOverlaps: 0 });
});

test("M1–M4: all three views receive the same model, with independent filters", () => {
    const store = createAnalysisStore(data);
    const views = [[], [], []];
    for (const view of views) store.subscribe(model => view.push(model));
    const current = () => views[0].at(-1);
    const base = current();
    assert.deepEqual(store.domains, { maxDegree: 29, maxEdgeWeight: 6, maxAnnualCount: 13 });
    assert.equal(base.graph.nodes.length, 31);
    assert.equal(base.graph.edges.length, 141);
    const scales = networkScales(store.domains);
    assert.equal(scales.radius(0), 0);
    assert.equal(scales.radius(store.domains.maxDegree), 23);
    assert.ok(Math.abs(scales.radius(4) / scales.radius(1) - 4 ** 0.5716) < 1e-10);
    assert.equal(scales.thickness(6), 6 * scales.thickness(1));

    // M1: peak year and tied maxima, with graph and ranking agreeing.
    store.setPeriod({ startYear: 1987, endYear: 1987 });
    assert.equal(current().contextualEvents.length, 13);
    assert.deepEqual(current().teamRanking.ranked.filter(n => n.rank === 1).map(n => n.label), ["Cubs", "Reds"]);
    assert.equal(current().teamRanking.ranked[0].weightedDegree, 4);
    const periodGraph = current().graph;
    store.setRelation({ type: "team", teamId: "cubs" });
    assert.strictEqual(current().graph, periodGraph);
    assert.equal(current().state.temporal.startYear, 1987);
    store.clearFocus();
    assert.equal(current().state.temporal.startYear, 1987);
    store.reset();

    // M2: only incident edges and their endpoints are highlighted.
    store.setRelation({ type: "team", teamId: "tigers" });
    const team = current();
    assert.equal(team.summary.interTeam, 29);
    const marks = networkMarks(team, teams);
    assert.deepEqual(team.graph.edges.filter(marks.edgeActive), team.neighborhood.incidentEdges);
    assert.ok(marks.nodes.filter(marks.nodeActive).every(n => n.teamId === "tigers" || team.neighborhood.neighbors.has(n.teamId)));
    assert.ok(team.opponentRanking.ranked.every(n => team.graph.edgeMap.get(n.pairKey).weight === n.score));
    assert.ok(marks.nodes.every(n => scales.radius(n.weightedDegree) === scales.radius(base.graph.nodeMap.get(n.teamId).weightedDegree)));

    // M3: max-frequency pair, roles, same width as the ranking score.
    store.setRelation({ type: "pair", teamA: "tigers", teamB: "indians" });
    const pair = current();
    assert.equal(pair.pairStatus.periodCount, 6);
    assert.equal(pair.roleDistribution.countAB, 5);
    assert.equal(pair.roleDistribution.countBA, 1);
    assert.equal(pair.graph.edges.filter(networkMarks(pair, teams).edgeActive).length, 1);
    const notifications = views[0].length;
    store.setRelation({ type: "pair", teamA: "indians", teamB: "tigers" });
    assert.equal(views[0].length, notifications);

    // M4: absence in a period, then absence from the entire archive.
    const emptyYear = data.minYear + data.globalDistribution.indexOf(0);
    store.setPeriod({ startYear: emptyYear, endYear: emptyYear });
    assert.deepEqual(current().pairStatus, { periodCount: 0, archiveCount: 6 });
    assert.equal(current().graph.edges.length, 0);
    assert.equal(networkMarks(current(), teams).nodes.filter(n => n.ghost).length, 2);
    assert.strictEqual(current().relationalDistribution, pair.relationalDistribution);
    const ids = [...teams.keys()];
    const missing = ids.flatMap((a, i) => ids.slice(i + 1).map(b => [a,b]))
        .find(([a,b]) => !data.pairIndex.has(canonicalPair(a,b)));
    store.setRelation({ type: "pair", teamA: missing[0], teamB: missing[1] });
    assert.deepEqual(current().pairStatus, { periodCount: 0, archiveCount: 0 });
    store.setPeriod(base.state.temporal);
    assert.equal(current().state.relational.type, "pair");
    store.reset();
    assert.deepEqual(current().state, base.state);

    store.setPeriod({ startYear: emptyYear, endYear: emptyYear });
    store.setRelation({ type: "team", teamId: "mets" });
    assert.equal(current().graph.nodeMap.has("mets"), false);
    assert.deepEqual(networkMarks(current(), teams).nodes.map(({ teamId, ghost }) => [teamId, ghost]),
        [["mets", true]]);
    assert.equal(current().state.temporal.startYear, emptyYear);

    // Special episodes are in the timeline and details, never in the graph.
    store.setPeriod({ startYear: 1966, endYear: 1966 });
    store.setRelation({ type: "team", teamId: "mets" });
    assert.equal(current().summary.otherEpisodes, 1);
    assert.equal(current().summary.total, current().summary.interTeam + 1);

    for (const [i, model] of views[0].entries()) {
        assert.strictEqual(model, views[1][i]);
        assert.strictEqual(model, views[2][i]);
        const { startYear, endYear } = model.state.temporal;
        const segments = getAnnualSegments(data, model);
        assert.ok(segments.every(s => s.contextual + s.other === s.total));
        const inPeriod = segments.filter(s => s.year >= startYear && s.year <= endYear);
        assert.equal(inPeriod.reduce((sum, s) => sum + (model.state.relational.type === "all" ? s.total : s.contextual), 0), model.contextualEvents.length);
        assert.ok(model.teamRanking.ranked.every(n => model.graph.nodeMap.get(n.teamId).weightedDegree === n.score));
        assert.ok(model.relationRanking.ranked.every(e => model.graph.edgeMap.get(e.pairKey).weight === e.score));
    }
});
