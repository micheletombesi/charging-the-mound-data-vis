import { createAnalysis, updateAnalysis, initialState } from "../analysis/analysisModel.js";

export function createAnalysisStore(data) {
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
        setPeriod(temporal) { update({ temporal }); },
        setRelation(relational) { update({ relational }); },
        clearFocus() { update({ relational: { type: "all" } }); },
        reset() { update(initialState(data)); },
        subscribe(listener) {
            listener(current);
            listeners.add(listener);
            return () => listeners.delete(listener);
        }
    };
}
