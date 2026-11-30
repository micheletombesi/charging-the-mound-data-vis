import {canonicalPair} from '../data/indexes.js';
// A5 — Index lookup.
export function getRelationalEvents(data, relation) {
    switch (relation.type) {
        case 'all': return data.events;
        case 'team': return data.teamIndex.get(relation.teamId) ?? [];
        case 'pair': return data.pairIndex.get(canonicalPair(relation.teamA, relation.teamB)) ?? [];
        default: throw new Error('Invalid relational context');
    }
}
export function verifyPair(data, graph, a, b) {
    const key = canonicalPair(a, b);
    return {periodCount: graph.edgeMap.get(key)?.weight ?? 0, archiveCount: data.pairIndex.get(key)?.length ?? 0};
}
// A9 — Scan the smaller already available set, preserving its order.
export function getContextualEvents(temporalEvents, relationalEvents, temporal, relation, data) {
    if (relation.type === 'all') return temporalEvents;
    if (temporal.startYear === data.minYear && temporal.endYear === data.maxYear) return relationalEvents;
    if (temporalEvents.length <= relationalEvents.length) {
        const key = relation.type === 'pair' ? canonicalPair(relation.teamA, relation.teamB) : null;
        return temporalEvents.filter(e => relation.type === 'team'
            ? e.chargerTeamId === relation.teamId || e.pitcherTeamId === relation.teamId
            : e.isInterTeam && e.pairKey === key);
    }
    return relationalEvents.filter(e => e.year >= temporal.startYear && e.year <= temporal.endYear);
}
// A8 — Preserve the roles recorded in the source, despite the undirected graph.
export function computeRoleDistribution(events, teamA, teamB) {
    let countAB = 0, countBA = 0;
    for (const e of events) {
        if (e.chargerTeamId === teamA && e.pitcherTeamId === teamB) countAB++;
        else if (e.chargerTeamId === teamB && e.pitcherTeamId === teamA) countBA++;
        else throw new Error('Inconsistent pair event');
    }
    return {teamA, teamB, countAB, countBA, applicable: events.length > 0};
}
