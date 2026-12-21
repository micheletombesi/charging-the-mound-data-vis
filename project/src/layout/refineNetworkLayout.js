// The sign tells which side of the line from a to b the point lies on.
// Zero means the point lies on the line.
function orientation(a, b, point) {
    return (b.x - a.x) * (point.y - a.y) - (b.y - a.y) * (point.x - a.x);
}

// Two edges cross in their interiors if the endpoints of each edge
// lie on opposite sides of the line through the other edge.
function intersects({ a, b }, { a: c, b: d }) {
    return orientation(a, b, c) * orientation(a, b, d) < 0 &&
        orientation(c, d, a) * orientation(c, d, b) < 0;
}

// Estimate how far two nearly parallel edges overlap, accounting for their widths.
// Skip the parts hidden by the endpoint circles to measure where the strokes
// can look like a single line.
function sharedStrokeLength({ a, b, halfWidth }, { a: c, b: d, halfWidth: otherHalfWidth }) {
    const dx = b.x - a.x, dy = b.y - a.y;
    const ex = d.x - c.x, ey = d.y - c.y;
    const length = Math.hypot(dx, dy), otherLength = Math.hypot(ex, ey);
    if (length <= a.radius + b.radius || otherLength <= c.radius + d.radius ||
        Math.abs(dx * ey - dy * ex) > 0.21 * length * otherLength) return 0;

    const ux = dx / length, uy = dy / length;
    const vx = ex / otherLength, vy = ey / otherLength;
    const startX = c.x + vx * c.radius - a.x, startY = c.y + vy * c.radius - a.y;
    const endX = d.x - vx * d.radius - a.x, endY = d.y - vy * d.radius - a.y;
    const projectedStart = startX * ux + startY * uy;
    const projectedEnd = endX * ux + endY * uy;
    let left = Math.max(a.radius, Math.min(projectedStart, projectedEnd));
    let right = Math.min(length - b.radius, Math.max(projectedStart, projectedEnd));
    if (left >= right) return 0;

    const offset = startY * ux - startX * uy;
    const slope = (vx * -uy + vy * ux) / (vx * ux + vy * uy);
    const clearance = halfWidth + otherHalfWidth;
    if (Math.abs(slope) < 1e-10) return Math.abs(offset) < clearance ? right - left : 0;
    const firstContact = projectedStart + (-clearance - offset) / slope;
    const lastContact = projectedStart + (clearance - offset) / slope;
    left = Math.max(left, Math.min(firstContact, lastContact));
    right = Math.min(right, Math.max(firstContact, lastContact));
    return Math.max(0, right - left);
}

// Return the squared distance from a node's center to the closest point on the edge.
// Use the nearest endpoint if the projection falls outside the segment.
// This distance helps determine whether the edge passes over the node.
function pointSegmentDistanceSquared(point, { a, b }) {
    const dx = b.x - a.x, dy = b.y - a.y;
    const lengthSquared = dx * dx + dy * dy;
    const projection = lengthSquared ? ((point.x - a.x) * dx + (point.y - a.y) * dy) / lengthSquared : 0;
    const t = Math.max(0, Math.min(1, projection));
    return (point.x - a.x - t * dx) ** 2 + (point.y - a.y - t * dy) ** 2;
}

// Prepara l'elenco dei controlli geometrici che serviranno durante la rifinitura del grafo.
// Prepara controlli: arco-nodo, nodo-nodo, arco-arco
function buildChecks(graph, positions, { radius, thickness }) {
    const nodes = graph.nodes.map(node => {
        const origin = positions.get(node.teamId);
        return { ...origin, origin, id: node.teamId, radius: radius(node.weightedDegree) };
    }).sort((a, b) => a.id.localeCompare(b.id, "en"));
    const byId = new Map(nodes.map(node => [node.id, node]));
    const edges = graph.edges.map(edge => ({
        a: byId.get(edge.source), b: byId.get(edge.target), halfWidth: thickness(edge.weight) / 2
    }));
    const all = { nodePairs: [], edgePairs: [], nodeEdges: [] };    // lista che contiene i controlli
    const byNode = new Map(nodes.map(node => [node.id, { nodePairs: [], edgePairs: [], nodeEdges: [] }]));  // li ragguppa per nodi

    // Record each check in the full list and in the lists of all involved nodes.
    function add(category, check, involved) {
        all[category].push(check);
        for (const node of involved) byNode.get(node.id)[category].push(check);
    }

    for (const [index, a] of nodes.entries()) {
        for (const b of nodes.slice(index + 1)) {
            add("nodePairs", { a, b, clearanceSquared: (a.radius + b.radius) ** 2 }, [a, b]);
        }
    }
    for (const [index, edge] of edges.entries()) {
        const { a, b, halfWidth } = edge;
        for (const other of edges.slice(index + 1)) {
            const involved = new Set([a, b, other.a, other.b]);
            add("edgePairs", { edge, other, incident: involved.size < 4 }, involved);
        }
        for (const node of nodes) {
            if (node === a || node === b) continue;
            const clearanceSquared = (node.radius + halfWidth) ** 2;
            add("nodeEdges", { node, edge, clearanceSquared }, [node, a, b]);
        }
    }
    return { nodes, all, byNode };
}

// Count overlapping nodes, edge crossings, edges that overlap along a stretch,
// and edges that pass over nodes they do not connect to.
function measure({ nodePairs, edgePairs, nodeEdges }) {
    let nodeOverlaps = 0, crossings = 0, nodeEdgeOverlaps = 0, edgeOverlaps = 0;
    for (const { a, b, clearanceSquared } of nodePairs) {
        if ((a.x - b.x) ** 2 + (a.y - b.y) ** 2 < clearanceSquared) nodeOverlaps++;
    }
    for (const { edge, other, incident } of edgePairs) {
        if (!incident && intersects(edge, other)) crossings++;
        const minimumRun = Math.max(12, 4 * (edge.halfWidth + other.halfWidth));
        if (sharedStrokeLength(edge, other) >= minimumRun) edgeOverlaps++;
    }
    for (const { node, edge, clearanceSquared } of nodeEdges) {
        if (pointSegmentDistanceSquared(node, edge) < clearanceSquared) nodeEdgeOverlaps++;
    }
    return { nodeOverlaps, crossings, nodeEdgeOverlaps, edgeOverlaps };
}

// Return all four counts for the entire graph, so layouts can be compared
// before and after refinement.
export function measureNetworkGeometry(graph, positions, scales) {
    return measure(buildChecks(graph, positions, scales).all);
}

const DIRECTIONS = Array.from({ length: 8 }, (_, index) => {
    const angle = index * Math.PI / 4;
    return [Math.cos(angle), Math.sin(angle)];
});

const METRICS = ["nodeOverlaps", "edgeOverlaps", "crossings", "nodeEdgeOverlaps"];

// Riavvicina un nodo che si trova molto più in basso degli altri. (Scelta empirica sul dataset)
export function compactBottomOutlier(graph, positions, scales) {
    const { nodes, byNode } = buildChecks(graph, positions, scales);
    if (nodes.length < 3) return positions;
    nodes.sort((a, b) => b.y - a.y);
    const [lowest, next] = nodes;
    const height = lowest.y - nodes.at(-1).y;
    if (graph.adjacencyIndex.get(lowest.id).length > 2 || lowest.y - next.y <= height / 4) {
        return positions;
    }

    // Bring a lone peripheral node up to the lower edge of the main layout.
    const checks = byNode.get(lowest.id);
    const before = measure(checks);
    const step = 2 * Math.max(...nodes.map(node => node.radius));
    lowest.y = next.y;
    for (const offset of [0, -1, 1, -2, 2]) {
        lowest.x = lowest.origin.x + offset * step;
        const score = measure(checks);
        if (METRICS.every(key => score[key] <= before[key])) {
            return new Map(positions).set(lowest.id, { x: lowest.x, y: lowest.y });
        }
    }
    return positions;
}

function improves(score, best, before) {
    if (METRICS.some(key => score[key] > before[key])) return false;
    const firstDifference = METRICS.find(key => score[key] !== best[key]);
    return firstDifference !== undefined && score[firstDifference] < best[firstDifference];
}

// Euristica per migliorare la configurazione senza aumentare incroci, sovrapposizioni nodo-arco, nodo-nodo e arco-arco
export function refineNetworkLayout(graph, positions, scales, maxDisplacement = 120) {
    const { nodes, byNode } = buildChecks(graph, positions, scales);
    const maxDistanceSquared = maxDisplacement ** 2;
    for (const divisor of [2, 4, 8, 16, 32, 64]) {
        const step = maxDisplacement / divisor;
        for (let pass = 0; pass < 2; pass++) {
            let moved = false;
            for (const node of nodes) {
                const checks = byNode.get(node.id);
                const before = measure(checks); // a measure() passata la lista di controlli creata per quel nodo (byNode) -> non ricalcolarsi tutto
                const { x, y } = node;
                let best = before, bestX = x, bestY = y;
                for (const [dx, dy] of DIRECTIONS) {    // valuta spostamento per 8 direzioni
                    const nextX = x + step * dx, nextY = y + step * dy;
                    if ((nextX - node.origin.x) ** 2 + (nextY - node.origin.y) ** 2 > maxDistanceSquared) continue;
                    node.x = nextX;
                    node.y = nextY;
                    const score = measure(checks);
                    if (improves(score, best, before)) {
                        best = score;
                        bestX = nextX;
                        bestY = nextY;
                    }
                }
                node.x = bestX;
                node.y = bestY;
                if (best !== before) moved = true;
            }
            if (!moved) break;
        }
    }
    const refined = new Map(positions); // dopo aver provato spostamenti dei nodi, restituisce una mappa con le coordinate aggiornate
    for (const { id, x, y } of nodes) refined.set(id, { x, y });
    return refined;
}
