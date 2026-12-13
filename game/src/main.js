// SOLUNA browser entry: owns input, scaling, sound and screenshot scenes,
// and drives the pure rules engine in combat.js. Query parameters:
//   ?seed=WORD            start a run with that seed
//   ?shot=cover|map|reward|boss&seed=N   deterministic screenshot scenes

import {
  createRun, enterNode, playCard, endTurn, claimReward, restHeal,
  restUpgrade, shopBuyCard, shopBuyRelic, shopBuyTonic, shopRemoveCard,
  leaveShop, chooseEvent, leaveEvent, useTonic, startCombat, gainRelic,
} from './combat.js';
import { renderScreen } from './render.js';
import { sfx, setMuted, isMuted } from './audio.js';

const stage = document.getElementById('stage');
const params = new URLSearchParams(location.search);
const ui = {
  overlay: null, selectedCard: -1, target: 0, shake: -1,
  floaters: [], cover: false, muted: false,
  seed: params.get('seed') || 'soluna-1',
};
let run = createRun(ui.seed);
let floaterId = 0;

function fitStage() {
  const scale = Math.min(innerWidth / 1280, innerHeight / 720);
  stage.style.transform = `scale(${scale})`;
}
addEventListener('resize', fitStage);
fitStage();

function draw() {
  stage.innerHTML = renderScreen(run, ui);
}

function addFloater(text, x, y, color) {
  const id = ++floaterId;
  ui.floaters.push({ id, text, x, y, color });
  setTimeout(() => { ui.floaters = ui.floaters.filter((f) => f.id !== id); draw(); }, 1200);
}

function drainEvents() {
  const c = run.combat;
  if (!c) return;
  for (const ev of c.events.splice(0)) {
    if (ev.type === 'hit') {
      ui.shake = ev.enemy;
      addFloater(ev.amount > 0 ? `-${ev.amount}` : 'BLOCKED',
        880 + ev.enemy * 40, 250, ev.amount > 0 ? '#ffd76a' : '#9db8ff');
      sfx.hit();
    } else if (ev.type === 'playerHit') {
      addFloater(ev.amount > 0 ? `-${ev.amount}` : 'BLOCKED', 120, 250,
        ev.amount > 0 ? '#ff7a7a' : '#9db8ff');
      if (ev.amount > 0) sfx.hurt(); else sfx.block();
    } else if (ev.type === 'heal') {
      addFloater(`+${ev.amount} ♥`, 120, 230, '#7dff9a');
    } else if (ev.type === 'burn') {
      addFloater(`🔥-${ev.amount}`, 880 + ev.enemy * 40, 220, '#ff9a3c');
    } else if (ev.type === 'kill') {
      addFloater('SHATTERED', 840, 200, '#7dff9a');
    } else if (ev.type === 'enrage') {
      addFloater('ENRAGED!', 780, 170, '#ff5a5a');
    } else if (ev.type === 'phase') {
      if (c.turn > 1) (ev.phase === 'day' ? sfx.flipDay : sfx.flipNight)();
    }
  }
  setTimeout(() => { ui.shake = -1; }, 360);
}

function after(actionResult = true) {
  drainEvents();
  if (run.combat) {
    const alive = run.combat.enemies.findIndex((e) => e.alive);
    if (alive >= 0 && !(run.combat.enemies[ui.target] || {}).alive) ui.target = alive;
  }
  ui.selectedCard = -1;
  draw();
  return actionResult;
}

function startRun(seed) {
  ui.seed = seed || 'soluna-1';
  run = createRun(ui.seed);
  run.screen = 'map';
  ui.overlay = null; ui.cover = false; ui.target = 0;
  sfx.reward();
  draw();
}

const actions = {
  start() {
    const input = document.getElementById('seedinput');
    startRun(input && input.value.trim() ? input.value.trim() : ui.seed);
  },
  restart() { run = createRun(ui.seed); ui.overlay = null; ui.cover = false; draw(); },
  node(el) { sfx.click(); enterNode(run, el.dataset.id); after(); },
  card(el) {
    const index = Number(el.dataset.index);
    if (playCard(run, index, ui.target)) { sfx.play(); after(); }
    else { sfx.error(); ui.selectedCard = index; draw(); }
  },
  target(el) {
    ui.target = Number(el.dataset.index);
    sfx.click(); draw();
  },
  endturn() { endTurn(run); after(); },
  tonic(el) { if (useTonic(run, Number(el.dataset.index), ui.target)) after(); },
  reward(el) { sfx.reward(); claimReward(run, Number(el.dataset.index)); after(); },
  restheal() { sfx.reward(); restHeal(run); draw(); },
  restupgrade(el) { sfx.reward(); restUpgrade(run, Number(el.dataset.index)); draw(); },
  buycard(el) { if (shopBuyCard(run, Number(el.dataset.index))) sfx.reward(); else sfx.error(); draw(); },
  buyrelic() { if (shopBuyRelic(run)) sfx.reward(); else sfx.error(); draw(); },
  buytonic(el) { if (shopBuyTonic(run, Number(el.dataset.index))) sfx.reward(); else sfx.error(); draw(); },
  removeopen() { ui.overlay = 'remove'; draw(); },
  removecard(el) {
    if (shopRemoveCard(run, Number(el.dataset.index))) { ui.overlay = null; sfx.reward(); }
    draw();
  },
  leaveshop() { leaveShop(run); draw(); },
  event(el) { chooseEvent(run, Number(el.dataset.index)); sfx.click(); draw(); },
  leaveevent() { leaveEvent(run); draw(); },
  deck() { ui.overlay = ui.overlay === 'deck' ? null : 'deck'; draw(); },
  help() { ui.overlay = 'help'; draw(); },
  pause() { ui.overlay = ui.overlay === 'pause' ? null : 'pause'; draw(); },
  mute() { ui.muted = !ui.muted; setMuted(ui.muted); draw(); },
  closeoverlay() { ui.overlay = null; draw(); },
};

stage.addEventListener('click', (event) => {
  const el = event.target.closest('[data-action]');
  if (!el || el.disabled) return;
  const fn = actions[el.dataset.action];
  if (fn) fn(el);
});

addEventListener('keydown', (event) => {
  const key = event.key.toLowerCase();
  if (event.target && event.target.id === 'seedinput') {
    if (key === 'enter') actions.start();
    return;
  }
  if (key === 'escape') { ui.overlay = null; draw(); return; }
  if (ui.overlay) return;
  if (key === 'm') return actions.mute();
  if (key === 'p') return actions.pause();
  if (key === 'd') return actions.deck();
  if (run.screen === 'title' && (key === 'enter' || key === ' ')) return actions.start();
  if (run.screen !== 'combat' || !run.combat) return;
  if (key === 'e' || key === ' ') { event.preventDefault(); return actions.endturn(); }
  if (key === 'arrowleft' || key === 'arrowright') {
    const alive = run.combat.enemies.map((e, i) => (e.alive ? i : -1)).filter((i) => i >= 0);
    const at = alive.indexOf(ui.target);
    const step = key === 'arrowright' ? 1 : -1;
    ui.target = alive[(at + step + alive.length) % alive.length];
    draw();
    return;
  }
  const num = Number(key);
  if (num >= 1 && num <= 9 && run.combat.hand[num - 1]) {
    if (playCard(run, num - 1, ui.target)) { sfx.play(); after(); }
    else sfx.error();
  }
});

// ---- deterministic screenshot scenes ---------------------------------------

function curatedHand(runRef, ids) {
  runRef.combat.hand = ids.map((id) => ({ id, up: id === 'eclipseedge' }));
}

function shotScene(name, seed) {
  run = createRun(seed);
  run.screen = 'map';
  if (name === 'cover') {
    run.floor = 7; run.hp = 63; run.gold = 142;
    gainRelic(run, 'brassdial'); gainRelic(run, 'suncoin'); gainRelic(run, 'warbanner');
    run.deck.push({ id: 'eclipseedge', up: true }, { id: 'stormfan', up: false },
      { id: 'solstice', up: false }, { id: 'frostbite', up: false });
    startCombat(run, ['golem', 'jackal'], 'elite');
    const c = run.combat;
    c.phase = 'day'; c.turn = 3; c.energy = 3; c.block = 8; c.str = 1;
    c.enemies[0].hp = 41; c.enemies[0].burn = 3; c.enemies[0].moveIndex = 0;
    c.enemies[1].hp = 19; c.enemies[1].frost = 2; c.enemies[1].vuln = 1; c.enemies[1].moveIndex = 0;
    curatedHand(run, ['eclipseedge', 'solstice', 'moonguard', 'stormfan', 'frostbite']);
    c.drawPile = c.drawPile.slice(0, 7);
    c.discardPile = [{ id: 'sunslash', up: false }, { id: 'sunslash', up: false }, { id: 'dawnstep', up: false }];
    run.log = [{ text: '☀ DAY: sun faces live. End turn flips to ☾ NIGHT.', kind: 'good' }];
    ui.cover = true; ui.target = 0;
  } else if (name === 'map') {
    run.floor = 5; run.hp = 58; run.gold = 96;
    gainRelic(run, 'saltboots'); gainRelic(run, 'mooncoin');
    const path = [0, 1, 2, 3, 4, 5];
    for (const f of path) {
      const node = run.map[f][f % run.map[f].length];
      node.done = true;
      if (f === 5) run.currentNodeId = node.id;
    }
    run.screen = 'map';
  } else if (name === 'reward') {
    run.floor = 6; run.hp = 51; run.gold = 188;
    gainRelic(run, 'brassdial');
    run.reward = {
      gold: 58, boss: false, tonic: 'goldtonic', relic: 'twinsigil',
      cards: [{ id: 'solstice', up: false }, { id: 'mirrorstep', up: false }, { id: 'avalanche', up: false }],
    };
    run.screen = 'reward';
  } else if (name === 'boss') {
    run.floor = 13; run.hp = 44; run.gold = 231;
    gainRelic(run, 'brassdial'); gainRelic(run, 'mooncoin'); gainRelic(run, 'twinsigil'); gainRelic(run, 'glassheart');
    run.maxHp = 90;
    run.deck.push({ id: 'solstice', up: true }, { id: 'avalanche', up: false }, { id: 'phoenixheart', up: false });
    startCombat(run, ['vespera', 'shard'], 'boss');
    const c = run.combat;
    c.phase = 'night'; c.turn = 6; c.energy = 3; c.block = 11; c.str = 2;
    c.enemies[0].hp = 68; c.enemies[0].enraged = true; c.enemies[0].moveIndex = 3;
    c.enemies[0].frost = 2; c.enemies[0].burn = 4;
    c.enemies[1].hp = 14; c.enemies[1].moveIndex = 0;
    curatedHand(run, ['solstice', 'avalanche', 'holdfast', 'voidreaper', 'nightowl']);
    c.drawPile = c.drawPile.slice(0, 9);
    c.discardPile = [{ id: 'sunslash', up: false }, { id: 'moonguard', up: false },
      { id: 'glassfang', up: false }, { id: 'dawnstep', up: false }];
    run.log = [
      { text: 'VESPERA ENRAGED below half HP. Her moves changed.', kind: 'bad' },
      { text: '☾ NIGHT: moon faces live. TOTALITY is coming.', kind: 'bad' },
    ];
    ui.target = 0;
  }
  draw();
}

const shot = params.get('shot');
if (shot) shotScene(shot, params.get('seed') || '7');
else draw();
