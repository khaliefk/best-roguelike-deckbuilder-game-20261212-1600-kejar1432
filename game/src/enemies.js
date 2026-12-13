// Enemies of the salt flats. Each has a move cycle; the next move is shown
// above its head as an intent, so the player plans around the coming hit.
// Move kinds: attack, multi (hits), block, buff (strength), hex (weak/vuln
// on the player), summon (boss only), charge (telegraphs a huge hit).

const E = (id, name, kind, hp, tier, moves, blurb) =>
  ({ id, name, kind, hp, tier, moves, blurb });

export const ENEMY_LIBRARY = [
  E('scorpion', 'Glass Scorpion', 'scorpion', [26, 32], 1, [
    { kind: 'attack', dmg: 7, label: 'Sting' },
    { kind: 'attack', dmg: 5, hits: 2, label: 'Twin Claws' },
    { kind: 'block', block: 8, label: 'Curl Up' },
  ], 'Its tail rings like a bell before it strikes.'),
  E('jackal', 'Mirage Jackal', 'jackal', [24, 30], 1, [
    { kind: 'attack', dmg: 8, label: 'Lunge' },
    { kind: 'hex', weak: 1, label: 'Heat Haze' },
    { kind: 'attack', dmg: 6, label: 'Snap' },
  ], 'Half of it is heat shimmer. The teeth are real.'),
  E('cactus', 'Thorn Matron', 'cactus', [34, 40], 1, [
    { kind: 'block', block: 10, label: 'Bristle' },
    { kind: 'attack', dmg: 9, label: 'Needle Spray' },
    { kind: 'buff', str: 2, label: 'Bloom' },
  ], 'She waters herself with travellers.'),
  E('vulture', 'Salt Vulture', 'vulture', [22, 28], 1, [
    { kind: 'attack', dmg: 6, hits: 2, label: 'Double Peck' },
    { kind: 'attack', dmg: 11, label: 'Dive' },
    { kind: 'hex', vuln: 1, label: 'Carrion Cry' },
  ], 'It circles whatever the dial leaves behind.'),
  E('tortoise', 'Dune Tortoise', 'tortoise', [44, 52], 2, [
    { kind: 'block', block: 14, label: 'Withdraw' },
    { kind: 'attack', dmg: 12, label: 'Ram' },
    { kind: 'block', block: 8, label: 'Settle' },
    { kind: 'attack', dmg: 15, label: 'Avalanche Ram' },
  ], 'A hill that decided to walk.'),
  E('djinn', 'Cinder Djinn', 'djinn', [38, 46], 2, [
    { kind: 'attack', dmg: 10, label: 'Ember Lash' },
    { kind: 'buff', str: 2, label: 'Stoke' },
    { kind: 'attack', dmg: 7, hits: 2, label: 'Spark Rain' },
    { kind: 'hex', weak: 2, label: 'Smoke Veil' },
  ], 'It bargains in burns.'),
  E('moth', 'Moon Moth', 'moth', [30, 36], 2, [
    { kind: 'hex', vuln: 2, label: 'Silver Dust' },
    { kind: 'attack', dmg: 12, label: 'Wing Guillotine' },
    { kind: 'block', block: 9, label: 'Cocoon Veil' },
  ], 'Its wings show the last thing you saw.'),
  E('golem', 'Obsidian Golem', 'golem', [58, 68], 2, [
    { kind: 'attack', dmg: 14, label: 'Fist of Night' },
    { kind: 'charge', label: 'Gathering Dark' },
    { kind: 'attack', dmg: 22, label: 'Eclipse Slam' },
    { kind: 'block', block: 12, label: 'Harden' },
  ], 'Carved from a moon that fell wrong.'),
  E('serpent', 'Dust Serpent', 'serpent', [40, 48], 3, [
    { kind: 'attack', dmg: 8, hits: 3, label: 'Coil Strike' },
    { kind: 'hex', weak: 1, vuln: 1, label: 'Venom Mist' },
    { kind: 'attack', dmg: 16, label: 'Swallow Sky' },
  ], 'You hear it a full turn before you see it.'),
  E('knight', 'Hollow Knight', 'knight', [62, 72], 3, [
    { kind: 'attack', dmg: 13, label: 'Oath Blade' },
    { kind: 'block', block: 14, label: 'Oath Shield' },
    { kind: 'buff', str: 3, label: 'Renew Oath' },
    { kind: 'attack', dmg: 9, hits: 2, label: 'Twin Oaths' },
  ], 'The armour kept the promise. The knight did not.'),
  E('witch', 'Salt Witch', 'witch', [46, 54], 3, [
    { kind: 'hex', weak: 2, label: 'Curse of Thirst' },
    { kind: 'attack', dmg: 15, label: 'Brine Lance' },
    { kind: 'buff', str: 2, label: 'Drink the Mirage' },
    { kind: 'attack', dmg: 10, hits: 2, label: 'Salt Hail' },
  ], 'She sells water to the drowning.'),
];

export const ELITE_IDS = ['golem', 'knight', 'witch', 'serpent'];
export const BOSS_ID = 'vespera';

export const BOSS = {
  id: 'vespera', name: 'VESPERA, Mother of Eclipses', kind: 'vespera',
  hp: [156, 156], tier: 4,
  blurb: 'She holds the dial still, and the sky holds its breath.',
  moves: [
    { kind: 'attack', dmg: 14, label: 'Umbral Talon' },
    { kind: 'summon', label: 'Call Eclipse Shards' },
    { kind: 'attack', dmg: 9, hits: 2, label: 'Twin Eclipse' },
    { kind: 'hex', weak: 1, vuln: 1, label: 'Still the Dial' },
    { kind: 'charge', label: 'Totality Approaches' },
    { kind: 'attack', dmg: 26, label: 'TOTALITY' },
    { kind: 'block', block: 18, label: 'Corona Veil' },
  ],
  enrageMoves: [
    { kind: 'attack', dmg: 17, label: 'Enraged Talon' },
    { kind: 'attack', dmg: 11, hits: 2, label: 'Shattered Eclipse' },
    { kind: 'buff', str: 3, label: 'Devour the Sun' },
    { kind: 'attack', dmg: 30, label: 'TOTALITY UNBOUND' },
    { kind: 'summon', label: 'Call Eclipse Shards' },
  ],
};

export const SHARD = {
  id: 'shard', name: 'Eclipse Shard', kind: 'shard', hp: [18, 22], tier: 2,
  blurb: 'A splinter of the stopped sky.',
  moves: [
    { kind: 'attack', dmg: 7, label: 'Shard Bite' },
    { kind: 'block', block: 6, label: 'Glint' },
  ],
};

export function enemyDef(id) {
  if (id === BOSS_ID) return BOSS;
  if (id === 'shard') return SHARD;
  return ENEMY_LIBRARY.find((e) => e.id === id);
}

export function encounterFor(rng, floor, kind) {
  if (kind === 'boss') return [BOSS_ID];
  if (kind === 'elite') {
    const id = rng.pick(ELITE_IDS);
    return floor >= 9 && rng.chance(0.6) ? [id, rng.pick(['scorpion', 'vulture', 'moth'])] : [id];
  }
  const tier = floor <= 3 ? 1 : floor <= 8 ? 2 : 3;
  const pool = ENEMY_LIBRARY.filter((e) => e.tier <= tier);
  const count = floor === 0 ? 1 : rng.weighted([
    { value: 1, weight: 30 }, { value: 2, weight: 55 }, { value: 3, weight: 15 },
  ]);
  const out = [];
  for (let i = 0; i < count; i++) out.push(rng.pick(pool).id);
  return out;
}

export function intentOf(enemy) {
  const def = enemyDef(enemy.id);
  const moves = enemy.enraged && def.enrageMoves ? def.enrageMoves : def.moves;
  return moves[enemy.moveIndex % moves.length];
}

export function intentText(enemy) {
  const move = intentOf(enemy);
  const frostCut = enemy.frost || 0;
  if (move.kind === 'attack') {
    let dmg = move.dmg + (enemy.str || 0) - frostCut;
    if (enemy.weak > 0) dmg = Math.floor(dmg * 0.75);
    dmg = Math.max(0, dmg);
    return move.hits > 1 ? `⚔ ${dmg}×${move.hits}` : `⚔ ${dmg}`;
  }
  if (move.kind === 'block') return `🛡 ${move.block}`;
  if (move.kind === 'buff') return `▲ +${move.str} STR`;
  if (move.kind === 'hex') return '✦ HEX';
  if (move.kind === 'summon') return '✚ SUMMON';
  if (move.kind === 'charge') return '☠ CHARGING';
  return '?';
}
