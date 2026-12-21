import { createAnalysis, updateAnalysis, initialState } from "../analysis/analysisModel.js";

export function createAnalysisStore(data) { // crea il modello iniziale
    const { overview, domains } = createAnalysis(data);
    let current = overview;
    const listeners = new Set();

    function update(patch) {
        const next = updateAnalysis(data, { ...current.state, ...patch }, current);
        if (next === current) return;

        current = next;
        for (const listener of listeners) listener(next);
    }

    return {
        domains,
        overview,
        setPeriod(temporal) { update({ temporal }); },  // cambia il periodo
        setRelation(relational) { update({ relational }); },    // cambia il focus
        clearFocus() { update({ relational: { type: "all" } }); },
        reset() { update(initialState(data)); },    // ripristina l'intero archivio senza focus
        subscribe(listener) {   // consegna il modello corrente alle tre viste
            listener(current);
            listeners.add(listener);
            return () => listeners.delete(listener);
        }
    };
}
