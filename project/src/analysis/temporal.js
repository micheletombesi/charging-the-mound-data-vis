// A1 — Inclusive annual range reporting.
export function getTemporalEvents(data, {startYear, endYear}) {
    if (!Number.isInteger(startYear) || !Number.isInteger(endYear) || startYear < data.minYear || endYear > data.maxYear || startYear > endYear) throw new RangeError('Invalid temporal context');
    if (startYear === data.minYear && endYear === data.maxYear) return data.events;
    const result = [];
    for (let y = startYear; y <= endYear; y++) {
        for (const event of data.yearIndex[y - data.minYear]) result.push(event);
    }
    return result;
}
// A6 — Distribution across the entire archive, not just the selected period.
export function computeRelationalDistribution(events, minYear, Y) {
    const distribution = Array(Y).fill(0);
    for (const event of events) distribution[event.year - minYear]++;
    return distribution;
}
