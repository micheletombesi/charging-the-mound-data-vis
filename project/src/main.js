import { createAnalysis, updateAnalysis } from "./analysis/analysisModel.js";
import { loadDataset } from "./data/loader.js";
import { validateDataset } from "./data/validation.js";
import { buildIndexes, canonicalPair } from "./data/indexes.js";
import { createDetailsView } from "./views/details.js";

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
        // Temporary summaries until the other views are integrated.
        d3.select("#network-container").text(`${overview.graph.nodes.length} teams · ${overview.graph.edges.length} documented pairs`);
        d3.select("#timeline-container").text(`${data.minYear}–${data.maxYear} · ${data.Y} annual groups`);
        createDetailsView(document.querySelector("#details-container"), { data, domains }).render(overview);
    } catch (error) {
        console.error("Initialization failed:", error);
        document.querySelector("#network-container").textContent = `Initialization failed: ${error.message}`;
    }
}

initializeApp();
