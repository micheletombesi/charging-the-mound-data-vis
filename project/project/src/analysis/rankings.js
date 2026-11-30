// A7 — Full sorting, standard competition rank, include ties at cutoff.
export function buildRanking(items, score, limit = 5) {
    if (!Number.isInteger(limit) || limit < 1) throw new RangeError('Invalid ranking limit');
    const ranked = items.map(item => ({...item, score: score(item)}));
    const id = x => x.teamId ?? x.pairKey;
    ranked.sort((a,b) => b.score - a.score || a.label.localeCompare(b.label, 'en') || id(a).localeCompare(id(b), 'en'));
    let rank = 0;
    for (let i = 0; i < ranked.length; i++) {
        if (i === 0 || ranked[i].score !== ranked[i-1].score) rank = i + 1;
        ranked[i].rank = rank;
    }
    let end = Math.min(limit, ranked.length);
    while (end < ranked.length && ranked[end].score === ranked[limit-1].score) end++;
    return {ranked, compact: ranked.slice(0, end)};
}
