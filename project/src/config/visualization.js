export const NETWORK = Object.freeze({
    width: 1200, height: 480, maxRadius: 23, maxWidth: 6,
    linkDistance: 95, linkStrength: 0.12, chargeStrength: -260,
    collisionPadding: 9, collisionIterations: 3,
    alphaDecay: 0.0228, alphaMin: 0.001, maxTicks: 500,
    velocityDecay: 0.4, seed: 0.42, labelGap: 5,
    neutral: '#829caf', selected: '#2563a6', neighbor: '#7ca8d0'
});
export function createVisualScales(domains, config = NETWORK) {
    const ratio = (v, max) => max > 0 ? Math.max(0, v) / max : 0;
    return {
        radius: degree => config.maxRadius * Math.sqrt(ratio(degree, domains.maxDegree)),
        width: weight => config.maxWidth * ratio(weight, domains.maxEdgeWeight)
    };
}
