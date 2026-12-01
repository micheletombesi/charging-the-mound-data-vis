import { NETWORK } from '../config/visualization.js';
export function computeReferenceLayout(graph, scales, config = NETWORK, d3 = globalThis.d3) {
    const nodes = graph.nodes.map(n => ({...n, radius: scales.radius(n.weightedDegree)}))
        .sort((a,b) => a.teamId.localeCompare(b.teamId,'en'));
    const edges = graph.edges.map(e => ({...e})).sort((a,b) => a.pairKey.localeCompare(b.pairKey,'en'));
    if (!nodes.length) return {positions:new Map(), ticks:0, elapsedMs:0};
    const start = performance.now();
    // Missing x/y are initialized by D3's deterministic phyllotaxis.
    const simulation = d3.forceSimulation(nodes).stop()
        .randomSource(d3.randomLcg(config.seed))
        .force('link', d3.forceLink(edges).id(n => n.teamId)
            .distance(config.linkDistance).strength(config.linkStrength))
        .force('charge', d3.forceManyBody().strength(config.chargeStrength))
        .force('collision', d3.forceCollide(n => n.radius + config.collisionPadding)
            .strength(1).iterations(config.collisionIterations))
        .force('center', d3.forceCenter(config.width/2,config.height/2))
        .alpha(1).alphaTarget(0).alphaMin(config.alphaMin)
        .alphaDecay(config.alphaDecay).velocityDecay(config.velocityDecay);
    let ticks = 0;
    while (simulation.alpha() > config.alphaMin && ticks < config.maxTicks) {
        simulation.tick(); ticks++;
    }
    return {positions:new Map(nodes.map(n => [n.teamId,{x:n.x,y:n.y}])), ticks, elapsedMs:performance.now()-start};
}
