// due funzioni di base per creare elementi HTML
function element(parent, tag, text, className) {
    const node = parent.ownerDocument.createElement(tag);
    if (text !== undefined) node.textContent = text;
    if (className) node.className = className;
    parent.append(node);
    return node;
}

function definitionList(parent, entries, className) {   // costruisce i riepiloghi con coppia etichetta-valore (es. Distinct opp. e relativo conteggio)
    const list = element(parent, "dl", undefined, className);
    for (const [label, value] of entries) {
        const row = element(list, "div");
        element(row, "dt", label);
        element(row, "dd", String(value));
    }
}
// Disegna una barra orizzontale per ogni voce e mostra conteggio esatto
function barRows(parent, entries, maximum, onSelect, rankingColumns = false, showRank = false) {
    const list = element(parent, "ul", undefined, rankingColumns ? "details-bars details-ranked-bars" : "details-bars");
    for (const entry of entries) {
        const { label, score, rank } = entry;
        const row = element(list, "li");
        if (showRank) element(row, "span", String(rank), "details-bar-rank");
        if (onSelect) {
            const button = element(row, "button", label, "details-bar-label details-select");
            button.type = "button";
            button.addEventListener("click", () => onSelect(entry));
        } else element(row, "span", label, "details-bar-label");
        const track = element(row, "span", undefined, "details-bar-track");
        track.setAttribute("aria-hidden", "true");
        const fill = element(track, "span");
        fill.style.width = `${maximum > 0 ? 100 * score / maximum : 0}%`;   // larghezza
        element(row, "span", String(score), "details-bar-value");
    }
}

// Riceve dal modello la classifica completa e le voci da mostrare subito
function ranking(parent, title, { ranked, compact }, maximum, { entity, count, emptyMessage, onSelect, sortNote }) {
    const showRank = sortNote === undefined;
    const section = element(parent, "section", undefined, showRank ? "details-with-rank" : undefined);
    const header = element(section, "header", undefined, "details-ranking-title");
    element(header, "h4", title);
    if (ranked.length === 0) {
        element(section, "p", emptyMessage, "details-muted");
        return;
    }
    element(header, "p", sortNote ?? "Tied entries share a rank. Rank is one plus the number of entries with a higher count.", "details-muted details-ranking-note");
    const headings = element(section, "div", undefined, "details-ranking-headings");
    if (showRank) element(headings, "span", "Rank");
    element(headings, "span", entity);
    element(headings, "span", count, "details-bar-value");
    barRows(section, compact, maximum, onSelect, true, showRank);
    if (compact.length < ranked.length) {
        const expansion = element(section, "details", undefined, "details-ranking-more");
        element(expansion, "summary", `More results (${ranked.length - compact.length})`);
        barRows(expansion, ranked.slice(compact.length), maximum, onSelect, true, showRank);
    }
}

const ARTICLE_HOSTS = new Set(["newspapers.com", "nytimes.com", "sabr.org", "dangoodstuff.com"]);

// Prende la fonte principale e quelle aggiuntive, verifica che i link usino HTTP o HTTPS e li mostra nell’ordine articoli → video YouTube → altre fonti.
function renderSources(list, { primaryUrl, additionalSources }) {
    const articles = [];
    const videos = [];
    const others = [];
    const sources = [
        { url: primaryUrl, provenance: "Primary source", origins: [] },
        ...additionalSources.map(source => ({ ...source, provenance: "Additional source" }))
    ];

    for (const { url: value, provenance, origins } of sources) {
        if (!value) continue;
        let url;
        try {
            url = new URL(value);
        } catch {
            continue;
        }
        if (url.protocol !== "http:" && url.protocol !== "https:") continue;

        const host = url.hostname.replace(/^www\./, "");
        const source = { url, host, provenance, origins };
        const archivedArticle = host === "web.archive.org" &&
            /^\/web\/\d+\/https?:\/\/bigleagueedgeblog\.weebly\.com\//.test(url.pathname);
        if (ARTICLE_HOSTS.has(host) || archivedArticle) {
            articles.push(source);
        } else if (host === "youtube.com" || host.endsWith(".youtube.com") || host === "youtu.be") {
            videos.push(source);
        } else {
            others.push(source);
        }
    }

    for (const [type, group] of [["Article", articles], ["YouTube video", videos], ["Other source", others]]) {
        for (const { url, host, provenance, origins } of group) {
            const item = element(list, "li");
            const link = element(item, "a", `${type} · ${host}`);
            link.href = url.href;
            element(item, "span", ` · ${[provenance, ...origins].join(" · ")}`, "details-muted");
        }
    }
    if (!list.childElementCount) element(list, "li", "No source links recorded.");
}
// Collega il pannelo al resto dell'app
export function createDetailsView(container, { data, domains, onRelationChange }) {
    const { minYear, maxYear, teamRegistry } = data;
    const selectTeam = entry => onRelationChange?.({ type: "team", teamId: entry.teamId });
    const selectPair = entry => {
        const [teamA, teamB] = JSON.parse(entry.pairKey);
        onRelationChange?.({ type: "pair", teamA, teamB });
    };
    const teamLabel = id => teamRegistry.get(id)?.label ?? "No team recorded";  // converte un ID nel nome leggibile

    function episodeParticipant(summary, label, name, teamId, sourceRole) {
        const participant = element(summary, "span", undefined, "details-episode-participant");
        element(participant, "strong", label);
        const affiliation = [teamLabel(teamId), sourceRole].filter(Boolean).join(" · ");
        element(participant, "span", ` ${name} (${affiliation})`);
    }
// Crea una voce espandibile per ciascun episodio pertinente al periodo e al focus.
    function renderEpisodes(parent, events) {
        const section = element(parent, "section");
        element(section, "h4", `Documented episodes (${events.length})`);
        if (events.length === 0) {
            element(section, "p", "No documented episodes in this context.", "details-muted");
            return;
        }
        element(section, "p", "A and B are separate intensity scores on a scale from 0 to 5. A describes charger–pitcher interaction, B describes collective involvement.", "details-muted");
        const list = element(section, "ol", undefined, "details-episodes");
        for (const event of events) {
            const item = element(list, "li");
            const disclosure = element(item, "details");
            const summary = element(disclosure, "summary");
            const date = element(summary, "time", event.date);
            date.dateTime = event.date;
            episodeParticipant(summary, "Charger", event.chargerName, event.chargerTeamId, event.chargerRole);
            episodeParticipant(summary, "Pitcher", event.pitcherName, event.pitcherTeamId);

            const body = element(disclosure, "div", undefined, "details-episode-body");
            definitionList(body, [
                ["A", event.sourceValues.A ?? "Not recorded"],
                ["B", event.sourceValues.B ?? "Not recorded"],
                ["Archive reference", `${event.eventId} · workbook row ${event.sourceRow}`]
            ], "details-fields");
            element(body, "h5", "Original source notes");
            element(body, "p", event.notes ?? "No notes recorded.", "details-notes");
            element(body, "h5", "Sources");
            const sources = element(body, "ul", undefined, "details-sources");
            renderSources(sources, event);
        }
    }
// legge il periodo e il focus dal modello, scrive l’intestazione e sceglie quali informazioni mostrare.
    function render(model) {
        const document = container.ownerDocument;
        const content = document.createDocumentFragment();
        const { temporal, relational } = model.state;
        const { startYear, endYear } = temporal;
        const years = startYear === endYear ? String(startYear) : `${startYear}–${endYear}`;
        const archive = startYear === minYear && endYear === maxYear;
        const header = element(content, "header", undefined, "details-context");
        const kind = relational.type === "all" ? "All teams"
            : relational.type === "team" ? teamLabel(relational.teamId)
                : `${teamLabel(relational.teamA)} – ${teamLabel(relational.teamB)}`;
        element(header, "h3", kind);
        element(header, "p", archive ? `Full archive · ${years}` : `Selected period · ${years}`, "details-muted");

        if (relational.type === "all") {    // Tutte le squadre
            const { total, interTeam, otherEpisodes, teamCount, pairCount } = model.periodSummary;
            definitionList(content, [
                ["Documented episodes", total], ["Inter-team episodes", interTeam],
                ["Other episodes", otherEpisodes], ["Teams in network", teamCount], ["Documented pairs", pairCount]
            ], "details-metrics");
            ranking(content, "Teams by weighted degree", model.teamRanking, domains.maxDegree, {
                sortNote: "Sorted by weighted degree in descending order.",
                onSelect: selectTeam, entity: "Team", count: "Inter-team episodes", emptyMessage: "No teams with inter-team episodes in this period."
            });
            ranking(content, "Pairs by episode count", model.relationRanking, domains.maxEdgeWeight, {
                sortNote: "Sorted by episode count in descending order.",
                onSelect: selectPair, entity: "Pair", count: "Episodes", emptyMessage: "No documented pairs in this period."
            });
        } else if (relational.type === "team") {    // Una squadra
            const { total, interTeam, otherEpisodes, opponentCount } = model.summary;
            definitionList(content, [
                ["Total involvement", total], ["Inter-team involvement (weighted degree)", interTeam],
                ["Other episodes", otherEpisodes], ["Distinct opponents", opponentCount]
            ], "details-metrics");
            ranking(content, "Episodes by opponent", model.opponentRanking, domains.maxEdgeWeight, {
                onSelect: selectPair, entity: "Opponent", count: "Episodes", emptyMessage: "No opponents documented in this period."
            });
        } else {
            const { periodCount, archiveCount } = model.pairStatus; // Una coppia
            definitionList(content, [
                ["Episodes in period", periodCount], ["Episodes in archive", archiveCount]
            ], "details-metrics");
            if (archiveCount === 0) {
                element(content, "p", "This pair has no documented episodes in the archive.", "details-muted");
            } else if (periodCount === 0) {
                element(content, "p", "This pair has documented episodes elsewhere in the archive.", "details-muted");
            }
            const roles = element(content, "section");
            element(roles, "h4", "Charger and pitcher roles");
            const { teamA, teamB, countAB, countBA, applicable } = model.roleDistribution;
            if (applicable) {
                const a = teamLabel(teamA);
                const b = teamLabel(teamB);
                barRows(roles, [
                    { label: `${a} (charger) — ${b} (pitcher)`, score: countAB },
                    { label: `${b} (charger) — ${a} (pitcher)`, score: countBA }
                ], domains.maxEdgeWeight);
            } else {
                element(roles, "p", "Not applicable for this period.", "details-muted");
            }
        }
        renderEpisodes(content, model.contextualEvents);
        container.replaceChildren(content);
    }

    container.classList.add("details-root");
    return { render };
}
