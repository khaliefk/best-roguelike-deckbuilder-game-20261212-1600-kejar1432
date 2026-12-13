// Branching route across the salt flats: 14 floors, the last one Vespera.
// Every node links to one or two nodes on the floor above, and every node
// is reachable from the start, so the road ahead is always a real choice.

export const FLOORS = 14;
export const NODE_LABEL = {
  battle: 'Battle', elite: 'Elite', rest: 'Rest', shop: 'Shop',
  event: 'Mystery', boss: 'VESPERA',
};
export const NODE_ICON = {
  battle: '⚔', elite: '☠', rest: '✚', shop: '$', event: '?', boss: '☾',
};

function floorTypes(rng, floor) {
  if (floor === 0) return ['battle', 'battle', 'battle'];
  if (floor === FLOORS - 1) return ['boss'];
  if (floor === FLOORS - 2) return ['rest', 'rest', 'shop'];
  if (floor === 6) return ['elite', 'battle', 'event', 'shop'];
  if (floor === 10) return ['elite', 'rest', 'battle', 'event'];
  const count = rng.int(3, 4);
  const types = [];
  for (let i = 0; i < count; i++) {
    types.push(rng.weighted([
      { value: 'battle', weight: 52 },
      { value: 'event', weight: 16 },
      { value: 'rest', weight: 12 },
      { value: 'shop', weight: 10 },
      { value: 'elite', weight: floor >= 4 ? 10 : 0 },
    ]));
  }
  if (!types.includes('battle')) types[0] = 'battle';
  return types;
}

export function generateMap(rng) {
  const floors = [];
  for (let f = 0; f < FLOORS; f++) {
    const types = floorTypes(rng, f);
    floors.push(types.map((type, i) => ({
      id: `f${f}n${i}`, floor: f, index: i, type,
      x: types.length === 1 ? 0.5 : 0.15 + (0.7 * i) / (types.length - 1) + rng.next() * 0.11 - 0.055,
      next: [], done: false,
    })));
  }
  for (let f = 0; f < FLOORS - 1; f++) {
    const here = floors[f];
    const above = floors[f + 1];
    for (const node of here) {
      const sorted = above.slice().sort((a, b) => Math.abs(a.x - node.x) - Math.abs(b.x - node.x));
      node.next.push(sorted[0].id);
      if (sorted[1] && rng.chance(0.55)) node.next.push(sorted[1].id);
    }
    // guarantee every node above has at least one road into it
    for (const target of above) {
      const linked = here.some((n) => n.next.includes(target.id));
      if (!linked) {
        const nearest = here.slice().sort((a, b) => Math.abs(a.x - target.x) - Math.abs(b.x - target.x))[0];
        nearest.next.push(target.id);
      }
    }
  }
  return floors;
}

export function nodeById(map, id) {
  for (const floor of map) for (const node of floor) if (node.id === id) return node;
  return null;
}

export function reachableNodes(map, currentId) {
  if (!currentId) return map[0].slice();
  const current = nodeById(map, currentId);
  if (!current) return [];
  return current.next.map((id) => nodeById(map, id)).filter(Boolean);
}
