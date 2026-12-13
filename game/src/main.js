// Capybara Jam Caravan — the screen, the clicks and the kettle drum.
//
// Mabel the capybara has one wagon of jam, eight floors of orchard and a
// deck that gets stranger every time she wins. This file draws every
// screen (title meadow, branching map, battle, rewards, Hazel's stall,
// naps, roadside tales and the festival), turns battle events into
// floating numbers and sounds, and can stage exact moments for
// screenshots with ?shot=battle|map|reward|boss&seed=7.

import {
  beginPlayerTurn, cardPlayable, createBattle, drainEvents, endTurnInstant,
  finishPlayerTurn, incomingDamage, performFoeMove, playCard,
} from './battle.js';
import { cardById, relicById, rollCardRewards, rollRelic } from './cards.js';
import { encounterFor, intentSummary } from './enemies.js';
import {
  availableNodes, battleSpoils, createRun, floorName, nodeById,
  NODE_KINDS, rollEvent, rollShop, travelTo,
} from './run-map.js';
import { freshSeed } from './random.js';
import {
  cardArt, eventArt, festivalArt, foeArt, heroArt, icon, jamJar,
  relicArt, sceneryArt, shopkeeperArt,
} from './art.js';
import { sound } from './audio.js';

const params = new URLSearchParams(location.search);
const FAST = params.has('fast') || params.has('shot');
const app = document.getElementById('app');
const announcer = document.getElementById('announcer');
if (FAST) document.body.classList.add('fast');

const G = {
  screen: 'title',
  run: null,
  battle: null,
  reward: null,
  shop: null,
  event: null,
  modal: null, // 'deck' | 'help' | 'remove'
  removeNext: null,
  busy: false,
  dealt: true,
  message: '',
};

const sleep = (ms) => new Promise((r) => setTimeout(r, FAST ? 0 : ms));
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
function announce(text) { announcer.textContent = text; }

/* ---------------- shared chrome: goal, health, the road ---------------- */

function hudHtml() {
  const run = G.run;
  const hp = G.screen === 'battle' && G.battle ? G.battle.hero.hp : run.hp;
  return `<header class="hud">
    <div class="goal-pill">${icon('flag')}<span><b>GOAL:</b> Reach the Harvest Festival</span></div>
    <div class="hud-chip floor-chip"><span class="stack"><small>FLOOR</small>${Math.max(1, run.floor)}/8</span></div>
    <div class="hud-chip">${icon('heart')}<span>${hp}<small style="display:inline;font-size:13px"> / ${run.maxHp} HP</small></span></div>
    <div class="hud-chip">${icon('berries')}<span>${run.berries}</span></div>
    <div class="hud-spacer"></div>
    <button class="hud-chip" data-act="deck" title="Look through your deck (D)">${icon('deck')}<span class="stack"><small>DECK</small>${run.deck.length} cards</span></button>
    <button class="icon-btn" data-act="help" title="How to play" aria-label="How to play">?</button>
    <button class="icon-btn" data-act="mute" title="Sound on or off (M)" aria-label="Toggle sound">${icon(sound.muted ? 'mute' : 'sound')}</button>
  </header>`;
}

/** The whole run in one strip: roads taken, floors ahead, the Baron. */
function routeStripHtml() {
  const run = G.run;
  const stops = run.map.map((floorNodes, i) => {
    const floor = i + 1;
    const visited = floorNodes.find((n) => run.path.includes(n.id));
    const here = run.floor === floor && visited;
    if (floor === 8) {
      return `<div class="route-stop boss-stop ${here ? 'here' : ''}" title="Baron Stormkettle">${icon('kettle')}<span class="stop-tag">BOSS</span></div>`;
    }
    if (visited) {
      return `<div class="route-stop ${here ? 'here' : 'done'}" title="Floor ${floor}: ${NODE_KINDS[visited.type].label}">${icon(NODE_KINDS[visited.type].icon)}</div>`;
    }
    if (floor === 7) return `<div class="route-stop" title="Floor 7: a nap before the Baron">${icon('moon')}</div>`;
    return `<div class="route-stop" title="Floor ${floor}"><b style="color:#a37c46;font-size:16px">${floor}</b></div>`;
  }).join('');
  const relics = run.relics.map((id) => {
    const r = relicById(id);
    return `<div class="relic-chip" title="${esc(r.name)} — ${esc(r.text)}">${relicArt(r.art)}</div>`;
  }).join('');
  return `<div class="route-strip">
    <span class="route-label">THE<br>ROAD</span>
    <div class="route-track">${stops}</div>
    <div class="hud-spacer"></div>
    <div class="relic-shelf"><span class="route-label">TRINKETS</span>${relics}</div>
  </div>`;
}

const chrome = (inner) => `<div class="game">${hudHtml()}${routeStripHtml()}${inner}</div>`;

/* ---------------- cards ---------------- */

function cardHtml(id, { index = null, playable = true, big = false, act = 'card', price = null, sold = false, dealt = false, count = 5 } = {}) {
  const def = cardById(id);
  const middle = (count - 1) / 2;
  const tilt = index !== null && !big && act === 'card' ? (index - middle) * 1.6 : 0;
  const lift = index !== null && !big && act === 'card' ? Math.abs(index - middle) * 5 : 0;
  return `<button class="card ${def.kind.toLowerCase()} ${playable ? 'playable' : 'unplayable'} ${big ? 'big' : ''} ${sold ? 'sold' : ''} ${dealt ? 'dealt' : ''}"
      style="--tilt:${tilt}deg;--lift:${lift}px;--i:${index ?? 0}"
      data-act="${act}" data-index="${index ?? ''}" data-card="${id}"
      aria-label="${esc(def.name)}, costs ${def.cost}. ${esc(def.text.replace(/<[^>]+>/g, ''))}"
      title="${esc(def.name)}${def.tags.length ? ` · ${def.tags.join(' · ')}` : ''}">
    <span class="card-top">
      <span class="cost-orb ${def.cost === 0 ? 'free' : ''}">${def.cost}</span>
      <span class="card-name">${esc(def.name)}</span>
      ${index !== null && !big && act === 'card' ? `<span class="key-hint">${index + 1}</span>` : ''}
    </span>
    <span class="card-art">${cardArt(def)}</span>
    <span class="card-kind">${def.kind.toUpperCase()}${def.aim === 'all' ? ' · ALL' : ''}</span>
    <span class="card-text"><span>${def.text}</span></span>
    <span class="rarity-gem ${def.rarity}"></span>
    ${price !== null ? `<span class="price-tag">${icon('berries')}${price}</span>` : ''}
  </button>`;
}

/* ---------------- battle screen ---------------- */

function statusChips(fighter, isHero = false) {
  const chips = [];
  if (fighter.jam > 0) chips.push(`<span class="status-chip jam" title="Jam: takes 2 per Jam at the end of your turn">${icon('jam')}JAM ${fighter.jam}</span>`);
  if (fighter.ripe > 0) chips.push(`<span class="status-chip ripe" title="Ripe: attacks deal 50% more">${icon('sun')}RIPE ${fighter.ripe}</span>`);
  if (fighter.might > 0) chips.push(`<span class="status-chip might" title="Might: attacks deal extra damage">${icon('up')}MIGHT ${fighter.might}</span>`);
  if (isHero && fighter.soaked > 0) chips.push(`<span class="status-chip soaked" title="Soaked: your attacks deal 25% less">${icon('drop')}SOAKED</span>`);
  if (isHero) {
    const names = { preserves: 'PRESERVES', 'thick-fur': 'THICK FUR', banner: 'BANNER' };
    [...new Set(fighter.powers)].forEach((p) =>
      chips.push(`<span class="status-chip power">${icon('flag')}${names[p] || p}</span>`));
  }
  return chips.length ? `<div class="status-row">${chips.join('')}</div>` : '';
}

function hpBar(hp, maxHp, hero = false) {
  const pct = Math.max(0, Math.min(100, (hp / maxHp) * 100));
  return `<div class="hpbar"><div class="fill ${hero ? 'hero-fill' : ''}" style="width:${pct}%"></div>
    <div class="nums">${icon('heart')}${hp} / ${maxHp}</div></div>`;
}

function intentBubble(foe) {
  if (!foe.alive || !foe.intent) return '';
  const s = intentSummary(foe.intent, foe);
  const kind = foe.intent.kind;
  return `<div class="intent ${kind} ${s.danger ? 'danger' : ''}" title="${esc(foe.name)} will use ${esc(s.label)}">
    ${icon(s.icon)}<span class="big">${s.big}</span><span class="move-name">${esc(s.label)}</span>
  </div>`;
}

function battleHtml() {
  const b = G.battle;
  const run = G.run;
  const boss = b.type === 'boss';
  const foes = b.foes.map((foe) => `
    <div class="fighter foe ${boss ? 'boss' : foe.size > 1.05 ? 'big' : ''} ${foe.alive ? '' : 'dead'} ${b.target === foe.index && foe.alive ? 'aimed' : ''}"
         data-fighter="${foe.index}" data-act="foe" data-index="${foe.index}" role="button" tabindex="0"
         aria-label="Aim at ${esc(foe.name)}, ${foe.hp} health" title="${esc(foe.blurb)}">
      ${intentBubble(foe)}
      <div class="art ${foe.index % 2 ? 'bob-slow' : 'bob'}">${foeArt(foe.id)}
        ${foe.block > 0 ? `<div class="block-badge">${icon('shield')}<b>${foe.block}</b></div>` : ''}
        ${b.target === foe.index && foe.alive && b.foes.filter((f) => f.alive).length > 1 ? '<div class="aim-tag">▼ AIMED</div>' : ''}
      </div>
      <div class="plate">
        <div class="who">${esc(foe.name)}</div>
        ${hpBar(foe.hp, foe.maxHp)}
        ${statusChips(foe)}
      </div>
    </div>`).join('');

  const jars = [];
  const shown = Math.max(3, b.energy);
  for (let i = 0; i < shown; i++) {
    jars.push(`<svg class="jar ${i < b.energy ? '' : 'spent'} ${i >= 3 ? 'bonus' : ''}" viewBox="-24 -24 48 66">${jamJar(0, 0, 1.05)}</svg>`);
  }
  const incoming = incomingDamage(b);
  const hand = b.hand.map((id, i) =>
    cardHtml(id, { index: i, count: b.hand.length, playable: cardPlayable(b, i).ok && !G.busy, dealt: G.dealt })).join('');

  return chrome(`
  <main class="scene" id="scene">
    ${sceneryArt({ floor: run.floor, boss })}
    <div class="combatants">
      <div class="fighter hero" data-fighter="hero">
        <div class="art bob-slow">${heroArt()}
          ${b.hero.block > 0 ? `<div class="block-badge">${icon('shield')}<b>${b.hero.block}</b></div>` : ''}
        </div>
        <div class="plate">
          <div class="who">Mabel <span class="role">· JAM CAPTAIN</span></div>
          ${hpBar(b.hero.hp, b.hero.maxHp, true)}
          ${statusChips(b.hero, true)}
        </div>
      </div>
      <div class="foes">${foes}</div>
    </div>
    <div class="floaters" id="floaters"></div>
    <div id="banner-slot"></div>
  </main>
  <section class="handbar">
    <div class="hand-hint">${G.message || 'Click a foe to <b>aim</b> · click a card to play it · <b>Jam</b> ticks every turn, <b>Pop</b> it for 5 each!'}</div>
    <div class="energy-panel">
      <div class="energy-box" title="Energy: jam jars refill every turn">
        <div class="energy-jars">${jars.join('')}</div>
        <div class="energy-num">${b.energy}<small> / 3</small></div>
        <div class="energy-word">ENERGY</div>
      </div>
      <button class="pile-btn" data-act="deck" title="Your draw pile and whole deck">${icon('deck')}<span><span class="n">${b.drawPile.length}</span><small>DRAW</small></span></button>
    </div>
    <div class="hand" data-count="${b.hand.length}">${hand || '<div style="color:#f7e3bd;font-weight:900;font-size:19px;padding-bottom:90px">No cards left — end the turn!</div>'}</div>
    <div class="turn-panel">
      <div class="incoming" title="Damage the bubbles are promising this turn">INCOMING <b>${incoming}</b></div>
      <button class="end-turn" data-act="end-turn" ${G.busy || b.over ? 'disabled' : ''}>END<br>TURN<small>PRESS E ⏎</small></button>
      <button class="pile-btn" data-act="deck" title="Discard pile">${icon('discard')}<span><span class="n">${b.discard.length}</span><small>DISCARD</small></span></button>
    </div>
  </section>`);
}

/* ---------------- the branching map ---------------- */

function nodePosition(node) {
  const x = 6.5 + (node.floor - 1) * 12.05;
  const lanes = { 1: [50], 2: [31, 69], 3: [20, 50, 80] }[node.lanes];
  return { x, y: lanes[node.lane] + node.wobble / 9 };
}

function mapHtml() {
  const run = G.run;
  const open = new Set(availableNodes(run).map((n) => n.id));
  const edges = [];
  for (const node of run.map.flat()) {
    const a = nodePosition(node);
    for (const nextId of node.next) {
      const b = nodePosition(nodeById(run, nextId));
      const taken = run.path.includes(node.id) && run.path.includes(nextId);
      const live = (run.currentId === node.id && open.has(nextId)) || (!run.currentId && node.floor === 1);
      const midX = ((a.x + b.x) / 2) * 12;
      edges.push(`<path d="M${a.x * 12} ${a.y * 5} C${midX} ${a.y * 5}, ${midX} ${b.y * 5}, ${b.x * 12} ${b.y * 5}"
        fill="none" stroke="${taken ? '#2f8a44' : live ? '#c92a42' : '#c49a5e'}"
        stroke-width="${taken || live ? 6 : 4.5}" stroke-dasharray="${taken ? 'none' : '1 13'}"
        stroke-linecap="round" opacity="${live || taken ? 1 : 0.85}"/>`);
    }
  }
  const nodes = run.map.flat().map((node) => {
    const p = nodePosition(node);
    const kind = NODE_KINDS[node.type];
    const isOpen = open.has(node.id);
    const tag = node.type === 'boss' ? 'button' : isOpen ? 'button' : 'div';
    return `<${tag} class="map-node ${node.type} ${node.type === 'boss' ? 'boss-node' : ''} ${isOpen ? 'available' : ''} ${run.path.includes(node.id) ? 'visited' : ''}"
        style="left:${p.x}%;top:${p.y}%" ${isOpen ? `data-act="node" data-id="${node.id}"` : ''}
        title="Floor ${node.floor} · ${kind.label} — ${kind.hint}" aria-label="Floor ${node.floor}, ${kind.label}">
      <span class="pin">${node.type === 'boss' ? foeArt('stormkettle') : icon(kind.icon)}</span>
      <span class="pin-label">${node.type === 'boss' ? 'BARON STORMKETTLE' : kind.label}</span>
    </${tag}>`;
  }).join('');
  const current = run.currentId ? nodeById(run, run.currentId) : null;
  const wagonPos = current ? nodePosition(current) : { x: 6.5, y: 50 };
  const nextFloor = Math.min(8, run.floor + 1);
  return chrome(`
  <main class="scene">
    ${sceneryArt({ floor: Math.max(1, run.floor) })}
    <div class="screen-title">
      <h1>Choose the <span class="jam-word">road</span></h1>
      <p>Floor <b>${nextFloor} of 8</b> · ${floorName(nextFloor)} · elites guard trinkets, naps mend capybaras</p>
    </div>
    <div class="map-stage">
      <div class="map-board">
        <svg class="map-edges" viewBox="0 0 1200 500" preserveAspectRatio="none">${edges.join('')}</svg>
        ${run.map.map((_, i) => `<span class="map-floor-label" style="left:${6.5 + i * 12.05}%">${i === 7 ? 'FESTIVAL GATE' : `FLOOR ${i + 1}`}</span>`).join('')}
        <div class="map-festival">${festivalArt()}</div>
        ${nodes}
        <div class="map-wagon" style="left:${wagonPos.x}%;top:${wagonPos.y}%">${heroArt()}</div>
        <div class="map-legend">
          <span>${icon('sword')}Battle</span><span>${icon('horns')}Elite</span>
          <span>${icon('moon')}Nap</span><span>${icon('berries')}Shop</span><span>${icon('question')}Tale</span>
        </div>
      </div>
    </div>
  </main>`);
}

/* ---------------- rewards, naps, Hazel, tales ---------------- */

function rewardHtml() {
  const r = G.reward;
  const run = G.run;
  const relic = r.relic ? relicById(r.relic) : null;
  return chrome(`
  <main class="scene">
    ${sceneryArt({ floor: run.floor })}
    <div class="screen-title">
      <h1><span class="jam-word">VICTORY!</span> Pick 1 card</h1>
      <p>The wagon rolls on · your deck grows from <b>${run.deck.length}</b> cards · or skip and stay lean</p>
    </div>
    <div class="side-hero">${heroArt()}</div>
    <div class="choice-stage">
      <div class="spoils-row">
        <div class="spoil-chip">${icon('berries')}<span>+${r.berries} berries<small>shaken loose in the scuffle</small></span></div>
        ${relic ? `<div class="spoil-chip">${relicArt(relic.art)}<span>${esc(relic.name)}<small>${esc(relic.text)}</small></span></div>` : ''}
        ${r.stolen ? `<div class="spoil-chip">${icon('berries')}<span>-${r.stolen} berries<small>the crow sends his regards</small></span></div>` : ''}
      </div>
      <div class="card-row">
        ${r.cards.map((id, i) => cardHtml(id, { index: i, big: true, act: 'reward-pick' })).join('')}
      </div>
      <div class="choice-actions">
        <button class="ghost-btn" data-act="reward-skip">Skip the card →</button>
      </div>
    </div>
  </main>`);
}

function restHtml() {
  const run = G.run;
  return chrome(`
  <main class="scene">
    ${sceneryArt({ floor: run.floor, meadow: run.floor >= 7 })}
    <div class="screen-title">
      <h1>A <span class="jam-word">nap spot</span></h1>
      <p>${run.floor >= 7 ? 'Tomorrow: <b>Baron Stormkettle</b>. Tonight: stars, plums, no weather at all.' : 'Warm grass, cool jam, absolutely no clouds.'}</p>
    </div>
    <div class="panel-stage">
      <div class="panel-figure">${heroArt()}</div>
      <div class="choices">
        <button class="choice-btn" data-act="rest-nap">${icon('moon')}
          <span><span class="c-label">A proper nap</span><br><span class="c-sub">Heal 24 HP (you have ${run.hp} / ${run.maxHp})</span></span></button>
        <button class="choice-btn" data-act="rest-feast">${icon('heart')}
          <span><span class="c-label">The big breakfast</span><br><span class="c-sub">+7 Max HP, and heal 7. Permanently rounder.</span></span></button>
        <button class="choice-btn" data-act="rest-tidy">${icon('deck')}
          <span><span class="c-label">Tidy the wagon</span><br><span class="c-sub">Remove 1 card from your deck for good.</span></span></button>
      </div>
    </div>
  </main>`);
}

function shopHtml() {
  const s = G.shop;
  const run = G.run;
  const relic = s.relic ? relicById(s.relic.id) : null;
  return chrome(`
  <main class="scene">
    ${sceneryArt({ floor: run.floor })}
    <div class="screen-title">
      <h1>Hazel's <span class="jam-word">stall</span></h1>
      <p>“For you, Mabel? Practically free.” · You have <b>${run.berries} berries</b></p>
    </div>
    <div class="side-hero" style="width:252px">${shopkeeperArt()}</div>
    <div class="choice-stage" style="padding-bottom:20px">
      <div class="card-row" style="gap:24px">
        ${s.cards.map((c, i) => cardHtml(c.id, { index: i, big: true, act: 'shop-card', price: c.price, sold: c.sold, playable: run.berries >= c.price })).join('')}
      </div>
      <div class="choice-actions" style="margin-top:30px;flex-wrap:wrap;justify-content:center">
        ${relic ? `<button class="ghost-btn" data-act="shop-relic" ${s.relic.sold || run.berries < s.relic.price ? 'disabled' : ''} title="${esc(relic.text)}">${esc(relic.name)} · ${s.relic.price} berries</button>` : ''}
        <button class="ghost-btn" data-act="shop-bun" ${s.bun.sold || run.berries < s.bun.price ? 'disabled' : ''}>Warm bun +16 HP · ${s.bun.price}</button>
        <button class="ghost-btn" data-act="shop-remove" ${s.remove.sold || run.berries < s.remove.price ? 'disabled' : ''}>Remove a card · ${s.remove.price}</button>
        <button class="big-btn teal" data-act="leave" style="font-size:19px;padding:10px 28px">Roll on →</button>
      </div>
    </div>
  </main>`);
}

function eventHtml() {
  const ev = G.event;
  const run = G.run;
  return chrome(`
  <main class="scene">
    ${sceneryArt({ floor: run.floor })}
    <div class="screen-title"><h1>${esc(ev.title)}</h1></div>
    <div class="panel-stage" style="padding-top:84px">
      <div class="panel-figure">${eventArt(ev.art)}</div>
      <div class="choices">
        <div class="story">${esc(ev.text)}</div>
        ${ev.choices.map((c, i) => `
          <button class="choice-btn" data-act="event-choice" data-index="${i}" ${c.cost && run.berries < c.cost ? 'disabled' : ''}>
            ${icon(c.gain === 'heal' ? 'heart' : c.gain === 'berries' ? 'berries' : c.gain === 'card' ? 'deck' : c.gain === 'maxhp' ? 'up' : 'jam')}
            <span><span class="c-label">${esc(c.label)}</span><br><span class="c-sub">${esc(c.sub)}</span></span>
            ${c.cost ? `<span class="c-cost">${c.cost} berries</span>` : ''}
          </button>`).join('')}
      </div>
    </div>
  </main>`);
}

/* ---------------- title meadow and endings ---------------- */

function titleHtml() {
  const seed = params.get('seed') || '';
  return `<div class="game">
  <main class="scene">
    ${sceneryArt({ floor: 6, meadow: true })}
    <div class="title-stage">
      <div class="title-top">
        <span class="title-badge">A ROGUELIKE DECKBUILDER</span>
        <div class="game-logo">CAPYBARA<br><span class="jam-word">JAM</span> <span class="teal-word">CARAVAN</span></div>
        <div class="title-sub">8 floors of orchard · one wagon of jam · <b>Baron Stormkettle</b> at the festival gate</div>
      </div>
      <div class="title-bottom">
        <div class="title-hero">${heroArt()}</div>
        <div class="title-menu">
          <button class="big-btn" data-act="start" id="start-btn">▶ START THE RUN</button>
          <div class="how-row">
            <div class="how-chip">${icon('sword')}<b>Read intents</b>Every foe shows its next move</div>
            <div class="how-chip">${icon('jam')}<b>Stack &amp; pop Jam</b>5 damage per sticky stack</div>
            <div class="how-chip">${icon('deck')}<b>Build the deck</b>26 cards, trinkets, naps, tales</div>
          </div>
          <label class="seed-row">SEED <input id="seed-input" value="${esc(seed)}" placeholder="random" maxlength="12" aria-label="Run seed">
          <span>same seed, same orchard</span></label>
        </div>
        <div class="title-foes">
          <div class="tf-cloud">${foeArt('raincloud')}</div>
          <div class="tf-kettle">${foeArt('stormkettle')}</div>
        </div>
      </div>
    </div>
  </main></div>`;
}

function endHtml() {
  const run = G.run;
  const won = run.won;
  return chrome(`
  <main class="scene">
    ${sceneryArt({ floor: 8, meadow: won, boss: !won })}
    <div class="screen-title">
      <h1>${won ? 'THE JAM <span class="jam-word">ARRIVES!</span>' : 'Rained <span class="jam-word">out…</span>'}</h1>
      <p>${won
        ? 'The Baron whistles himself hoarse, shrugs, and asks for toast. <b>Festival saved.</b>'
        : `The wagon bogs down on floor <b>${run.floor} of 8</b>. Mabel naps. The orchard reshuffles.`}</p>
    </div>
    <div class="end-figures">
      <div class="ef-hero">${heroArt()}</div>
      ${won ? `<div class="ef-fest">${festivalArt()}</div>` : `<div class="ef-fest" style="width:300px">${foeArt('raincloud')}</div>`}
    </div>
    <div class="end-stage">
      <div class="stat-row">
        <div class="stat-chip"><b>${run.battlesWon}</b><small>BATTLES WON</small></div>
        <div class="stat-chip"><b>${run.deck.length}</b><small>CARDS IN DECK</small></div>
        <div class="stat-chip"><b>${run.relics.length}</b><small>TRINKETS</small></div>
        <div class="stat-chip"><b>${run.cardsPlayed}</b><small>CARDS PLAYED</small></div>
        <div class="stat-chip"><b>${esc(run.seed)}</b><small>SEED</small></div>
      </div>
      <button class="big-btn" data-act="again">${won ? '↻ ANOTHER RUN' : '↻ TRY AGAIN — NEW ORCHARD'}</button>
    </div>
  </main>`);
}

function modalHtml() {
  if (!G.modal) return '';
  if (G.modal === 'help') {
    return `<div class="modal-backdrop" data-act="close-modal"><div class="modal" role="dialog" aria-label="How to play">
      <button class="icon-btn modal-close" data-act="close-modal" aria-label="Close">✕</button>
      <h2>${icon('jam')}How to drive a jam caravan</h2>
      <p class="modal-sub">Get Mabel and her wagon through 8 floors of orchard to the Harvest Festival.</p>
      <div class="help-cols">
        <div>
          <h3>Battle</h3>
          <p>Every foe's bubble shows its <b>next move</b> — plan around it. You have <b>3 energy</b> and 5 cards a turn. Click a foe to aim, click a card to play it, then end the turn.</p>
          <h3>Jam is the whole trick</h3>
          <p><b>Jam</b> ticks for 2 per stack each turn — or <b>Pop</b> it for 5 a stack, straight through Block. <b>Ripe</b> makes attacks hit 50% harder. <b>Block</b> stops damage, and one card throws it all back.</p>
        </div>
        <div>
          <h3>The road</h3>
          <p>Pick your path: battles grow the deck, <b>elites</b> guard trinkets, naps mend you, Hazel sells cards, and tales happen to people who stop. Floor 8 is the Baron.</p>
          <h3>Keys</h3>
          <p><kbd>1</kbd>–<kbd>8</kbd> play cards · <kbd>E</kbd> end turn · <kbd>←</kbd><kbd>→</kbd> aim · <kbd>D</kbd> deck · <kbd>M</kbd> mute</p>
        </div>
      </div>
    </div></div>`;
  }
  const removing = G.modal === 'remove';
  const counts = {};
  G.run.deck.forEach((id) => { counts[id] = (counts[id] || 0) + 1; });
  const cards = removing
    ? G.run.deck.map((id, i) => cardHtml(id, { index: i, act: 'remove-card' })).join('')
    : Object.entries(counts).map(([id, n]) =>
        `<div style="position:relative">${cardHtml(id, { act: 'noop' })}
         ${n > 1 ? `<span class="aim-tag" style="bottom:auto;top:-10px">× ${n}</span>` : ''}</div>`).join('');
  return `<div class="modal-backdrop"><div class="modal" role="dialog" aria-label="Your deck">
    <button class="icon-btn modal-close" data-act="close-modal" aria-label="Close">✕</button>
    <h2>${icon('deck')}${removing ? 'Remove which card?' : `Your deck · ${G.run.deck.length} cards`}</h2>
    <p class="modal-sub">${removing ? 'Gone for the rest of the run. Lean decks draw their best cards more often.' : `Seed ${esc(G.run.seed)} · trinkets: ${G.run.relics.map((id) => esc(relicById(id).name)).join(', ')}`}</p>
    <div class="deck-grid">${cards}</div>
  </div></div>`;
}

/* ---------------- rendering and juice ---------------- */

function render() {
  const screens = {
    title: titleHtml, map: mapHtml, battle: battleHtml, reward: rewardHtml,
    rest: restHtml, shop: shopHtml, event: eventHtml, end: endHtml,
  };
  app.innerHTML = screens[G.screen]() + modalHtml();
  G.dealt = false;
}

function showBanner(text, teal = false) {
  const slot = document.getElementById('banner-slot');
  if (!slot || FAST) return;
  slot.innerHTML = `<div class="turn-banner ${teal ? 'teal' : ''}">${text}</div>`;
  setTimeout(() => { slot.innerHTML = ''; }, 920);
}

/** Battle events become floating numbers, shakes and little sounds. */
function showEvents(events) {
  const layer = document.getElementById('floaters');
  const scene = document.getElementById('scene');
  if (!layer || !scene) return;
  const sceneBox = scene.getBoundingClientRect();
  const perFighter = {};
  let delay = 0;
  const place = (who, text, cls) => {
    const el = scene.querySelector(`[data-fighter="${who}"] .art`) || scene.querySelector(`[data-fighter="${who}"]`);
    if (!el) return;
    const box = el.getBoundingClientRect();
    perFighter[who] = (perFighter[who] || 0) + 1;
    const div = document.createElement('div');
    div.className = `floater ${cls}`;
    div.textContent = text;
    div.style.left = `${box.left - sceneBox.left + box.width / 2 + (perFighter[who] % 2 ? 26 : -26)}px`;
    div.style.top = `${box.top - sceneBox.top + box.height * 0.34 - (perFighter[who] - 1) * 30}px`;
    div.style.animationDelay = `${delay}ms`;
    layer.appendChild(div);
    setTimeout(() => div.remove(), 1600 + delay);
    delay += FAST ? 0 : 90;
    const fighter = scene.querySelector(`[data-fighter="${who}"]`);
    if (fighter && (cls === 'hurt' || cls === '')) {
      fighter.classList.remove('shake');
      void fighter.offsetWidth;
      fighter.classList.add('shake');
    }
  };
  for (const ev of events) {
    if (ev.type === 'damage' && ev.amount > 0) {
      if (ev.through > 0) place(ev.who, `-${ev.through}`, ev.who === 'hero' ? 'hurt' : '');
      if (ev.blocked > 0) place(ev.who, `🛡 ${ev.blocked}`, 'blocked');
      if (ev.who === 'hero' && ev.through > 0) sound.hurt(); else sound.thump(ev.through >= 16);
    } else if (ev.type === 'jam') place(ev.who, `+${ev.amount} JAM`, 'jammy');
    else if (ev.type === 'jam-tick') { place(ev.who, `-${ev.amount} jam`, 'jammy'); sound.jamPop(); }
    else if (ev.type === 'pop') { place(ev.who, 'POP!', 'jammy'); sound.jamPop(); }
    else if (ev.type === 'ripe') place(ev.who, 'RIPE!', 'jammy');
    else if (ev.type === 'block') { place(ev.who, `+${ev.amount} 🛡`, 'blocked'); sound.block(); }
    else if (ev.type === 'heal' && ev.amount > 0) { place('hero', `+${ev.amount} HP`, 'good'); sound.heal(); }
    else if (ev.type === 'might') place(ev.who, `+${ev.amount} MIGHT`, 'good');
    else if (ev.type === 'soaked') place('hero', 'SOAKED!', 'blocked');
    else if (ev.type === 'steal') place(ev.who, `-${ev.amount} berries`, 'jammy');
    else if (ev.type === 'fizzle') place(ev.who, 'no jam…', 'blocked');
    else if (ev.type === 'energy') place('hero', `+${ev.amount} energy`, 'good');
    else if (ev.type === 'power') place('hero', ev.name.toUpperCase(), 'good');
  }
}

/* ---------------- run flow ---------------- */

function startRun(seed) {
  G.run = createRun(seed || freshSeed());
  G.battle = null; G.reward = null; G.shop = null; G.event = null;
  G.modal = null; G.busy = false; G.message = '';
  G.screen = 'map';
  render();
  announce(`New run, seed ${G.run.seed}. Choose a floor 1 road.`);
}

function grantRelic(id) {
  if (!id || G.run.relics.includes(id)) return null;
  G.run.relics.push(id);
  if (id === 'lucky-acorn') { G.run.maxHp += 10; G.run.hp += 10; }
  return id;
}

function enterNode(node) {
  const run = G.run;
  travelTo(run, node);
  G.message = '';
  if (node.type === 'battle' || node.type === 'elite' || node.type === 'boss') {
    G.battle = createBattle({
      rng: run.rng, deck: run.deck, floor: node.floor, type: node.type,
      enemyIds: encounterFor(run.rng, node.floor, node.type),
      relics: run.relics, hp: run.hp, maxHp: run.maxHp,
    });
    drainEvents(G.battle);
    G.screen = 'battle';
    G.dealt = true;
    render();
    sound.draw();
    if (node.type === 'boss') showBanner('BARON STORMKETTLE');
    else if (node.type === 'elite') showBanner('ELITE!');
    announce(`Floor ${node.floor}. ${G.battle.foes.map((f) => f.name).join(' and ')}. Your turn.`);
  } else if (node.type === 'rest') { G.screen = 'rest'; render(); }
  else if (node.type === 'shop') { G.shop = rollShop(run); G.screen = 'shop'; render(); }
  else { G.event = rollEvent(run); G.screen = 'event'; render(); }
}

async function finishBattle() {
  const b = G.battle;
  const run = G.run;
  run.hp = Math.max(0, b.hero.hp);
  run.cardsPlayed += b.cardsPlayed;
  await sleep(760);
  if (!b.victory) {
    run.finished = true; run.won = false;
    G.screen = 'end'; render(); sound.defeat();
    announce('Rained out. The run ends here.');
    return;
  }
  run.battlesWon += 1;
  if (b.type === 'boss') {
    run.finished = true; run.won = true;
    G.screen = 'end'; render(); sound.festival();
    announce('The jam arrives. Festival saved!');
    return;
  }
  const stolen = Math.min(run.berries, b.berriesStolen);
  const spoils = battleSpoils(run.rng, b.type);
  run.berries = run.berries - stolen + spoils;
  const relic = b.type === 'elite' ? grantRelic(rollRelic(run.rng, run.relics)) : null;
  G.reward = {
    cards: rollCardRewards(run.rng, { elite: b.type === 'elite' }),
    berries: spoils, stolen, relic, type: b.type,
  };
  G.screen = 'reward';
  render();
  sound.victory();
  announce(`Victory. Pick one of three cards, or skip.`);
}

async function playCardUi(index) {
  const b = G.battle;
  if (!b || G.busy || b.over) return { ok: false };
  const check = cardPlayable(b, index);
  if (!check.ok) {
    sound.denied();
    G.message = check.why === 'energy' ? 'Not enough <b>energy</b> in the jars — end the turn or pick a cheaper card.' : G.message;
    render();
    return check;
  }
  G.message = '';
  const result = playCard(b, index);
  const events = drainEvents(b);
  render();
  sound.playCard();
  const hero = document.querySelector('[data-fighter="hero"]');
  if (hero && result.def.kind === 'Attack') hero.classList.add('lunge');
  showEvents(events);
  announce(`Played ${result.def.name}.`);
  if (b.over) { G.busy = true; await finishBattle(); G.busy = false; }
  return result;
}

async function endTurnUi() {
  const b = G.battle;
  if (!b || G.busy || b.over) return;
  G.busy = true;
  G.message = '';
  if (FAST) {
    endTurnInstant(b);
    drainEvents(b);
    G.dealt = true;
    render();
  } else {
    showBanner('ENEMY TURN');
    await sleep(430);
    const ended = finishPlayerTurn(b);
    render();
    showEvents(drainEvents(b));
    if (!ended) {
      await sleep(360);
      for (const foe of b.foes) {
        if (!foe.alive || b.over) continue;
        performFoeMove(b, foe);
        const events = drainEvents(b);
        render();
        const el = document.querySelector(`[data-fighter="${foe.index}"]`);
        if (el) el.classList.add('lunge-left');
        showEvents(events);
        await sleep(520);
      }
      if (!b.over) {
        beginPlayerTurn(b);
        drainEvents(b);
        G.dealt = true;
        render();
        sound.draw();
        showBanner('YOUR TURN', true);
      }
    }
  }
  G.busy = false;
  if (b.over) { G.busy = true; await finishBattle(); G.busy = false; }
  else {
    render(); // the enemy phase rendered while busy; hand the controls back
    announce(`Turn ${b.turn}. Incoming ${incomingDamage(b)}.`);
  }
}

function applyEventChoice(choice) {
  const run = G.run;
  if (choice.cost) run.berries -= choice.cost;
  if (choice.hurt) run.hp = Math.max(1, run.hp - choice.hurt);
  if (choice.gain === 'heal') { run.hp = Math.min(run.maxHp, run.hp + choice.amount); sound.heal(); }
  else if (choice.gain === 'berries') { run.berries += choice.amount; sound.coin(); }
  else if (choice.gain === 'maxhp') { run.maxHp += choice.amount; run.hp += choice.amount; sound.heal(); }
  else if (choice.gain === 'relic') {
    if (!grantRelic(rollRelic(run.rng, run.relics))) run.berries += 50;
    sound.victory();
  } else if (choice.gain === 'card') {
    G.reward = { cards: rollCardRewards(run.rng, { elite: true }), berries: 0, stolen: 0, relic: null, type: 'event' };
    G.screen = 'reward';
    render();
    return;
  }
  G.screen = 'map';
  render();
}

/* ---------------- input ---------------- */

const actions = {
  start() {
    const input = document.getElementById('seed-input');
    sound.click();
    startRun(input?.value.trim() || params.get('seed') || freshSeed());
  },
  again() { sound.click(); startRun(freshSeed()); },
  mute() { sound.toggleMute(); render(); },
  help() { G.modal = 'help'; render(); },
  deck() { if (G.run) { G.modal = 'deck'; render(); } },
  'close-modal'(el, ev) {
    if (ev.target === el || el.classList.contains('modal-close')) { G.modal = null; render(); }
  },
  noop() {},
  node(el) { sound.click(); enterNode(nodeById(G.run, el.dataset.id)); },
  foe(el) {
    const b = G.battle;
    const i = Number(el.dataset.index);
    if (b && b.foes[i]?.alive && !G.busy) { b.target = i; sound.click(); render(); }
  },
  card(el) { playCardUi(Number(el.dataset.index)); },
  'end-turn'() { endTurnUi(); },
  'reward-pick'(el) {
    G.run.deck.push(G.reward.cards[Number(el.dataset.index)]);
    sound.coin();
    G.reward = null; G.screen = 'map'; render();
  },
  'reward-skip'() { sound.click(); G.reward = null; G.screen = 'map'; render(); },
  leave() { sound.click(); G.screen = 'map'; render(); },
  'rest-nap'() { G.run.hp = Math.min(G.run.maxHp, G.run.hp + 24); sound.heal(); G.screen = 'map'; render(); },
  'rest-feast'() { G.run.maxHp += 7; G.run.hp += 7; sound.heal(); G.screen = 'map'; render(); },
  'rest-tidy'() { G.modal = 'remove'; G.removeNext = 'map'; render(); },
  'shop-card'(el) {
    const item = G.shop.cards[Number(el.dataset.index)];
    if (item.sold || G.run.berries < item.price) { sound.denied(); return; }
    G.run.berries -= item.price; item.sold = true; G.run.deck.push(item.id);
    sound.coin(); render();
  },
  'shop-relic'() {
    const item = G.shop.relic;
    if (!item || item.sold || G.run.berries < item.price) return;
    G.run.berries -= item.price; item.sold = true; grantRelic(item.id);
    sound.victory(); render();
  },
  'shop-bun'() {
    const item = G.shop.bun;
    if (item.sold || G.run.berries < item.price) return;
    G.run.berries -= item.price; item.sold = true;
    G.run.hp = Math.min(G.run.maxHp, G.run.hp + item.heal);
    sound.heal(); render();
  },
  'shop-remove'() {
    if (G.shop.remove.sold || G.run.berries < G.shop.remove.price) return;
    G.run.berries -= G.shop.remove.price; G.shop.remove.sold = true;
    G.modal = 'remove'; G.removeNext = 'shop'; render();
  },
  'remove-card'(el) {
    G.run.deck.splice(Number(el.dataset.index), 1);
    G.modal = null;
    G.screen = G.removeNext || 'map';
    G.removeNext = null;
    sound.click(); render();
  },
  'event-choice'(el) { applyEventChoice(G.event.choices[Number(el.dataset.index)]); },
};

app.addEventListener('click', (ev) => {
  const el = ev.target.closest('[data-act]');
  if (!el) return;
  const fn = actions[el.dataset.act];
  if (fn) fn(el, ev);
});
app.addEventListener('keydown', (ev) => {
  if (ev.key === 'Enter' && ev.target.matches?.('[data-act="foe"]')) actions.foe(ev.target);
});

document.addEventListener('keydown', (ev) => {
  if (ev.target.matches?.('input')) {
    if (ev.key === 'Enter') actions.start();
    return;
  }
  const key = ev.key.toLowerCase();
  if (key === 'escape' && G.modal) { G.modal = null; render(); return; }
  if (key === 'm') { actions.mute(); return; }
  if (key === 'd' && G.run && !G.modal) { actions.deck(); return; }
  if (G.screen === 'title' && (key === 'enter' || key === ' ')) { ev.preventDefault(); actions.start(); return; }
  if (G.screen !== 'battle' || G.modal || G.busy) return;
  if (/^[1-8]$/.test(key)) playCardUi(Number(key) - 1);
  else if (key === 'e' || key === ' ') { ev.preventDefault(); endTurnUi(); }
  else if (key === 'arrowleft' || key === 'arrowright') {
    const b = G.battle;
    const living = b.foes.filter((f) => f.alive);
    const at = living.findIndex((f) => f.index === b.target);
    const next = living[(at + (key === 'arrowright' ? 1 : -1) + living.length) % living.length];
    if (next) { b.target = next.index; render(); }
  }
});

/* ---------------- staged moments for screenshots ----------------
   Real runs, real battles, real cards — just driven to an exact turn
   so the cover shows the game the way a player meets it. */

function findPath(run, targetFloor, targetType = null) {
  const walk = (node, path) => {
    if (node.floor === targetFloor) return (!targetType || node.type === targetType) ? path : null;
    for (const id of node.next) {
      const found = walk(nodeById(run, id), [...path, nodeById(run, id)]);
      if (found) return found;
    }
    return null;
  };
  for (const start of run.map[0]) {
    const found = walk(start, [start]);
    if (found) return found;
  }
  return null;
}

function stageRun(seed, floor, type, { deck, relics, hp, maxHp = 72, berries }) {
  const run = createRun(seed);
  G.run = run;
  const path = findPath(run, floor, type) || findPath(run, floor);
  path.forEach((node) => travelTo(run, node));
  run.deck = deck;
  run.relics = relics;
  run.hp = hp; run.maxHp = maxHp; run.berries = berries;
  run.battlesWon = Math.max(0, floor - 1);
  return run;
}

function stageBattle({ enemyIds, type = 'battle', hand, draw, discard, turn = 3 }) {
  const run = G.run;
  const b = createBattle({
    rng: run.rng, deck: run.deck, floor: run.floor, type,
    enemyIds, relics: run.relics, hp: run.hp, maxHp: run.maxHp,
  });
  const rest = [...run.deck];
  hand.forEach((id) => rest.splice(rest.indexOf(id), 1));
  b.hand = [...hand];
  b.discard = rest.slice(0, discard);
  b.drawPile = rest.slice(discard, discard + draw);
  b.exhausted = rest.slice(discard + draw);
  b.turn = turn;
  b.energy = 3;
  b.firstAttackDone = false;
  drainEvents(b);
  G.battle = b;
  G.screen = 'battle';
  G.dealt = false;
  return b;
}

const STARTER_PLUS = [
  'paw-swipe', 'paw-swipe', 'paw-swipe', 'paw-swipe',
  'picnic-guard', 'picnic-guard', 'picnic-guard', 'picnic-guard',
  'jam-splash', 'jam-splash',
];

function setupShot(name, seed) {
  if (name === 'map') {
    stageRun(seed, 2, null, {
      deck: [...STARTER_PLUS, 'sun-ripen', 'jam-cannon'],
      relics: ['brass-spoon', 'berry-compass'], hp: 66, berries: 132,
    });
    G.screen = 'map';
  } else if (name === 'reward') {
    stageRun(seed, 5, 'elite', {
      deck: [...STARTER_PLUS, 'sun-ripen', 'jam-cannon', 'plum-pop', 'blanket-fort', 'second-breakfast'],
      relics: ['brass-spoon', 'berry-compass', 'jam-thermos'], hp: 57, berries: 164,
    });
    G.reward = {
      cards: ['melon-meteor', 'preserves', 'picnic-finale'],
      berries: 46, stolen: 0, relic: 'jam-thermos', type: 'elite',
    };
    G.screen = 'reward';
  } else if (name === 'boss') {
    stageRun(seed, 8, 'boss', {
      deck: [...STARTER_PLUS, 'sun-ripen', 'jam-cannon', 'plum-pop', 'blanket-fort',
        'second-breakfast', 'golden-hour', 'jam-river', 'picnic-finale', 'melon-meteor'],
      relics: ['brass-spoon', 'berry-compass', 'jam-thermos', 'sun-hat'],
      hp: 49, maxHp: 79, berries: 88,
    });
    const b = stageBattle({
      enemyIds: ['stormkettle'], type: 'boss', turn: 5,
      hand: ['golden-hour', 'jam-river', 'plum-pop', 'picnic-finale', 'melon-meteor'],
      draw: 9, discard: 5,
    });
    b.hero.block = 14;
    b.hero.powers = ['preserves'];
    Object.assign(b.foes[0], {
      hp: 118, jam: 6, ripe: 2, might: 2,
      intent: { kind: 'attack', name: 'THUNDER WHISTLE', dmg: 20, hits: 1, soak: 1 },
    });
    G.message = 'The Baron is about to whistle for <b>22</b> — pop <b>6 Jam</b>, or throw your <b>14 Block</b>?';
  } else {
    // The cover: turn 3 on the Windy Lane, a cloud full of jam, a crow
    // winding up, and a hand that can end the argument two ways.
    stageRun(seed, 3, 'battle', {
      deck: [...STARTER_PLUS, 'sun-ripen', 'jam-cannon', 'plum-pop', 'blanket-fort', 'melon-meteor', 'second-breakfast'],
      relics: ['brass-spoon', 'berry-compass', 'jam-thermos'], hp: 64, berries: 128,
    });
    const b = stageBattle({
      enemyIds: ['raincloud', 'crow'], turn: 3,
      hand: ['sun-ripen', 'jam-cannon', 'plum-pop', 'blanket-fort', 'melon-meteor'],
      draw: 7, discard: 4,
    });
    b.hero.block = 9;
    Object.assign(b.foes[0], {
      hp: 31, jam: 5, ripe: 2,
      intent: { kind: 'attack', name: 'Downpour', dmg: 12, hits: 1 },
    });
    Object.assign(b.foes[1], {
      hp: 34, jam: 2,
      intent: { kind: 'attack', name: 'Peck Peck', dmg: 4, hits: 2 },
    });
    b.target = 0;
  }
  render();
}

/* ---------------- boot and test hooks ---------------- */

const shot = params.get('shot');
if (shot) setupShot(shot, params.get('seed') || '7');
else if (params.get('seed') && params.has('play')) startRun(params.get('seed'));
else render();

window.__game = {
  G,
  startRun,
  setupShot,
  enterNode,
  availableNodes: () => availableNodes(G.run),
  nodeById: (id) => nodeById(G.run, id),
  playCardUi,
  endTurnUi,
  actions,
  render,
  summary() {
    const b = G.battle;
    return {
      screen: G.screen,
      seed: G.run?.seed,
      floor: G.run?.floor,
      hp: G.run?.hp,
      deck: G.run?.deck.length,
      relics: G.run?.relics,
      won: G.run?.won,
      battle: b && G.screen === 'battle' ? {
        turn: b.turn, energy: b.energy, hand: [...b.hand],
        heroHp: b.hero.hp, block: b.hero.block,
        foes: b.foes.map((f) => ({ id: f.id, hp: f.hp, jam: f.jam, alive: f.alive, intent: f.intent?.name })),
        over: b.over, victory: b.victory,
      } : null,
    };
  },
};
