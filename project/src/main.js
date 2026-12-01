import { createVisualScales } from "./config/visualization.js";
import { computeReferenceLayout } from "./layout/forceLayout.js";
import { createPositions } from "./layout/positions.js";
import { createNetworkView } from "./views/network.js";
import { createAnalysis, updateAnalysis } from "./analysis/analysisModel.js";
import { loadDataset } from "./data/loader.js";
import { validateDataset } from "./data/validation.js";
import { buildIndexes, canonicalPair } from "./data/indexes.js";

async function initializeApp() {
    try {
        const d3 = globalThis.d3;
        if (!d3) throw new Error("D3.js could not be loaded.");

        const dataset = await loadDataset();
        const { warnings } = validateDataset(dataset);
        warnings.forEach(message => console.warn(message));

        const data = buildIndexes(dataset);
        const sumLengths = groups => [...groups].reduce((s, g) => s + g.length, 0);
        const interTeam = data.events.filter(e => e.isInterTeam).length;
        const expectedTeamRefs = data.events.reduce((s, e) =>
            s + new Set([e.chargerTeamId, e.pitcherTeamId].filter(id => id !== null)).size, 0);

        const checks = {
            "Year index": sumLengths(data.yearIndex) === data.events.length,
            "Global distribution": data.globalDistribution.reduce((a, b) => a + b, 0) === data.events.length,
            "Team index": sumLengths(data.teamIndex.values()) === expectedTeamRefs,
            "Pair index": sumLengths(data.pairIndex.values()) === interTeam,
            "Canonical pair": canonicalPair("indians", "tigers") === canonicalPair("tigers", "indians")
        };
        console.table(checks);
        if (!Object.values(checks).every(Boolean)) throw new Error("Index consistency check failed.");

        console.table({
            events: data.events.length,
            interTeam,
            otherEvents: data.events.length - interTeam,
            teams: data.teamRegistry.size,
            pairs: data.pairIndex.size,
            minYear: data.minYear,
            maxYear: data.maxYear,
            annualGroups: data.Y,
            yearReferences: sumLengths(data.yearIndex),
            teamReferences: sumLengths(data.teamIndex.values()),
            pairReferences: sumLengths(data.pairIndex.values())
        });
        console.log("Data Layer:", data);
        console.log("Data Layer initialized successfully.");

        const { overview, domains } = createAnalysis(data);
        const example = updateAnalysis(data, {
            temporal: {startYear: data.minYear, endYear: data.maxYear},
            relational: {type: "pair", teamA: "indians", teamB: "tigers"}
        }, overview);
        console.log("Analysis model:", overview);
        console.table(domains);
        console.table(overview.teamRanking.compact);
        console.table(example.roleDistribution);
        console.log("Analysis Layer initialized successfully.");
        // Temporary diagnostics until the actual views are implemented.
        const scales = createVisualScales(domains);
        const layout = computeReferenceLayout(overview.graph, scales);
        const positions = createPositions(layout.positions);
        console.table({layoutTicks: layout.ticks, layoutMs: layout.elapsedMs, positions: layout.positions.size});
        let current = overview;
        const select = relational => {
            current = updateAnalysis(data, {...current.state, relational}, current);
            network.render(current);
            console.log("Local network focus:", current.state.relational);
        };
        const network = createNetworkView(document.querySelector("#network-container"), {
            positions, scales, teamRegistry: data.teamRegistry,
            onSelect: select, onClear: () => select({type:"all"})
        });
        network.render(current);
        console.log("Network View initialized successfully.");
        d3.select("#timeline-container").text(`${data.minYear}–${data.maxYear} · ${data.Y} annual groups`);
        d3.select("#details-container").text(`${overview.summary.total} documented episodes · ${overview.summary.interTeam} inter-team`);
    } catch (error) {
        console.error("Initialization failed:", error);
        document.querySelector("#network-container").textContent = `Initialization failed: ${error.message}`;
    }
}

initializeApp();
