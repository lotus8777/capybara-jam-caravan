// Seeded randomness for Capybara Jam Caravan.
// Every run, map, shuffle and reward flows through one of these little
// generators, so ?seed=7 always grows the same orchard and a fresh seed
// grows a brand new road to the Harvest Festival.

/** Turn any seed text ("7", "plum", "2026") into a stable 32-bit number. */
export function hashSeed(text) {
  let h = 2166136261;
  const s = String(text ?? 'jam');
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

/**
 * A mulberry32 generator wrapped in the handful of verbs the game needs:
 * pick a card, shuffle a deck, roll a lane on the map.
 */
export function createRng(seed) {
  let state = hashSeed(seed) || 0x9e3779b9;

  function next() {
    state = (state + 0x6d2b79f5) >>> 0;
    let t = state;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  }

  return {
    next,
    /** Whole number from 0 up to (not including) n. */
    int(n) {
      return Math.floor(next() * n);
    },
    /** Whole number between lo and hi, both included. */
    range(lo, hi) {
      return lo + Math.floor(next() * (hi - lo + 1));
    },
    chance(p) {
      return next() < p;
    },
    pick(list) {
      return list[Math.floor(next() * list.length)];
    },
    /** A shuffled copy; the original deck order is never disturbed. */
    shuffle(list) {
      const out = [...list];
      for (let i = out.length - 1; i > 0; i--) {
        const j = Math.floor(next() * (i + 1));
        [out[i], out[j]] = [out[j], out[i]];
      }
      return out;
    },
    /** n different items from a list, for three-card rewards and shops. */
    sample(list, n) {
      return this.shuffle(list).slice(0, Math.min(n, list.length));
    },
  };
}

/** A cheerful random seed for players who just press Start. */
export function freshSeed() {
  return String(Math.floor(1000 + Math.random() * 9000));
}
