// The card library and the caravan trinkets.
//
// One little engine reads every card: each card is a name, a cost in jam
// jars, a painted motif, plain rules text, and a short list of effects
// that battle.js knows how to perform. The deckbuilding heart is Jam:
// splash it on, let it tick, then pop the whole stack at once. Ripe makes
// attacks land half again as hard, Block can be saved up and thrown, and
// a few cheap draw and energy cards let a good hand keep rolling.

export const KEYWORD_HELP = {
  Jam: 'Jam: at the end of your turn the foe takes 2 per Jam, then loses 1 Jam.',
  Ripe: 'Ripe: attacks against this foe deal 50% more.',
  Block: 'Block: stops that much damage. It fades when your next turn starts.',
  Retain: 'Retain: this card stays in your hand at the end of the turn.',
  Exhaust: 'Exhaust: gone for the rest of this battle after you play it.',
  Might: 'Might: your attacks deal that much extra damage.',
  Power: 'Power: stays in play for the whole battle.',
  Soaked: 'Soaked: your attacks deal 25% less.',
};

const card = (id, name, cost, kind, aim, rarity, art, text, effects, tags = []) => ({
  id, name, cost, kind, aim, rarity, art, text, effects, tags,
});

export const CARD_LIBRARY = Object.fromEntries([
  // ---- the starter picnic ----
  card('paw-swipe', 'Paw Swipe', 1, 'Attack', 'foe', 'starter', 'paw',
    'Deal <b>7</b> damage.', [{ dmg: 7 }]),
  card('picnic-guard', 'Picnic Guard', 1, 'Skill', 'self', 'starter', 'blanket',
    'Gain <b>6 Block</b>.', [{ block: 6 }]),
  card('jam-splash', 'Jam Splash', 1, 'Attack', 'foe', 'starter', 'splash',
    'Deal <b>4</b>. Apply <b>2 Jam</b>.', [{ dmg: 4 }, { jam: 2 }]),

  // ---- jam stacking and popping ----
  card('plum-pop', 'Plum Pop!', 1, 'Attack', 'foe', 'common', 'plum',
    '<b>Pop</b> all Jam: <b>5</b> damage per Jam.', [{ pop: 5 }]),
  card('jam-river', 'Jam River', 2, 'Skill', 'all', 'uncommon', 'river',
    'Apply <b>4 Jam</b> to <b>ALL</b> foes.', [{ jam: 4 }]),
  card('jam-cannon', 'Jam Cannon', 2, 'Attack', 'all', 'uncommon', 'cannon',
    'Deal <b>6</b> to <b>ALL</b>. Apply <b>2 Jam</b>.', [{ dmg: 6 }, { jam: 2 }]),
  card('tandem-toss', 'Tandem Toss', 1, 'Attack', 'foe', 'common', 'toss',
    'Deal <b>5</b>. If Jammed, deal <b>5</b> again.', [{ dmg: 5 }, { jamBonusHit: 5 }]),
  card('sticky-shield', 'Sticky Shield', 1, 'Skill', 'self', 'common', 'sticky',
    'Gain <b>6 Block</b>. <b>1 Jam</b> to ALL foes.', [{ block: 6 }, { jam: 1, all: true }]),
  card('preserves', 'Preserves', 1, 'Power', 'self', 'rare', 'jars',
    '<b>Power:</b> each turn, <b>2 Jam</b> to ALL foes.', [{ power: 'preserves' }], ['Power']),

  // ---- ripe and big hits ----
  card('sun-ripen', 'Sun Ripen', 1, 'Skill', 'foe', 'common', 'sun',
    'Apply <b>2 Ripe</b>. Attacks hit <b>+50%</b>.', [{ ripe: 2 }]),
  card('brave-squeak', 'Brave Squeak', 0, 'Skill', 'all', 'uncommon', 'squeak',
    '<b>1 Ripe</b> to ALL foes. Exhaust.', [{ ripe: 1 }], ['Exhaust']),
  card('wagon-charge', 'Wagon Charge', 2, 'Attack', 'foe', 'common', 'wagon',
    'Deal <b>14</b>. Apply <b>2 Jam</b>.', [{ dmg: 14 }, { jam: 2 }]),
  card('berry-barrage', 'Berry Barrage', 1, 'Attack', 'foe', 'common', 'berries',
    'Deal <b>4</b> damage <b>3 times</b>.', [{ dmg: 4, hits: 3 }]),
  card('melon-meteor', 'Melon Meteor', 3, 'Attack', 'foe', 'rare', 'melon',
    'Deal a whopping <b>26</b> damage.', [{ dmg: 26 }]),
  card('sugar-rush', 'Sugar Rush', 1, 'Power', 'self', 'uncommon', 'sugar',
    '<b>Power:</b> gain <b>2 Might</b>.', [{ might: 2 }], ['Power']),

  // ---- block, and throwing it back ----
  card('blanket-fort', 'Blanket Fort', 2, 'Skill', 'self', 'common', 'fort',
    'Gain <b>15 Block</b>.', [{ block: 15 }]),
  card('picnic-finale', 'Picnic Finale', 2, 'Attack', 'foe', 'rare', 'finale',
    'Deal damage equal to your <b>Block</b>.', [{ blockHit: true }]),
  card('capy-calm', 'Capy Calm', 1, 'Skill', 'self', 'uncommon', 'calm',
    'Gain <b>3 Block</b> per card in hand.', [{ blockPerCard: 3 }]),
  card('thick-fur', 'Thick Fur', 1, 'Power', 'self', 'uncommon', 'fur',
    '<b>Power:</b> <b>4 Block</b> every turn.', [{ power: 'thick-fur' }], ['Power']),
  card('dew-dash', 'Dew Dash', 0, 'Attack', 'foe', 'common', 'dew',
    'Deal <b>4</b>. Draw <b>1</b>.', [{ dmg: 4 }, { draw: 1 }]),

  // ---- draw, energy and snacks ----
  card('second-breakfast', 'Second Breakfast', 1, 'Skill', 'self', 'common', 'breakfast',
    'Draw <b>2</b> cards.', [{ draw: 2 }]),
  card('honey-rush', 'Honey Rush', 0, 'Skill', 'self', 'uncommon', 'honey',
    'Gain <b>1 Energy</b>. Draw <b>1</b>. Exhaust.', [{ energy: 1 }, { draw: 1 }], ['Exhaust']),
  card('jar-juggle', 'Jar Juggle', 0, 'Skill', 'self', 'common', 'juggle',
    'Draw <b>1</b>. Retain.', [{ draw: 1 }], ['Retain']),
  card('snack-break', 'Snack Break', 1, 'Skill', 'self', 'uncommon', 'snack',
    'Heal <b>5</b>. Draw <b>1</b>. Exhaust.', [{ heal: 5 }, { draw: 1 }], ['Exhaust']),
  card('orchard-banner', 'Orchard Banner', 2, 'Power', 'self', 'rare', 'banner',
    '<b>Power:</b> draw <b>1 extra</b> each turn.', [{ power: 'banner' }], ['Power']),
  card('golden-hour', 'Golden Hour', 2, 'Skill', 'self', 'rare', 'golden',
    'Gain <b>2 Energy</b>. Draw <b>2</b>. Exhaust.', [{ energy: 2 }, { draw: 2 }], ['Exhaust']),
].map((c) => [c.id, c]));

export const cardById = (id) => CARD_LIBRARY[id];

/** Mabel sets out with ten cards: swipes, guards and two jars of trouble. */
export const STARTER_DECK = [
  'paw-swipe', 'paw-swipe', 'paw-swipe', 'paw-swipe',
  'picnic-guard', 'picnic-guard', 'picnic-guard', 'picnic-guard',
  'jam-splash', 'jam-splash',
];

const RARITY_WEIGHT = { common: 6, uncommon: 3, rare: 1.4 };

/**
 * Three different reward cards, weighted so rares stay exciting.
 * Elites and the boss tilt the basket toward the good stuff.
 */
export function rollCardRewards(rng, { count = 3, elite = false } = {}) {
  const pool = Object.values(CARD_LIBRARY).filter((c) => c.rarity !== 'starter');
  const chosen = [];
  const left = [...pool];
  while (chosen.length < count && left.length) {
    const weights = left.map((c) => RARITY_WEIGHT[c.rarity] * (elite && c.rarity !== 'common' ? 2.2 : 1));
    let roll = rng.next() * weights.reduce((a, b) => a + b, 0);
    let i = 0;
    while (roll > weights[i]) { roll -= weights[i]; i++; }
    chosen.push(left.splice(i, 1)[0].id);
  }
  return chosen;
}

/** Shop price in berries, with a little seeded wobble. */
export function cardPrice(rng, id) {
  const base = { common: 45, uncommon: 70, rare: 110, starter: 35 }[cardById(id).rarity];
  return base + rng.range(-6, 8);
}

// ---- trinkets: the relics riding on the wagon ----

export const RELICS = Object.fromEntries([
  ['brass-spoon', 'Brass Spoon', 'spoon', 'Your first Attack each turn deals +3.'],
  ['sun-hat', 'Sun Hat', 'hat', 'Start every battle with 8 Block.'],
  ['berry-compass', 'Berry Compass', 'compass', 'Draw 1 extra card on turn 1.'],
  ['jam-thermos', 'Jam Thermos', 'thermos', 'Foes start each battle with 2 Jam.'],
  ['lucky-acorn', 'Lucky Acorn', 'acorn', '+10 Max HP, and heal 10 right now.'],
  ['picnic-bell', 'Picnic Bell', 'bell', '+1 Energy on the first turn of a battle.'],
  ['sturdy-basket', 'Sturdy Basket', 'basket', 'Keep up to 8 Block between turns.'],
  ['golden-ladle', 'Golden Ladle', 'ladle', 'Jam ticks for 3 instead of 2.'],
].map(([id, name, art, text]) => [id, { id, name, art, text }]));

export const relicById = (id) => RELICS[id];

/** A trinket the caravan does not own yet, or null when the wagon is full. */
export function rollRelic(rng, owned) {
  const left = Object.keys(RELICS).filter((id) => !owned.includes(id));
  return left.length ? rng.pick(left) : null;
}
