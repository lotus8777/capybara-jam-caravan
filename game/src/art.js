// All of the painting: Mabel and her wagon, the weather she argues with,
// card pictures, map pins and little icons. Everything is hand-drawn SVG
// in this file — no images to load, so the orchard works fully offline
// and stays crisp at any size.

const INK = '#3d2b1f';

/** A jam jar, the hardest-working shape in the orchard. */
export function jamJar(x, y, s = 1, jam = '#c92a42', lid = '#e8590c') {
  return `<g transform="translate(${x} ${y}) scale(${s})">
    <rect x="-17" y="-6" width="34" height="42" rx="9" fill="#fdf2e3" stroke="${INK}" stroke-width="3"/>
    <path d="M-13 4 Q0 -2 13 4 L13 27 Q13 32 8 32 L-8 32 Q-13 32 -13 27 Z" fill="${jam}"/>
    <ellipse cx="-6" cy="10" rx="3.4" ry="7" fill="#ffffff" opacity=".45"/>
    <rect x="-15" y="-15" width="30" height="11" rx="4" fill="${lid}" stroke="${INK}" stroke-width="3"/>
    <path d="M-8 -15 v11 M0 -15 v11 M8 -15 v11" stroke="${INK}" stroke-width="2" opacity=".35"/>
    <circle cx="0" cy="17" r="6.5" fill="#fff7e6"/>
    <circle cx="0" cy="18" r="3.6" fill="${jam}"/>
    <path d="M0 14 q4 -5 8 -4 q-1 5 -8 4" fill="#2f9e44"/>
  </g>`;
}

function berry(x, y, r = 9, fill = '#7048c9') {
  return `<g><circle cx="${x}" cy="${y}" r="${r}" fill="${fill}" stroke="${INK}" stroke-width="2.5"/>
    <circle cx="${x - r * 0.35}" cy="${y - r * 0.35}" r="${r * 0.28}" fill="#fff" opacity=".65"/>
    <path d="M${x} ${y - r} q3 -7 9 -8" fill="none" stroke="#2f9e44" stroke-width="3" stroke-linecap="round"/></g>`;
}

function leaf(x, y, s = 1, rot = 0, fill = '#37b24d') {
  return `<g transform="translate(${x} ${y}) rotate(${rot}) scale(${s})">
    <path d="M0 0 Q16 -14 30 0 Q16 12 0 0 Z" fill="${fill}" stroke="${INK}" stroke-width="2.5"/>
    <path d="M2 0 H27" stroke="${INK}" stroke-width="2" opacity=".4"/></g>`;
}

function eyes(x1, x2, y, { r = 6, angry = false, brow = INK } = {}) {
  const brows = angry
    ? `<path d="M${x1 - 13} ${y - 17} L${x1 + 11} ${y - 8} M${x2 + 13} ${y - 17} L${x2 - 11} ${y - 8}" stroke="${brow}" stroke-width="6" stroke-linecap="round"/>`
    : '';
  return `${brows}
    <circle cx="${x1}" cy="${y}" r="${r + 3.5}" fill="#fff"/>
    <circle cx="${x2}" cy="${y}" r="${r + 3.5}" fill="#fff"/>
    <circle cx="${x1}" cy="${y + 1}" r="${r}" fill="${INK}"/>
    <circle cx="${x2}" cy="${y + 1}" r="${r}" fill="${INK}"/>
    <circle cx="${x1 + 2.5}" cy="${y - 2}" r="2.4" fill="#fff"/>
    <circle cx="${x2 + 2.5}" cy="${y - 2}" r="2.4" fill="#fff"/>`;
}

const shadow = (cx, cy, rx) => `<ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="11" fill="#1e4d2b" opacity=".22"/>`;

/**
 * Mabel the capybara, caravan captain: straw hat, festival scarf, brass
 * spoon at the ready, and a wagon stacked with the jam that simply must
 * reach the Harvest Festival before the weather gets it.
 */
export function heroArt() {
  return `<svg viewBox="0 0 470 300" role="img" aria-label="Mabel the capybara with her jam wagon">
  ${shadow(240, 282, 205)}
  <!-- wagon -->
  <g>
    <path d="M18 92 V196 M158 92 V196" stroke="#7a4a21" stroke-width="7" stroke-linecap="round"/>
    <path d="M18 92 Q88 66 158 92" fill="none" stroke="#7a4a21" stroke-width="5"/>
    ${[0, 1, 2, 3, 4, 5].map((i) => {
      const x = 30 + i * 23; const y = 88 - Math.sin((i / 5) * Math.PI) * 13;
      const c = ['#e64980', '#fab005', '#12b5a5', '#ff7a45', '#7048c9', '#e64980'][i];
      return `<path d="M${x} ${y} l18 3 l-8 17 Z" fill="${c}" stroke="${INK}" stroke-width="2"/>`;
    }).join('')}
    ${jamJar(42, 128, 1.05, '#c92a42')}
    ${jamJar(82, 118, 1.15, '#7048c9', '#12b5a5')}
    ${jamJar(124, 128, 1.05, '#e8590c', '#c92a42')}
    <path d="M6 168 H172 L160 214 H20 Z" fill="#a9713f" stroke="${INK}" stroke-width="4" stroke-linejoin="round"/>
    <path d="M10 184 H168 M14 200 H164" stroke="#7a4a21" stroke-width="4"/>
    <path d="M48 168 l-3 46 M90 168 v46 M132 168 l3 46" stroke="#7a4a21" stroke-width="4"/>
    <rect x="2" y="158" width="176" height="14" rx="7" fill="#c98a4b" stroke="${INK}" stroke-width="3.5"/>
    ${[46, 138].map((x) => `<g>
      <circle cx="${x}" cy="240" r="34" fill="#6b4423" stroke="${INK}" stroke-width="4"/>
      <circle cx="${x}" cy="240" r="25" fill="#e8c491"/>
      ${[0, 45, 90, 135].map((a) => `<path d="M${x - 24} 240 H${x + 24}" stroke="#a9713f" stroke-width="5" transform="rotate(${a} ${x} 240)"/>`).join('')}
      <circle cx="${x}" cy="240" r="8" fill="#c92a42" stroke="${INK}" stroke-width="3"/></g>`).join('')}
    <path d="M172 196 L238 210" stroke="#7a4a21" stroke-width="7" stroke-linecap="round"/>
  </g>
  <!-- Mabel -->
  <g>
    <path d="M238 238 v34 q0 8 12 8 h16 q8 0 6 -8 l-4 -34 Z" fill="#8a5a30" stroke="${INK}" stroke-width="3.5"/>
    <path d="M340 240 v32 q0 8 12 8 h16 q8 0 6 -8 l-4 -32 Z" fill="#8a5a30" stroke="${INK}" stroke-width="3.5"/>
    <path d="M196 196 Q188 128 252 104 Q330 78 380 112 Q418 138 410 198 Q402 256 322 264 Q214 270 196 196 Z"
      fill="#b07a45" stroke="${INK}" stroke-width="4.5"/>
    <path d="M228 252 Q240 196 310 190 Q382 186 398 226 Q392 258 320 263 Q248 266 228 252 Z" fill="#c98f57"/>
    ${[0, 1, 2, 3, 4].map((i) => `<path d="M${222 + i * 22} ${128 + (i % 2) * 8} q6 8 2 18" fill="none" stroke="#8a5a30" stroke-width="4" stroke-linecap="round" opacity=".65"/>`).join('')}
    <path d="M214 236 q-14 20 2 34 l30 2 q10 -2 6 -12 l-10 -26 Z" fill="#9a6838" stroke="${INK}" stroke-width="3.5"/>
    <!-- head: gloriously blunt, as capybaras insist -->
    <path d="M330 96 Q336 58 378 54 L428 58 Q460 62 462 96 L460 140 Q458 172 424 176 L376 178 Q334 176 330 140 Z"
      fill="#bb8349" stroke="${INK}" stroke-width="4.5"/>
    <path d="M406 96 Q456 92 461 118 L459 146 Q456 174 420 176 Q398 176 396 140 Q396 108 406 96 Z" fill="#a9713f"/>
    <ellipse cx="446" cy="112" rx="9" ry="6" fill="#5b3a22" transform="rotate(-18 446 112)"/>
    <path d="M452 132 q-4 12 -18 12 M434 144 q-8 6 -16 2" fill="none" stroke="${INK}" stroke-width="3.5" stroke-linecap="round"/>
    <rect x="428" y="146" width="13" height="15" rx="3" fill="#fff7e6" stroke="${INK}" stroke-width="2.5"/>
    <circle cx="392" cy="104" r="13" fill="#fff"/>
    <circle cx="395" cy="106" r="8" fill="${INK}"/>
    <circle cx="398" cy="101" r="3" fill="#fff"/>
    <path d="M376 84 q14 -8 28 -2" fill="none" stroke="${INK}" stroke-width="5" stroke-linecap="round"/>
    <ellipse cx="382" cy="140" rx="14" ry="8" fill="#f08c6b" opacity=".75"/>
    <g transform="rotate(-14 348 66)">
      <ellipse cx="348" cy="66" rx="19" ry="22" fill="#9a6838" stroke="${INK}" stroke-width="4"/>
      <ellipse cx="350" cy="68" rx="9" ry="12" fill="#e0a878"/>
    </g>
    <!-- straw festival hat -->
    <g transform="rotate(-9 386 52)">
      <ellipse cx="386" cy="58" rx="62" ry="13" fill="#f2c14e" stroke="${INK}" stroke-width="4"/>
      <path d="M348 56 Q352 18 386 16 Q420 18 424 56 Z" fill="#ffd43b" stroke="${INK}" stroke-width="4"/>
      <path d="M349 48 Q386 38 423 48 L424 57 Q386 48 348 57 Z" fill="#c92a42"/>
      ${jamJar(424, 34, 0.55, '#c92a42', '#12b5a5')}
    </g>
    <!-- teal scarf, flying -->
    <path d="M336 150 Q282 138 246 162 Q282 168 268 188 Q306 196 340 182 Z" fill="#0ca678" stroke="${INK}" stroke-width="3.5" stroke-linejoin="round"/>
    <path d="M330 138 Q356 128 372 146 Q376 182 348 192 Q322 196 318 168 Q318 148 330 138 Z" fill="#12b5a5" stroke="${INK}" stroke-width="4"/>
    <path d="M326 156 q18 10 42 2 M328 176 q16 8 36 2" fill="none" stroke="#087f5b" stroke-width="4" stroke-linecap="round"/>
    <!-- front paw, brass spoon raised -->
    <path d="M372 196 Q414 186 428 156 Q436 140 424 132 Q408 124 396 142 Q380 164 360 172 Z" fill="#a9713f" stroke="${INK}" stroke-width="4"/>
    <g transform="rotate(24 430 130)">
      <rect x="425" y="66" width="9" height="72" rx="4.5" fill="#d9a441" stroke="${INK}" stroke-width="3"/>
      <ellipse cx="429" cy="48" rx="17" ry="24" fill="#f2c14e" stroke="${INK}" stroke-width="3.5"/>
      <ellipse cx="429" cy="50" rx="10" ry="16" fill="#c92a42"/>
      <ellipse cx="425" cy="42" rx="3.5" ry="7" fill="#fff" opacity=".5"/>
    </g>
    <path d="M404 150 q10 -4 18 2 M400 162 q10 -3 17 3" fill="none" stroke="${INK}" stroke-width="3" stroke-linecap="round"/>
  </g>
  </svg>`;
}

/** The festival itself, for the title and the victory meadow. */
export function festivalArt() {
  return `<svg viewBox="0 0 340 230" role="img" aria-label="The Harvest Festival">
    ${shadow(170, 216, 150)}
    <path d="M40 214 V70 M300 214 V70" stroke="#7a4a21" stroke-width="10" stroke-linecap="round"/>
    <path d="M24 78 Q170 30 316 78 L300 108 Q170 66 40 108 Z" fill="#c92a42" stroke="${INK}" stroke-width="4" stroke-linejoin="round"/>
    ${[0, 1, 2, 3, 4, 5, 6, 7].map((i) => {
      const x = 52 + i * 34; const y = 96 - Math.sin((i / 7) * Math.PI) * 22;
      const c = ['#fab005', '#12b5a5', '#e64980', '#7048c9'][i % 4];
      return `<path d="M${x} ${y} l24 2 l-11 24 Z" fill="${c}" stroke="${INK}" stroke-width="2.5"/>`;
    }).join('')}
    <circle cx="170" cy="52" r="30" fill="#fff7e6" stroke="${INK}" stroke-width="4"/>
    ${jamJar(170, 40, 0.95)}
    <path d="M78 214 h184 l-12 -34 H90 Z" fill="#a9713f" stroke="${INK}" stroke-width="4" stroke-linejoin="round"/>
    <path d="M84 196 h172" stroke="#7a4a21" stroke-width="4"/>
    ${jamJar(112, 150, 1.1, '#7048c9', '#12b5a5')}${jamJar(152, 142, 1.2)}${jamJar(194, 150, 1.1, '#e8590c', '#7048c9')}${jamJar(232, 152, 1.0, '#2f9e44', '#e8590c')}
    ${[58, 282].map((x) => `<g><circle cx="${x}" cy="176" r="24" fill="#e8590c" stroke="${INK}" stroke-width="3.5"/>
      <path d="M${x} 152 q4 -12 14 -14" fill="none" stroke="#2f9e44" stroke-width="6" stroke-linecap="round"/>
      <path d="M${x - 12} 158 q-6 18 0 36 M${x + 12} 158 q6 18 0 36" fill="none" stroke="#c74e08" stroke-width="3.5"/></g>`).join('')}
  </svg>`;
}

// ---- the opposition, in order of increasing weather ----

function raincloudArt() {
  return `<svg viewBox="0 0 300 280" role="img" aria-label="Grumpy Raincloud">
  ${shadow(150, 264, 96)}
  ${[58, 96, 140, 184, 228].map((x, i) => `<path d="M${x} ${196 + (i % 2) * 14} l-9 30" stroke="#2b8ac6" stroke-width="7" stroke-linecap="round"/>`).join('')}
  ${[78, 162, 246].map((x) => `<path d="M${x} 228 l-8 24" stroke="#74c7e8" stroke-width="6" stroke-linecap="round"/>`).join('')}
  <path d="M52 178 Q18 172 22 132 Q26 100 58 96 Q64 58 108 52 Q126 22 168 30 Q206 14 234 46 Q274 50 278 92 Q300 112 288 148 Q282 182 240 184 Z"
    fill="#8fa8c8" stroke="${INK}" stroke-width="5" stroke-linejoin="round"/>
  <path d="M58 96 Q64 58 108 52 Q126 22 168 30 Q150 52 156 76 Q112 62 92 92 Q70 82 58 96 Z" fill="#b9cbe4"/>
  <path d="M40 160 Q90 186 150 178 Q226 190 282 156 Q278 186 236 186 L62 182 Q36 180 40 160 Z" fill="#7289ad"/>
  ${eyes(118, 178, 112, { r: 8, angry: true })}
  <path d="M118 158 Q148 138 180 158" fill="none" stroke="${INK}" stroke-width="7" stroke-linecap="round"/>
  <ellipse cx="88" cy="140" rx="13" ry="8" fill="#e88ca0" opacity=".8"/>
  <ellipse cx="212" cy="140" rx="13" ry="8" fill="#e88ca0" opacity=".8"/>
  <path d="M238 120 L206 178 h24 L204 238 L262 162 h-28 L262 120 Z" fill="#ffd43b" stroke="${INK}" stroke-width="4" stroke-linejoin="round"/>
  <path d="M52 128 Q26 140 30 166" fill="none" stroke="#7289ad" stroke-width="16" stroke-linecap="round"/>
  </svg>`;
}

function crowArt() {
  return `<svg viewBox="0 0 300 280" role="img" aria-label="Crow Bandit">
  ${shadow(150, 268, 92)}
  <path d="M18 252 Q120 232 286 244" fill="none" stroke="#7a4a21" stroke-width="13" stroke-linecap="round"/>
  ${leaf(238, 226, 1.1, -24)}${leaf(30, 232, 1, 160)}
  <path d="M196 150 L272 104 L258 152 L284 146 L238 196 Q210 188 196 150 Z" fill="#232946" stroke="${INK}" stroke-width="4" stroke-linejoin="round"/>
  <path d="M92 236 Q66 160 104 104 Q138 58 188 70 Q238 82 240 146 Q242 220 188 244 Q116 262 92 236 Z"
    fill="#30365e" stroke="${INK}" stroke-width="5"/>
  <path d="M118 238 Q112 178 152 158 Q196 144 216 178 Q214 228 176 242 Q132 252 118 238 Z" fill="#4a5182"/>
  <circle cx="128" cy="84" r="52" fill="#30365e" stroke="${INK}" stroke-width="5"/>
  <path d="M96 44 Q88 12 112 6 Q112 26 124 18 Q126 2 142 4 Q140 28 150 38 Q118 26 96 44 Z" fill="#232946" stroke="${INK}" stroke-width="3.5" stroke-linejoin="round"/>
  <path d="M82 92 L18 112 L80 128 Q92 110 82 92 Z" fill="#f08c00" stroke="${INK}" stroke-width="4" stroke-linejoin="round"/>
  <path d="M80 110 L26 112" stroke="${INK}" stroke-width="3.5"/>
  <path d="M74 66 Q128 48 182 66 L178 102 Q128 88 78 102 Z" fill="#c92a42" stroke="${INK}" stroke-width="4" stroke-linejoin="round"/>
  <path d="M180 70 q34 -8 44 12 q-22 4 -30 16 q-2 -18 -14 -28" fill="#c92a42" stroke="${INK}" stroke-width="3.5" stroke-linejoin="round"/>
  ${eyes(108, 152, 80, { r: 7 })}
  <path d="M176 128 Q232 140 226 198 Q220 238 184 234 Q156 200 162 156 Q164 134 176 128 Z" fill="#232946" stroke="${INK}" stroke-width="4"/>
  <path d="M186 160 q22 8 26 30 M182 188 q18 6 24 22" fill="none" stroke="#4a5182" stroke-width="5" stroke-linecap="round"/>
  <g>
    <path d="M58 196 Q44 160 76 152 Q112 146 116 182 Q122 232 88 244 Q52 246 58 196 Z" fill="#c98a4b" stroke="${INK}" stroke-width="4"/>
    <path d="M70 156 q16 -18 34 -4 l-8 14 h-20 Z" fill="#a9713f" stroke="${INK}" stroke-width="3.5"/>
    ${jamJar(88, 196, 0.8)}
  </g>
  <path d="M128 244 v14 M112 260 h34 M176 246 v12 M162 260 h32" stroke="#f08c00" stroke-width="6" stroke-linecap="round"/>
  </svg>`;
}

function pickleArt(captain = false) {
  return `<svg viewBox="0 -12 300 292" role="img" aria-label="${captain ? 'Pickle Captain' : 'Pickle Knight'}">
  ${shadow(150, 268, 96)}
  ${captain ? `<path d="M196 84 Q262 110 252 220 Q226 196 204 214 Q214 140 196 84 Z" fill="#7048c9" stroke="${INK}" stroke-width="4"/>
    <path d="M238 30 V196" stroke="#7a4a21" stroke-width="7" stroke-linecap="round"/>
    <path d="M238 34 h56 l-12 20 l12 20 h-56 Z" fill="#2f9e44" stroke="${INK}" stroke-width="4" stroke-linejoin="round"/>
    <circle cx="262" cy="54" r="11" fill="#fff7e6"/><path d="M262 46 q8 10 0 16 q-8 -6 0 -16" fill="#2b8ac6"/>` : ''}
  <path d="M52 22 L86 210" stroke="#7a4a21" stroke-width="8" stroke-linecap="round"/>
  <path d="M52 6 L74 40 L44 48 L38 24 Z" fill="#ced6e0" stroke="${INK}" stroke-width="4" stroke-linejoin="round"/>
  <path d="M104 252 Q88 150 98 84 Q104 34 150 30 Q196 34 202 84 Q212 150 196 252 Q150 268 104 252 Z"
    fill="#37a24d" stroke="${INK}" stroke-width="5"/>
  <path d="M118 60 Q108 150 116 248 Q132 258 146 256 Q132 150 138 44 Q126 48 118 60 Z" fill="#4cc165"/>
  ${[[124, 96], [178, 82], [116, 168], [186, 176], [140, 216], [178, 128], [126, 132]].map(([x, y]) =>
    `<circle cx="${x}" cy="${y}" r="6" fill="#8fe3a0" stroke="#237a38" stroke-width="2.5"/>`).join('')}
  <g>
    <path d="M96 78 Q94 26 150 22 Q206 26 204 78 L188 84 Q150 70 112 84 Z" fill="#b9c4d4" stroke="${INK}" stroke-width="4.5" stroke-linejoin="round"/>
    <path d="M150 22 v48" stroke="#8b99ad" stroke-width="6"/>
    <path d="M150 24 Q146 -8 196 2 Q232 10 228 38 Q192 22 168 34 Q184 14 150 24 Z" fill="${captain ? '#7048c9' : '#e64980'}" stroke="${INK}" stroke-width="3.5" stroke-linejoin="round"/>
    ${[112, 134, 166, 188].map((x) => `<circle cx="${x}" cy="76" r="3.5" fill="#5d6b80"/>`).join('')}
  </g>
  ${eyes(128, 172, 108, { r: 7, angry: true })}
  <path d="M128 148 h46" stroke="${INK}" stroke-width="7" stroke-linecap="round"/>
  <path d="M136 148 v10 M150 148 v10 M164 148 v10" stroke="#fff7e6" stroke-width="6"/>
  <g>
    <path d="M196 128 Q252 116 262 140 Q268 204 224 234 Q192 210 190 156 Q190 136 196 128 Z" fill="#2b8ac6" stroke="${INK}" stroke-width="5" stroke-linejoin="round"/>
    <path d="M204 140 Q240 132 250 146 Q254 196 224 220 Q202 198 200 160 Z" fill="#74c7e8"/>
    <path d="M226 150 q20 26 0 42 q-20 -16 0 -42" fill="#fff7e6" stroke="${INK}" stroke-width="3.5"/>
  </g>
  <path d="M102 150 Q72 158 74 186 Q88 200 106 188" fill="#37a24d" stroke="${INK}" stroke-width="4"/>
  <path d="M108 254 h44 l6 16 h-58 Z M164 254 h44 l10 16 h-60 Z" fill="#5b3a22" stroke="${INK}" stroke-width="3.5" stroke-linejoin="round"/>
  ${captain ? `<circle cx="150" cy="186" r="15" fill="#ffd43b" stroke="${INK}" stroke-width="3.5"/>
    <path d="M150 176 l3.5 7 7.5 1 -5.5 5 1.5 7.5 -7 -4 -7 4 1.5 -7.5 -5.5 -5 7.5 -1 Z" fill="#e8590c"/>` : ''}
  </svg>`;
}

function boarArt() {
  return `<svg viewBox="0 0 300 280" role="img" aria-label="Bramble Boar">
  ${shadow(150, 266, 112)}
  <path d="M252 140 q34 -6 30 22 q-3 20 -24 16" fill="none" stroke="#5b3a22" stroke-width="8" stroke-linecap="round"/>
  <path d="M92 226 v34 M128 230 v30 M204 230 v30 M238 222 v36" stroke="#4a2f1c" stroke-width="17" stroke-linecap="round"/>
  <path d="M44 190 Q30 110 104 84 Q196 56 252 100 Q286 128 272 188 Q258 242 176 248 Q66 252 44 190 Z"
    fill="#6e4a2f" stroke="${INK}" stroke-width="5"/>
  ${[0, 1, 2, 3, 4, 5, 6].map((i) => {
    const x = 92 + i * 27; const y = 92 - Math.sin((i / 6) * Math.PI) * 22;
    return `<path d="M${x} ${y + 26} Q${x - 6} ${y - 22} ${x + 14} ${y - 34} Q${x + 16} ${y - 4} ${x + 26} ${y + 18} Z" fill="#2f6b3a" stroke="${INK}" stroke-width="3.5" stroke-linejoin="round"/>`;
  }).join('')}
  ${[[118, 66], [176, 48], [228, 70]].map(([x, y]) => berry(x, y, 10, '#c92a42')).join('')}
  <path d="M38 196 Q16 150 48 116 Q84 88 124 104 Q150 128 142 178 Q132 230 88 238 Q52 238 38 196 Z" fill="#7d5638" stroke="${INK}" stroke-width="5"/>
  <path d="M92 104 L76 62 L122 76 Q116 102 92 104 Z" fill="#5b3a22" stroke="${INK}" stroke-width="4" stroke-linejoin="round"/>
  <ellipse cx="52" cy="182" rx="34" ry="28" fill="#e8a08a" stroke="${INK}" stroke-width="4.5"/>
  <ellipse cx="42" cy="180" rx="6" ry="9" fill="#8a4a3a"/><ellipse cx="64" cy="180" rx="6" ry="9" fill="#8a4a3a"/>
  <path d="M30 214 Q14 186 30 164 Q40 190 48 200 Z M84 220 Q96 188 84 168 Q72 196 68 208 Z" fill="#fff7e6" stroke="${INK}" stroke-width="3.5" stroke-linejoin="round"/>
  ${eyes(96, 96, 136, { r: 7, angry: false })}
  <path d="M76 116 L112 128" stroke="${INK}" stroke-width="7" stroke-linecap="round"/>
  <path d="M150 150 q30 14 26 48 M196 138 q30 16 24 52" fill="none" stroke="#4a2f1c" stroke-width="6" stroke-linecap="round" opacity=".6"/>
  </svg>`;
}

function hailArt() {
  return `<svg viewBox="0 0 300 280" role="img" aria-label="Hail Sprite">
  ${shadow(150, 264, 84)}
  ${[[46, 70], [252, 56], [34, 170], [266, 180], [70, 238], [238, 240]].map(([x, y]) =>
    `<path d="M${x} ${y - 15} v30 M${x - 13} ${y - 8} l26 16 M${x + 13} ${y - 8} l-26 16" stroke="#74c7e8" stroke-width="5" stroke-linecap="round"/>`).join('')}
  <path d="M150 34 L178 74 L226 66 L214 116 L248 146 L206 172 L214 224 L166 208 L138 246 L112 206 L62 214 L76 166 L38 136 L82 114 L76 62 L124 76 Z"
    fill="#a5dcf5" stroke="${INK}" stroke-width="5" stroke-linejoin="round"/>
  <circle cx="150" cy="150" r="74" fill="#d3f0fc"/>
  <path d="M96 104 L128 138 L102 168 M204 96 L178 134 L210 162 M150 76 v44" fill="none" stroke="#74c7e8" stroke-width="5" stroke-linecap="round"/>
  ${eyes(122, 178, 138, { r: 8 })}
  <path d="M118 176 Q150 204 184 174 Q180 206 150 208 Q122 206 118 176 Z" fill="#1d4e6b" stroke="${INK}" stroke-width="4"/>
  <path d="M128 184 h14 l-3 14 h-8 Z M160 184 h14 l-4 14 h-8 Z" fill="#fff"/>
  <ellipse cx="98" cy="168" rx="12" ry="7" fill="#f0a6c0"/><ellipse cx="204" cy="168" rx="12" ry="7" fill="#f0a6c0"/>
  <path d="M104 222 Q150 204 198 222 L190 248 Q150 234 112 248 Z" fill="#7048c9" stroke="${INK}" stroke-width="4" stroke-linejoin="round"/>
  <path d="M188 232 q30 10 26 38 l-24 4 q-10 -22 -2 -42" fill="#7048c9" stroke="${INK}" stroke-width="3.5"/>
  </svg>`;
}

function lemonArt() {
  return `<svg viewBox="0 0 300 280" role="img" aria-label="Sour Lemon Sage">
  ${shadow(150, 268, 92)}
  <path d="M252 44 L228 252" stroke="#7a4a21" stroke-width="8" stroke-linecap="round"/>
  <circle cx="256" cy="36" r="22" fill="#d8f26e" stroke="${INK}" stroke-width="4"/>
  <path d="M256 18 v36 M238 36 h36 M244 24 l24 24 M268 24 l-24 24" stroke="#94b83a" stroke-width="3.5"/>
  <path d="M92 268 Q84 190 116 158 L186 158 Q218 190 210 268 Z" fill="#5b4396" stroke="${INK}" stroke-width="5" stroke-linejoin="round"/>
  <path d="M150 162 v104 M104 232 h94" stroke="#42306e" stroke-width="6"/>
  ${[118, 150, 182].map((x) => `<circle cx="${x}" cy="246" r="6" fill="#ffd43b"/>`).join('')}
  <path d="M150 12 Q168 30 196 44 Q228 78 214 128 Q202 172 164 186 Q150 200 136 186 Q98 172 86 128 Q72 78 104 44 Q132 30 150 12 Z"
    fill="#ffd43b" stroke="${INK}" stroke-width="5" stroke-linejoin="round"/>
  <path d="M112 52 Q94 96 104 150 Q88 100 98 66 Z" fill="#ffe066"/>
  ${[[116, 76], [190, 70], [104, 132], [198, 140], [150, 168]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="4" fill="#e0a800"/>`).join('')}
  ${leaf(150, 16, 1.2, -28)}
  ${eyes(124, 176, 102, { r: 6.5 })}
  <g fill="none" stroke="${INK}" stroke-width="4.5">
    <circle cx="124" cy="102" r="24"/><circle cx="176" cy="102" r="24"/>
    <path d="M148 100 h4 M100 96 L82 88 M200 96 l18 -8"/>
  </g>
  <path d="M132 148 q9 -9 18 0 q9 9 18 0" fill="none" stroke="${INK}" stroke-width="6" stroke-linecap="round"/>
  <path d="M108 74 q14 -8 30 -4 M164 70 q16 -4 28 4" fill="none" stroke="#fff7e6" stroke-width="8" stroke-linecap="round"/>
  <path d="M100 186 Q62 196 56 232 Q76 246 102 230" fill="#5b4396" stroke="${INK}" stroke-width="4"/>
  <g transform="rotate(-10 62 222)">
    <rect x="34" y="196" width="58" height="44" rx="6" fill="#2f6b3a" stroke="${INK}" stroke-width="4"/>
    <rect x="42" y="204" width="42" height="28" rx="3" fill="#fff7e6"/>
    <path d="M48 212 h30 M48 220 h30" stroke="#94a3b8" stroke-width="3.5"/>
  </g>
  </svg>`;
}

function moleArt() {
  return `<svg viewBox="0 0 300 280" role="img" aria-label="Muddy Mole">
  ${shadow(150, 268, 118)}
  <path d="M14 272 Q40 214 108 226 Q150 204 200 224 Q262 210 290 272 Z" fill="#7a5230" stroke="${INK}" stroke-width="4.5"/>
  ${[[58, 250], [118, 262], [214, 252], [262, 264], [168, 240]].map(([x, y]) =>
    `<ellipse cx="${x}" cy="${y}" rx="13" ry="7" fill="#5b3a22"/>`).join('')}
  <path d="M76 238 Q62 132 112 92 Q150 64 192 92 Q240 132 228 238 Q150 256 76 238 Z" fill="#5d5468" stroke="${INK}" stroke-width="5"/>
  <path d="M104 238 Q100 176 150 168 Q202 176 200 238 Q150 250 104 238 Z" fill="#8b8199"/>
  <path d="M104 92 Q150 66 198 92 L192 112 Q150 92 110 112 Z" fill="#f08c00" stroke="${INK}" stroke-width="4"/>
  <path d="M96 108 h112" stroke="${INK}" stroke-width="8" stroke-linecap="round"/>
  <circle cx="150" cy="76" r="15" fill="#ffd43b" stroke="${INK}" stroke-width="4"/>
  <circle cx="150" cy="76" r="7" fill="#fff3bf"/>
  ${eyes(122, 178, 132, { r: 6 })}
  <ellipse cx="150" cy="168" rx="30" ry="20" fill="#f0a6a0" stroke="${INK}" stroke-width="4"/>
  <ellipse cx="140" cy="166" rx="5" ry="7" fill="#a34a44"/><ellipse cx="162" cy="166" rx="5" ry="7" fill="#a34a44"/>
  <path d="M116 160 L66 148 M118 176 L70 182 M186 160 l50 -12 M184 176 l48 6" stroke="#d8d2e0" stroke-width="3.5" stroke-linecap="round"/>
  <rect x="138" y="190" width="11" height="18" rx="3" fill="#fff7e6" stroke="${INK}" stroke-width="2.5"/>
  <rect x="152" y="190" width="11" height="18" rx="3" fill="#fff7e6" stroke="${INK}" stroke-width="2.5"/>
  ${[66, 238].map((x, i) => `<g transform="translate(${x} 218) scale(${i ? -1 : 1} 1)">
    <path d="M0 0 Q-34 -6 -40 16 Q-20 20 -14 12 Q-26 30 -12 40 Q2 34 4 22 Q4 42 20 40 Q30 18 16 4 Z" fill="#f0c8b8" stroke="${INK}" stroke-width="4" stroke-linejoin="round"/></g>`).join('')}
  <path d="M238 150 l34 -52 M252 84 l30 12 M252 84 l-6 30" stroke="#8b99ad" stroke-width="8" stroke-linecap="round"/>
  </svg>`;
}

/** Baron Stormkettle: a copper thunderstorm with a whistle and a grudge. */
function stormkettleArt() {
  return `<svg viewBox="0 -14 340 314" role="img" aria-label="Baron Stormkettle">
  ${shadow(178, 286, 128)}
  ${[40, 76, 288, 318].map((x, i) => `<path d="M${x} ${120 + (i % 2) * 40} l-9 32" stroke="#2b8ac6" stroke-width="7" stroke-linecap="round"/>`).join('')}
  <path d="M96 62 Q70 22 116 16 Q132 -6 172 6 Q206 -10 232 16 Q274 12 280 48 Q306 66 288 92 L110 96 Q82 90 96 62 Z"
    fill="#5d6b8c" stroke="${INK}" stroke-width="5" stroke-linejoin="round"/>
  <path d="M286 70 L256 128 h24 L252 184 L310 108 h-28 L308 70 Z" fill="#ffd43b" stroke="${INK}" stroke-width="4" stroke-linejoin="round"/>
  <!-- spout, aimed at the picnic -->
  <path d="M112 168 Q48 158 22 104 Q14 84 34 76 Q58 68 72 92 Q92 128 128 132 Z" fill="#c2703d" stroke="${INK}" stroke-width="5" stroke-linejoin="round"/>
  <ellipse cx="34" cy="86" rx="20" ry="11" fill="#7a3f1e" stroke="${INK}" stroke-width="4" transform="rotate(-32 34 86)"/>
  ${[[16, 52, 13], [44, 30, 17], [80, 44, 12]].map(([x, y, r]) =>
    `<circle cx="${x}" cy="${y}" r="${r}" fill="#eef6fb" stroke="#b9cbe4" stroke-width="3"/>`).join('')}
  <!-- the great copper belly -->
  <path d="M104 272 Q82 190 104 128 Q124 82 186 78 Q252 82 272 132 Q292 196 268 272 Q186 290 104 272 Z"
    fill="#d98243" stroke="${INK}" stroke-width="5.5"/>
  <path d="M122 110 Q104 190 118 264 Q134 272 150 272 Q132 180 146 92 Q130 96 122 110 Z" fill="#f0a868"/>
  <path d="M96 196 Q186 218 280 194 L276 222 Q186 244 100 224 Z" fill="#a85a28"/>
  ${[126, 160, 196, 232].map((x) => `<circle cx="${x}" cy="210" r="5" fill="#7a3f1e"/>`).join('')}
  <path d="M268 120 Q326 104 322 168 Q318 224 272 220" fill="none" stroke="#3d2b1f" stroke-width="15" stroke-linecap="round"/>
  <path d="M140 84 Q186 58 234 84 L228 100 Q186 82 146 100 Z" fill="#8a4a22" stroke="${INK}" stroke-width="4"/>
  <circle cx="187" cy="66" r="14" fill="#3d2b1f"/>
  <path d="M187 52 q-4 -20 12 -26" fill="none" stroke="#eef6fb" stroke-width="7" stroke-linecap="round"/>
  ${eyes(156, 218, 138, { r: 9, angry: true })}
  <path d="M150 182 Q172 164 187 178 Q202 164 226 182 Q206 200 187 192 Q168 200 150 182 Z" fill="#eef6fb" stroke="${INK}" stroke-width="3.5" stroke-linejoin="round"/>
  <ellipse cx="187" cy="196" rx="13" ry="8" fill="#5b2c12"/>
  <g>
    <circle cx="187" cy="246" r="24" fill="#fff7e6" stroke="${INK}" stroke-width="4.5"/>
    <path d="M170 258 A20 20 0 0 1 204 258" fill="none" stroke="#c92a42" stroke-width="6"/>
    <path d="M187 246 L202 234" stroke="${INK}" stroke-width="5" stroke-linecap="round"/>
    <circle cx="187" cy="246" r="4.5" fill="${INK}"/>
  </g>
  <path d="M118 276 h46 l8 14 h-62 Z M214 276 h46 l12 14 h-66 Z" fill="#3d2b1f"/>
  <path d="M128 92 L104 58 L140 66 L140 38 L168 62 L192 36 L202 70 L236 54 L228 92 Q178 76 128 92 Z" fill="#ffd43b" stroke="${INK}" stroke-width="4" stroke-linejoin="round" transform="translate(6 -6) scale(.96)"/>
  </svg>`;
}

const FOE_ART = {
  raincloud: raincloudArt,
  crow: crowArt,
  pickle: () => pickleArt(false),
  'pickle-captain': () => pickleArt(true),
  boar: boarArt,
  hail: hailArt,
  lemon: lemonArt,
  mole: moleArt,
  stormkettle: stormkettleArt,
};

export function foeArt(id) {
  return (FOE_ART[id] || raincloudArt)();
}

// ---- icons: big, bold, readable from across the meadow ----

const ICONS = {
  sword: `<path d="M38 4 L44 10 L20 34 L13 27 Z" fill="#dbe4ef" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/>
    <path d="M10 26 L22 38" stroke="#e8590c" stroke-width="6" stroke-linecap="round"/>
    <path d="M14 34 L6 42" stroke="#7a4a21" stroke-width="7" stroke-linecap="round"/>
    <circle cx="5" cy="43" r="4.5" fill="#ffd43b" stroke="${INK}" stroke-width="2.5"/>`,
  shield: `<path d="M24 3 L42 9 V24 Q42 39 24 46 Q6 39 6 24 V9 Z" fill="#2b8ac6" stroke="${INK}" stroke-width="3.5" stroke-linejoin="round"/>
    <path d="M24 9 L36 13 V24 Q36 34 24 40 Q12 34 12 24 V13 Z" fill="#74c7e8"/>
    <path d="M24 9 v31" stroke="#2b8ac6" stroke-width="4"/>`,
  heart: `<path d="M24 42 Q6 30 6 17 Q6 6 16 6 Q22 6 24 12 Q26 6 32 6 Q42 6 42 17 Q42 30 24 42 Z" fill="#e0314f" stroke="${INK}" stroke-width="3.5" stroke-linejoin="round"/>
    <ellipse cx="15" cy="15" rx="4" ry="6" fill="#fff" opacity=".55" transform="rotate(-20 15 15)"/>`,
  up: `<path d="M24 4 L42 24 H31 V44 H17 V24 H6 Z" fill="#37b24d" stroke="${INK}" stroke-width="3.5" stroke-linejoin="round"/>`,
  jam: null, // filled below with a real jar
  drop: `<path d="M24 4 Q40 24 40 33 Q40 45 24 45 Q8 45 8 33 Q8 24 24 4 Z" fill="#2b8ac6" stroke="${INK}" stroke-width="3.5"/>
    <ellipse cx="17" cy="32" rx="4" ry="7" fill="#fff" opacity=".6"/>`,
  sun: `<g stroke="#f08c00" stroke-width="5" stroke-linecap="round">${[0, 45, 90, 135, 180, 225, 270, 315].map((a) =>
    `<path d="M24 3 v7" transform="rotate(${a} 24 24)"/>`).join('')}</g>
    <circle cx="24" cy="24" r="13" fill="#ffd43b" stroke="${INK}" stroke-width="3.5"/>`,
  moon: `<path d="M34 5 Q14 10 12 26 Q11 42 30 45 Q16 48 8 38 Q0 26 7 13 Q15 2 34 5 Z" fill="#ffd43b" stroke="${INK}" stroke-width="3" stroke-linejoin="round" transform="translate(4 0)"/>
    <path d="M38 8 l2 5 5 1 -4 3.5 1 5 -4.5 -2.5 L33 22.5 l1 -5 L30 14 l5 -1 Z" fill="#fab005"/>`,
  question: `<circle cx="24" cy="24" r="20" fill="#7048c9" stroke="${INK}" stroke-width="3.5"/>
    <text x="24" y="35" text-anchor="middle" font-size="30" font-weight="900" fill="#fff" font-family="inherit">?</text>`,
  horns: `<path d="M8 6 Q4 26 18 34 L24 26 Q14 20 16 8 Z M40 6 Q44 26 30 34 L24 26 Q34 20 32 8 Z" fill="#e8c491" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/>
    <circle cx="24" cy="34" r="10" fill="#c92a42" stroke="${INK}" stroke-width="3.5"/>
    <path d="M18 32 h.1 M30 32 h.1" stroke="#fff" stroke-width="5" stroke-linecap="round"/>`,
  kettle: `<path d="M14 42 Q10 24 18 15 Q24 9 32 13 Q42 18 40 42 Z" fill="#d98243" stroke="${INK}" stroke-width="3.5"/>
    <path d="M16 24 Q4 22 2 10 L12 8 Q14 16 20 18 Z" fill="#c2703d" stroke="${INK}" stroke-width="3"/>
    <path d="M38 16 Q48 20 44 32" fill="none" stroke="${INK}" stroke-width="4.5"/>
    <circle cx="26" cy="9" r="5" fill="${INK}"/><circle cx="22" cy="28" r="3" fill="${INK}"/><circle cx="32" cy="28" r="3" fill="${INK}"/>`,
  berries: null,
  deck: `<rect x="10" y="6" width="30" height="38" rx="5" fill="#0ca678" stroke="${INK}" stroke-width="3.5" transform="rotate(7 25 25)"/>
    <rect x="8" y="5" width="30" height="38" rx="5" fill="#12b5a5" stroke="${INK}" stroke-width="3.5"/>
    <circle cx="23" cy="24" r="10" fill="#fff7e6"/><circle cx="23" cy="25" r="5.5" fill="#c92a42"/>
    <path d="M23 19 q5 -6 10 -5 q-1 6 -10 5" fill="#2f9e44"/>`,
  discard: `<rect x="9" y="7" width="30" height="38" rx="5" fill="#d8c3a5" stroke="${INK}" stroke-width="3.5" transform="rotate(-8 24 26)"/>
    <rect x="10" y="6" width="30" height="38" rx="5" fill="#f1e2c8" stroke="${INK}" stroke-width="3.5" transform="rotate(5 25 25)"/>
    <path d="M17 18 h17 M17 26 h17 M17 34 h11" stroke="#b08d5f" stroke-width="4" stroke-linecap="round"/>`,
  bolt: `<path d="M28 3 L10 28 h11 L17 45 L38 19 H26 Z" fill="#ffd43b" stroke="${INK}" stroke-width="3.5" stroke-linejoin="round"/>`,
  paw: `<ellipse cx="24" cy="33" rx="12" ry="10" fill="#a9713f" stroke="${INK}" stroke-width="3.5"/>
    ${[[8, 22], [17, 12], [30, 11], [40, 20]].map(([x, y]) => `<ellipse cx="${x}" cy="${y}" rx="6" ry="8" fill="#a9713f" stroke="${INK}" stroke-width="3"/>`).join('')}`,
  flag: `<path d="M10 46 V4" stroke="#7a4a21" stroke-width="5" stroke-linecap="round"/>
    <path d="M10 6 h32 l-8 10 l8 10 H10 Z" fill="#c92a42" stroke="${INK}" stroke-width="3.5" stroke-linejoin="round"/>`,
  sound: `<path d="M6 18 h8 L28 7 v34 L14 30 H6 Z" fill="#3d2b1f"/>
    <path d="M33 16 q7 8 0 16 M38 11 q11 13 0 26" fill="none" stroke="#3d2b1f" stroke-width="4.5" stroke-linecap="round"/>`,
  mute: `<path d="M6 18 h8 L28 7 v34 L14 30 H6 Z" fill="#3d2b1f"/>
    <path d="M33 17 l12 14 M45 17 L33 31" stroke="#c92a42" stroke-width="5" stroke-linecap="round"/>`,
};
ICONS.jam = jamJar(24, 18, 0.92);
ICONS.berries = `${berry(17, 30, 12)}${berry(33, 26, 11, '#c92a42')}${berry(25, 14, 10, '#3b5bdb')}`;

export function icon(name, cls = '') {
  return `<svg class="icon ${cls}" viewBox="0 0 48 48" aria-hidden="true">${ICONS[name] || ICONS.jam}</svg>`;
}

/** Trinkets on the wagon shelf, one painted charm each. */
export function relicArt(art) {
  const drawings = {
    spoon: `<g transform="rotate(28 24 24)"><rect x="21" y="18" width="6" height="27" rx="3" fill="#d9a441" stroke="${INK}" stroke-width="2.5"/>
      <ellipse cx="24" cy="12" rx="10" ry="13" fill="#f2c14e" stroke="${INK}" stroke-width="3"/><ellipse cx="24" cy="13" rx="6" ry="9" fill="#c92a42"/></g>`,
    hat: `<ellipse cx="24" cy="32" rx="21" ry="6" fill="#f2c14e" stroke="${INK}" stroke-width="3"/>
      <path d="M10 31 Q12 10 24 9 Q36 10 38 31 Z" fill="#ffd43b" stroke="${INK}" stroke-width="3"/>
      <path d="M11 26 Q24 21 37 26 L38 32 Q24 27 10 32 Z" fill="#c92a42"/>`,
    compass: `<circle cx="24" cy="24" r="19" fill="#fff7e6" stroke="${INK}" stroke-width="3.5"/>
      <circle cx="24" cy="24" r="19" fill="none" stroke="#d9a441" stroke-width="5"/>
      <path d="M24 8 L29 24 L24 40 L19 24 Z" fill="#c92a42"/><path d="M8 24 h32" stroke="#b08d5f" stroke-width="3"/>
      <circle cx="24" cy="24" r="4" fill="${INK}"/>`,
    thermos: `<rect x="14" y="12" width="20" height="32" rx="7" fill="#12b5a5" stroke="${INK}" stroke-width="3.5"/>
      <rect x="17" y="4" width="14" height="9" rx="3" fill="#c92a42" stroke="${INK}" stroke-width="3"/>
      <path d="M14 26 h20" stroke="#087f5b" stroke-width="5"/>${jamJar(24, 28, 0.42)}`,
    acorn: `<path d="M24 44 Q10 34 11 20 h26 Q38 34 24 44 Z" fill="#c98a4b" stroke="${INK}" stroke-width="3.5"/>
      <path d="M7 22 Q9 8 24 8 Q39 8 41 22 Q24 16 7 22 Z" fill="#7a4a21" stroke="${INK}" stroke-width="3.5"/>
      <path d="M24 8 q2 -6 8 -7" fill="none" stroke="#2f9e44" stroke-width="4" stroke-linecap="round"/>`,
    bell: `<path d="M24 6 Q38 10 38 28 l4 8 H6 l4 -8 Q10 10 24 6 Z" fill="#ffd43b" stroke="${INK}" stroke-width="3.5" stroke-linejoin="round"/>
      <circle cx="24" cy="42" r="5.5" fill="#e8590c" stroke="${INK}" stroke-width="3"/><circle cx="24" cy="5" r="4" fill="#c92a42"/>`,
    basket: `<path d="M6 20 h36 l-5 24 H11 Z" fill="#c98a4b" stroke="${INK}" stroke-width="3.5" stroke-linejoin="round"/>
      <path d="M12 20 Q14 4 24 4 Q34 4 36 20" fill="none" stroke="#7a4a21" stroke-width="4.5"/>
      <path d="M8 29 h32 M10 37 h28 M17 20 l2 24 M31 20 l-2 24" stroke="#a9713f" stroke-width="3.5"/>
      <path d="M12 20 q6 -8 12 -2 q6 -6 12 2 Z" fill="#e64980"/>`,
    ladle: `<path d="M34 4 L20 26" stroke="#d9a441" stroke-width="6" stroke-linecap="round"/>
      <path d="M4 28 Q6 46 22 45 Q36 43 34 27 Z" fill="#f2c14e" stroke="${INK}" stroke-width="3.5"/>
      <ellipse cx="19" cy="28" rx="14" ry="4.5" fill="#c92a42"/>`,
  };
  return `<svg viewBox="0 0 48 48" aria-hidden="true">${drawings[art] || drawings.spoon}</svg>`;
}

// ---- card pictures ----

function blanketPattern(x, y, w, h, c1 = '#e0314f', c2 = '#fff7e6') {
  const cells = [];
  const s = w / 6;
  for (let r = 0; r < Math.ceil(h / s); r++) {
    for (let c = 0; c < 6; c++) {
      cells.push(`<rect x="${x + c * s}" y="${y + r * s}" width="${s}" height="${s}" fill="${(r + c) % 2 ? c1 : c2}"/>`);
    }
  }
  return `<g>${cells.join('')}</g>`;
}

const splat = (x, y, s = 1, fill = '#c92a42') => `<g transform="translate(${x} ${y}) scale(${s})">
  <path d="M0 -26 Q8 -12 24 -18 Q18 -2 34 2 Q20 10 28 24 Q10 18 6 34 Q-2 20 -16 30 Q-14 12 -32 14 Q-20 2 -34 -6 Q-16 -8 -18 -24 Q-6 -14 0 -26 Z"
    fill="${fill}" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/>
  <circle cx="-6" cy="-4" r="5" fill="#fff" opacity=".45"/>
  ${[[-46, -20, 5], [44, -26, 4], [48, 22, 6], [-42, 30, 4]].map(([a, b, r]) => `<circle cx="${a}" cy="${b}" r="${r}" fill="${fill}"/>`).join('')}</g>`;

const bigSun = (x, y, r = 26) => `<g><g stroke="#f08c00" stroke-width="7" stroke-linecap="round">
  ${[0, 45, 90, 135, 180, 225, 270, 315].map((a) => `<path d="M${x} ${y - r - 16} v13" transform="rotate(${a} ${x} ${y})"/>`).join('')}</g>
  <circle cx="${x}" cy="${y}" r="${r}" fill="#ffd43b" stroke="${INK}" stroke-width="4"/>
  <circle cx="${x - 8}" cy="${y - 3}" r="3.5" fill="${INK}"/><circle cx="${x + 8}" cy="${y - 3}" r="3.5" fill="${INK}"/>
  <path d="M${x - 8} ${y + 7} Q${x} ${y + 14} ${x + 8} ${y + 7}" fill="none" stroke="${INK}" stroke-width="3.5" stroke-linecap="round"/></g>`;

const CARD_ART = {
  paw: () => `<path d="M28 92 Q70 40 128 34" fill="none" stroke="#fff" stroke-width="8" stroke-linecap="round" opacity=".8"/>
    <path d="M22 70 Q64 24 116 16" fill="none" stroke="#fff" stroke-width="6" stroke-linecap="round" opacity=".6"/>
    <g transform="translate(128 26) scale(1.7)">${ICONS.paw}</g>${splat(52, 88, 0.7)}`,
  blanket: () => `<g transform="rotate(-6 100 62)"><clipPath id="cb1"><rect x="38" y="18" width="124" height="88" rx="12"/></clipPath>
    <g clip-path="url(#cb1)">${blanketPattern(38, 18, 124, 88)}</g>
    <rect x="38" y="18" width="124" height="88" rx="12" fill="none" stroke="${INK}" stroke-width="4.5"/></g>
    ${jamJar(100, 52, 1.0)}`,
  splash: () => `${splat(128, 62, 1.25)}<g transform="rotate(-38 52 44)">${jamJar(52, 30, 1.15)}</g>
    <path d="M76 66 Q96 58 106 62" fill="none" stroke="#c92a42" stroke-width="7" stroke-linecap="round"/>`,
  plum: () => `<g stroke="#f08c00" stroke-width="6" stroke-linecap="round">${[20, 70, 120, 170, 220, 270, 320].map((a) =>
      `<path d="M100 6 v16" transform="rotate(${a} 100 62)"/>`).join('')}</g>
    <circle cx="100" cy="66" r="38" fill="#7048c9" stroke="${INK}" stroke-width="4.5"/>
    <path d="M100 30 Q88 66 100 102" fill="none" stroke="#54369c" stroke-width="5"/>
    <ellipse cx="82" cy="50" rx="8" ry="13" fill="#fff" opacity=".5" transform="rotate(-18 82 50)"/>
    ${leaf(100, 26, 1.2, -20)}${splat(158, 92, 0.55, '#7048c9')}`,
  river: () => `<path d="M-6 78 Q50 46 96 72 Q146 100 206 62 L206 126 L-6 126 Z" fill="#c92a42"/>
    <path d="M-6 86 Q50 56 96 80 Q146 106 206 72" fill="none" stroke="#f06a85" stroke-width="8"/>
    ${jamJar(48, 26, 1.1)}${jamJar(150, 18, 0.9, '#7048c9', '#12b5a5')}
    ${berry(102, 92, 11)}${berry(160, 100, 9, '#3b5bdb')}`,
  cannon: () => `<g transform="rotate(-16 84 70)"><rect x="34" y="48" width="104" height="38" rx="17" fill="#5d6b80" stroke="${INK}" stroke-width="4.5"/>
      <rect x="122" y="42" width="18" height="50" rx="8" fill="#3d4a5c" stroke="${INK}" stroke-width="4"/>
      <path d="M58 48 v38 M92 48 v38" stroke="#3d4a5c" stroke-width="7"/></g>
    <circle cx="70" cy="102" r="19" fill="#6b4423" stroke="${INK}" stroke-width="4"/><circle cx="70" cy="102" r="7" fill="#c92a42"/>
    ${splat(172, 34, 0.85)}${jamJar(36, 84, 0.8, '#7048c9')}`,
  toss: () => `<path d="M24 104 Q70 8 128 30 M60 112 Q110 30 168 52" fill="none" stroke="#fff" stroke-width="6" stroke-dasharray="2 12" stroke-linecap="round"/>
    ${jamJar(132, 16, 1.05)}${jamJar(172, 44, 0.95, '#7048c9', '#12b5a5')}
    <g transform="translate(6 66) scale(1.25)">${ICONS.paw}</g>`,
  sticky: () => `<g transform="translate(52 8) scale(2.0)">${ICONS.shield}</g>${splat(118, 44, 0.9)}${splat(70, 96, 0.6, '#e64980')}`,
  jars: () => `<rect x="16" y="96" width="168" height="12" rx="6" fill="#a9713f" stroke="${INK}" stroke-width="3.5"/>
    ${jamJar(48, 58, 1.15)}${jamJar(100, 48, 1.3, '#7048c9', '#12b5a5')}${jamJar(152, 58, 1.15, '#e8590c', '#c92a42')}`,
  sun: () => `${bigSun(66, 52, 30)}<circle cx="146" cy="80" r="30" fill="#e8590c" stroke="${INK}" stroke-width="4.5"/>
    <ellipse cx="133" cy="66" rx="7" ry="11" fill="#fff" opacity=".55"/>${leaf(146, 48, 1.1, -16, '#2f9e44')}`,
  squeak: () => `<circle cx="74" cy="68" r="40" fill="#bb8349" stroke="${INK}" stroke-width="4.5"/>
    <ellipse cx="98" cy="80" rx="20" ry="15" fill="#a9713f"/>
    <circle cx="66" cy="58" r="6" fill="${INK}"/><ellipse cx="108" cy="72" rx="6" ry="4.5" fill="#5b3a22"/>
    <ellipse cx="100" cy="90" rx="9" ry="11" fill="#5b2c12"/>
    <g fill="none" stroke="#c92a42" stroke-width="7" stroke-linecap="round">
      <path d="M130 46 Q146 68 130 92"/><path d="M150 32 Q176 68 150 106"/><path d="M172 18 Q208 68 172 120"/></g>`,
  wagon: () => `<path d="M6 40 h44 M0 66 h52 M10 92 h38" stroke="#fff" stroke-width="7" stroke-linecap="round"/>
    <path d="M58 58 h104 l-8 34 H68 Z" fill="#a9713f" stroke="${INK}" stroke-width="4.5" stroke-linejoin="round"/>
    <path d="M62 74 h96" stroke="#7a4a21" stroke-width="4"/>
    ${jamJar(88, 26, 1.0)}${jamJar(128, 20, 1.1, '#7048c9', '#12b5a5')}
    ${[84, 142].map((x) => `<circle cx="${x}" cy="102" r="17" fill="#6b4423" stroke="${INK}" stroke-width="4"/>
      <circle cx="${x}" cy="102" r="6" fill="#c92a42"/>`).join('')}`,
  berries: () => `${berry(52, 40, 20)}${berry(104, 66, 23, '#c92a42')}${berry(158, 36, 19, '#3b5bdb')}
    ${berry(66, 96, 16, '#3b5bdb')}${berry(152, 94, 17)}
    <path d="M20 108 Q60 84 84 92 M14 30 Q34 44 30 60" fill="none" stroke="#fff" stroke-width="6" stroke-linecap="round"/>`,
  melon: () => `<path d="M16 14 L76 52 M38 6 L88 40 M6 44 L62 68" stroke="#f08c00" stroke-width="8" stroke-linecap="round"/>
    <g transform="rotate(-18 128 72)"><ellipse cx="128" cy="72" rx="56" ry="42" fill="#2f9e44" stroke="${INK}" stroke-width="5"/>
    ${[-34, -12, 12, 34].map((d) => `<path d="M${128 + d} 34 Q${128 + d * 1.25} 72 ${128 + d} 110" fill="none" stroke="#1e6b2e" stroke-width="8"/>`).join('')}</g>
    ${leaf(168, 26, 1.1, -30)}`,
  sugar: () => `<g transform="rotate(-8 100 66)"><rect x="58" y="34" width="84" height="66" rx="12" fill="#fff7e6" stroke="${INK}" stroke-width="4.5"/>
    <path d="M58 52 h84" stroke="#e64980" stroke-width="10"/>
    <circle cx="100" cy="78" r="16" fill="#ffe3ee"/><path d="M100 66 l4 8 9 1 -6.5 6 2 9 -8.5 -5 -8.5 5 2 -9 -6.5 -6 9 -1 Z" fill="#e64980"/></g>
    <path d="M34 30 l3 8 8 1 -6 5 2 8 -7 -4.5 L27 52 l2 -8 -6 -5 8 -1 Z M168 18 l3 8 8 1 -6 5 2 8 -7 -4.5 L161 40 l2 -8 -6 -5 8 -1 Z" fill="#ffd43b"/>`,
  fort: () => `<path d="M30 112 L52 34 h20 l8 16 l14 -22 h16 l12 22 l10 -16 h20 l18 78 Z" fill="#e0314f" stroke="${INK}" stroke-width="4.5" stroke-linejoin="round"/>
    <path d="M52 34 l10 78 M96 30 v82 M140 32 l8 80" stroke="#fff7e6" stroke-width="9" opacity=".85"/>
    <path d="M34 72 h132" stroke="#fff7e6" stroke-width="9" opacity=".85"/>
    <path d="M100 30 V6" stroke="#7a4a21" stroke-width="5"/><path d="M100 6 h34 l-7 9 l7 9 h-34 Z" fill="#12b5a5" stroke="${INK}" stroke-width="3"/>`,
  finale: () => `${splat(100, 40, 1.0)}<g transform="rotate(-5 100 96)"><clipPath id="cb2"><rect x="26" y="78" width="148" height="40" rx="8"/></clipPath>
    <g clip-path="url(#cb2)">${blanketPattern(26, 78, 148, 40)}</g></g>
    ${jamJar(48, 44, 0.9, '#7048c9')}${jamJar(156, 44, 0.9, '#e8590c')}
    <path d="M30 16 l3 8 8 1 -6 5 2 8 -7 -4.5 L23 38 l2 -8 -6 -5 8 -1 Z M172 10 l3 8 8 1 -6 5 2 8 -7 -4.5 L165 32 l2 -8 -6 -5 8 -1 Z" fill="#ffd43b"/>`,
  calm: () => `<ellipse cx="100" cy="88" rx="62" ry="30" fill="#b07a45" stroke="${INK}" stroke-width="4.5"/>
    <path d="M128 52 Q132 32 156 32 L182 36 Q196 40 195 60 L193 78 Q190 92 170 92 L148 92 Q128 90 128 72 Z" fill="#bb8349" stroke="${INK}" stroke-width="4"/>
    <path d="M152 58 q8 6 16 0" fill="none" stroke="${INK}" stroke-width="4" stroke-linecap="round"/>
    <ellipse cx="188" cy="62" rx="6" ry="4" fill="#5b3a22"/>
    <text x="46" y="44" font-size="34" font-weight="900" fill="#2b8ac6" font-family="inherit">z</text>
    <text x="68" y="28" font-size="24" font-weight="900" fill="#2b8ac6" font-family="inherit">z</text>
    <circle cx="52" cy="66" r="13" fill="#ffd43b" stroke="${INK}" stroke-width="3.5"/>
    <path d="M44 60 q8 -6 16 0 M44 72 q8 6 16 0" fill="none" stroke="#e8590c" stroke-width="3.5"/>`,
  fur: () => `<path d="M34 112 Q20 50 66 30 Q72 8 100 16 Q116 2 138 18 Q176 26 170 112 Z" fill="#b07a45" stroke="${INK}" stroke-width="4.5"/>
    ${[0, 1, 2, 3, 4].map((i) => `<path d="M${56 + i * 24} ${44 + (i % 2) * 10} q8 22 0 44" fill="none" stroke="#8a5a30" stroke-width="6" stroke-linecap="round"/>`).join('')}
    <g transform="translate(126 62) scale(1.15)">${ICONS.shield}</g>`,
  dew: () => `<path d="M8 44 h58 M2 74 h70 M14 102 h46" stroke="#fff" stroke-width="7" stroke-linecap="round"/>
    <path d="M132 10 Q172 56 172 82 Q172 112 132 112 Q92 112 92 82 Q92 56 132 10 Z" fill="#4db8e8" stroke="${INK}" stroke-width="4.5"/>
    <ellipse cx="116" cy="78" rx="8" ry="15" fill="#fff" opacity=".65"/>
    ${leaf(70, 104, 1.4, -14)}`,
  breakfast: () => `<ellipse cx="100" cy="98" rx="72" ry="15" fill="#fff7e6" stroke="${INK}" stroke-width="4"/>
    <path d="M40 84 Q34 48 74 40 Q86 22 108 30 Q126 16 142 34 Q170 40 162 78 Q150 94 128 84 Q112 98 92 86 Q58 98 40 84 Z" fill="#e0a458" stroke="${INK}" stroke-width="4.5"/>
    <path d="M74 42 Q84 66 78 90 M110 32 Q116 60 108 90 M140 38 Q142 62 132 86" fill="none" stroke="#b07a35" stroke-width="5"/>
    ${jamJar(172, 62, 0.85)}<path d="M64 20 q6 -10 0 -18 M96 14 q6 -10 0 -18" fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round"/>`,
  honey: () => `<path d="M66 112 Q54 70 74 48 h52 Q146 70 134 112 Z" fill="#c98a4b" stroke="${INK}" stroke-width="4.5"/>
    <path d="M62 78 h76 M66 96 h68" stroke="#a9713f" stroke-width="6"/>
    <ellipse cx="100" cy="48" rx="30" ry="10" fill="#f2b01e" stroke="${INK}" stroke-width="4"/>
    <path d="M84 52 q-2 22 6 26 q8 -4 6 -26 M112 52 q-1 14 5 18 q7 -4 5 -18" fill="#f2b01e"/>
    <g transform="rotate(30 148 30)"><rect x="144" y="2" width="8" height="34" rx="4" fill="#a9713f"/>
    ${[0, 1, 2].map((i) => `<ellipse cx="148" cy="${40 + i * 9}" rx="${15 - i * 2}" ry="6.5" fill="#f2b01e" stroke="${INK}" stroke-width="2.5"/>`).join('')}</g>
    <g><ellipse cx="42" cy="36" rx="14" ry="10" fill="#ffd43b" stroke="${INK}" stroke-width="3"/>
    <path d="M38 27 v18 M47 28 v16" stroke="${INK}" stroke-width="5"/>
    <ellipse cx="36" cy="20" rx="10" ry="6" fill="#fff" opacity=".9" transform="rotate(-24 36 20)"/></g>`,
  juggle: () => `<path d="M36 104 Q30 30 78 22 M164 104 Q172 34 126 20" fill="none" stroke="#fff" stroke-width="6" stroke-dasharray="2 12" stroke-linecap="round"/>
    ${jamJar(46, 62, 1.05)}${jamJar(102, 14, 1.1, '#7048c9', '#12b5a5')}${jamJar(158, 62, 1.05, '#e8590c', '#c92a42')}`,
  snack: () => `<circle cx="88" cy="68" r="44" fill="#e8b06a" stroke="${INK}" stroke-width="4.5"/>
    <circle cx="126" cy="34" r="17" fill="#ffe9c9"/>
    ${[[66, 52], [96, 44], [76, 84], [108, 76], [92, 98], [58, 74]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="7" fill="#5b3a22"/>`).join('')}
    ${jamJar(166, 58, 0.95)}`,
  banner: () => `<path d="M34 118 V10 M166 118 V10" stroke="#7a4a21" stroke-width="7" stroke-linecap="round"/>
    <path d="M34 16 Q100 2 166 16 L160 72 Q100 58 40 72 Z" fill="#12b5a5" stroke="${INK}" stroke-width="4.5" stroke-linejoin="round"/>
    ${jamJar(100, 26, 0.95)}
    ${[0, 1, 2, 3].map((i) => `<path d="M${52 + i * 30} ${74 - (i % 2) * 4} l20 2 l-9 20 Z" fill="${['#e64980', '#fab005', '#7048c9', '#ff7a45'][i]}" stroke="${INK}" stroke-width="2.5"/>`).join('')}`,
  golden: () => `${bigSun(100, 58, 34)}
    <path d="M-4 108 Q60 84 108 100 Q160 114 204 96 L204 126 L-4 126 Z" fill="#e8912d"/>
    ${jamJar(40, 74, 0.85)}${jamJar(164, 70, 0.85, '#7048c9', '#12b5a5')}`,
};

/** A card picture on its own little sky, coloured by the card's job. */
export function cardArt(def) {
  const skies = { Attack: '#ffd9a8', Skill: '#bde8d8', Power: '#e3d4fb' };
  const hills = { Attack: '#f2b06e', Skill: '#7fd1ae', Power: '#c3a6f2' };
  return `<svg viewBox="0 0 200 124" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
    <rect width="200" height="124" fill="${skies[def.kind]}"/>
    <circle cx="178" cy="14" r="20" fill="#fff3bf"/>
    <path d="M-4 104 Q52 78 104 96 Q156 112 204 92 L204 128 L-4 128 Z" fill="${hills[def.kind]}"/>
    ${(CARD_ART[def.art] || CARD_ART.jars)()}
  </svg>`;
}

// ---- the orchard itself ----

function orchardTree(x, y, s, fruit = '#c92a42') {
  return `<g transform="translate(${x} ${y}) scale(${s})">
    <path d="M-7 0 Q-4 -52 -16 -78 M0 -40 Q18 -58 30 -84 M-2 -58 Q-24 -70 -38 -92" fill="none" stroke="#6b4423" stroke-width="11" stroke-linecap="round"/>
    <circle cx="-42" cy="-96" r="40" fill="#2f8a44"/>
    <circle cx="36" cy="-100" r="44" fill="#35a04e"/>
    <circle cx="-2" cy="-128" r="48" fill="#3fae57"/>
    <circle cx="-18" cy="-138" r="30" fill="#55c06e"/>
    ${[[-52, -104], [-16, -128], [22, -142], [52, -108], [6, -96], [-38, -76], [40, -76], [70, -128], [-74, -128]].map(([a, b]) =>
      `<circle cx="${a}" cy="${b}" r="8" fill="${fruit}" stroke="#1e6b2e" stroke-width="2"/><circle cx="${a - 2.5}" cy="${b - 2.5}" r="2.6" fill="#fff" opacity=".6"/>`).join('')}
  </g>`;
}

/**
 * The road through the orchard: plum trees, a fence, bunting, and the
 * festival tents getting closer. The sky broods a little more each floor,
 * and at the gate the Baron's storm is already parked overhead.
 */
export function sceneryArt({ floor = 1, boss = false, meadow = false } = {}) {
  const stormy = boss ? 1 : Math.max(0, (floor - 4) / 5);
  const skyTop = boss ? '#7d94bd' : '#63c7e8';
  const skyLow = boss ? '#f2d5a0' : '#fdf0c2';
  const tents = meadow || floor >= 6;
  return `<svg class="scenery" viewBox="0 0 1280 430" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
  <defs>
    <linearGradient id="sky" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="${skyTop}"/><stop offset=".62" stop-color="#bfe9f2"/><stop offset="1" stop-color="${skyLow}"/>
    </linearGradient>
    <linearGradient id="grass" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#69c96f"/><stop offset="1" stop-color="#3d9a4e"/>
    </linearGradient>
  </defs>
  <rect width="1280" height="430" fill="url(#sky)"/>
  ${boss ? '' : `<circle cx="1120" cy="72" r="86" fill="#fff3bf" opacity=".65"/><circle cx="1120" cy="72" r="52" fill="#ffd43b"/>
    <circle cx="1104" cy="64" r="5" fill="#b07a00"/><circle cx="1136" cy="64" r="5" fill="#b07a00"/>
    <path d="M1106 84 Q1120 94 1134 84" fill="none" stroke="#b07a00" stroke-width="5" stroke-linecap="round"/>`}
  ${[[180, 66, 1], [520, 44, 0.75], [820, 80, 0.9]].map(([x, y, s]) => `<g transform="translate(${x} ${y}) scale(${s})" fill="#ffffff" opacity=".92">
    <ellipse cx="0" cy="0" rx="74" ry="24"/><ellipse cx="-38" cy="-14" rx="42" ry="22"/><ellipse cx="34" cy="-16" rx="48" ry="24"/></g>`).join('')}
  ${stormy > 0 ? `<g opacity="${0.35 + stormy * 0.65}">
    <g transform="translate(1010 40)" fill="#5d6b8c">
      <ellipse cx="0" cy="0" rx="190" ry="42"/><ellipse cx="-90" cy="-24" rx="100" ry="36"/><ellipse cx="90" cy="-28" rx="110" ry="40"/></g>
    <g transform="translate(700 16) scale(.7)" fill="#7289ad">
      <ellipse cx="0" cy="0" rx="170" ry="38"/><ellipse cx="70" cy="-22" rx="100" ry="34"/></g>
    ${boss ? `<path d="M1086 66 L1050 140 h30 L1044 210 L1124 118 h-34 L1122 66 Z" fill="#ffd43b" stroke="#b07a00" stroke-width="3"/>
      ${[880, 940, 1160, 1220].map((x) => `<path d="M${x} 92 l-12 44 M${x + 26} 140 l-12 44" stroke="#2b8ac6" stroke-width="6" stroke-linecap="round" opacity=".7"/>`).join('')}` : ''}
  </g>` : ''}
  <path d="M0 252 Q220 188 470 232 Q720 176 960 224 Q1140 196 1280 232 L1280 430 L0 430 Z" fill="#4aa95c"/>
  <path d="M0 292 Q300 240 640 278 Q980 240 1280 282 L1280 430 L0 430 Z" fill="url(#grass)"/>
  ${tents ? `<g>
    ${[[1046, 268, '#e0314f'], [1150, 258, '#12b5a5'], [962, 276, '#fab005']].map(([x, y, c]) => `<g transform="translate(${x} ${y})">
      <path d="M0 0 L44 -72 L88 0 Z" fill="#fff7e6" stroke="${INK}" stroke-width="3.5" stroke-linejoin="round"/>
      <path d="M22 0 L44 -72 L66 0 Z" fill="${c}"/>
      <path d="M34 0 L44 -34 L54 0 Z" fill="#3d2b1f"/>
      <path d="M44 -72 V-94" stroke="#7a4a21" stroke-width="4"/><path d="M44 -94 h30 l-7 8 l7 8 h-30 Z" fill="${c}" stroke="${INK}" stroke-width="2.5"/></g>`).join('')}
  </g>` : ''}
  ${orchardTree(70, 316, 1.15)}
  ${orchardTree(1216, 322, 1.05, '#7048c9')}
  ${orchardTree(596, 292, 0.72, '#e8590c')}
  ${orchardTree(884, 300, 0.6)}
  ${orchardTree(330, 298, 0.66, '#7048c9')}
  <g stroke="#8a5f36" stroke-width="7" stroke-linecap="round">
    <path d="M0 316 Q640 288 1280 312" fill="none"/>
    <path d="M0 338 Q640 310 1280 334" fill="none"/>
  </g>
  ${Array.from({ length: 15 }, (_, i) => {
    const x = 26 + i * 88; const y = 306 - Math.sin((i / 14) * Math.PI) * 12;
    return `<rect x="${x}" y="${y}" width="11" height="52" rx="5" fill="#a9713f" stroke="#7a4a21" stroke-width="2.5"/>`;
  }).join('')}
  <path d="M120 430 Q420 356 700 372 Q1000 388 1220 430 Z" fill="#e8c491"/>
  <path d="M180 430 Q460 372 710 386 Q960 400 1140 430 Z" fill="#dcb57c"/>
  ${[[90, 392], [210, 414], [540, 404], [760, 420], [1060, 404], [1210, 388], [430, 424], [920, 426]].map(([x, y], i) => {
    const c = ['#e64980', '#ffd43b', '#fff7e6', '#7048c9'][i % 4];
    return `<g transform="translate(${x} ${y})"><path d="M0 16 V2" stroke="#2f8a44" stroke-width="4"/>
      ${[0, 72, 144, 216, 288].map((a) => `<circle cx="0" cy="-8" r="6.5" fill="${c}" transform="rotate(${a})"/>`).join('')}
      <circle r="5" fill="#fab005"/></g>`;
  }).join('')}
  ${[[150, 360], [660, 348], [990, 360], [380, 352]].map(([x, y]) =>
    `<path d="M${x} ${y} q4 -16 -4 -24 M${x + 12} ${y} q0 -18 10 -26 M${x + 24} ${y} q8 -12 18 -14" fill="none" stroke="#2f8a44" stroke-width="4.5" stroke-linecap="round"/>`).join('')}
  </svg>`;
}

/** A duck captain, an old tree, a cousin crow, a fizzing barrel. */
export function eventArt(art) {
  if (art === 'crow') return crowArt();
  if (art === 'tree') {
    return `<svg viewBox="0 0 300 280" role="img" aria-label="The oldest plum tree">
      ${shadow(150, 268, 110)}${orchardTree(150, 272, 1.55, '#7048c9')}
      <circle cx="150" cy="196" r="17" fill="#7048c9" stroke="${INK}" stroke-width="3.5"/>
      <ellipse cx="143" cy="189" rx="5" ry="8" fill="#fff" opacity=".55"/>
      <path d="M118 238 q32 -14 64 0" fill="none" stroke="#5b3a22" stroke-width="6" stroke-linecap="round"/></svg>`;
  }
  if (art === 'barrel') {
    return `<svg viewBox="0 0 300 280" role="img" aria-label="A fizzing rain barrel">
      ${shadow(150, 268, 96)}
      ${[[96, 36, 12], [150, 18, 15], [206, 40, 11], [124, 58, 8], [184, 62, 9]].map(([x, y, r]) =>
        `<circle cx="${x}" cy="${y}" r="${r}" fill="#cdeefb" stroke="#74c7e8" stroke-width="3.5"/>`).join('')}
      <path d="M78 84 Q64 170 82 258 Q150 274 218 258 Q236 170 222 84 Q150 68 78 84 Z" fill="#a9713f" stroke="${INK}" stroke-width="5"/>
      <path d="M112 78 Q104 170 112 264 M150 74 v194 M188 78 Q196 170 188 264" fill="none" stroke="#7a4a21" stroke-width="5"/>
      <path d="M72 116 Q150 100 228 116 M74 226 Q150 242 226 226" fill="none" stroke="#3d4a5c" stroke-width="11"/>
      <ellipse cx="150" cy="82" rx="72" ry="14" fill="#4db8e8" stroke="${INK}" stroke-width="4"/>
      <g transform="rotate(-5 150 172)"><rect x="102" y="146" width="96" height="52" rx="8" fill="#fff7e6" stroke="${INK}" stroke-width="4"/>
      <text x="150" y="170" text-anchor="middle" font-size="17" font-weight="900" fill="#c92a42" font-family="inherit">DO NOT</text>
      <text x="150" y="191" text-anchor="middle" font-size="17" font-weight="900" fill="#c92a42" font-family="inherit">SHAKE</text></g></svg>`;
  }
  return `<svg viewBox="0 0 300 280" role="img" aria-label="The duck captain">
    ${shadow(150, 268, 112)}
    <path d="M10 252 Q80 228 150 246 Q230 264 292 244 L292 282 L10 282 Z" fill="#4db8e8"/>
    <path d="M30 258 q24 -10 48 0 M190 262 q24 -10 48 0" fill="none" stroke="#cdeefb" stroke-width="6" stroke-linecap="round"/>
    <path d="M52 238 h196 l-22 30 H78 Z" fill="#a9713f" stroke="${INK}" stroke-width="4.5" stroke-linejoin="round"/>
    <path d="M62 238 l10 30 M238 238 l-12 30" stroke="#7a4a21" stroke-width="4"/>
    <path d="M84 236 Q70 168 128 148 Q196 130 228 172 Q244 212 214 238 Z" fill="#fff7e6" stroke="${INK}" stroke-width="5"/>
    <path d="M128 176 Q186 160 212 192 Q196 230 150 228 Q116 214 128 176 Z" fill="#f1e2c8" stroke="${INK}" stroke-width="3.5"/>
    <path d="M214 176 L262 148 L252 196 Q228 200 214 176 Z" fill="#f1e2c8" stroke="${INK}" stroke-width="4" stroke-linejoin="round"/>
    <circle cx="112" cy="112" r="48" fill="#fff7e6" stroke="${INK}" stroke-width="5"/>
    <path d="M74 118 Q36 112 26 128 Q40 148 78 142 Q88 130 74 118 Z" fill="#f08c00" stroke="${INK}" stroke-width="4"/>
    ${eyes(104, 104, 106, { r: 7 })}
    <path d="M72 82 Q78 44 116 42 Q152 44 154 82 Q112 68 72 82 Z" fill="#22355e" stroke="${INK}" stroke-width="4.5"/>
    <path d="M62 86 Q112 70 164 86 L158 100 Q112 86 68 100 Z" fill="#16233e"/>
    <circle cx="113" cy="62" r="11" fill="#ffd43b" stroke="${INK}" stroke-width="3"/>
    <path d="M113 54 v16 M105 62 h16" stroke="#b07a00" stroke-width="3.5"/>
    <path d="M92 150 Q112 138 132 150 L126 176 Q110 166 96 176 Z" fill="#c92a42" stroke="${INK}" stroke-width="3.5"/>
    ${jamJar(238, 196, 0.9)}
  </svg>`;
}

/** Hazel the hedgehog, who has never once overcharged a capybara. Much. */
export function shopkeeperArt() {
  return `<svg viewBox="0 0 300 280" role="img" aria-label="Hazel the hedgehog shopkeeper">
  ${shadow(150, 268, 104)}
  <path d="M150 30 L172 74 L214 44 L214 92 L262 78 L240 120 L282 128 L244 156 L276 188 L228 192 L240 238 L196 220 L188 264 L156 232 L124 266 L112 222 L66 240 L78 194 L32 190 L64 158 L26 130 L70 120 L46 78 L94 92 L92 44 L132 74 Z"
    fill="#5b3a22" stroke="${INK}" stroke-width="4.5" stroke-linejoin="round"/>
  <path d="M92 252 Q80 160 118 118 Q150 88 186 118 Q222 160 210 252 Q150 268 92 252 Z" fill="#f0c8a0" stroke="${INK}" stroke-width="4.5"/>
  <ellipse cx="150" cy="196" rx="42" ry="48" fill="#fbe3c4"/>
  ${eyes(126, 176, 140, { r: 7 })}
  <ellipse cx="151" cy="168" rx="11" ry="8" fill="#3d2b1f"/>
  <path d="M132 190 Q151 202 172 190" fill="none" stroke="${INK}" stroke-width="4.5" stroke-linecap="round"/>
  <ellipse cx="106" cy="172" rx="12" ry="7" fill="#f0a6a0"/><ellipse cx="198" cy="172" rx="12" ry="7" fill="#f0a6a0"/>
  <g fill="none" stroke="#b07a00" stroke-width="4">
    <circle cx="126" cy="140" r="21"/><circle cx="176" cy="140" r="21"/><path d="M147 138 h8"/>
  </g>
  <path d="M104 112 Q150 88 198 112 L192 128 Q150 108 110 128 Z" fill="#12b5a5" stroke="${INK}" stroke-width="3.5"/>
  ${jamJar(232, 206, 1.0, '#7048c9', '#12b5a5')}
  ${berry(64, 224, 14)}${berry(88, 238, 12, '#c92a42')}
  </svg>`;
}
