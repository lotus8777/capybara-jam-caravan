// One run of the caravan: a branching road of eight floors through the
// orchard, ending at the festival gate where Baron Stormkettle boils.
//
// The map is generated left to right — battles, elites with trinkets,
// naps, a hedgehog's shop and small roadside stories — and every road
// is checked so the wagon can always roll forward to the boss.

import { cardPrice, rollCardRewards, rollRelic, STARTER_DECK } from './cards.js';
import { createRng } from './random.js';

export const FLOORS = 8;

export const NODE_KINDS = {
  battle: { label: 'Battle', icon: 'sword', hint: 'Weather and wildlife. Win a card.' },
  elite: { label: 'Elite', icon: 'horns', hint: 'A tougher foe guarding a trinket.' },
  rest: { label: 'Nap Spot', icon: 'moon', hint: 'Heal, or toughen up for good.' },
  shop: { label: 'Shop', icon: 'berries', hint: 'Hazel the hedgehog sells cards and trinkets.' },
  event: { label: 'Roadside Tale', icon: 'question', hint: 'Something odd by the fence…' },
  boss: { label: 'THE BARON', icon: 'kettle', hint: 'Baron Stormkettle, at the festival gate.' },
};

/** What each floor tends to grow. Floor 7 is always a breath before the Baron. */
function floorRecipe(rng, floor) {
  switch (floor) {
    case 1: return ['battle', 'battle', 'battle'];
    case 2: return rng.shuffle(['battle', 'battle', rng.pick(['event', 'battle'])]);
    case 3: return rng.shuffle(['battle', 'elite', rng.pick(['shop', 'event'])]);
    case 4: return rng.shuffle(['rest', 'battle', rng.pick(['battle', 'event'])]);
    case 5: return rng.shuffle(['elite', 'battle', rng.pick(['event', 'battle'])]);
    case 6: return rng.shuffle(['shop', 'battle', rng.pick(['elite', 'battle'])]);
    case 7: return ['rest', 'rest'];
    default: return ['boss'];
  }
}

/**
 * Build the road: nodes in lanes, edges only to nearby lanes so the map
 * reads like paths through trees, then a repair pass so no node is a
 * dead end and every node can be reached.
 */
export function generateMap(rng) {
  const floors = [];
  for (let floor = 1; floor <= FLOORS; floor++) {
    const kinds = floorRecipe(rng, floor);
    floors.push(kinds.map((type, lane) => ({
      id: `f${floor}-${lane}`, floor, lane, lanes: kinds.length, type,
      wobble: rng.range(-14, 14), next: [], visited: false,
    })));
  }
  for (let f = 0; f < FLOORS - 1; f++) {
    const here = floors[f];
    const there = floors[f + 1];
    const laneY = (n) => (n.lanes === 1 ? 0.5 : n.lane / (n.lanes - 1));
    for (const node of here) {
      const sorted = [...there].sort((a, b) => Math.abs(laneY(a) - laneY(node)) - Math.abs(laneY(b) - laneY(node)));
      node.next.push(sorted[0].id);
      if (sorted[1] && rng.chance(0.72)) node.next.push(sorted[1].id);
      if (sorted[2] && rng.chance(0.22)) node.next.push(sorted[2].id);
    }
    // Repair: every node ahead needs at least one road leading to it.
    for (const target of there) {
      if (!here.some((n) => n.next.includes(target.id))) {
        const nearest = [...here].sort((a, b) => Math.abs(laneY(a) - laneY(target)) - Math.abs(laneY(b) - laneY(target)))[0];
        nearest.next.push(target.id);
      }
    }
    here.forEach((n) => { n.next = [...new Set(n.next)]; });
  }
  return floors;
}

/** Mabel, the wagon, ten cards, one spoon and a whole orchard to cross. */
export function createRun(seed) {
  const rng = createRng(seed);
  return {
    seed: String(seed),
    rng,
    map: generateMap(rng),
    floor: 0,
    currentId: null,
    path: [],
    hp: 72,
    maxHp: 72,
    berries: 90,
    deck: [...STARTER_DECK],
    relics: ['brass-spoon'],
    battlesWon: 0,
    cardsPlayed: 0,
    jamPopped: 0,
    finished: false,
    won: false,
  };
}

export function nodeById(run, id) {
  return run.map.flat().find((n) => n.id === id) || null;
}

/** Where the wagon may roll next: floor 1 at the start, then along edges. */
export function availableNodes(run) {
  if (!run.currentId) return run.map[0];
  const current = nodeById(run, run.currentId);
  return current ? current.next.map((id) => nodeById(run, id)).filter(Boolean) : [];
}

export function travelTo(run, node) {
  run.currentId = node.id;
  run.floor = node.floor;
  node.visited = true;
  run.path.push(node.id);
  return node;
}

/** Berries shaken loose by a victory. */
export function battleSpoils(rng, type) {
  if (type === 'boss') return 0;
  return type === 'elite' ? rng.range(38, 52) : rng.range(22, 36);
}

/** Hazel's stall: three cards, maybe a trinket, and a warm bun. */
export function rollShop(run) {
  const rng = run.rng;
  const cards = rollCardRewards(rng, { count: 3 }).map((id) => ({ id, price: cardPrice(rng, id), sold: false }));
  const relicId = rollRelic(rng, run.relics);
  return {
    cards,
    relic: relicId ? { id: relicId, price: rng.range(120, 150), sold: false } : null,
    bun: { price: 40, heal: 16, sold: false },
    remove: { price: 60, sold: false },
  };
}

/**
 * Roadside tales. Each choice is plain data the screen can apply:
 * heal, berries, a card, a trinket, max HP — always a real decision,
 * never a coin flip you cannot read.
 */
export const EVENTS = [
  {
    id: 'duck-ferry', title: 'The Duck Ferry', art: 'duck',
    text: 'A duck in a captain\u2019s hat guards the only dry crossing. \u201CToll is toll,\u201D she says. \u201CBut I also accept gossip.\u201D',
    choices: [
      { label: 'Pay 30 berries', sub: 'Cross dry. Gain a trinket.', cost: 30, gain: 'relic' },
      { label: 'Trade gossip', sub: 'Heal 10. She loves a story.', gain: 'heal', amount: 10 },
      { label: 'Wade across', sub: 'Lose 6 HP. Find 45 berries.', gain: 'berries', amount: 45, hurt: 6 },
    ],
  },
  {
    id: 'old-orchard', title: 'The Oldest Tree', art: 'tree',
    text: 'The orchard\u2019s oldest plum tree drops one perfect plum into the wagon, then waits, as trees do, to see what you will make of it.',
    choices: [
      { label: 'Eat it slowly', sub: '+6 Max HP.', gain: 'maxhp', amount: 6 },
      { label: 'Jar it at once', sub: 'Add a rare-ish card to your deck.', gain: 'card' },
      { label: 'Share it round', sub: 'Heal 14.', gain: 'heal', amount: 14 },
    ],
  },
  {
    id: 'crow-market', title: 'A Crow With a Blanket', art: 'crow',
    text: 'Not the bandit. His cousin. \u201CEverything fell off a wagon,\u201D he says, of things that clearly fell off your wagon.',
    choices: [
      { label: 'Buy your spoon back', sub: 'Pay 25 berries. Gain a trinket.', cost: 25, gain: 'relic' },
      { label: 'Haggle hard', sub: 'Gain 35 berries.', gain: 'berries', amount: 35 },
      { label: 'Walk on, chin high', sub: 'Heal 8. Dignity is nourishing.', gain: 'heal', amount: 8 },
    ],
  },
  {
    id: 'rain-barrel', title: 'The Rain Barrel', art: 'barrel',
    text: 'A barrel of last week\u2019s storm, still fizzing. The label reads: DO NOT SHAKE. Mabel is already reaching for it.',
    choices: [
      { label: 'Shake it', sub: 'Lose 5 HP. Add a card to your deck.', gain: 'card', hurt: 5 },
      { label: 'Bottle the fizz', sub: 'Gain 40 berries.', gain: 'berries', amount: 40 },
      { label: 'A respectful nap', sub: 'Heal 12.', gain: 'heal', amount: 12 },
    ],
  },
];

export function rollEvent(run) {
  return run.rng.pick(EVENTS);
}

/** A friendly one-line name for where the wagon is. */
export function floorName(floor) {
  return [
    'The Orchard Gate', 'Plum Rows', 'The Windy Lane', 'Hedgehog Hollow',
    'Bramble Rise', 'The Long Downhill', 'Festival Meadow', 'The Festival Gate',
  ][floor - 1] || 'The Orchard';
}
