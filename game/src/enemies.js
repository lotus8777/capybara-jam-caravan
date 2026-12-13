// The weather, the wildlife and one very serious pickle.
//
// Every foe telegraphs its next move in a big speech bubble, because the
// fun of a deckbuilder is planning around what you can see coming: block
// the 14, race the buff, pop the Jam before the cloud shields up.
// Moves are plain data; battle.js performs them.

const foe = (id, name, hp, size, blurb, moves) => ({ id, name, hp, size, blurb, moves });
const hit = (name, dmg, extra = {}) => ({ kind: 'attack', name, dmg, hits: 1, ...extra });

export const ENEMIES = Object.fromEntries([
  foe('raincloud', 'Grumpy Raincloud', 40, 1.0, 'Rains on exactly one picnic at a time.', [
    hit('Downpour', 9),
    hit('Cold Splash', 6, { soak: 1 }),
    { kind: 'guard', name: 'Puff Up', block: 8 },
    hit('Downpour', 11),
  ]),
  foe('crow', 'Crow Bandit', 34, 0.92, 'Has never paid for jam in his life.', [
    hit('Peck Peck', 4, { hits: 2 }),
    hit('Snatch!', 8, { steal: 8 }),
    { kind: 'buff', name: 'Sharpen Beak', might: 2 },
    hit('Dive Bomb', 12),
  ]),
  foe('pickle', 'Pickle Knight', 48, 1.02, 'Sworn enemy of everything sweet.', [
    { kind: 'guard', name: 'Brine Shield', block: 12 },
    hit('Spear Thrust', 11),
    hit('Shield Bash', 7, { block: 6 }),
    hit('Spear Thrust', 13),
  ]),
  foe('boar', 'Bramble Boar', 58, 1.08, 'Mostly thorns. Entirely grumpy.', [
    hit('Tusk Charge', 13),
    { kind: 'buff', name: 'Snort & Stamp', might: 2 },
    hit('Thorn Roll', 5, { hits: 2 }),
    hit('Tusk Charge', 15),
  ]),
  foe('hail', 'Hail Sprite', 30, 0.85, 'A giggling bag of ice cubes.', [
    hit('Ice Cubes', 3, { hits: 3 }),
    hit('Brain Freeze', 7, { soak: 1 }),
    hit('Ice Cubes', 4, { hits: 2 }),
  ]),
  foe('lemon', 'Sour Lemon Sage', 42, 0.98, 'Knows a thousand reasons jam is wrong.', [
    { kind: 'buff', name: 'Sour Lecture', might: 2, allMight: true },
    hit('Citrus Bolt', 10),
    { kind: 'guard', name: 'Rind Ward', block: 10, allBlock: true },
    hit('Pucker Up', 8, { soak: 1 }),
  ]),
  foe('mole', 'Muddy Mole', 50, 0.95, 'The road was fine before he redecorated.', [
    hit('Mud Pie', 10),
    { kind: 'guard', name: 'Dig In', block: 14 },
    hit('Tunnel Surprise', 14),
    hit('Mud Pie', 8, { soak: 1 }),
  ]),
  foe('pickle-captain', 'Pickle Captain', 86, 1.16, 'Elite. The plume means business.', [
    { kind: 'guard', name: 'Formation!', block: 16, allBlock: true },
    hit('Cavalry Charge', 16),
    hit('Banner Sweep', 6, { hits: 2, block: 6 }),
    { kind: 'buff', name: 'For the Brine!', might: 3 },
    hit('Cavalry Charge', 18),
  ]),
  foe('stormkettle', 'Baron Stormkettle', 168, 1.5, 'He has boiled every festival since 1903.', [
    hit('Scalding Jet', 14),
    { kind: 'guard', name: 'Steam Veil', block: 18 },
    hit('Hail Rattle', 5, { hits: 3 }),
    { kind: 'buff', name: 'Full Boil', might: 2 },
    hit('THUNDER WHISTLE', 20, { soak: 1 }),
    hit('Scalding Jet', 15, { block: 8 }),
  ]),
].map((e) => [e.id, e]));

export const enemyById = (id) => ENEMIES[id];

/**
 * Who blocks the road on a given floor. Early floors teach one foe at a
 * time; later the orchard sends pairs that cover for each other, elites
 * guard the trinkets, and the Baron always waits at the festival gate.
 */
export function encounterFor(rng, floor, type) {
  if (type === 'boss') return ['stormkettle'];
  if (type === 'elite') {
    return rng.pick([
      ['pickle-captain'],
      ['boar', 'hail'],
      ['lemon', 'pickle'],
      ['pickle-captain', 'crow'],
    ]);
  }
  if (floor <= 1) return [rng.pick(['raincloud', 'crow', 'hail'])];
  if (floor === 2) return [rng.pick(['raincloud', 'pickle', 'mole', 'crow'])];
  if (floor === 3) return rng.pick([
    ['raincloud', 'crow'], ['pickle'], ['mole', 'hail'], ['lemon'], ['boar'],
  ]);
  return rng.pick([
    ['raincloud', 'crow'], ['pickle', 'hail'], ['boar'], ['lemon', 'crow'],
    ['mole', 'raincloud'], ['boar', 'hail'], ['pickle', 'lemon'], ['mole'],
  ]);
}

/** Foes get a little hardier as the wagon climbs toward the festival. */
export function scaledHp(enemy, floor, type) {
  if (type === 'boss') return enemy.hp;
  const bonus = Math.max(0, floor - 2) * 3 + (type === 'elite' ? 6 : 0);
  return enemy.hp + bonus;
}

/**
 * Pick the next telegraphed move. Ordinary foes wander their list without
 * repeating themselves silly; the Baron follows his boiling script so the
 * big whistle can always be seen coming a turn away.
 */
export function chooseIntent(rng, foeState, turn) {
  const moves = enemyById(foeState.id).moves;
  if (foeState.id === 'stormkettle') return moves[(turn - 1) % moves.length];
  if (turn === 1) return moves[rng.int(Math.min(2, moves.length))];
  let move = rng.pick(moves);
  let guard = 0;
  while (move === foeState.lastMove && foeState.repeat >= 1 && guard++ < 8) move = rng.pick(moves);
  return move;
}

/** The one-line summary inside the intent bubble, icons first. */
export function intentSummary(move, foeState) {
  if (!move) return { icon: 'zzz', big: '…', label: 'Thinking' };
  if (move.kind === 'attack') {
    const each = move.dmg + (foeState?.might || 0);
    return {
      icon: 'sword',
      big: move.hits > 1 ? `${each}×${move.hits}` : `${each}`,
      label: move.name,
      danger: each * move.hits >= 15,
    };
  }
  if (move.kind === 'guard') return { icon: 'shield', big: `${move.block}`, label: move.name };
  return { icon: 'up', big: `+${move.might}`, label: move.name };
}
