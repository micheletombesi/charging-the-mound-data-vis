export function computePeriodSummary(events, graph) {   // riceve episodi già selezionati e il grafo del periodo
    const interTeam = graph.edges.reduce((sum, edge) => sum + edge.weight, 0);
    return {total: events.length, interTeam, otherEpisodes: events.length - interTeam,
        teamCount: graph.nodes.length, pairCount: graph.edges.length};
}
export function computeTeamSummary(teamId, events, graph) { // calcola quanti avversari distinti ha avuto una squadra
    const interTeam = graph.nodeMap.get(teamId)?.weightedDegree ?? 0;
    return {teamId, total: events.length, interTeam, otherEpisodes: events.length - interTeam,
        opponentCount: graph.adjacencyIndex.get(teamId)?.length ?? 0};
}
