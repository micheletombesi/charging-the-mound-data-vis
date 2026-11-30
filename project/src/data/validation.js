// Validate the normalized dataset without changing source records.
const isObject = v => v !== null && typeof v === "object" && !Array.isArray(v);
const isText = v => typeof v === "string" && v.trim().length > 0;
const optionalText = v => v === null || isText(v);
const score = v => v === null || (Number.isInteger(v) && v >= 0 && v <= 5);

function isDate(value) {
    if (typeof value !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
    const date = new Date(value + "T00:00:00Z");
    return Number.isFinite(date.getTime()) &&
        date.toISOString().slice(0, 10) === value;
}

function isWebUrl(value) {
    if (!isText(value) || /\s/.test(value)) return false;
    try {
        const url = new URL(value);
        return ["http:", "https:"].includes(url.protocol) && !!url.hostname;
    } catch {
        return false;
    }
}

export function validateDataset(dataset) {
    const errors = [];
    const warnings = [];
    const check = (condition, message) => {
        if (!condition) errors.push(message);
    };

    if (!isObject(dataset) || !Array.isArray(dataset.teams) ||
        !Array.isArray(dataset.events)) {
        throw new Error("Invalid dataset: expected teams and events arrays.");
    }

    check(dataset.events.length > 0, "No events found.");
    check(dataset.teams.length > 0, "No teams found.");
    check(isObject(dataset.source), "Missing source metadata.");
    check(Array.isArray(dataset.corrections), "Missing corrections array.");

    const teamIds = new Set();
    for (const team of dataset.teams) {
        if (!isObject(team) || !isText(team.teamId) || !isText(team.label)) {
            errors.push("Invalid team record.");
            continue;
        }
        check(!teamIds.has(team.teamId), `Duplicate team: ${team.teamId}`);
        teamIds.add(team.teamId);
    }

    const eventIds = new Set();
    for (const event of dataset.events) {
        if (!isObject(event)) {
            errors.push("Invalid event record.");
            continue;
        }
        const id = event.eventId;
        check(isText(id) && !eventIds.has(id), `Invalid or duplicate event ID: ${id}`);
        eventIds.add(id);
        check(Number.isInteger(event.sourceRow) && event.sourceRow >= 2, `${id}: invalid sourceRow`);
        check(isDate(event.date), `${id}: invalid date`);
        check(isText(event.chargerName) && isText(event.pitcherName), `${id}: missing participant name`);
        check(optionalText(event.chargerRole) && optionalText(event.notes), `${id}: invalid optional text`);

        const { chargerTeamId: a, pitcherTeamId: b } = event;
        for (const teamId of [a, b]) {
            check(teamId === null || teamIds.has(teamId), `${id}: unknown team ${teamId}`);
        }
        if (a === null && b === null) warnings.push(`${id}: no known team`);
        if (a !== null && a === b) warnings.push(`${id}: same-team event; excluded from graph`);

        const values = event.sourceValues;
        check(isObject(values) && score(values.A) && score(values.B), `${id}: invalid A/B values`);
        if (isObject(values) && !(values.A >= 2 || values.B >= 2)) {
            warnings.push(`${id}: inclusion criterion not confirmed; record retained`);
        }

        check(event.primaryUrl === null || isWebUrl(event.primaryUrl), `${id}: invalid primary URL`);
        check(Array.isArray(event.additionalSources) &&
            event.additionalSources.every(s => isObject(s) && isWebUrl(s.url) &&
                Array.isArray(s.origins) && s.origins.every(isText)),
            `${id}: invalid additional sources`);
    }

    if (Array.isArray(dataset.corrections)) {
        for (const correction of dataset.corrections) {
            check(isObject(correction) && eventIds.has(correction.eventId),
                "Correction refers to an unknown event.");
        }
    }

    if (errors.length) throw new Error(`Dataset validation failed:\n${errors.join("\n")}`);
    return { warnings };
}
