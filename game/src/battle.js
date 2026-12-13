// The battle engine: hands, jam jars, telegraphed intents and consequences.
//
// This file knows nothing about the DOM. It mutates one plain battle state
// and leaves a trail of little events ("damage", "jam", "block"…) that the
// screen turns into floating numbers and sounds. Because it is pure logic,
// a whole run can also be simulated headlessly in the tests.

import { cardById } from './cards.js';
import { chooseIntent, enemyById, scaledHp } from './enemies.js';

export const HAND_SIZE = 5;
export const BASE_ENERGY = 3;
export const MAX_HAND = 8;

function emit(state, event) {
  state.events.push(event);
}

/** Drain the events since the last render, for floating numbers. */
export function drainEvents(state) {
  const out = state.events;
  state.events = [];
  return out;
}

function makeFoe(id, floor, type, index) {
  const def = enemyById(id);
  const hp = scaledHp(def, floor, type);
  return {
    id, index, name: def.name, size: def.size, blurb: def.blurb,
    hp, maxHp: hp, block: 0, jam: 0, ripe: 0, might: 0,
    intent: null, lastMove: null, repeat: 0, alive: true,
  };
}

/**
 * Set the picnic blanket: shuffle the deck, seat the foes, apply trinkets,
 * telegraph the first intents and deal the opening hand.
 */
export function createBattle({ rng, deck, enemyIds, floor = 1, type = 'battle', relics = [], hp, maxHp }) {
  const state = {
    rng, floor, type, relics: [...relics],
    hero: { hp, maxHp, block: 0, might: 0, soaked: 0, powers: [] },
    foes: enemyIds.map((id, i) => makeFoe(id, floor, type, i)),
    drawPile: rng.shuffle(deck), hand: [], discard: [], exhausted: [],
    energy: BASE_ENERGY, turn: 0, target: 0,
    firstAttackDone: false, over: false, victory: false, berriesStolen: 0,
    cardsPlayed: 0, events: [],
  };
  if (relics.includes('sun-hat')) state.hero.block += 8;
  if (relics.includes('jam-thermos')) state.foes.forEach((f) => { f.jam += 2; });
  beginPlayerTurn(state, { opening: true });
  return state;
}

export const livingFoes = (state) => state.foes.filter((f) => f.alive);

/** Keep the aim reticle on somebody still standing. */
export function fixTarget(state) {
  if (!state.foes[state.target]?.alive) {
    const next = state.foes.findIndex((f) => f.alive);
    if (next >= 0) state.target = next;
  }
}

export function drawCards(state, n) {
  let drawn = 0;
  for (let i = 0; i < n && state.hand.length < MAX_HAND; i++) {
    if (!state.drawPile.length) {
      if (!state.discard.length) break;
      state.drawPile = state.rng.shuffle(state.discard);
      state.discard = [];
      emit(state, { type: 'shuffle' });
    }
    state.hand.push(state.drawPile.pop());
    drawn++;
  }
  if (drawn) emit(state, { type: 'draw', amount: drawn });
  return drawn;
}

/** A fresh turn: block fades, powers stir, jars refill, cards arrive. */
export function beginPlayerTurn(state, { opening = false } = {}) {
  const hero = state.hero;
  state.turn += 1;
  state.firstAttackDone = false;
  if (!opening) {
    hero.block = state.relics.includes('sturdy-basket') ? Math.min(8, hero.block) : 0;
    state.foes.forEach((f) => { if (f.ripe > 0) f.ripe -= 1; });
  }
  state.energy = BASE_ENERGY + (opening && state.relics.includes('picnic-bell') ? 1 : 0);
  if (hero.powers.includes('thick-fur')) gainBlock(state, 4, true);
  if (hero.powers.includes('preserves')) {
    livingFoes(state).forEach((f) => applyJam(state, f, 2));
  }
  state.foes.forEach((f) => {
    if (!f.alive) return;
    f.intent = chooseIntent(state.rng, f, state.turn);
  });
  let toDraw = HAND_SIZE + (hero.powers.includes('banner') ? 1 : 0);
  if (opening && state.relics.includes('berry-compass')) toDraw += 1;
  drawCards(state, toDraw - state.hand.length);
  fixTarget(state);
  emit(state, { type: 'turn', amount: state.turn });
}

export function gainBlock(state, amount, quiet = false) {
  state.hero.block += amount;
  if (!quiet) emit(state, { type: 'block', who: 'hero', amount });
}

export function applyJam(state, foe, amount) {
  if (!foe.alive) return;
  foe.jam += amount;
  emit(state, { type: 'jam', who: foe.index, amount });
}

export function applyRipe(state, foe, amount) {
  if (!foe.alive) return;
  foe.ripe += amount;
  emit(state, { type: 'ripe', who: foe.index, amount });
}

function checkFoeDown(state, foe) {
  if (foe.alive && foe.hp <= 0) {
    foe.hp = 0;
    foe.alive = false;
    foe.intent = null;
    emit(state, { type: 'foe-down', who: foe.index, name: foe.name });
    fixTarget(state);
  }
}

function checkBattleEnd(state) {
  if (state.hero.hp <= 0) {
    state.hero.hp = 0;
    state.over = true;
    state.victory = false;
  } else if (!livingFoes(state).length) {
    state.over = true;
    state.victory = true;
  }
  return state.over;
}

/**
 * One attack landing on a foe: Might and the Brass Spoon add, Soaked
 * dampens, Ripe sweetens, Block soaks up what it can.
 */
export function damageFoe(state, foe, base, { attack = true, ignoreBlock = false, spoon = false } = {}) {
  if (!foe.alive || base <= 0) return 0;
  let amount = base;
  if (attack) {
    amount += state.hero.might + (spoon ? 3 : 0);
    if (state.hero.soaked > 0) amount = Math.floor(amount * 0.75);
    if (foe.ripe > 0) amount = Math.floor(amount * 1.5);
  }
  amount = Math.max(0, amount);
  let through = amount;
  if (!ignoreBlock && foe.block > 0) {
    const stopped = Math.min(foe.block, amount);
    foe.block -= stopped;
    through = amount - stopped;
  }
  foe.hp -= through;
  emit(state, { type: 'damage', who: foe.index, amount, through, blocked: amount - through });
  checkFoeDown(state, foe);
  return through;
}

export function damageHero(state, amount, source = '') {
  const hero = state.hero;
  const stopped = Math.min(hero.block, amount);
  hero.block -= stopped;
  const through = amount - stopped;
  hero.hp -= through;
  emit(state, { type: 'damage', who: 'hero', amount, through, blocked: stopped, source });
  checkBattleEnd(state);
  return through;
}

/** Can this card be played right now, and if not, why not? */
export function cardPlayable(state, handIndex) {
  const id = state.hand[handIndex];
  if (!id || state.over) return { ok: false, why: 'over' };
  const def = cardById(id);
  if (def.cost > state.energy) return { ok: false, why: 'energy' };
  return { ok: true, def };
}

/**
 * Play a card from the hand at the aimed foe (or everyone, or Mabel).
 * Effects run in the order they are written on the card, so "Deal 5. If
 * Jammed, deal 5 again" reads exactly like it plays.
 */
export function playCard(state, handIndex) {
  const check = cardPlayable(state, handIndex);
  if (!check.ok) return check;
  const def = check.def;
  const [id] = state.hand.splice(handIndex, 1);
  state.energy -= def.cost;
  state.cardsPlayed += 1;
  fixTarget(state);
  const aimed = state.foes[state.target];
  const spoonReady = def.kind === 'Attack' && !state.firstAttackDone && state.relics.includes('brass-spoon');
  if (def.kind === 'Attack') state.firstAttackDone = true;
  emit(state, { type: 'play', card: id, name: def.name });

  const targetsFor = (effect) =>
    (effect.all || def.aim === 'all') ? livingFoes(state) : (aimed?.alive ? [aimed] : livingFoes(state).slice(0, 1));

  for (const effect of def.effects) {
    if (effect.dmg) {
      for (const foe of targetsFor(effect)) {
        for (let h = 0; h < (effect.hits || 1); h++) {
          damageFoe(state, foe, effect.dmg, { spoon: spoonReady && h === 0 });
        }
      }
    } else if (effect.jam) {
      targetsFor(effect).forEach((foe) => applyJam(state, foe, effect.jam));
    } else if (effect.ripe) {
      targetsFor(effect).forEach((foe) => applyRipe(state, foe, effect.ripe));
    } else if (effect.pop) {
      for (const foe of targetsFor(effect)) {
        if (foe.jam > 0) {
          const stacks = foe.jam;
          foe.jam = 0;
          emit(state, { type: 'pop', who: foe.index, amount: stacks });
          damageFoe(state, foe, stacks * effect.pop, { attack: false, ignoreBlock: true });
        } else {
          emit(state, { type: 'fizzle', who: foe.index });
        }
      }
    } else if (effect.jamBonusHit) {
      targetsFor(effect).forEach((foe) => { if (foe.jam > 0) damageFoe(state, foe, effect.jamBonusHit); });
    } else if (effect.blockHit) {
      targetsFor(effect).forEach((foe) => damageFoe(state, foe, state.hero.block, { attack: false }));
    } else if (effect.block) {
      gainBlock(state, effect.block);
    } else if (effect.blockPerCard) {
      gainBlock(state, effect.blockPerCard * (state.hand.length + 1));
    } else if (effect.draw) {
      drawCards(state, effect.draw);
    } else if (effect.energy) {
      state.energy += effect.energy;
      emit(state, { type: 'energy', amount: effect.energy });
    } else if (effect.heal) {
      const healed = Math.min(effect.heal, state.hero.maxHp - state.hero.hp);
      state.hero.hp += healed;
      emit(state, { type: 'heal', who: 'hero', amount: healed });
    } else if (effect.might) {
      state.hero.might += effect.might;
      emit(state, { type: 'might', who: 'hero', amount: effect.might });
    } else if (effect.power) {
      state.hero.powers.push(effect.power);
      emit(state, { type: 'power', who: 'hero', name: def.name });
    }
    if (checkBattleEnd(state)) break;
  }

  if (def.kind === 'Power' || def.tags.includes('Exhaust')) state.exhausted.push(id);
  else state.discard.push(id);
  fixTarget(state);
  checkBattleEnd(state);
  return { ok: true, def };
}

/**
 * End of the player's turn: unretained cards drift to the discard pile,
 * then every Jam stack does its sticky work before the foes move.
 */
export function finishPlayerTurn(state) {
  const kept = [];
  for (const id of state.hand) {
    if (cardById(id).tags.includes('Retain')) kept.push(id);
    else state.discard.push(id);
  }
  state.hand = kept;
  // Yesterday's weather fades now, not at dawn: a foe's Block must survive
  // the player's whole turn to mean anything, and so must being Soaked.
  state.foes.forEach((f) => { f.block = 0; });
  if (state.hero.soaked > 0) state.hero.soaked -= 1;
  const perJam = state.relics.includes('golden-ladle') ? 3 : 2;
  for (const foe of livingFoes(state)) {
    if (foe.jam > 0) {
      emit(state, { type: 'jam-tick', who: foe.index, amount: foe.jam * perJam });
      foe.hp -= foe.jam * perJam;
      foe.jam = Math.max(0, foe.jam - 1);
      checkFoeDown(state, foe);
    }
  }
  return checkBattleEnd(state);
}

/** One foe does exactly what its bubble promised. No surprises, only weather. */
export function performFoeMove(state, foe) {
  if (!foe.alive || !foe.intent || state.over) return;
  const move = foe.intent;
  foe.repeat = move === foe.lastMove ? foe.repeat + 1 : 0;
  foe.lastMove = move;
  emit(state, { type: 'foe-move', who: foe.index, name: move.name, kind: move.kind });

  if (move.kind === 'attack') {
    for (let h = 0; h < (move.hits || 1); h++) {
      damageHero(state, move.dmg + foe.might, move.name);
      if (state.over) return;
    }
    if (move.block) foe.block += move.block;
    if (move.soak) {
      state.hero.soaked += move.soak;
      emit(state, { type: 'soaked', who: 'hero', amount: move.soak });
    }
    if (move.steal) {
      state.berriesStolen += move.steal;
      emit(state, { type: 'steal', who: foe.index, amount: move.steal });
    }
  } else if (move.kind === 'guard') {
    const who = move.allBlock ? livingFoes(state) : [foe];
    who.forEach((f) => { f.block += move.block; emit(state, { type: 'block', who: f.index, amount: move.block }); });
  } else if (move.kind === 'buff') {
    const who = move.allMight ? livingFoes(state) : [foe];
    who.forEach((f) => { f.might += move.might; emit(state, { type: 'might', who: f.index, amount: move.might }); });
  }
  foe.intent = null;
  checkBattleEnd(state);
}

/** The whole enemy phase at once — used by fast mode and the simulations. */
export function endTurnInstant(state) {
  if (state.over) return state;
  if (!finishPlayerTurn(state)) {
    for (const foe of state.foes) {
      performFoeMove(state, foe);
      if (state.over) break;
    }
    if (!state.over) beginPlayerTurn(state);
  }
  return state;
}

/** Total damage the bubbles are promising, for the "incoming" readout. */
export function incomingDamage(state) {
  return livingFoes(state).reduce((sum, f) =>
    sum + (f.intent?.kind === 'attack' ? (f.intent.dmg + f.might) * (f.intent.hits || 1) : 0), 0);
}
