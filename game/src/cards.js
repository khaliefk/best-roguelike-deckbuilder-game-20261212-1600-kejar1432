// The SOLUNA card library. Every card has two faces: a DAY face that fires
// while the great dial shows the sun, and a NIGHT face that fires under the
// moon. The phase flips at the end of every turn, so the same hand is a
// different hand one turn later. Effect fields are read by combat.js:
//   dmg/hits  damage to the chosen enemy (all: every enemy)
//   block     armour for this enemy turn        draw    cards drawn
//   energy    extra energy this turn            burn    damage at enemy turn start
//   frost     enemy attack reduced, then thaws  vuln    +50% damage taken
//   weak      enemy deals 25% less              str     permanent strength
//   heal/gold run resources                     exhaust card leaves the combat
//   retain    card stays in hand at turn end    selfDmg price paid in HP

const C = (id, name, cost, rarity, type, art, day, night, dayText, nightText) =>
  ({ id, name, cost, rarity, type, art, day, night, dayText, nightText });

export const CARD_LIBRARY = [
  // ---- starter faces -------------------------------------------------------
  C('sunslash', 'Sun Slash', 1, 'starter', 'attack', 'blade',
    { dmg: 7 }, { dmg: 5, frost: 1 }, 'Deal 7 damage', 'Deal 5. Frost 1'),
  C('moonguard', 'Moon Guard', 1, 'starter', 'skill', 'shield',
    { block: 5, draw: 1 }, { block: 8 }, 'Block 5. Draw 1', 'Block 8'),
  C('dawnstep', 'Dawn Step', 0, 'starter', 'skill', 'boot',
    { energy: 1, exhaust: true }, { draw: 2, exhaust: true },
    'Gain 1 energy. Exhaust', 'Draw 2. Exhaust'),

  // ---- common --------------------------------------------------------------
  C('flarejab', 'Flare Jab', 0, 'common', 'attack', 'fist',
    { dmg: 4 }, { dmg: 3, burn: 2 }, 'Deal 4 damage', 'Deal 3. Burn 2'),
  C('glassfang', 'Glass Fang', 1, 'common', 'attack', 'fang',
    { dmg: 6, vuln: 1 }, { dmg: 9 }, 'Deal 6. Vulnerable 1', 'Deal 9 damage'),
  C('sandwall', 'Sand Wall', 1, 'common', 'skill', 'wall',
    { block: 7 }, { block: 5, frost: 2, all: true },
    'Block 7', 'Block 5. Frost 2 to ALL'),
  C('twinstrike', 'Twin Strike', 1, 'common', 'attack', 'twin',
    { dmg: 4, hits: 2 }, { dmg: 3, hits: 3 },
    'Deal 4 twice', 'Deal 3 three times'),
  C('emberkiss', 'Cinder Kiss', 1, 'common', 'attack', 'flame',
    { burn: 4 }, { dmg: 5, burn: 2 }, 'Apply Burn 4', 'Deal 5. Burn 2'),
  C('frostbite', 'Frost Bite', 1, 'common', 'attack', 'snow',
    { dmg: 5 }, { dmg: 4, frost: 3 }, 'Deal 5 damage', 'Deal 4. Frost 3'),
  C('quickhands', 'Quick Hands', 0, 'common', 'skill', 'hand',
    { draw: 2, exhaust: true }, { draw: 1, energy: 1, exhaust: true },
    'Draw 2. Exhaust', 'Draw 1, +1 energy. Exhaust'),
  C('ironveil', 'Iron Veil', 2, 'common', 'skill', 'veil',
    { block: 13 }, { block: 10, retain: true },
    'Block 13', 'Block 10. Retain'),
  C('suncaller', 'Sun Caller', 1, 'common', 'skill', 'sun',
    { energy: 2, exhaust: true }, { block: 6, exhaust: true },
    'Gain 2 energy. Exhaust', 'Block 6. Exhaust'),
  C('nightowl', 'Night Owl', 1, 'common', 'skill', 'owl',
    { draw: 1, block: 4 }, { draw: 3, exhaust: true },
    'Draw 1. Block 4', 'Draw 3. Exhaust'),
  C('heavyarc', 'Heavy Arc', 2, 'common', 'attack', 'axe',
    { dmg: 14 }, { dmg: 11, weak: 2 }, 'Deal 14 damage', 'Deal 11. Weak 2'),
  C('saltthrow', 'Salt Throw', 1, 'common', 'attack', 'salt',
    { dmg: 5, weak: 1 }, { dmg: 5, vuln: 2 },
    'Deal 5. Weak 1', 'Deal 5. Vulnerable 2'),

  // ---- uncommon ------------------------------------------------------------
  C('eclipseedge', 'Eclipse Edge', 2, 'uncommon', 'attack', 'eclipse',
    { dmg: 10, burn: 3 }, { dmg: 10, frost: 3 },
    'Deal 10. Burn 3', 'Deal 10. Frost 3'),
  C('mirrorstep', 'Mirror Step', 1, 'uncommon', 'skill', 'mirror',
    { block: 6, draw: 1 }, { block: 6, energy: 1 },
    'Block 6. Draw 1', 'Block 6, +1 energy'),
  C('stormfan', 'Storm Fan', 2, 'uncommon', 'attack', 'fan',
    { dmg: 7, all: true }, { dmg: 5, all: true, frost: 1 },
    'Deal 7 to ALL', 'Deal 5 + Frost 1 to ALL'),
  C('bloodpact', 'Blood Pact', 0, 'uncommon', 'skill', 'drop',
    { selfDmg: 3, energy: 2, exhaust: true }, { selfDmg: 3, draw: 3, exhaust: true },
    'Lose 3 HP, +2 energy', 'Lose 3 HP, draw 3'),
  C('warpaint', 'War Paint', 1, 'uncommon', 'power', 'paint',
    { str: 2, exhaust: true }, { str: 1, block: 8, exhaust: true },
    'Gain 2 Strength', '+1 Strength. Block 8'),
  C('secondskin', 'Second Skin', 1, 'uncommon', 'power', 'skin',
    { block: 4, str: 1, exhaust: true }, { block: 9, exhaust: true },
    'Block 4, +1 Strength', 'Block 9'),
  C('gravecall', 'Grave Call', 2, 'uncommon', 'attack', 'bell',
    { dmg: 9, heal: 4 }, { dmg: 12, selfDmg: 2 },
    'Deal 9. Heal 4', 'Deal 12. Lose 2 HP'),
  C('glassstorm', 'Glass Storm', 3, 'uncommon', 'attack', 'storm',
    { dmg: 6, hits: 3 }, { dmg: 16, frost: 2 },
    'Deal 6 three times', 'Deal 16. Frost 2'),
  C('deepbreath', 'Deep Breath', 1, 'uncommon', 'skill', 'breath',
    { heal: 6, exhaust: true }, { heal: 4, draw: 2, exhaust: true },
    'Heal 6. Exhaust', 'Heal 4, draw 2. Exhaust'),
  C('chainlight', 'Chain Spark', 1, 'uncommon', 'attack', 'spark',
    { dmg: 4, hits: 2, all: false }, { dmg: 8, vuln: 1 },
    'Deal 4 twice', 'Deal 8. Vulnerable 1'),
  C('holdfast', 'Hold Fast', 1, 'uncommon', 'skill', 'anchor',
    { block: 8, retain: true }, { block: 11, retain: true },
    'Block 8. Retain', 'Block 11. Retain'),

  // ---- rare ----------------------------------------------------------------
  C('solstice', 'Solstice', 3, 'rare', 'attack', 'solstice',
    { dmg: 24, burn: 4 }, { dmg: 18, frost: 4, all: false },
    'Deal 24. Burn 4', 'Deal 18. Frost 4'),
  C('twomoon', 'Two Moons Rise', 2, 'rare', 'power', 'moons',
    { str: 3, exhaust: true }, { draw: 3, energy: 1, exhaust: true },
    'Gain 3 Strength', 'Draw 3, +1 energy'),
  C('avalanche', 'Avalanche', 3, 'rare', 'attack', 'rock',
    { dmg: 13, all: true }, { dmg: 10, all: true, frost: 2 },
    'Deal 13 to ALL', 'Deal 10 + Frost 2 to ALL'),
  C('phoenixheart', 'Phoenix Heart', 2, 'rare', 'skill', 'heart',
    { heal: 12, exhaust: true }, { block: 16, heal: 5, exhaust: true },
    'Heal 12. Exhaust', 'Block 16. Heal 5'),
  C('voidreaper', 'Void Reaper', 2, 'rare', 'attack', 'scythe',
    { dmg: 15, vuln: 2 }, { dmg: 20, selfDmg: 4 },
    'Deal 15. Vulnerable 2', 'Deal 20. Lose 4 HP'),
  C('perpetual', 'Perpetual Motion', 1, 'rare', 'power', 'wheel',
    { energy: 1, draw: 1, exhaust: true }, { energy: 1, draw: 2, exhaust: true },
    '+1 energy, draw 1', '+1 energy, draw 2'),
  C('dawnbreaker', 'Dawnbreaker', 2, 'rare', 'attack', 'hammer',
    { dmg: 12, burn: 5 }, { dmg: 9, hits: 2 },
    'Deal 12. Burn 5', 'Deal 9 twice'),
];

export const CARD_BY_ID = Object.fromEntries(CARD_LIBRARY.map((c) => [c.id, c]));
export const REWARD_POOL = CARD_LIBRARY.filter((c) => c.rarity !== 'starter');

export function starterDeck() {
  const ids = ['sunslash', 'sunslash', 'sunslash', 'sunslash', 'sunslash',
    'moonguard', 'moonguard', 'moonguard', 'moonguard', 'dawnstep'];
  return ids.map((id) => ({ id, up: false }));
}

export function cardFace(card, phase) {
  const def = CARD_BY_ID[card.id];
  const base = phase === 'day' ? def.day : def.night;
  if (!card.up) return base;
  const boosted = { ...base };
  if (boosted.dmg) boosted.dmg += 3;
  if (boosted.block) boosted.block += 3;
  if (boosted.burn) boosted.burn += 2;
  if (boosted.frost) boosted.frost += 1;
  if (boosted.heal) boosted.heal += 3;
  return boosted;
}

export function faceText(card, phase) {
  const def = CARD_BY_ID[card.id];
  let text = phase === 'day' ? def.dayText : def.nightText;
  if (card.up) text = text.replace(/\d+/, (n) => String(Number(n) + 3));
  return text;
}

export function rollRewardCards(rng, count, floor) {
  const out = [];
  const seen = new Set();
  let guard = 0;
  while (out.length < count && guard++ < 200) {
    const rareChance = 0.06 + floor * 0.008;
    const rarity = rng.weighted([
      { value: 'common', weight: 62 },
      { value: 'uncommon', weight: 32 },
      { value: 'rare', weight: Math.max(4, rareChance * 100) },
    ]);
    const pool = REWARD_POOL.filter((c) => c.rarity === rarity);
    const def = rng.pick(pool);
    if (seen.has(def.id)) continue;
    seen.add(def.id);
    out.push({ id: def.id, up: false });
  }
  return out;
}

// ---- relics and tonics -----------------------------------------------------

export const RELIC_LIBRARY = [
  { id: 'brassdial', name: 'Brass Dial', art: 'dial', text: 'Start each combat with 8 Block.' },
  { id: 'suncoin', name: 'Sun Coin', art: 'coin', text: 'Gain 1 extra energy on Day turns.' },
  { id: 'mooncoin', name: 'Moon Coin', art: 'coin', text: 'Draw 1 extra card on Night turns.' },
  { id: 'saltboots', name: 'Salt Boots', art: 'boot', text: 'Heal 4 HP after every victory.' },
  { id: 'glassheart', name: 'Glass Heart', art: 'heart', text: '+12 max HP. Heal 12 now.' },
  { id: 'warbanner', name: 'War Banner', art: 'banner', text: 'Start each combat with 1 Strength.' },
  { id: 'coinpurse', name: 'Coin Purse', art: 'purse', text: 'Enemies drop 40% more gold.' },
  { id: 'frostseal', name: 'Frost Seal', art: 'snow', text: 'All enemies start with Frost 2.' },
  { id: 'emberbrand', name: 'Ember Brand', art: 'flame', text: 'All enemies start with Burn 3.' },
  { id: 'twinsigil', name: 'Twin Sigil', art: 'moons', text: 'The first card each turn costs 1 less.' },
  { id: 'thickcloak', name: 'Thick Cloak', art: 'cloak', text: 'Block no longer decays between turns.' },
  { id: 'luckytooth', name: 'Lucky Tooth', art: 'fang', text: 'Card rewards offer a 4th choice.' },
];

export const TONIC_LIBRARY = [
  { id: 'redtonic', name: 'Red Tonic', art: 'flask', text: 'Heal 14 HP.', price: 45 },
  { id: 'bluetonic', name: 'Blue Tonic', art: 'flask', text: 'Gain 2 energy.', price: 40 },
  { id: 'greentonic', name: 'Green Tonic', art: 'flask', text: 'Gain 10 Block.', price: 35 },
  { id: 'goldtonic', name: 'Gold Tonic', art: 'flask', text: 'Deal 18 damage to ALL.', price: 55 },
  { id: 'violettonic', name: 'Violet Tonic', art: 'flask', text: 'Draw 3 cards.', price: 40 },
];
