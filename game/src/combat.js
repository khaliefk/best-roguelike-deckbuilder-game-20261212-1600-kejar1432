// SOLUNA rules engine: pure state transitions, no DOM. The browser UI and
// the headless balance bot both drive these same functions, so what the
// simulation proves is what the player plays.
//
// The signature rule: `phase` is 'day' or 'night' and flips at the end of
// every player turn. A card resolves with the face matching the phase, so
// holding a card one turn literally turns it into a different card.

import { makeRng, clamp } from './rng.js';
import {
  CARD_BY_ID, RELIC_LIBRARY, TONIC_LIBRARY, starterDeck,
  cardFace, rollRewardCards,
} from './cards.js';
import { enemyDef, encounterFor, intentOf } from './enemies.js';
import { generateMap, nodeById, reachableNodes, FLOORS } from './mapgen.js';

export function createRun(seed) {
  const rng = makeRng(seed);
  return {
    seed: String(seed), rng,
    hp: 78, maxHp: 78, gold: 60,
    deck: starterDeck(), relics: [], tonics: ['redtonic'],
    map: generateMap(rng), currentNodeId: null, floor: -1,
    screen: 'title', combat: null, reward: null, shop: null, event: null,
    kills: 0, elites: 0, cardsPlayed: 0, turnsTaken: 0, goldEarned: 0,
    over: false, won: false, log: [],
  };
}

export function hasRelic(run, id) { return run.relics.includes(id); }

function say(run, text, kind = 'info') {
  run.log.push({ text, kind });
  if (run.log.length > 40) run.log.shift();
}

export function availableNodes(run) { return reachableNodes(run.map, run.currentNodeId); }

// ---- entering nodes --------------------------------------------------------

export function enterNode(run, nodeId) {
  const node = nodeById(run.map, nodeId);
  if (!node || run.over) return false;
  run.currentNodeId = nodeId;
  run.floor = node.floor;
  node.done = true;
  if (node.type === 'battle' || node.type === 'elite' || node.type === 'boss') {
    startCombat(run, encounterFor(run.rng, node.floor, node.type), node.type);
  } else if (node.type === 'rest') {
    run.screen = 'rest';
  } else if (node.type === 'shop') {
    openShop(run);
  } else if (node.type === 'event') {
    openEvent(run);
  }
  return true;
}

function spawnEnemy(run, id, floor) {
  const def = enemyDef(id);
  const scale = 1 + Math.max(0, floor - 4) * 0.035;
  const hp = Math.round(run.rng.int(def.hp[0], def.hp[1]) * (id === 'vespera' ? 1 : scale));
  return {
    id, name: def.name, kind: def.kind, hp, maxHp: hp, block: 0,
    burn: 0, frost: 0, vuln: 0, weak: 0, str: 0,
    moveIndex: run.rng.int(0, def.moves.length - 1),
    enraged: false, alive: true, flash: 0,
  };
}

export function startCombat(run, enemyIds, kind) {
  const combat = {
    kind, phase: 'day', turn: 1, energy: 3, maxEnergy: 3,
    block: hasRelic(run, 'brassdial') ? 8 : 0,
    str: hasRelic(run, 'warbanner') ? 1 : 0,
    weak: 0, vuln: 0, firstCardFree: hasRelic(run, 'twinsigil'),
    drawPile: run.rng.shuffle(run.deck.map((c) => ({ ...c }))),
    hand: [], discardPile: [], exhaustPile: [],
    enemies: enemyIds.map((id) => spawnEnemy(run, id, run.floor)),
    target: 0, over: false, won: false, events: [],
  };
  for (const e of combat.enemies) {
    if (hasRelic(run, 'frostseal')) e.frost += 2;
    if (hasRelic(run, 'emberbrand')) e.burn += 3;
  }
  run.combat = combat;
  run.screen = 'combat';
  beginPlayerTurn(run, true);
  say(run, combat.kind === 'boss'
    ? 'VESPERA holds the dial still. The sky holds its breath.'
    : `${combat.enemies.map((e) => e.name).join(' and ')} block the road.`);
}

function drawCards(run, n) {
  const c = run.combat;
  for (let i = 0; i < n; i++) {
    if (c.hand.length >= 10) return;
    if (c.drawPile.length === 0) {
      if (c.discardPile.length === 0) return;
      c.drawPile = run.rng.shuffle(c.discardPile);
      c.discardPile = [];
    }
    c.hand.push(c.drawPile.pop());
  }
}

function beginPlayerTurn(run, first = false) {
  const c = run.combat;
  c.energy = c.maxEnergy + (c.phase === 'day' && hasRelic(run, 'suncoin') ? 1 : 0);
  c.firstCardFree = hasRelic(run, 'twinsigil');
  if (!first && !hasRelic(run, 'thickcloak')) c.block = 0;
  if (first) c.block = hasRelic(run, 'brassdial') ? 8 : 0;
  drawCards(run, 5 + (c.phase === 'night' && hasRelic(run, 'mooncoin') ? 1 : 0));
  c.events.push({ type: 'phase', phase: c.phase });
}

// ---- playing cards ---------------------------------------------------------

export function cardCost(run, card) {
  const def = CARD_BY_ID[card.id];
  let cost = def.cost;
  if (run.combat && run.combat.firstCardFree) cost = Math.max(0, cost - 1);
  return cost;
}

function damageEnemy(run, enemy, raw) {
  if (!enemy.alive || raw <= 0) return 0;
  let dmg = raw;
  if (enemy.vuln > 0) dmg = Math.floor(dmg * 1.5);
  const blocked = Math.min(enemy.block, dmg);
  enemy.block -= blocked;
  dmg -= blocked;
  enemy.hp -= dmg;
  enemy.flash++;
  run.combat.events.push({ type: 'hit', enemy: run.combat.enemies.indexOf(enemy), amount: dmg, blocked });
  if (enemy.hp <= 0) {
    enemy.hp = 0; enemy.alive = false; run.kills++;
    run.combat.events.push({ type: 'kill', enemy: run.combat.enemies.indexOf(enemy), name: enemy.name });
    say(run, `${enemy.name} shatters into salt.`, 'good');
  } else if (enemy.id === 'vespera' && !enemy.enraged && enemy.hp <= enemy.maxHp / 2) {
    enemy.enraged = true; enemy.moveIndex = 0; enemy.str += 2;
    run.combat.events.push({ type: 'enrage', name: enemy.name });
    say(run, 'VESPERA ENRAGES. The dial cracks. Her moves change.', 'bad');
  }
  return dmg;
}

function damagePlayer(run, raw) {
  const c = run.combat;
  let dmg = raw;
  if (c && c.vuln > 0) dmg = Math.floor(dmg * 1.5);
  const blocked = c ? Math.min(c.block, dmg) : 0;
  if (c) c.block -= blocked;
  dmg -= blocked;
  run.hp -= dmg;
  if (c) c.events.push({ type: 'playerHit', amount: dmg, blocked });
  if (run.hp <= 0) { run.hp = 0; run.over = true; run.won = false; }
  return dmg;
}

function applyFace(run, face, targetIndex) {
  const c = run.combat;
  const targets = face.all
    ? c.enemies.filter((e) => e.alive)
    : [c.enemies[targetIndex]].filter((e) => e && e.alive);
  if (face.block) { c.block += face.block; c.events.push({ type: 'block', amount: face.block }); }
  if (face.energy) c.energy += face.energy;
  if (face.draw) drawCards(run, face.draw);
  if (face.str) { c.str += face.str; say(run, `Strength +${face.str}.`, 'good'); }
  if (face.heal) {
    run.hp = clamp(run.hp + face.heal, 0, run.maxHp);
    c.events.push({ type: 'heal', amount: face.heal });
  }
  if (face.selfDmg) damagePlayer(run, face.selfDmg);
  for (const enemy of targets) {
    if (face.burn) enemy.burn += face.burn;
    if (face.frost) enemy.frost += face.frost;
    if (face.vuln) enemy.vuln += face.vuln;
    if (face.weak) enemy.weak += face.weak;
    if (face.dmg) {
      const hits = face.hits || 1;
      for (let h = 0; h < hits && enemy.alive; h++) {
        damageEnemy(run, enemy, face.dmg + c.str);
      }
    }
  }
}

export function playCard(run, handIndex, targetIndex) {
  const c = run.combat;
  if (!c || c.over || run.over) return false;
  const card = c.hand[handIndex];
  if (!card) return false;
  const cost = cardCost(run, card);
  if (cost > c.energy) return false;
  const def = CARD_BY_ID[card.id];
  const face = cardFace(card, c.phase);
  const needsTarget = !face.all && (face.dmg || face.burn || face.frost || face.vuln || face.weak);
  let target = targetIndex;
  if (needsTarget && !(c.enemies[target] && c.enemies[target].alive)) {
    target = c.enemies.findIndex((e) => e.alive);
  }
  c.energy -= cost;
  c.firstCardFree = false;
  c.hand.splice(handIndex, 1);
  run.cardsPlayed++;
  c.events.push({ type: 'play', name: def.name, phase: c.phase });
  applyFace(run, face, target);
  if (face.exhaust || def.type === 'power') c.exhaustPile.push(card);
  else c.discardPile.push(card);
  checkCombatEnd(run);
  return true;
}

export function useTonic(run, tonicIndex, targetIndex = 0) {
  const c = run.combat;
  const id = run.tonics[tonicIndex];
  if (!c || !id || c.over) return false;
  run.tonics.splice(tonicIndex, 1);
  if (id === 'redtonic') { run.hp = clamp(run.hp + 14, 0, run.maxHp); c.events.push({ type: 'heal', amount: 14 }); }
  if (id === 'bluetonic') c.energy += 2;
  if (id === 'greentonic') c.block += 10;
  if (id === 'goldtonic') for (const e of c.enemies.filter((x) => x.alive)) damageEnemy(run, e, 18);
  if (id === 'violettonic') drawCards(run, 3);
  say(run, `Drank ${TONIC_LIBRARY.find((t) => t.id === id).name}.`, 'good');
  checkCombatEnd(run);
  return true;
}

// ---- enemy turn ------------------------------------------------------------

export function endTurn(run) {
  const c = run.combat;
  if (!c || c.over || run.over) return false;
  run.turnsTaken++;
  // retained cards stay, the rest are discarded
  const kept = [];
  for (const card of c.hand) {
    if (cardFace(card, c.phase).retain) kept.push(card);
    else c.discardPile.push(card);
  }
  c.hand = kept;
  enemyTurn(run);
  if (run.over) { c.over = true; run.screen = 'end'; return true; }
  if (checkCombatEnd(run)) return true;
  // THE FLIP: day becomes night, night becomes day
  c.phase = c.phase === 'day' ? 'night' : 'day';
  c.turn++;
  if (c.weak > 0) c.weak--;
  if (c.vuln > 0) c.vuln--;
  beginPlayerTurn(run);
  say(run, c.phase === 'day' ? '☀ The dial turns: DAY. Sun faces live.' : '☾ The dial turns: NIGHT. Moon faces live.');
  return true;
}

function enemyTurn(run) {
  const c = run.combat;
  for (const enemy of c.enemies) {
    if (!enemy.alive || run.over) continue;
    if (enemy.burn > 0) {
      enemy.hp -= enemy.burn;
      c.events.push({ type: 'burn', enemy: c.enemies.indexOf(enemy), amount: enemy.burn });
      enemy.burn = Math.max(0, enemy.burn - 1);
      if (enemy.hp <= 0) {
        enemy.hp = 0; enemy.alive = false; run.kills++;
        say(run, `${enemy.name} burns away.`, 'good');
        continue;
      }
      if (enemy.id === 'vespera' && !enemy.enraged && enemy.hp <= enemy.maxHp / 2) {
        enemy.enraged = true; enemy.moveIndex = 0; enemy.str += 2;
        say(run, 'VESPERA ENRAGES. The dial cracks.', 'bad');
      }
    }
    enemy.block = 0;
    const move = intentOf(enemy);
    enemy.moveIndex++;
    if (move.kind === 'attack') {
      let dmg = move.dmg + enemy.str - enemy.frost;
      if (enemy.weak > 0) dmg = Math.floor(dmg * 0.75);
      dmg = Math.max(0, dmg);
      const hits = move.hits || 1;
      for (let h = 0; h < hits && !run.over; h++) damagePlayer(run, dmg);
      say(run, `${enemy.name}: ${move.label} for ${dmg}${hits > 1 ? `×${hits}` : ''}.`, 'bad');
    } else if (move.kind === 'block') {
      enemy.block += move.block;
      say(run, `${enemy.name}: ${move.label} (+${move.block} block).`);
    } else if (move.kind === 'buff') {
      enemy.str += move.str;
      say(run, `${enemy.name}: ${move.label} (+${move.str} strength).`, 'bad');
    } else if (move.kind === 'hex') {
      if (move.weak) c.weak += move.weak;
      if (move.vuln) c.vuln += move.vuln;
      say(run, `${enemy.name}: ${move.label}. You are cursed.`, 'bad');
    } else if (move.kind === 'summon') {
      const alive = c.enemies.filter((e) => e.alive).length;
      for (let i = 0; i < 2 && alive + i < 3; i++) c.enemies.push(spawnEnemy(run, 'shard', run.floor));
      say(run, `${enemy.name} calls Eclipse Shards.`, 'bad');
    } else if (move.kind === 'charge') {
      say(run, `${enemy.name} is ${move.label}. Brace or kill it now.`, 'bad');
    }
    if (enemy.frost > 0) enemy.frost = Math.max(0, enemy.frost - 1);
    if (enemy.vuln > 0) enemy.vuln--;
    if (enemy.weak > 0) enemy.weak--;
  }
}

function checkCombatEnd(run) {
  const c = run.combat;
  if (!c || c.over) return c ? c.over : false;
  if (run.over) { c.over = true; run.screen = 'end'; return true; }
  if (c.enemies.every((e) => !e.alive)) {
    c.over = true; c.won = true;
    grantVictory(run);
    return true;
  }
  return false;
}

function grantVictory(run) {
  const c = run.combat;
  let gold = c.kind === 'boss' ? 150 : c.kind === 'elite' ? run.rng.int(45, 65) : run.rng.int(16, 30);
  if (hasRelic(run, 'coinpurse')) gold = Math.round(gold * 1.4);
  run.gold += gold; run.goldEarned += gold;
  if (c.kind === 'elite') run.elites++;
  if (hasRelic(run, 'saltboots')) run.hp = clamp(run.hp + 4, 0, run.maxHp);
  const reward = { gold, cards: [], relic: null, tonic: null, boss: c.kind === 'boss' };
  if (c.kind !== 'boss') {
    reward.cards = rollRewardCards(run.rng, hasRelic(run, 'luckytooth') ? 4 : 3, run.floor);
    if (run.rng.chance(0.35) && run.tonics.length < 3) reward.tonic = run.rng.pick(TONIC_LIBRARY).id;
  }
  if (c.kind === 'elite' || c.kind === 'boss') {
    const unowned = RELIC_LIBRARY.filter((r) => !run.relics.includes(r.id));
    if (unowned.length) reward.relic = run.rng.pick(unowned).id;
  }
  run.reward = reward;
  run.screen = 'reward';
  say(run, `Victory. +${gold} gold.`, 'good');
}

export function claimReward(run, cardIndex) {
  const reward = run.reward;
  if (!reward) return false;
  if (cardIndex >= 0 && reward.cards[cardIndex]) run.deck.push({ ...reward.cards[cardIndex] });
  if (reward.relic) gainRelic(run, reward.relic);
  if (reward.tonic && run.tonics.length < 3) run.tonics.push(reward.tonic);
  const wasBoss = reward.boss;
  run.reward = null;
  run.combat = null;
  if (wasBoss) {
    run.over = true; run.won = true; run.screen = 'end';
  } else {
    run.screen = 'map';
  }
  return true;
}

export function gainRelic(run, id) {
  if (run.relics.includes(id)) return;
  run.relics.push(id);
  if (id === 'glassheart') { run.maxHp += 12; run.hp = clamp(run.hp + 12, 0, run.maxHp); }
  const def = RELIC_LIBRARY.find((r) => r.id === id);
  say(run, `Relic gained: ${def.name}.`, 'good');
}

// ---- rest, shop, event -----------------------------------------------------

export function restHeal(run) {
  run.hp = clamp(run.hp + Math.round(run.maxHp * 0.3), 0, run.maxHp);
  run.screen = 'map';
  say(run, 'You rest under both moons. HP restored.', 'good');
}

export function restUpgrade(run, deckIndex) {
  const card = run.deck[deckIndex];
  if (!card || card.up) return false;
  card.up = true;
  run.screen = 'map';
  say(run, `${CARD_BY_ID[card.id].name} upgraded. Both faces grow stronger.`, 'good');
  return true;
}

function openShop(run) {
  const cards = rollRewardCards(run.rng, 4, run.floor).map((card) => ({
    card, price: CARD_BY_ID[card.id].rarity === 'rare' ? 150
      : CARD_BY_ID[card.id].rarity === 'uncommon' ? 95 : 55, sold: false,
  }));
  const unowned = RELIC_LIBRARY.filter((r) => !run.relics.includes(r.id));
  run.shop = {
    cards,
    relic: unowned.length ? { id: run.rng.pick(unowned).id, price: 160, sold: false } : null,
    tonics: run.rng.shuffle(TONIC_LIBRARY).slice(0, 2).map((t) => ({ id: t.id, price: t.price, sold: false })),
    removePrice: 75, removed: false,
  };
  run.screen = 'shop';
}

export function shopBuyCard(run, index) {
  const item = run.shop && run.shop.cards[index];
  if (!item || item.sold || run.gold < item.price) return false;
  run.gold -= item.price; item.sold = true;
  run.deck.push({ ...item.card });
  return true;
}

export function shopBuyRelic(run) {
  const item = run.shop && run.shop.relic;
  if (!item || item.sold || run.gold < item.price) return false;
  run.gold -= item.price; item.sold = true;
  gainRelic(run, item.id);
  return true;
}

export function shopBuyTonic(run, index) {
  const item = run.shop && run.shop.tonics[index];
  if (!item || item.sold || run.gold < item.price || run.tonics.length >= 3) return false;
  run.gold -= item.price; item.sold = true;
  run.tonics.push(item.id);
  return true;
}

export function shopRemoveCard(run, deckIndex) {
  if (!run.shop || run.shop.removed || run.gold < run.shop.removePrice) return false;
  if (!run.deck[deckIndex] || run.deck.length <= 5) return false;
  run.gold -= run.shop.removePrice; run.shop.removed = true;
  run.deck.splice(deckIndex, 1);
  return true;
}

export function leaveShop(run) { run.shop = null; run.screen = 'map'; }

const EVENTS = [
  {
    id: 'well', title: 'The Upside-Down Well',
    text: 'A well hangs from the sky, dripping upward. The water smells of rain that has not fallen yet.',
    choices: [
      { label: 'Drink deep (heal 18)', apply: (run) => { run.hp = clamp(run.hp + 18, 0, run.maxHp); return 'Cold, sweet, and faintly electric. +18 HP.'; } },
      { label: 'Fill your purse (gain 70 gold, lose 6 HP)', apply: (run) => { run.gold += 70; run.goldEarned += 70; run.hp = Math.max(1, run.hp - 6); return 'Coins rain upward into your hands. The well bites once.'; } },
      { label: 'Walk away', apply: () => 'Some wells are doors. You keep walking.' },
    ],
  },
  {
    id: 'shrine', title: 'Shrine of Two Faces',
    text: 'A statue with a sun face and a moon face. One eye is a gem. It is watching both ways.',
    choices: [
      { label: 'Pray to the sun (upgrade a random card)', apply: (run) => {
          const plain = run.deck.filter((c) => !c.up);
          if (plain.length) run.rng.pick(plain).up = true;
          return 'Sunlight runs down the blade of one of your cards.';
        } },
      { label: 'Pray to the moon (gain a relic, lose 8 HP)', apply: (run) => {
          run.hp = Math.max(1, run.hp - 8);
          const unowned = RELIC_LIBRARY.filter((r) => !run.relics.includes(r.id));
          if (unowned.length) gainRelic(run, run.rng.pick(unowned).id);
          return 'The moon face smiles with your blood on its teeth.';
        } },
      { label: 'Leave an offering (pay 40 gold, heal 12)', apply: (run) => {
          if (run.gold >= 40) { run.gold -= 40; run.hp = clamp(run.hp + 12, 0, run.maxHp); return 'The statue sighs. Warmth spreads through you.'; }
          return 'Your purse is too light. The statue looks away.';
        } },
    ],
  },
  {
    id: 'caravan', title: 'The Buried Caravan',
    text: 'Wagons sunk to their axles in salt. Something glitters in the lead wagon. Something also breathes.',
    choices: [
      { label: 'Dig for treasure (gain 90 gold)', apply: (run) => { run.gold += 90; run.goldEarned += 90; return 'Salt, silk, and a strongbox of old sun-coins.'; } },
      { label: 'Take the strange tonic', apply: (run) => {
          if (run.tonics.length < 3) run.tonics.push(run.rng.pick(TONIC_LIBRARY).id);
          return 'It fizzes in two colours at once.';
        } },
      { label: 'Rest in the shade (heal 10)', apply: (run) => { run.hp = clamp(run.hp + 10, 0, run.maxHp); return 'The breathing slows. So does yours.'; } },
    ],
  },
  {
    id: 'duel', title: 'The Polite Duelist',
    text: 'A duelist with a mirrored mask bows. "One card, face down. Winner takes the road."',
    choices: [
      { label: 'Gamble 50 gold (double or nothing)', apply: (run) => {
          if (run.gold < 50) return 'You cannot cover the wager. The duelist bows and vanishes.';
          run.gold -= 50;
          if (run.rng.chance(0.55)) { run.gold += 100; run.goldEarned += 50; return 'Sun beats moon. You win 100 gold.'; }
          return 'Moon beats sun. The duelist tips your hat for you.';
        } },
      { label: 'Ask for a lesson (gain a card)', apply: (run) => {
          run.deck.push(rollRewardCards(run.rng, 1, run.floor)[0]);
          return '"Hold it one turn longer," she says. "That is the whole trick."';
        } },
      { label: 'Decline politely', apply: () => 'She bows. The road is yours either way.' },
    ],
  },
];

function openEvent(run) {
  run.event = { def: run.rng.pick(EVENTS), result: null };
  run.screen = 'event';
}

export function chooseEvent(run, index) {
  if (!run.event || run.event.result) return false;
  const choice = run.event.def.choices[index];
  if (!choice) return false;
  run.event.result = choice.apply(run);
  return true;
}

export function leaveEvent(run) { run.event = null; run.screen = 'map'; }

// ---- scoring ---------------------------------------------------------------

export function runScore(run) {
  const floorPoints = Math.max(0, run.floor + 1) * 120;
  const killPoints = run.kills * 35 + run.elites * 150;
  const hpPoints = run.hp * 4;
  const goldPoints = run.goldEarned;
  const winBonus = run.won ? 1500 : 0;
  const total = floorPoints + killPoints + hpPoints + goldPoints + winBonus;
  const grade = !run.won ? (run.floor >= 10 ? 'C' : run.floor >= 6 ? 'D' : 'E')
    : total >= 4200 ? 'S' : total >= 3600 ? 'A' : total >= 3000 ? 'B' : 'C';
  return { floorPoints, killPoints, hpPoints, goldPoints, winBonus, total, grade, floors: FLOORS };
}
