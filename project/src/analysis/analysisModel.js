import {getTemporalEvents, computeRelationalDistribution} from './temporal.js';
import {buildWeightedGraph, getNeighborhood} from './graph.js';
import {getRelationalEvents, verifyPair, getContextualEvents, computeRoleDistribution} from './relational.js';
import {buildRanking} from './rankings.js';
import {computePeriodSummary, computeTeamSummary} from './summaries.js';
import {canonicalPair} from '../data/indexes.js';

export function initialState(data) {
    return {temporal: {startYear: data.minYear, endYear: data.maxYear}, relational: {type: 'all'}};
}
function normalizeState(data, state) {
    const {startYear, endYear} = state.temporal;
    const r = state.relational;
    let relational;
    const known = id => { if (!data.teamRegistry.has(id)) throw new Error(`Unknown team: ${id}`); };
    if (r.type === 'all') relational = {type: 'all'};
    else if (r.type === 'team') { known(r.teamId); relational = {type: 'team', teamId: r.teamId}; }
    else if (r.type === 'pair') {
        known(r.teamA); known(r.teamB);
        const [teamA, teamB] = JSON.parse(canonicalPair(r.teamA, r.teamB));
        relational = {type: 'pair', teamA, teamB};
    } else throw new Error('Invalid relational context');
    return {temporal: {startYear, endYear}, relational};
}
// Previous snapshot must belong to the same static data model.
export function updateAnalysis(data, state, previous = null) {  // usa le selezioni per aggiornare il modello
    const next = normalizeState(data, state);
    const T = next.temporal, R = next.relational;
    const temporalChanged = !previous || T.startYear !== previous.state.temporal.startYear || T.endYear !== previous.state.temporal.endYear;
    const relationalChanged = !previous || JSON.stringify(R) !== JSON.stringify(previous.state.relational);
    if (!temporalChanged && !relationalChanged) return previous;
    const model = {...previous, state: next};
    if (temporalChanged) {
        model.temporalEvents = getTemporalEvents(data, T);
        model.graph = buildWeightedGraph(model.temporalEvents, data.teamRegistry);
        model.teamRanking = buildRanking(model.graph.nodes, n => n.weightedDegree);
        model.relationRanking = buildRanking(model.graph.edges, e => e.weight);
        model.periodSummary = computePeriodSummary(model.temporalEvents, model.graph);
    }
    if (relationalChanged) {
        model.relationalEvents = getRelationalEvents(data, R);
        model.relationalDistribution = R.type === 'all' ? data.globalDistribution : computeRelationalDistribution(model.relationalEvents, data.minYear, data.Y);
        model.otherDistribution = data.globalDistribution.map((n,i) => n - model.relationalDistribution[i]);
    }
    model.contextualEvents = getContextualEvents(model.temporalEvents, model.relationalEvents, T, R, data);
    model.neighborhood = null; model.opponentRanking = null; model.pairStatus = null; model.roleDistribution = null;
    if (R.type === 'team') {
        model.neighborhood = getNeighborhood(R.teamId, model.graph.adjacencyIndex);
        const opponents = model.neighborhood.incidentEdges.map(e => {
            const teamId = e.source === R.teamId ? e.target : e.source;
            return {teamId, label: data.teamRegistry.get(teamId).label, pairKey: e.pairKey, weight: e.weight};
        });
        model.opponentRanking = buildRanking(opponents, x => x.weight);
        model.summary = computeTeamSummary(R.teamId, model.contextualEvents, model.graph);
    } else if (R.type === 'pair') {
        model.pairStatus = verifyPair(data, model.graph, R.teamA, R.teamB);
        model.roleDistribution = computeRoleDistribution(model.contextualEvents, R.teamA, R.teamB);
        model.summary = {total: model.contextualEvents.length, ...model.pairStatus};
    } else model.summary = model.periodSummary;
    return model;
}
// Domains are computed once from the complete archive.
export function createAnalysis(data) {
    const overview = updateAnalysis(data, initialState(data));  // stato iniziale è overview totale
    const domains = {maxDegree: Math.max(0, ...overview.graph.nodes.map(n => n.weightedDegree)),
        maxEdgeWeight: Math.max(0, ...overview.graph.edges.map(e => e.weight)),
        maxAnnualCount: Math.max(0, ...data.globalDistribution)};
    return {overview, domains};
}
