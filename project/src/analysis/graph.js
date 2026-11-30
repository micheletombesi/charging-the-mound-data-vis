// A2–A3 — Aggregate edges first, then derive nodes and adjacency.
export function buildWeightedGraph(events, teamRegistry) {
    const edgeMap = new Map(), nodeMap = new Map(), adjacencyIndex = new Map();
    for (const event of events) {
        if (!event.isInterTeam) continue;
        const key = event.pairKey;
        if (!edgeMap.has(key)) {
            const [source, target] = JSON.parse(key);
            edgeMap.set(key, {pairKey: key, source, target, weight: 0,
                label: `${teamRegistry.get(source).label} – ${teamRegistry.get(target).label}`});
        }
        edgeMap.get(key).weight++;
    }
    for (const edge of edgeMap.values()) {
        for (const id of [edge.source, edge.target]) {
            if (!nodeMap.has(id)) {
                nodeMap.set(id, {teamId: id, label: teamRegistry.get(id).label, weightedDegree: 0});
                adjacencyIndex.set(id, []);
            }
            nodeMap.get(id).weightedDegree += edge.weight;
            adjacencyIndex.get(id).push(edge);
        }
    }
    return {nodes: [...nodeMap.values()], edges: [...edgeMap.values()], nodeMap, edgeMap, adjacencyIndex};
}
// A4 — Only incident edges, never edges between neighbors.
export function getNeighborhood(teamId, adjacencyIndex) {
    const incidentEdges = adjacencyIndex.get(teamId) ?? [];
    const neighbors = new Set(incidentEdges.map(e => e.source === teamId ? e.target : e.source));
    return {neighbors, incidentEdges};
}
