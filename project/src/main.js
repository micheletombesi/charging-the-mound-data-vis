import { buildIndexes } from "./data/indexes.js";
import { loadDataset } from "./data/loader.js";
import { createAnalysisStore } from "./state/store.js";
import { createDetailsView } from "./views/details.js";
import { createNetworkView } from "./views/network.js";
import { createTimelineView } from "./views/timeline.js";

function enableTimelineResize() {
    const dashboard = document.querySelector("#dashboard");
    const network = document.querySelector("#network-view");
    const timeline = document.querySelector("#timeline-view");
    const divider = document.querySelector("#timeline-divider");
    let drag;

    function limits() {
        const style = getComputedStyle(dashboard);
        const min = parseFloat(style.getPropertyValue("--timeline-min-height"));
        const networkMin = parseFloat(style.getPropertyValue("--network-min-height"));
        return { min, max: Math.max(min, timeline.offsetHeight + network.offsetHeight - networkMin) };
    }

    function resize(height) {
        const { min, max } = limits();
        dashboard.style.setProperty("--timeline-height", `${Math.max(min, Math.min(height, max))}px`);
    }

    divider.addEventListener("pointerdown", event => {
        if (event.button !== 0 || drag) return;
        divider.setPointerCapture(event.pointerId);
        drag = { id: event.pointerId, y: event.clientY, height: timeline.offsetHeight };
    });
    divider.addEventListener("pointermove", event => {
        if (event.pointerId === drag?.id) resize(drag.height + drag.y - event.clientY);
    });
    divider.addEventListener("lostpointercapture", () => { drag = null; });

    divider.addEventListener("keydown", event => {
        if (event.key !== "ArrowUp" && event.key !== "ArrowDown") return;
        event.preventDefault();
        resize(timeline.offsetHeight + (event.key === "ArrowUp" ? 16 : -16));
    });

    const observer = new ResizeObserver(() => {
        if (!divider.offsetHeight) return;
        const { min, max } = limits();
        divider.setAttribute("aria-valuemin", min);
        divider.setAttribute("aria-valuemax", max);
        divider.setAttribute("aria-valuenow", timeline.offsetHeight);
        divider.setAttribute("aria-valuetext", `${timeline.offsetHeight} pixels`);
    });
    observer.observe(timeline);
    observer.observe(network);
}

async function initializeApp() {
    const networkContainer = document.querySelector("#network-container");
    try {
        if (!globalThis.d3) throw new Error("D3.js could not be loaded.");

        const dataset = await loadDataset();    // caricamento dataset tramite d3
        const data = buildIndexes(dataset); // costruzione indici
        const store = createAnalysisStore(data);    // creazione store -> tiene traccia di ciò che utente ha selezionato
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

        store.subscribe(model => {  // quando lo store ha un modello aggiornato lo passa a tutte e tre le viste
            timeline.render(model); // qui modello viene renderizzato per ciascuno
            details.render(model);
            network.render(model);
        });
    } catch (error) {
        console.error("Initialization failed:", error);
        networkContainer.textContent = `Initialization failed: ${error.message}`;
    }
}

enableTimelineResize();
initializeApp();
