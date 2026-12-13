// SOLUNA rendering: state in, HTML out. main.js owns input and re-renders
// after every action. The combat frame is built to read at thumbnail size:
// a huge sun/moon dial, split day/night cards, intent badges, energy orbs.

import { CARD_BY_ID, RELIC_LIBRARY, TONIC_LIBRARY, faceText } from './cards.js';
import { intentOf, intentText } from './enemies.js';
import { NODE_ICON, NODE_LABEL, FLOORS } from './mapgen.js';
import { availableNodes, cardCost, runScore } from './combat.js';
import { heroArt, enemyArt, iconArt, backdropArt } from './art.js';

const esc = (s) => String(s).replace(/[&<>"]/g, (ch) => (
  { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[ch]));

export function cardHtml(card, opts = {}) {
  const def = CARD_BY_ID[card.id];
  const phase = opts.phase || 'day';
  const cost = opts.cost !== undefined ? opts.cost : def.cost;
  const classes = ['card', def.rarity, opts.big ? 'big' : '',
    opts.playable ? 'playable' : '', opts.selected ? 'selected' : '',
    opts.unaffordable ? 'unaffordable' : ''].join(' ');
  const attrs = opts.action ? `data-action="${opts.action}" data-index="${opts.index}"` : '';
  return `<button class="${classes}" ${attrs} title="${esc(def.name)}">
    <span class="cost">${cost}</span>
    <div class="cname">${esc(def.name)}${card.up ? ' <span class="up">+</span>' : ''}</div>
    <div class="cart">${iconArt(def.art)}</div>
    <div class="face day ${phase === 'day' ? 'live' : 'dim'}">
      <div class="tag">☀ DAY</div><div class="text">${esc(faceText(card, 'day'))}</div>
    </div>
    <div class="face night ${phase === 'night' ? 'live' : 'dim'}">
      <div class="tag">☾ NIGHT</div><div class="text">${esc(faceText(card, 'night'))}</div>
    </div>
    <span class="ctype">${def.type.toUpperCase()} · ${def.rarity.toUpperCase()}</span>
  </button>`;
}

function chipsHtml(unit, isPlayer = false) {
  const chips = [];
  if (unit.block > 0) chips.push(`<span class="chip block">🛡 ${unit.block} Block</span>`);
  if (unit.str > 0) chips.push(`<span class="chip str">▲ ${unit.str} Str</span>`);
  if (unit.burn > 0) chips.push(`<span class="chip burn">🔥 Burn ${unit.burn}</span>`);
  if (unit.frost > 0) chips.push(`<span class="chip frost">❄ Frost ${unit.frost}</span>`);
  if (unit.vuln > 0) chips.push(`<span class="chip vuln">◆ Vuln ${unit.vuln}</span>`);
  if (unit.weak > 0) chips.push(`<span class="chip weak">▼ Weak ${unit.weak}</span>`);
  if (isPlayer && chips.length === 0) chips.push('<span class="chip">No armour</span>');
  return `<div class="chips">${chips.join('')}</div>`;
}

function hpBar(hp, maxHp) {
  const pct = Math.max(0, Math.round((hp / maxHp) * 100));
  return `<div class="hpbar"><div class="hpfill" style="width:${pct}%"></div>
    <div class="hptext">♥ ${hp} / ${maxHp}</div></div>`;
}

function topBar(run, ui) {
  const relics = run.relics.map((id) => {
    const def = RELIC_LIBRARY.find((r) => r.id === id);
    return `<span class="relicchip" title="${esc(def.name)}: ${esc(def.text)}">${iconArt(def.art, '#ffd76a')}</span>`;
  }).join('');
  return `<div class="topbar">
    <span class="logo">SOL<span class="moonhalf">UNA</span></span>
    <span class="stat hp">♥ ${run.hp}/${run.maxHp}</span>
    <span class="stat gold">● ${run.gold} gold</span>
    <span class="stat">Floor ${Math.max(1, run.floor + 1)}/${FLOORS}</span>
    <span class="relicrow">${relics}</span>
    <span class="spacer"></span>
    <button class="iconbtn" data-action="deck">Deck (${run.deck.length})</button>
    <button class="iconbtn" data-action="help">? Help</button>
    <button class="iconbtn" data-action="mute">${ui.muted ? '🔇' : '🔊'}</button>
    <button class="iconbtn" data-action="pause">❚❚</button>
  </div>`;
}

function dialHtml(phase, cover = false) {
  const day = phase === 'day';
  return `<div class="dialwrap" ${cover ? 'style="top:196px;transform:translateX(-50%) scale(.8)"' : ''}>
    <div class="dial ${day ? 'day' : 'night'}">
      <div class="half sunhalf">☀</div><div class="half moonhalf">☾</div>
    </div>
    <span class="diallabel">${day ? '☀ DAY' : '☾ NIGHT'}<small>flips at end of turn → ${day ? '☾ moon faces' : '☀ sun faces'}</small></span>
  </div>`;
}

function enemyHtml(run, enemy, index, ui) {
  const c = run.combat;
  const move = intentOf(enemy);
  const intentClass = move.kind === 'charge' ? 'charge'
    : move.kind === 'attack' || move.kind === 'hex' || move.kind === 'summon' ? '' : 'calm';
  const shake = ui.shake === index ? 'shake' : '';
  return `<div class="enemy ${enemy.id === 'vespera' ? 'boss' : ''} ${enemy.alive ? 'targetable' : 'dead'} ${ui.target === index ? 'targeted' : ''} ${shake}"
      data-action="target" data-index="${index}">
    ${enemy.alive ? `<div class="intent ${intentClass}">${intentText(enemy)}<small>${esc(move.label)}</small></div>` : '<div class="intent calm">DEAD</div>'}
    <div class="art">${enemyArt(enemy.kind)}</div>
    <div class="nameplate">${esc(enemy.name)}${enemy.enraged ? ' — ENRAGED' : ''}</div>
    ${hpBar(enemy.hp, enemy.maxHp)}
    ${chipsHtml(enemy)}
  </div>`;
}

export function combatScreen(run, ui) {
  const c = run.combat;
  const hand = c.hand.map((card, i) => {
    const cost = cardCost(run, card);
    return cardHtml(card, {
      phase: c.phase, cost, action: 'card', index: i,
      playable: cost <= c.energy, unaffordable: cost > c.energy,
      selected: ui.selectedCard === i,
    });
  }).join('');
  const orbs = Array.from({ length: Math.max(c.maxEnergy, c.energy) }, (_, i) =>
    `<span class="orb ${i < c.energy ? 'full' : ''}"></span>`).join('');
  const tonics = run.tonics.map((id, i) => {
    const def = TONIC_LIBRARY.find((t) => t.id === id);
    return `<button class="tonic" data-action="tonic" data-index="${i}" title="${esc(def.name)}: ${esc(def.text)}">${iconArt(def.art, '#7dd7ff')}</button>`;
  }).join('');
  const log = run.log.slice(-4).map((l) => `<div class="${l.kind}">${esc(l.text)}</div>`).join('');
  return `${backdropArt(c.phase)}
  <div class="screen">
    ${topBar(run, ui)}
    ${ui.cover ? `<div class="coverribbon"><div class="title">SOL<span class="moonhalf">UNA</span></div>
      <div class="sub">EVERY CARD HAS TWO FACES · THE DIAL FLIPS EVERY TURN</div></div>
${dialHtml(c.phase, true)}` : dialHtml(c.phase)}
    ${ui.cover ? '' : `<div class="combatlog">${log}</div>
    <div class="turntag">Turn ${c.turn} · ${c.kind === 'boss' ? 'FINAL BOSS' : c.kind === 'elite' ? 'ELITE' : 'Battle'}</div>`}
    <div class="hero">
      <div class="art">${heroArt()}</div>
      <div class="nameplate">YOU · Dial-Keeper</div>
      ${hpBar(run.hp, run.maxHp)}
      ${chipsHtml(c, true)}
      <div class="tonics">${tonics}</div>
    </div>
    <div class="enemies">${c.enemies.map((e, i) => enemyHtml(run, e, i, ui)).join('')}</div>
    <div class="handzone">
      <div class="energy"><div class="orbs">${orbs}</div>
        <div class="enum">${c.energy}/${c.maxEnergy}</div><div class="elabel">ENERGY</div></div>
      <button class="pile draw" data-action="deck"><span class="sunmoon">☀☾</span>
        <span class="count">${c.drawPile.length}</span><span class="plabel">DRAW PILE</span></button>
      <div class="hand">${hand}</div>
      <button class="endturn" data-action="endturn">END TURN<small>dial flips to ${c.phase === 'day' ? '☾ NIGHT' : '☀ DAY'} · key E</small></button>
      <div class="pile discard"><span class="sunmoon">☾☀</span>
        <span class="count">${c.discardPile.length}</span><span class="plabel">DISCARD</span></div>
    </div>
  </div>`;
}

export function mapScreen(run, ui) {
  const reachable = new Set(availableNodes(run).map((n) => n.id));
  const W = 1280; const H = 666;
  const pos = (node) => ({
    x: node.x * W,
    y: 96 + (1 - node.floor / (FLOORS - 1)) * (H - 190),
  });
  let edges = '';
  for (const floor of run.map) for (const node of floor) {
    const a = pos(node);
    for (const nextId of node.next) {
      const target = run.map.flat().find((n) => n.id === nextId);
      const b = pos(target);
      const hot = node.id === run.currentNodeId && reachable.has(nextId);
      edges += `<line x1="${a.x}" y1="${a.y}" x2="${b.x}" y2="${b.y}"
        stroke="${hot ? '#ffd76a' : 'rgba(255,247,224,.4)'}" stroke-width="${hot ? 5 : 3}" stroke-dasharray="7 6"/>`;
    }
  }
  const nodes = run.map.flat().map((node) => {
    const p = pos(node);
    const cls = ['mapnode', node.type,
      reachable.has(node.id) ? 'reachable' : '',
      node.done ? 'done' : '',
      node.id === run.currentNodeId ? 'current' : ''].join(' ');
    return `<button class="${cls}" style="left:${p.x}px;top:${p.y}px"
      ${reachable.has(node.id) ? `data-action="node" data-id="${node.id}"` : 'disabled'}
      title="${NODE_LABEL[node.type]}">${NODE_ICON[node.type]}
      <span class="nlabel">${node.type === 'boss' ? 'VESPERA · BOSS' : NODE_LABEL[node.type]}</span></button>`;
  }).join('');
  return `${backdropArt(run.floor % 2 ? 'night' : 'day')}
  <div class="screen">${topBar(run, ui)}
    <div class="mapwrap">
      <div class="maptitle">THE SALT FLATS<small>14 floors to Vespera · pick a glowing room · the run ends at the boss</small></div>
      <svg width="${W}" height="${H}" style="position:absolute;inset:0">${edges}</svg>
      ${nodes}
      <div class="maplegend">⚔ Battle &nbsp; ☠ Elite (relic!)<br>✚ Rest &nbsp; $ Shop &nbsp; ? Mystery<br>☾ VESPERA, Mother of Eclipses</div>
    </div>
  </div>`;
}

export function rewardScreen(run, ui) {
  const r = run.reward;
  const relic = r.relic ? RELIC_LIBRARY.find((x) => x.id === r.relic) : null;
  const tonic = r.tonic ? TONIC_LIBRARY.find((x) => x.id === r.tonic) : null;
  return `${backdropArt('day')}
  <div class="screen">${topBar(run, ui)}
    <div class="panel">
      <h1>${r.boss ? '☀☾ VESPERA FALLS ☾☀' : 'VICTORY'}</h1>
      <p class="rewardtag">Spoils: <span class="gold">+${r.gold} gold</span>
        ${relic ? ` · <span class="relic">Relic: ${esc(relic.name)} (${esc(relic.text)})</span>` : ''}
        ${tonic ? ` · <span class="relic">Tonic: ${esc(tonic.name)}</span>` : ''}</p>
      ${r.cards.length ? `<p>Choose <b>one card</b> for your deck. Remember: it has a ☀ face <i>and</i> a ☾ face.</p>
      <div class="cardrow">${r.cards.map((card, i) =>
        cardHtml(card, { big: true, phase: 'day', action: 'reward', index: i, playable: true })).join('')}</div>
      <button class="bigbtn alt" data-action="reward" data-index="-1">Skip card</button>`
      : `<button class="bigbtn" data-action="reward" data-index="-1">Claim and finish the run</button>`}
    </div>
  </div>`;
}

export function restScreen(run, ui) {
  const upgradeable = run.deck.map((card, i) => ({ card, i })).filter(({ card }) => !card.up);
  return `${backdropArt('night')}
  <div class="screen">${topBar(run, ui)}
    <div class="panel">
      <h2>✚ Rest Under Both Moons</h2>
      <p>The dial ticks softly overhead. Heal, or hammer one card until <b>both its faces</b> grow stronger.</p>
      <button class="bigbtn" data-action="restheal">Heal ${Math.round(run.maxHp * 0.3)} HP (${run.hp}/${run.maxHp})</button>
      <p>…or upgrade a card:</p>
      <div class="deckgrid">${upgradeable.map(({ card, i }) =>
        cardHtml(card, { phase: 'night', action: 'restupgrade', index: i, playable: true })).join('')}</div>
    </div>
  </div>`;
}

export function shopScreen(run, ui) {
  const shop = run.shop;
  const cards = shop.cards.map((item, i) => `<div class="shopitem ${item.sold ? 'sold' : ''}">
      ${cardHtml(item.card, { phase: 'day', action: item.sold ? null : 'buycard', index: i, playable: !item.sold })}
      <div class="price">${item.sold ? 'SOLD' : `● ${item.price} gold`}</div></div>`).join('');
  const relic = shop.relic ? RELIC_LIBRARY.find((r) => r.id === shop.relic.id) : null;
  const tonics = shop.tonics.map((item, i) => {
    const def = TONIC_LIBRARY.find((t) => t.id === item.id);
    return `<button class="bigbtn alt" data-action="buytonic" data-index="${i}" ${item.sold ? 'disabled' : ''}>
      ${esc(def.name)} · ${item.sold ? 'SOLD' : `● ${item.price}`}<br><small>${esc(def.text)}</small></button>`;
  }).join('');
  return `${backdropArt('day')}
  <div class="screen">${topBar(run, ui)}
    <div class="panel" style="width:1180px">
      <h2>$ The Mirage Market</h2>
      <p>"Every card two-faced, every price one-faced." You carry <b>● ${run.gold} gold</b>.</p>
      <div class="shopgrid">${cards}</div>
      <div>
        ${relic ? `<button class="bigbtn" data-action="buyrelic" ${shop.relic.sold ? 'disabled' : ''}>
          Relic: ${esc(relic.name)} · ${shop.relic.sold ? 'SOLD' : `● ${shop.relic.price}`}<br><small>${esc(relic.text)}</small></button>` : ''}
        ${tonics}
        <button class="bigbtn alt" data-action="removeopen" ${shop.removed ? 'disabled' : ''}>
          Remove a card · ● ${shop.removePrice}</button>
        <button class="bigbtn" data-action="leaveshop">Leave shop →</button>
      </div>
    </div>
  </div>`;
}

export function eventScreen(run, ui) {
  const ev = run.event;
  return `${backdropArt('night')}
  <div class="screen">${topBar(run, ui)}
    <div class="panel" style="width:860px">
      <h2>? ${esc(ev.def.title)}</h2>
      <p>${esc(ev.def.text)}</p>
      ${ev.result ? `<p class="rewardtag">${esc(ev.result)}</p>
        <button class="bigbtn" data-action="leaveevent">Continue →</button>`
      : ev.def.choices.map((choice, i) =>
          `<div><button class="bigbtn ${i === 0 ? '' : 'alt'}" data-action="event" data-index="${i}">${esc(choice.label)}</button></div>`).join('')}
    </div>
  </div>`;
}

export function titleScreen(run, ui) {
  return `${backdropArt('day')}
  <div class="screen">
    <div style="position:absolute;inset:0;display:grid;place-items:center;text-align:center;z-index:10">
      <div>
        <div class="titlebig">SOL<span class="moonhalf">UNA</span></div>
        <div class="titlesub">THE TWO-FACED DECKBUILDER</div>
        <p style="font-size:21px;font-weight:800;text-shadow:0 2px 8px #000;max-width:880px;margin:10px auto">
          Every card has a ☀ DAY face and a ☾ NIGHT face. The great dial flips at the end of
          every turn, so holding a card one turn turns it into a different card.
          Cross 14 floors of salt flats and stop VESPERA, Mother of Eclipses.</p>
        <button class="bigbtn" data-action="start" style="font-size:32px;padding:18px 54px">▶ START THE CROSSING</button>
        <button class="bigbtn alt" data-action="help" style="font-size:32px;padding:18px 40px">How to play</button>
        <div class="seedrow">Run seed <input id="seedinput" value="${esc(ui.seed)}" maxlength="24">
          <span style="opacity:.85">(same seed = same road, same shuffles)</span></div>
        <p style="font-size:16px;font-weight:800;text-shadow:0 2px 6px #000;margin-top:12px">
          Mouse or keys 1-9 play cards · E ends turn · D deck · P pause · M mute</p>
      </div>
    </div>
  </div>`;
}

export function endScreen(run, ui) {
  const score = runScore(run);
  return `${backdropArt(run.won ? 'day' : 'night')}
  <div class="screen">${topBar(run, ui)}
    <div class="panel" style="width:820px">
      <h1>${run.won ? '☀☾ THE DIAL TURNS AGAIN' : 'THE DIAL STOPS'}</h1>
      <p>${run.won
        ? 'Vespera shatters into salt and starlight. Day and night chase each other across the flats once more, and your deck comes home heavier.'
        : `You fell on floor ${run.floor + 1} of ${FLOORS}. The salt keeps your cards. The dial keeps turning without you.`}</p>
      <div class="grade">${score.grade}</div>
      <div class="scorebreak">
        Floors crossed <b>${score.floorPoints}</b> · Kills ${run.kills} (elites ${run.elites}) <b>${score.killPoints}</b><br>
        HP remaining <b>${score.hpPoints}</b> · Gold earned <b>${score.goldPoints}</b>
        ${score.winBonus ? ` · Victory bonus <b>${score.winBonus}</b>` : ''}<br>
        FINAL SCORE <b style="font-size:34px">${score.total}</b> · ${run.cardsPlayed} cards played · ${run.turnsTaken} turns · seed ${esc(run.seed)}
      </div>
      <button class="bigbtn" data-action="restart">↻ New run</button>
      <button class="bigbtn alt" data-action="deck">View final deck (${run.deck.length})</button>
    </div>
  </div>`;
}

export function overlayHtml(run, ui) {
  if (!ui.overlay) return '';
  if (ui.overlay === 'deck' || ui.overlay === 'remove') {
    const removing = ui.overlay === 'remove';
    return `<div class="overlay"><div class="panel" style="width:1120px">
      <h2>${removing ? 'Choose a card to remove forever' : `Your deck (${run.deck.length} cards)`}</h2>
      <p>Gold halves are ☀ DAY faces. Indigo halves are ☾ NIGHT faces. The dial decides which one fires.</p>
      <div class="deckgrid">${run.deck.map((card, i) => cardHtml(card, {
        phase: run.combat ? run.combat.phase : 'day',
        action: removing ? 'removecard' : null, index: i, playable: removing,
      })).join('')}</div>
      <button class="bigbtn" data-action="closeoverlay">Close (Esc)</button>
    </div></div>`;
  }
  if (ui.overlay === 'pause') {
    return `<div class="overlay"><div class="panel" style="width:560px">
      <h2>❚❚ Paused</h2>
      <p>The dial holds still, just for you. Seed ${esc(run.seed)} · Floor ${run.floor + 1}/${FLOORS}</p>
      <button class="bigbtn" data-action="closeoverlay">Resume</button>
      <button class="bigbtn alt" data-action="mute">${ui.muted ? 'Unmute' : 'Mute'}</button>
      <button class="bigbtn alt" data-action="restart">Abandon run</button>
    </div></div>`;
  }
  if (ui.overlay === 'help') {
    return `<div class="overlay"><div class="panel" style="width:920px">
      <h2>How to play SOLUNA</h2>
      <div class="howto">
        <p><b>The dial:</b> combat alternates ☀ DAY and ☾ NIGHT every turn. A card fires the face
        matching the dial. Sun Slash hits for 7 by day, but 5 + Frost by night. Holding a card
        is a real decision, not a wasted one.</p>
        <p><b>Combat:</b> you have 3 energy and draw 5 each turn. Click a card (or press 1-9);
        click an enemy to aim. Enemy badges show their next move: ⚔ damage, 🛡 block, ✦ hex,
        ☠ charging a huge hit. Block absorbs damage, then decays. Burn ticks, Frost cuts enemy
        attacks, Vulnerable adds +50% damage taken, Weak cuts enemy damage by 25%.</p>
        <p><b>The road:</b> 14 floors of branching rooms: battles, elites (relics), rests
        (heal or upgrade both faces), shops, mysteries, and VESPERA at the top. She enrages
        below half HP and summons Eclipse Shards.</p>
        <p><b>Keys:</b> 1-9 play card · ←/→ choose target · E or Space end turn · D deck ·
        P pause · M mute · Esc close.</p>
      </div>
      <button class="bigbtn" data-action="closeoverlay">Back to the flats</button>
    </div></div>`;
  }
  return '';
}

export function renderScreen(run, ui) {
  let body;
  if (run.screen === 'title') body = titleScreen(run, ui);
  else if (run.screen === 'combat') body = combatScreen(run, ui);
  else if (run.screen === 'map') body = mapScreen(run, ui);
  else if (run.screen === 'reward') body = rewardScreen(run, ui);
  else if (run.screen === 'rest') body = restScreen(run, ui);
  else if (run.screen === 'shop') body = shopScreen(run, ui);
  else if (run.screen === 'event') body = eventScreen(run, ui);
  else body = endScreen(run, ui);
  const floaters = (ui.floaters || []).map((f) =>
    `<div class="floater" style="left:${f.x}px;top:${f.y}px;color:${f.color}">${esc(f.text)}</div>`).join('');
  return body + overlayHtml(run, ui) + floaters;
}
