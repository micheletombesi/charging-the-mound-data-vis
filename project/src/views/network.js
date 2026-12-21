import { canonicalPair } from "../data/indexes.js";
import { compactBottomOutlier, refineNetworkLayout } from "../layout/refineNetworkLayout.js";

const FLANNERY_RADIUS_EXPONENT = 0.5716;
const MAX_LAYOUT_DISPLACEMENT = 144;
const CONVERGENCE_EPSILON = 0.01;

// Fixed scales: the same degree or weight always has the same visual size.
export function networkScales(domains) {
    return {
        radius: degree => 23 * (degree / Math.max(1, domains.maxDegree)) ** FLANNERY_RADIUS_EXPONENT,
        thickness: weight => 6 * weight / Math.max(1, domains.maxEdgeWeight)
    };
}

// Compute a reference layout once. D3 mutates its input, so use copies.
export function referenceLayout(graph, teams, radius, d3 = globalThis.d3) {
    const nodes = [...teams.values()].map(team => ({
        ...team, weightedDegree: graph.nodeMap.get(team.teamId)?.weightedDegree ?? 0
    })).sort((a, b) => a.teamId.localeCompare(b.teamId, "en"));
    const links = graph.edges.map(e => ({ ...e }))
        .sort((a, b) => a.pairKey.localeCompare(b.pairKey, "en"));

    const simulation = d3.forceSimulation(nodes).stop()
        .randomSource(d3.randomLcg(0.42))
        .force("link", d3.forceLink(links).id(n => n.teamId).distance(135).strength(0.045))
        .force("charge", d3.forceManyBody().strength(-650))
        .force("collision", d3.forceCollide(n => Math.max(7, radius(n.weightedDegree)) + 9).iterations(3))
        .force("center", d3.forceCenter(0, 0));
    // Pre-compute until the simulation converges, with a safety limit.
    const maxTicks = 600;
    let ticks = 0;
    while (simulation.alpha() > simulation.alphaMin() && ticks < maxTicks) {
        simulation.tick();
        ticks++;
    }

    return new Map(nodes.map(n => [n.teamId, { x: n.x, y: n.y }]));
}

// Align the principal axis of the refined layout with the horizontal axis.
export function orientNetworkHorizontally(positions) {
    if (positions.size < 2) return positions;
    const points = [...positions.values()];
    const cx = points.reduce((sum, p) => sum + p.x, 0) / points.length;
    const cy = points.reduce((sum, p) => sum + p.y, 0) / points.length;
    let xx = 0, yy = 0, xy = 0;
    for (const point of points) {
        const x = point.x - cx, y = point.y - cy;
        xx += x * x;
        yy += y * y;
        xy += x * y;
    }
    const angle = Math.atan2(2 * xy, xx - yy) / 2;
    const cos = Math.cos(angle), sin = Math.sin(angle);
    return new Map([...positions].map(([id, point]) => {
        const x = point.x - cx, y = point.y - cy;
        return [id, { x: cx + x * cos + y * sin, y: cy - x * sin + y * cos }];
    }));
}

// Only the period determines graph topology. Focus changes emphasis, not size.
export function networkMarks(model, teams) {
    const { graph, state: { relational: R } } = model;
    const selected = new Set(R.type === "team" ? [R.teamId]
        : R.type === "pair" ? [R.teamA, R.teamB] : []);
    const neighbors = model.neighborhood?.neighbors ?? new Set();
    const pair = R.type === "pair" ? canonicalPair(R.teamA, R.teamB) : null;
    const nodes = graph.nodes.map(n => ({ ...n, ghost: false }));
    for (const id of selected) {
        if (!graph.nodeMap.has(id)) nodes.push({
            teamId: id, label: teams.get(id).label, weightedDegree: 0, ghost: true
        });
    }
    return {
        nodes, selected, neighbors,
        nodeActive: n => R.type === "all" || selected.has(n.teamId) || neighbors.has(n.teamId),
        edgeActive: e => R.type === "all" || e.pairKey === pair ||
            (R.type === "team" && (e.source === R.teamId || e.target === R.teamId))
    };
}

// Richiamata dal main.js quando lo store pubblica un nuovo modello
export function createNetworkView(container, { data, domains, overview, store }, d3 = globalThis.d3) {
    // Qui calcola il layout sull'intero archivio, lo rifinisce e lo ruota
    const teams = data.teamRegistry;
    const scales = networkScales(domains);
    const { radius, thickness } = scales;
    const initial = referenceLayout(overview.graph, teams, radius, d3);
    const horizontal = orientNetworkHorizontally(
        refineNetworkLayout(overview.graph, initial, scales, MAX_LAYOUT_DISPLACEMENT));
    const original = compactBottomOutlier(overview.graph, horizontal, scales);  // conserva le coordinate di riferimento per il ResetLayout
    // Replace whole coordinate objects on drag: a shallow Map copy is enough.
    let positions = new Map(original);  // contiene le coordinate correnti
    let firstRender = true;
    const r = n => n.ghost ? 7 : radius(n.weightedDegree);
    const root = d3.select(container).classed("network-root", true);
    const toolbar = root.append("div").attr("class", "network-toolbar");
    const status = toolbar.append("span").attr("role", "status");
    const button = (label, action) => toolbar.append("button").attr("type", "button").text(label).on("click", action);
    // crea barra dei comandi
    button("Reset layout", () => { positions = new Map(original); updateGeometry(); });
    button("Fit view", fitView);

    let activeGraph = overview.graph;
    let focusedTeamId = "";
    const roster = [...teams.values()].sort((a, b) => a.label.localeCompare(b.label, "en"));
    function teamSelect(parent, label, placeholder = false) {   // prepara menu delle squadre riusato da Find Team e Find Relation
        const select = parent.append("label").text(label).append("select");
        if (placeholder) select.append("option").attr("value", "").text("Choose a team");
        select.selectAll("option.team-option").data(roster, t => t.teamId)
            .join("option").attr("class", "team-option").attr("value", t => t.teamId).text(t => t.label);
        return select;
    }

    const teamDialog = root.append("dialog").attr("class", "network-dialog").attr("aria-label", "Find team");
    button("Find team", () => {
        teamInput.property("value", focusedTeamId);
        updateTeamSearch();
        teamDialog.node().showModal();
    }).attr("aria-haspopup", "dialog");
    teamDialog.append("h3").text("Find team");
    const teamForm = teamDialog.append("form");
    const teamInput = teamSelect(teamForm, "Team", true)
        .property("required", true).attr("autofocus", "").on("change", updateTeamSearch);
    const teamConfirm = teamForm.append("button").attr("type", "submit").text("Find");
    teamForm.append("button").attr("type", "button").text("Cancel").on("click", () => teamDialog.node().close());
    const teamNotice = teamDialog.append("p").attr("class", "network-team-notice").attr("role", "status");
    teamForm.on("submit", event => {
        event.preventDefault();
        const teamId = teamInput.property("value");
        if (!teams.has(teamId)) return;
        teamDialog.node().close();
        store.setRelation({ type: "team", teamId });
    });

    function teamAbsenceMessage(teamId) {
        return teams.has(teamId) && !activeGraph.nodeMap.has(teamId)
            ? `${teams.get(teamId).label} is not present in the network for this period.` : "";
    }

    function updateTeamSearch() {
        const teamId = teamInput.property("value");
        teamConfirm.property("disabled", !teams.has(teamId));
        teamNotice.text(teamAbsenceMessage(teamId));
    }

    // Find relation works even for absent edges or inactive teams (M4).
    const dialog = root.append("dialog").attr("class", "network-dialog");
    button("Find relation", () => dialog.node().showModal());
    dialog.append("h3").text("Find relation");
    const form = dialog.append("form");
    const first = teamSelect(form, "First team"), second = teamSelect(form, "Second team");
    second.property("selectedIndex", 1);
    const confirm = form.append("button").attr("type", "submit").text("Find");
    form.append("button").attr("type", "button").text("Cancel").on("click", () => dialog.node().close());
    const checkPair = () => confirm.property("disabled", first.property("value") === second.property("value"));
    first.on("change", checkPair);
    second.on("change", checkPair);
    checkPair();
    form.on("submit", event => {
        event.preventDefault();
        const teamA = first.property("value"), teamB = second.property("value");
        if (teamA === teamB) return;
        dialog.node().close();
        store.setRelation({ type: "pair", teamA, teamB });
    });

    // Keep the frame stable between explicit fits.
    const coords = [...original.values()];
    const [left, right] = d3.extent(coords, p => p.x);
    const [top, bottom] = d3.extent(coords, p => p.y);
    // Crea l'area di disegno con tre gruppi SVG per archi, nodi ed etichette
    const svg = root.append("svg").attr("class", "network-svg")
        .attr("viewBox", `${left - 55} ${top - 35} ${right - left + 110} ${bottom - top + 90}`)
        .attr("preserveAspectRatio", "xMidYMid meet")
        .attr("aria-label", "Weighted undirected team network");
    const scene = svg.append("g");
    const edges = scene.append("g"), nodes = scene.append("g");
    const labels = scene.append("g").attr("pointer-events", "none");
    // gestione dello zoom cliccando su sfondo...
    const zoom = d3.zoom().scaleExtent([0.3, 8]).on("zoom", e => scene.attr("transform", e.transform));
    svg.call(zoom).on("dblclick.zoom", null)
        .on("click.clear-focus", event => {
            if (!event.defaultPrevented && event.target === svg.node()) store.clearFocus();
        });
    // crea tooltip, legenda e pulsante Reset focus and period
    const tooltip = root.append("div").attr("class", "chart-tooltip")
        .attr("role", "tooltip").property("hidden", true);
    const footer = root.append("div").attr("class", "network-footer");
    const message = footer.append("div").attr("class", "network-message").attr("role", "status");
    footer.append("div").attr("class", "network-legend")
        .text("Node size: inter-team involvement (Flannery-scaled) · Edge width: pair episodes · Dashed node: inactive selection");
    const reset = footer.append("button").attr("type", "button").text("Reset focus and period")
        .attr("title", "Restore the full timeline and clear the team or pair selection")
        .on("click", store.reset);
    // inizia il blocco delle funzioni di supporto
    function showTooltip(event, text) {
        tooltip.text(text).property("hidden", false);
        const bounds = container.getBoundingClientRect();
        const left = Math.max(0, Math.min(event.clientX - bounds.left + 12, bounds.width - tooltip.node().offsetWidth));
        const top = Math.max(0, event.clientY - bounds.top - tooltip.node().offsetHeight - 8);
        tooltip.style("left", `${left}px`).style("top", `${top}px`);
    }

    const hideTooltip = () => tooltip.property("hidden", true);
    const edgeText = e => `${e.label}: ${e.weight} episodes`;
    const nodeText = n => `${n.label}: ${n.weightedDegree} inter-team episodes`;

    function fitView() {
        const b = scene.node().getBBox();
        const { width, height } = svg.node().getBoundingClientRect();
        const padding = 12;
        if (!b.width || !b.height || width <= 2 * padding || height <= 2 * padding) return;
        const scale = Math.min((width - 2 * padding) / b.width, (height - 2 * padding) / b.height);
        const w = width / scale, h = height / scale;
        svg.attr("viewBox", `${b.x + (b.width - w) / 2} ${b.y + (b.height - h) / 2} ${w} ${h}`);
        svg.call(zoom.transform, d3.zoomIdentity);
    }

    function updateGeometry() {
        edges.selectAll("line")
            .attr("x1", e => positions.get(e.source).x).attr("y1", e => positions.get(e.source).y)
            .attr("x2", e => positions.get(e.target).x).attr("y2", e => positions.get(e.target).y);
        nodes.selectAll("g.team").attr("transform", n => {
            const { x, y } = positions.get(n.teamId);
            return `translate(${x},${y})`;
        });
        labels.selectAll("text").attr("x", n => positions.get(n.teamId).x)
            .attr("y", n => positions.get(n.teamId).y + r(n) + 22);
    }
    const drag = d3.drag().container(() => scene.node()).subject((e, n) => positions.get(n.teamId))
        .on("start.tooltip", hideTooltip)
        .on("drag", (e, n) => {
            positions.set(n.teamId, { x: e.x, y: e.y });
            updateGeometry();
        });
    function activate(event, relation) {
        if (event.type === "click" || event.key === "Enter" || event.key === " ") {
            event.preventDefault();
            store.setRelation(relation);
        }
    }
    // fine blocco di azioni di supporto

    // Inizia blocco per aggiornare vista
    function render(model) {
        hideTooltip();
        const { graph, state: { temporal: T, relational: R } } = model;
        activeGraph = graph;
        focusedTeamId = R.type === "team" ? R.teamId : "";  // selezioni correnti
        if (teamDialog.property("open")) updateTeamSearch();
        const marks = networkMarks(model, teams);
        const focused = R.type !== "all";
        const focus = R.type === "team" ? teams.get(R.teamId).label
            : R.type === "pair" ? `${teams.get(R.teamA).label} – ${teams.get(R.teamB).label}` : "All teams";
        const description = `${T.startYear}–${T.endYear} · ${focus} · ${graph.nodes.length} teams · ${graph.edges.length} pairs`;
        status.text(description).attr("title", description);
        reset.property("disabled", !focused && T.startYear === data.minYear && T.endYear === data.maxYear);
        const networkMessage = teamAbsenceMessage(focusedTeamId) ||
            (graph.edges.length === 0 ? "No inter-team episodes in this period." : "");
        message.text(networkMessage).property("hidden", !networkMessage);
        // Aggiorna gli archi
        // The transparent line makes even a thin edge easy to select.
        const links = edges.selectAll("g.edge").data(graph.edges, e => e.pairKey).join(enter => {
            const g = enter.append("g").attr("class", "edge").attr("role", "button").attr("tabindex", 0);
            g.append("line").attr("class", "visible-edge");
            g.append("line").attr("class", "hit-edge");
            return g;
        });
        links.attr("opacity", e => marks.edgeActive(e) ? (focused ? 1 : 0.65) : 0.12)
            .attr("aria-label", edgeText)
            .on("pointermove.tooltip", (event, e) => showTooltip(event, edgeText(e)))
            .on("pointerleave.tooltip", hideTooltip)
            .on("click keydown", (event, e) => activate(event, { type: "pair", teamA: e.source, teamB: e.target }));
        links.select(".visible-edge").attr("stroke", e => focused && marks.edgeActive(e) ? "#2563a6" : "#829caf")
            .attr("stroke-width", e => thickness(e.weight));
        links.select(".hit-edge").attr("stroke-width", e => Math.max(10, thickness(e.weight)));
        links.sort((a, b) => Number(marks.edgeActive(a)) - Number(marks.edgeActive(b)));
        // Aggiorna i nodi (SVG element ad ogni squadra)
        const circles = nodes.selectAll("g.team").data(marks.nodes, n => n.teamId).join(enter => {
            const g = enter.append("g").attr("class", "team").attr("role", "button").attr("tabindex", 0);
            g.append("circle").attr("class", "hit-node");
            g.append("circle").attr("class", "visible-node");
            g.append("circle").attr("class", "selection-ring");
            return g;
        });
        circles.attr("opacity", n => marks.nodeActive(n) ? 1 : 0.22)
            .attr("aria-label", nodeText)
            .on("pointermove.tooltip", (event, n) => showTooltip(event, nodeText(n)))
            .on("pointerleave.tooltip", hideTooltip)
            .on("click keydown", (event, n) => {
                if (event.type === "click" && event.shiftKey && R.type === "team" && R.teamId !== n.teamId) {
                    activate(event, { type: "pair", teamA: R.teamId, teamB: n.teamId });
                } else {
                    activate(event, { type: "team", teamId: n.teamId });
                }
            }).call(drag);
        circles.select(".hit-node").attr("r", n => Math.max(10, r(n)));
        circles.select(".visible-node").attr("r", r)
            .attr("fill", n => n.ghost ? "none" : marks.selected.has(n.teamId) ? "#2563a6"
                : marks.neighbors.has(n.teamId) ? "#7ca8d0" : "#829caf")
            .attr("stroke", n => n.ghost ? "#2563a6" : "none")
            .attr("stroke-dasharray", n => n.ghost ? "3 2" : null);
        circles.select(".selection-ring").attr("r", n => r(n) + 3)
            .attr("display", n => marks.selected.has(n.teamId) && !n.ghost ? null : "none");
        circles.sort((a, b) => Number(marks.selected.has(a.teamId)) - Number(marks.selected.has(b.teamId)));
        labels.selectAll("text").data(marks.nodes, n => n.teamId).join("text")
            .attr("class", "network-label").attr("text-anchor", "middle")
            .attr("opacity", n => marks.nodeActive(n) ? 1 : 0.25)
            .attr("font-weight", n => marks.selected.has(n.teamId) ? 700 : 600).text(n => n.label)
            .sort((a, b) => Number(marks.selected.has(a.teamId)) - Number(marks.selected.has(b.teamId)));
        updateGeometry();   // Aggiorna le etichette e posiziona gli elementi
        // Fit once using the actual marks (including text), then keep the frame fixed.
        if (firstRender && marks.nodes.length) {    // Al primo disegno adatta anche l'inquadratura
            fitView();
            firstRender = false;
        }
    }
    return { render };
}
