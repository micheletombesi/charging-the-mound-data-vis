import { createAnalysis, updateAnalysis } from "./analysis/analysisModel.js";
import { loadDataset } from "./data/loader.js";
import { validateDataset } from "./data/validation.js";
import { buildIndexes } from "./data/indexes.js";
import { createTimelineView } from "./views/timeline.js";

async function initializeApp() {
    try {
        const d3 = globalThis.d3;
        if (!d3) throw new Error("D3.js could not be loaded.");

        const dataset = await loadDataset();
        const { warnings } = validateDataset(dataset);
        warnings.forEach(message => console.warn(message));

        const data = buildIndexes(dataset);
        const { overview, domains } = createAnalysis(data);
        let current = overview;
        const timeline = createTimelineView(document.querySelector("#timeline-container"), {
            data,
            domains,
            onPeriodChange(temporal) {
                const next = updateAnalysis(data, { ...current.state, temporal }, current);
                if (next === current) return;
                current = next;
                render();
            }
        });

        function render() {
            timeline.render(current);
            // Temporary summaries until the Network View and Details Panel are integrated.
            d3.select("#network-container").text(`${current.graph.nodes.length} teams · ${current.graph.edges.length} documented pairs`);
            d3.select("#details-container").text(`${current.periodSummary.total} documented episodes · ${current.periodSummary.interTeam} inter-team`);
        }

        render();
    } catch (error) {
        console.error("Initialization failed:", error);
        document.querySelector("#network-container").textContent = `Initialization failed: ${error.message}`;
    }
}

initializeApp();
