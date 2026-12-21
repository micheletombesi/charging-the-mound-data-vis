// A0 — Build static indexes from the preprocessed dataset.
export function canonicalPair(a, b) {
    if (typeof a !== "string" || typeof b !== "string" || a === b) {
        throw new Error("A pair requires two distinct team IDs.");
    }
    return JSON.stringify(a < b ? [a, b] : [b, a]);
}

export function buildIndexes(dataset) {
    const teamRegistry = new Map(dataset.teams.map(t => [t.teamId, { ...t }]));

    // Keep the original JSON unchanged; derive runtime attributes.
    const events = dataset.events.map(event => {
        const a = event.chargerTeamId;
        const b = event.pitcherTeamId;
        const isInterTeam = a !== null && b !== null && a !== b;
        return {
            ...event,
            year: Number(event.date.slice(0, 4)),
            isInterTeam,
            pairKey: isInterTeam ? canonicalPair(a, b) : null
        };
    }).sort((a, b) => a.date.localeCompare(b.date) ||
        a.eventId.localeCompare(b.eventId));

    const minYear = events[0].year;
    const maxYear = events[events.length - 1].year;
    const Y = maxYear - minYear + 1;
    const yearIndex = Array.from({ length: Y }, () => []);
    const teamIndex = new Map([...teamRegistry.keys()].map(id => [id, []]));
    const pairIndex = new Map();

    for (const event of events) {
        yearIndex[event.year - minYear].push(event);

        const teams = new Set([event.chargerTeamId, event.pitcherTeamId]);
        teams.delete(null);
        for (const id of teams) teamIndex.get(id).push(event);

        if (event.isInterTeam) {
            if (!pairIndex.has(event.pairKey)) pairIndex.set(event.pairKey, []);
            pairIndex.get(event.pairKey).push(event);
        }
    }

    const globalDistribution = yearIndex.map(group => group.length);
    return { events, teamRegistry, minYear, maxYear, Y,
        yearIndex, teamIndex, pairIndex, globalDistribution };
}
