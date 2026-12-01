// Independent copies: dragging cannot change reference positions.
export function createPositions(reference) {
    const original = new Map([...reference].map(([id,p]) => [id,{...p}]));
    const current = new Map();
    function reset() {
        current.clear();
        for (const [id,p] of original) current.set(id,{...p});
    }
    reset();
    return {
        get(id) { const p = current.get(id); return p ? {...p} : undefined; },
        move(id,x,y) {
            if (!current.has(id) || !Number.isFinite(x) || !Number.isFinite(y)) throw new Error('Invalid node position');
            current.set(id,{x,y});
        },
        reset,
        snapshot() { return new Map([...current].map(([id,p]) => [id,{...p}])); }
    };
}
