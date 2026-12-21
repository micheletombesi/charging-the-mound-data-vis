// Trasforma gli estremi del trascinamento in due anni interi
export function getBrushedPeriod(leftYear, rightYear, minYear, maxYear) {
    // The right edge is exclusive. Account for floating-point error at year boundaries.
    const startYear = Math.max(minYear, Math.min(maxYear, Math.floor(leftYear + 1e-9)));
    const endYear = Math.max(startYear, Math.min(maxYear, Math.ceil(rightYear - 1e-9) - 1));
    return { startYear, endYear };
}
// Prepara i dati di ogni barra prendendo i conteggi già calcolati
export function getAnnualSegments(data, model) {
    const focused = model.state.relational.type !== "all";
    return data.globalDistribution.map((total, index) => ({
        year: data.minYear + index,
        total,
        contextual: focused ? model.relationalDistribution[index] : 0,
        other: focused ? model.otherDistribution[index] : total
    }));
}
// Prepara le scale i campi Start Year e End year, la legenda e gli SVG
export function createTimelineView(container, { data, domains, onPeriodChange }, d3 = globalThis.d3) {
    const { minYear, maxYear, teamRegistry } = data;
    const fullPeriod = { startYear: minYear, endYear: maxYear };
    const margin = { top: 10, right: 16, bottom: 28, left: 36 };
    const x = d3.scaleLinear().domain([minYear, maxYear + 1]);
    const y = d3.scaleLinear().domain([0, Math.max(1, domains.maxAnnualCount)]);

    const root = d3.select(container).classed("timeline-root", true);
    const toolbar = root.append("div").attr("class", "timeline-toolbar");
    const status = toolbar.append("span").attr("role", "status");
    const form = toolbar.append("form").attr("class", "timeline-period-form");
    const startInput = addYearInput("Start year");
    const endInput = addYearInput("End year");
    form.append("button").attr("type", "submit").text("Apply");
    const clear = form.append("button").attr("type", "button").text("Clear period") // torni all'intero archivio
        .on("click", () => {
            syncPeriodControls(fullPeriod);
            onPeriodChange(fullPeriod);
        });
    form.on("input", () => {
        endInput.setCustomValidity("");
        const { startYear, endYear } = model.state.temporal;
        const edited = startInput.valueAsNumber !== startYear || endInput.valueAsNumber !== endYear;
        clear.property("disabled", isFullPeriod(model.state.temporal) && !edited);
    }).on("submit", event => {
        event.preventDefault();
        const startYear = startInput.valueAsNumber;
        const endYear = endInput.valueAsNumber;
        if (startYear > endYear) {
            endInput.setCustomValidity("End year must be on or after start year.");
            endInput.reportValidity();
            return;
        }
        onPeriodChange({ startYear, endYear });
    });
    const legend = root.append("div").attr("class", "timeline-legend");
    const focusLabel = legend.append("span").attr("class", "timeline-key-context").property("hidden", true);
    const otherLabel = legend.append("span").attr("class", "timeline-key-other");
    legend.append("span").attr("class", "timeline-key-period").text("Selected period");
    const svg = root.append("svg").attr("class", "timeline-svg")
        .attr("aria-label", "Documented episodes by year");
    const plot = svg.append("g").attr("transform", `translate(${margin.left},${margin.top})`);
    const yearHighlight = plot.append("rect").attr("class", "timeline-year-highlight")
        .attr("pointer-events", "none").attr("display", "none");
    const bars = plot.append("g").attr("aria-hidden", "true");
    const xAxis = plot.append("g");
    const yAxis = plot.append("g");
    const brushLayer = plot.append("g").attr("class", "timeline-brush");
    const tooltip = root.append("div").attr("class", "chart-tooltip")
        .attr("role", "tooltip").property("hidden", true);

    let model;
    let segments = [];
    let width = 0;
    let height = 0;
    let brushing = false;
    let gestureEvent;
    function clearHover() {
        tooltip.property("hidden", true);
        yearHighlight.attr("display", "none");
    }
    const isFullPeriod = ({ startYear, endYear }) => startYear === minYear && endYear === maxYear;
    const formatPeriod = ({ startYear, endYear }) =>
        startYear === endYear ? String(startYear) : `${startYear}–${endYear}`;
    const yearAt = position => {
        const year = x.invert(position);
        return getBrushedPeriod(year, year, minYear, maxYear).startYear;
    };

    function addYearInput(label) {
        return form.append("label").text(label).append("input")
            .attr("type", "number").attr("min", minYear).attr("max", maxYear)
            .attr("step", 1).property("required", true).node();
    }

    function syncPeriodControls(period) {
        startInput.value = String(period.startYear);
        endInput.value = String(period.endYear);
        endInput.setCustomValidity("");
        status.text(isFullPeriod(period) ? `Full archive · ${formatPeriod(period)}` : formatPeriod(period));
        clear.property("disabled", isFullPeriod(period));
    }

    function periodFromSelection([left, right]) {
        return getBrushedPeriod(x.invert(left), x.invert(right), minYear, maxYear);
    }
    // Gestisce il riquadro trascinabile. Durante il gesto mostra un'anteprima degli anni
    const brush = d3.brushX().handleSize(8)
        .on("start", event => {
            if (!event.sourceEvent) return;
            gestureEvent = event.sourceEvent;
            brushing = true;
            clearHover();
        })
        .on("brush", event => {
            if (!event.sourceEvent || !event.selection) return;
            const preview = `Selecting · ${formatPeriod(periodFromSelection(event.selection))}`;
            if (status.text() !== preview) status.text(preview);
        })
        .on("end", event => {
            if (!event.sourceEvent || !model) return;
            const previous = model.state.temporal;
            let period = previous;
            const cancelled = event.sourceEvent.type.endsWith("cancel");
            if (!cancelled && event.selection) {
                period = periodFromSelection(event.selection);
            } else if (!cancelled) {
                // D3 drops a zero-width brush. A click on the overlay still selects a year.
                const clickedOverlay = gestureEvent?.target.classList?.contains("overlay");
                if (clickedOverlay) {
                    const pointer = event.sourceEvent.changedTouches?.[0] ?? event.sourceEvent;
                    const year = yearAt(d3.pointer(pointer, plot.node())[0]);
                    period = { startYear: year, endYear: year };
                }
            }
            gestureEvent = undefined;

            if (period.startYear !== previous.startYear || period.endYear !== previous.endYear) {
                onPeriodChange(period);
            } else {
                syncPeriodControls(previous);
            }
            brushing = false;
            resize();
            syncBrush();
        });
    // Posiziona il riquadro a oartire dal periodo salvato nello store
    function syncBrush() {
        const period = model.state.temporal;
        const selection = isFullPeriod(period) ? null : [x(period.startYear), x(period.endYear + 1)];
        brushLayer.call(brush.move, selection);
    }
    // Disegna due rettangoli per anno (focus su una squadra/link)
    function drawBars() {
        const barWidth = width / segments.length;
        const annualBars = bars.selectAll("g").data(segments, segment => segment.year).join(enter => {
            const group = enter.append("g");
            group.append("rect").attr("class", "timeline-context");
            group.append("rect").attr("class", "timeline-other");
            return group;
        }).attr("transform", segment => `translate(${x(segment.year)},0)`);
        annualBars.selectAll("rect").attr("x", barWidth * 0.1).attr("width", barWidth * 0.8);
        annualBars.select(".timeline-context").attr("y", segment => y(segment.contextual))
            .attr("height", segment => y(0) - y(segment.contextual));
        annualBars.select(".timeline-other").attr("y", segment => y(segment.total))
            .attr("height", segment => y(segment.contextual) - y(segment.total));
    }
    // Rimisura lo spazio disponibile e aggiorna barre, assi e area selezionabile
    function resize() {
        const bounds = svg.node().getBoundingClientRect();
        const nextWidth = Math.max(0, bounds.width - margin.left - margin.right);
        const nextHeight = Math.max(0, bounds.height - margin.top - margin.bottom);
        if (brushing || (width === nextWidth && height === nextHeight)) return;
        width = nextWidth;
        height = nextHeight;
        if (!width || !height) return;

        clearHover();
        x.range([0, width]);
        y.range([height, 0]);
        const tickStep = width >= 480 ? 5 : width >= 200 ? 10 : 20;
        const firstTick = Math.ceil(minYear / tickStep) * tickStep;
        const ticks = d3.range(firstTick, maxYear + 1, tickStep).map(year => year + 0.5);
        xAxis.attr("transform", `translate(0,${height})`)
            .call(d3.axisBottom(x).tickValues(ticks).tickFormat(Math.floor).tickSizeOuter(0));
        const counts = y.ticks(Math.max(2, Math.floor(height / 32))).filter(Number.isInteger);
        yAxis.call(d3.axisLeft(y).tickValues(counts).tickFormat(d3.format("d"))
            .tickSizeOuter(0));
        brushLayer.call(brush.extent([[0, 0], [width, height]]));
        if (model) {
            drawBars();
            syncBrush();
        }
    }

    brushLayer.on("pointermove.tooltip", event => {
        if (!model || brushing || !width || !height) return;
        const year = yearAt(d3.pointer(event, plot.node())[0]);
        const { total, contextual, other } = segments[year - minYear];
        const focused = model.state.relational.type !== "all";
        yearHighlight.attr("x", x(year)).attr("width", width / segments.length)
            .attr("height", height).attr("display", null);
        tooltip.text(focused
            ? `${year} · ${total} total · ${contextual} in focus · ${other} other`
            : `${year} · ${total} documented ${total === 1 ? "episode" : "episodes"}`)
            .property("hidden", false);
        const bounds = container.getBoundingClientRect();
        const left = Math.max(0, Math.min(event.clientX - bounds.left + 12, bounds.width - tooltip.node().offsetWidth));
        const top = Math.max(0, event.clientY - bounds.top - tooltip.node().offsetHeight - 8);
        tooltip.style("left", `${left}px`).style("top", `${top}px`);
    }).on("pointerleave.tooltip", clearHover);
    // Riceve il nuovo modello. Sincronizza legenda, campi degli anni e riquadro del periodo. Ridisegna le barre
    function render(next) {
        const distributionChanged = next.relationalDistribution !== model?.relationalDistribution;
        if (distributionChanged) {
            segments = getAnnualSegments(data, next);
        }
        model = next;
        const { temporal: period, relational } = model.state;
        const focused = relational.type !== "all";
        root.classed("timeline-focused", focused);
        focusLabel.property("hidden", !focused);
        otherLabel.text(focused ? "Other episodes" : "All episodes");
        let label = "";
        if (relational.type === "team") {
            label = teamRegistry.get(relational.teamId).label;
        } else if (relational.type === "pair") {
            label = `${teamRegistry.get(relational.teamA).label} – ${teamRegistry.get(relational.teamB).label}`;
        }
        focusLabel.text(label).attr("title", label || null);
        syncPeriodControls(period);
        clearHover();
        if (width && height) {
            if (distributionChanged) drawBars();
            if (!brushing) syncBrush();
        }
    }

    const observer = new ResizeObserver(resize);
    observer.observe(svg.node());
    resize();
    return { render };
}
