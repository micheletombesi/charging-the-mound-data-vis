# Network integration — branch feature-coordinated-views

Open `project/` in VS Code and use Go Live with `index.html`. The original D3 7.9.0 CDN remains unchanged. No new dependencies are required.

## Changes

- New `src/views/network.js`: global visual scales, one deterministic force layout, SVG joins, highlighting, drag, zoom, reset and Find relation.
- New `src/styles/network.css`: network-specific styles.
- `src/state/store.js`: original subscription mechanism retained; common update function, `setRelation`, `clearFocus`, `reset`, and reference to the initial overview.
- `src/main.js`: create the network, register it in the existing subscription, pass the relational callback to Details.
- `src/views/details.js` and `src/styles/details.css`: ranking labels are buttons; team ranking selects a team, pair/opponent ranking selects a pair. All existing summary and episode rendering is retained.
- `index.html`: one additional stylesheet link.
- New `tests/network.test.mjs`: tests model sharing, M1–M4 and visual mappings.

The dataset, preprocessing, data/analysis modules, timeline.js, timeline.css and base.css are unchanged. Existing validation is retained to minimize unrelated changes.

## Coordination

Timeline calls `store.setPeriod(temporal)`. Network and ranking buttons call `store.setRelation(relational)`. Both use the same `updateAnalysis()` and notify the existing subscriber in main.js, which renders all three views. The network receives the period graph, not the contextual subset. Selection alters color and opacity, never quantitative dimensions. Ghost nodes do not add graph edges or count toward metrics. Find relation leaves the previous state unchanged until confirmation.

The full graph layout is computed once on copies using D3 link, many-body, collision and center forces. Positions are stored in a Map. Drag replaces only the selected coordinate object; Reset layout restores the initial map. Reset all restores only analytical state; Fit view changes only the zoom transform. Force parameters are provisional; geometric evaluation GD1–GD6 is still required.

## Tests

From `project/` (Node.js 22):

```sh
node --experimental-default-type=module --test tests/*.test.mjs
```

All original tests and the added network/state integration test passed on the actual dataset. The original analysis test checks 2,983 snapshots. Syntax checks also passed. The D3 CDN was unavailable in the test environment, so actual force simulation and browser interactions remain to be tested locally.

### Go Live checks

1. Initial overview: 267 records, 265 inter-team, 31 nodes, 141 edges.
2. M1: select 1987 using brush or year inputs; 13 events, Cubs and Reds tied at weighted degree 4.
3. M2: clear period, click Tigers; check incident-edge highlight, contextual bars across the full archive and opponent ranking.
4. M3: clear focus, click Indians–Tigers in the pair ranking; 6 records, roles 5/1. Click the edge directly as well.
5. M4: use Find relation with two distinct teams, then choose a year with no episodes. Verify the archive count remains 6 for Indians–Tigers and that no fake edge appears. Try a pair never recorded, which should show 0 in the archive.
6. Check a single-team episode (Mets, 1966) remains in Timeline and Details but creates no edge.
7. Clear period retains focus; Clear focus retains period; Reset all restores both. Drag, zoom, Fit view, Reset layout do not change analytical values.
