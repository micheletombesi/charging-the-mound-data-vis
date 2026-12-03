import { createAnalysis, updateAnalysis } from "../analysis/analysisModel.js";

export function createAnalysisStore(data) {
    const { overview, domains } = createAnalysis(data);
    let current = overview;
    const listeners = new Set();

    return {
        domains,
        setPeriod(temporal) {
            const next = updateAnalysis(data, { ...current.state, temporal }, current);
            if (next === current) return;

            current = next;
            for (const listener of listeners) listener(next);
        },
        subscribe(listener) {
            listener(current);
            listeners.add(listener);
            return () => listeners.delete(listener);
        }
    };
}
