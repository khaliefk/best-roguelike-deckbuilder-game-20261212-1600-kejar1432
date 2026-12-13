// Headless balance proof for SOLUNA: a greedy bot plays full seeded runs
// through the exact rules engine the browser uses (game/src/combat.js).
//   node tools/simulate.mjs [runs] [seedStart]

import {
  createRun, enterNode, availableNodes, playCard, endTurn, cardCost,
  claimReward, restHeal, restUpgrade, shopBuyCard, shopBuyRelic,
  shopBuyTonic, leaveShop, chooseEvent, leaveEvent, useTonic, runScore,
} from '../game/src/combat.js';
import { CARD_BY_ID, cardFace } from '../game/src/cards.js';
import { intentOf } from '../game/src/enemies.js';

function incomingDamage(run) {
  const c = run.combat;
  let total = 0;
  for (const e of c.enemies) {
    if (!e.alive) continue;
    const move = intentOf(e);
    if (move.kind === 'attack') {
      let dmg = Math.max(0, move.dmg + e.str - e.frost);
      if (e.weak > 0) dmg = Math.floor(dmg * 0.75);
      total += dmg * (move.hits || 1);
    }
  }
  return total;
}

function cardValue(run, card) {
  const c = run.combat;
  const face = cardFace(card, c.phase);
  const incoming = incomingDamage(run);
  let value = 0;
  if (face.dmg) {
    const targets = face.all ? c.enemies.filter((e) => e.alive).length : 1;
    value += (face.dmg + c.str) * (face.hits || 1) * targets * 1.15;
    // lethal bonus: finishing an enemy removes its intent
    const weakest = Math.min(...c.enemies.filter((e) => e.alive).map((e) => e.hp + e.block));
    if (!face.all && (face.dmg + c.str) * (face.hits || 1) >= weakest) value += 14;
  }
  if (face.block) value += Math.min(face.block, Math.max(0, incoming - c.block)) * 1.25 + face.block * 0.15;
  if (face.burn) value += face.burn * 1.5;
  if (face.frost) value += face.frost * 2.2;
  if (face.vuln) value += face.vuln * 4;
  if (face.weak) value += face.weak * 3.5;
  if (face.draw) value += face.draw * 3;
  if (face.energy) value += face.energy * 4;
  if (face.str) value += face.str * 7;
  if (face.heal) value += Math.min(face.heal, run.maxHp - run.hp) * 0.9;
  if (face.selfDmg) value -= face.selfDmg * 1.1;
  return value;
}

function playCombat(run) {
  let guard = 0;
  while (run.combat && !run.combat.over && !run.over && guard++ < 400) {
    const c = run.combat;
    if (run.hp <= 22 && run.tonics.includes('redtonic')) {
      useTonic(run, run.tonics.indexOf('redtonic'));
      continue;
    }
    let best = -1; let bestScore = 0.5;
    for (let i = 0; i < c.hand.length; i++) {
      const cost = cardCost(run, c.hand[i]);
      if (cost > c.energy) continue;
      const score = cardValue(run, c.hand[i]) / (cost + 0.6);
      if (score > bestScore) { bestScore = score; best = i; }
    }
    if (best === -1) { endTurn(run); continue; }
    // aim at the weakest living enemy (focus fire removes intents)
    let target = 0; let lowest = Infinity;
    c.enemies.forEach((e, i) => {
      if (e.alive && e.hp + e.block < lowest) { lowest = e.hp + e.block; target = i; }
    });
    if (!playCard(run, best, target)) endTurn(run);
  }
  if (guard >= 400) throw new Error('combat did not terminate');
}

function pickNode(run) {
  const nodes = availableNodes(run);
  if (!nodes.length) return null;
  const hurt = run.hp < run.maxHp * 0.55;
  const strong = run.deck.length >= 14 && run.hp > run.maxHp * 0.6;
  const rank = (n) => {
    if (n.type === 'boss') return 100;
    if (n.type === 'rest') return hurt ? 90 : 30;
    if (n.type === 'elite') return strong ? 70 : 5;
    if (n.type === 'shop') return run.gold >= 95 ? 60 : 25;
    if (n.type === 'event') return 45;
    return 50;
  };
  return nodes.slice().sort((a, b) => rank(b) - rank(a))[0];
}

function rewardValue(card) {
  const def = CARD_BY_ID[card.id];
  const rarity = { common: 1, uncommon: 2.2, rare: 4 }[def.rarity] || 1;
  const dmg = Math.max(def.day.dmg || 0, def.night.dmg || 0);
  return rarity * 10 + dmg;
}

export function playRun(seed) {
  const run = createRun(seed);
  run.screen = 'map';
  let bossReached = false;
  let guard = 0;
  while (!run.over && guard++ < 300) {
    if (run.screen === 'map') {
      const node = pickNode(run);
      if (!node) break;
      if (node.type === 'boss') bossReached = true;
      enterNode(run, node.id);
    } else if (run.screen === 'combat') {
      playCombat(run);
    } else if (run.screen === 'reward') {
      const cards = run.reward.cards;
      let best = -1; let bestValue = 12; // skip weak cards, keep the deck lean
      cards.forEach((card, i) => {
        const v = rewardValue(card);
        if (v > bestValue) { bestValue = v; best = i; }
      });
      claimReward(run, best);
    } else if (run.screen === 'rest') {
      if (run.hp < run.maxHp * 0.62) restHeal(run);
      else {
        const idx = run.deck.findIndex((c) => !c.up && CARD_BY_ID[c.id].rarity !== 'starter');
        if (idx >= 0) restUpgrade(run, idx); else restHeal(run);
      }
    } else if (run.screen === 'shop') {
      shopBuyRelic(run);
      let bought = true;
      while (bought) {
        bought = false;
        run.shop.cards.forEach((item, i) => {
          if (!item.sold && rewardValue(item.card) > 26 && shopBuyCard(run, i)) bought = true;
        });
      }
      run.shop.tonics.forEach((item, i) => { if (run.tonics.length < 2) shopBuyTonic(run, i); });
      leaveShop(run);
    } else if (run.screen === 'event') {
      chooseEvent(run, run.hp < run.maxHp * 0.5 ? 0 : 1);
      leaveEvent(run);
    } else break;
  }
  if (guard >= 300) throw new Error(`run ${seed} did not terminate`);
  return { run, bossReached, score: runScore(run) };
}

const runs = Number(process.argv[2] || 60);
const seedStart = Number(process.argv[3] || 1);
let wins = 0; let boss = 0; let errors = 0; let floors = 0; let scoreSum = 0;
const grades = {};
for (let i = 0; i < runs; i++) {
  try {
    const { run, bossReached, score } = playRun(seedStart + i);
    if (run.won) wins++;
    if (bossReached) boss++;
    floors += run.floor + 1;
    scoreSum += score.total;
    grades[score.grade] = (grades[score.grade] || 0) + 1;
  } catch (err) {
    errors++;
    console.error(`seed ${seedStart + i}: ${err.message}`);
  }
}
console.log(JSON.stringify({
  runs, wins, winRate: +(wins / runs).toFixed(3),
  bossReached: boss, errors,
  avgFloors: +(floors / runs).toFixed(2),
  avgScore: Math.round(scoreSum / runs), grades,
}, null, 2));
