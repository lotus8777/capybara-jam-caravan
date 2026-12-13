// Tiny synthesized sound: jam pops, paper swishes and a festival bell.
// No audio files, no network — a few oscillators in a picnic basket.
// Everything is created lazily on the first click, and M mutes it all.

let ctx = null;
let muted = false;

function ensureContext() {
  if (muted) return null;
  if (!ctx) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    ctx = new AC();
  }
  if (ctx.state === 'suspended') ctx.resume();
  return ctx;
}

function tone(freq, { type = 'sine', at = 0, len = 0.14, vol = 0.12, slide = 0 } = {}) {
  const ac = ensureContext();
  if (!ac) return;
  const t0 = ac.currentTime + at;
  const osc = ac.createOscillator();
  const gain = ac.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t0);
  if (slide) osc.frequency.exponentialRampToValueAtTime(Math.max(40, freq + slide), t0 + len);
  gain.gain.setValueAtTime(0.0001, t0);
  gain.gain.exponentialRampToValueAtTime(vol, t0 + 0.012);
  gain.gain.exponentialRampToValueAtTime(0.0001, t0 + len);
  osc.connect(gain).connect(ac.destination);
  osc.start(t0);
  osc.stop(t0 + len + 0.05);
}

function swish({ at = 0, len = 0.1, vol = 0.05, from = 1400, to = 500 } = {}) {
  const ac = ensureContext();
  if (!ac) return;
  const t0 = ac.currentTime + at;
  const size = Math.floor(ac.sampleRate * len);
  const buffer = ac.createBuffer(1, size, ac.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < size; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / size);
  const src = ac.createBufferSource();
  src.buffer = buffer;
  const filter = ac.createBiquadFilter();
  filter.type = 'bandpass';
  filter.frequency.setValueAtTime(from, t0);
  filter.frequency.exponentialRampToValueAtTime(to, t0 + len);
  const gain = ac.createGain();
  gain.gain.value = vol;
  src.connect(filter).connect(gain).connect(ac.destination);
  src.start(t0);
}

export const sound = {
  get muted() { return muted; },
  toggleMute() {
    muted = !muted;
    if (!muted) this.click();
    return muted;
  },
  click() { tone(660, { type: 'triangle', len: 0.07, vol: 0.06 }); },
  draw() { swish({ len: 0.09, from: 1800, to: 900, vol: 0.035 }); },
  playCard() { swish({ len: 0.12 }); tone(520, { type: 'triangle', len: 0.1, vol: 0.07, slide: 160 }); },
  thump(big = false) {
    tone(big ? 90 : 130, { type: 'sine', len: big ? 0.28 : 0.16, vol: 0.2, slide: -50 });
    swish({ len: 0.08, from: 700, to: 200, vol: 0.07 });
  },
  jamPop() {
    tone(300, { type: 'sine', len: 0.16, vol: 0.14, slide: 520 });
    tone(880, { type: 'triangle', at: 0.05, len: 0.12, vol: 0.08 });
  },
  block() { tone(240, { type: 'triangle', len: 0.12, vol: 0.1 }); tone(360, { type: 'triangle', at: 0.04, len: 0.1, vol: 0.06 }); },
  hurt() { tone(180, { type: 'sawtooth', len: 0.16, vol: 0.07, slide: -70 }); },
  heal() { [523, 659, 784].forEach((f, i) => tone(f, { type: 'triangle', at: i * 0.07, len: 0.18, vol: 0.08 })); },
  coin() { tone(1180, { type: 'square', len: 0.07, vol: 0.04 }); tone(1560, { type: 'square', at: 0.06, len: 0.12, vol: 0.04 }); },
  denied() { tone(170, { type: 'triangle', len: 0.12, vol: 0.08 }); },
  victory() { [523, 659, 784, 1046].forEach((f, i) => tone(f, { type: 'triangle', at: i * 0.1, len: 0.3, vol: 0.1 })); },
  festival() {
    [523, 659, 784, 1046, 784, 1046, 1318].forEach((f, i) =>
      tone(f, { type: 'triangle', at: i * 0.13, len: 0.42, vol: 0.1 }));
  },
  defeat() { [392, 330, 262].forEach((f, i) => tone(f, { type: 'triangle', at: i * 0.16, len: 0.34, vol: 0.09 })); },
};
