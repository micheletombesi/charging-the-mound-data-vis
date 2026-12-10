import { buildIndexes } from "./data/indexes.js";
import { loadDataset } from "./data/loader.js";
import { validateDataset } from "./data/validation.js";
import { createAnalysisStore } from "./state/store.js";
import { createDetailsView } from "./views/details.js";
import { createNetworkView } from "./views/network.js";
import { createTimelineView } from "./views/timeline.js";

async function initializeApp() {
    const networkContainer = document.querySelector("#network-container");
    try {
        if (!globalThis.d3) throw new Error("D3.js could not be loaded.");

        const dataset = await loadDataset();
        const { warnings } = validateDataset(dataset);
        warnings.forEach(message => console.warn(message));

        const data = buildIndexes(dataset);
        const store = createAnalysisStore(data);
        const { domains } = store;
        const timeline = createTimelineView(document.querySelector("#timeline-container"), {
            data,
            domains,
            onPeriodChange: store.setPeriod
        });
        const details = createDetailsView(document.querySelector("#details-container"), {
            data, domains, onRelationChange: store.setRelation
        });
        const network = createNetworkView(networkContainer, { data, domains, overview: store.overview, store });

        store.subscribe(model => {
            timeline.render(model);
            details.render(model);
            network.render(model);
        });
    } catch (error) {
        console.error("Initialization failed:", error);
        networkContainer.textContent = `Initialization failed: ${error.message}`;
    }
}

initializeApp();
