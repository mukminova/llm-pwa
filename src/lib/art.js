const STROKE = '#2D56C6';
const SOFT = '#CBD5F1';
const MID = '#6280D4';

function svg(inner) {
  return `<svg class="module-art" viewBox="0 0 200 140" role="img" aria-hidden="true" focusable="false">
    <style>
      .a-stroke{fill:none;stroke:${STROKE};stroke-width:2;stroke-linecap:round;stroke-linejoin:round}
      .a-soft{fill:${SOFT};stroke:${STROKE};stroke-width:2}
      .a-fill{fill:${STROKE}}
      .a-mid{fill:${MID}}
    </style>${inner}</svg>`;
}

const P = (points) => points.map(([x, y]) => `${x},${y}`).join(' ');

const flow = svg(`
  <rect class="a-soft" x="16" y="34" width="34" height="22" rx="4"/>
  <rect class="a-soft" x="82" y="30" width="36" height="30" rx="4"/>
  <rect class="a-soft" x="150" y="34" width="34" height="22" rx="4"/>
  <path class="a-stroke" d="M50 45 H82 M118 45 H150"/>
  <path class="a-stroke" d="M50 42 l8 -3 v6 z M118 42 l8 -3 v6 z"/>
  <circle class="a-fill" cx="66" cy="20" r="3"/><circle class="a-fill" cx="92" cy="16" r="3"/><circle class="a-fill" cx="118" cy="20" r="3"/>
  <path class="a-stroke" d="M66 17 V34 M92 13 V30 M118 17 V34"/>
  <rect class="a-soft" x="70" y="80" width="60" height="24" rx="4"/>
  <path class="a-stroke" d="M100 66 V80"/>
  <circle class="a-fill" cx="100" cy="60" r="4"/>
`);

const matrix = svg(`
  ${[0, 1, 2].map((r) => [0, 1, 2].map((c) =>
    `<rect class="a-soft" x="${32 + c * 44}" y="${28 + r * 30}" width="32" height="20" rx="3"/>`).join('')).join('')}
  <path class="a-stroke" d="M32 112 h132 M32 112 l8 -4 v8 z"/>
  <path class="a-stroke" d="M56 60 l44 36 M56 88 l44 24"/>
`);

const distribution = svg(`
  <path class="a-stroke" d="M20 112 H180"/>
  <path class="a-stroke" d="M20 112 V20"/>
  ${[[34, 88], [62, 64], [90, 42], [118, 50], [146, 76]].map(([x, h]) =>
    `<rect class="a-soft" x="${x}" y="${h}" width="20" height="${112 - h}" rx="3"/>`).join('')}
  <path class="a-stroke" d="M24 40 C60 96, 120 96, 176 40"/>
`);

const gradient = svg(`
  <path class="a-stroke" d="M20 36 C56 36, 40 78, 76 78 C112 78, 96 112, 140 112 H176"/>
  <circle class="a-fill" cx="44" cy="52" r="4"/><circle class="a-fill" cx="100" cy="62" r="4"/><circle class="a-fill" cx="152" cy="98" r="4"/>
  <path class="a-stroke" d="M44 52 l-6 -18 M100 62 l6 -18 M152 98 l6 -16"/>
`);

const clusters = svg(`
  <circle class="a-soft" cx="64" cy="54" r="24"/>
  <circle class="a-soft" cx="136" cy="80" r="24"/>
  <circle class="a-fill" cx="58" cy="48" r="4"/><circle class="a-fill" cx="72" cy="58" r="4"/><circle class="a-fill" cx="60" cy="66" r="4"/>
  <circle class="a-mid" cx="128" cy="74" r="4"/><circle class="a-mid" cx="144" cy="84" r="4"/><circle class="a-mid" cx="134" cy="94" r="4"/>
  <path class="a-stroke" d="M82 62 L116 72"/>
`);

const autograd = svg(`
  ${[0, 1, 2].map((i) => `<circle class="a-soft" cx="${40 + i * 28}" cy="42" r="10"/>`).join('')}
  ${[0, 1, 2, 3].map((i) => `<circle class="a-soft" cx="${34 + i * 44}" cy="92" r="10"/>`).join('')}
  <path class="a-stroke" d="M50 52 L44 82 M68 52 L54 82 M86 52 L86 82 M90 52 L108 82 M100 52 L130 82 M96 52 L150 82"/>
  <path class="a-stroke" d="M150 34 h20 M160 24 v20"/>
`);

const bpe = svg(`
  <rect class="a-soft" x="20" y="52" width="28" height="20" rx="3"/>
  <rect class="a-soft" x="52" y="52" width="28" height="20" rx="3"/>
  <rect class="a-soft" x="84" y="52" width="28" height="20" rx="3"/>
  <path class="a-stroke" d="M66 52 V36 M98 52 V36"/>
  <rect class="a-soft" x="76" y="20" width="24" height="20" rx="3"/>
  <path class="a-stroke" d="M34 72 V96 M66 72 V96 M98 72 V96"/>
  <rect class="a-soft" x="20" y="96" width="28" height="20" rx="3"/>
  <rect class="a-soft" x="76" y="96" width="24" height="20" rx="3"/>
`);

const triangle = svg(`
  ${[[32, 34, 24], [64, 34, 24], [96, 34, 24], [128, 34, 24]].map(([x, y, w]) =>
    `<rect class="a-soft" x="${x}" y="${y}" width="${w}" height="16" rx="3"/>`).join('')}
  ${[[64, 58, 24], [96, 58, 24], [128, 58, 24]].map(([x, y, w]) =>
    `<rect class="a-soft" x="${x}" y="${y}" width="${w}" height="16" rx="3"/>`).join('')}
  ${[[96, 82, 24], [128, 82, 24]].map(([x, y, w]) =>
    `<rect class="a-soft" x="${x}" y="${y}" width="${w}" height="16" rx="3"/>`).join('')}
  <rect class="a-soft" x="128" y="106" width="24" height="16" rx="3"/>
  <path class="a-stroke" d="M20 22 L172 116" stroke-dasharray="4 5"/>
`);

const layers = svg(`
  <rect class="a-soft" x="34" y="24" width="132" height="20" rx="4"/>
  <rect class="a-soft" x="34" y="58" width="132" height="20" rx="4"/>
  <rect class="a-soft" x="34" y="92" width="132" height="20" rx="4"/>
  <path class="a-stroke" d="M100 44 V58 M100 78 V92 M60 112 V124 M140 112 V124"/>
  <path class="a-stroke" d="M166 34 h14 M166 68 h14 M166 102 h14 M34 34 h-14 M34 68 h-14 M34 102 h-14"/>
`);

const branching = svg(`
  <circle class="a-soft" cx="100" cy="28" r="12"/>
  <path class="a-stroke" d="M100 40 V58"/>
  <circle class="a-soft" cx="52" cy="82" r="12"/><circle class="a-soft" cx="100" cy="98" r="12"/><circle class="a-soft" cx="148" cy="82" r="12"/>
  <path class="a-stroke" d="M100 58 C100 66, 62 68, 52 76 M100 58 C100 72, 100 78, 100 86 M100 58 C100 66, 138 68, 148 76"/>
`);

const chip = svg(`
  <rect class="a-soft" x="50" y="28" width="100" height="84" rx="8"/>
  <path class="a-stroke" d="M50 56 H150 M50 84 H150 M100 28 V112"/>
  <path class="a-stroke" d="M100 14 v14 M76 14 v14 M124 14 v14 M100 112 v14 M76 112 v14 M124 112 v14"/>
`);

const rubric = svg(`
  ${[[34, 34], [34, 68], [34, 102]].map(([x, y]) => `<circle class="a-stroke" cx="${x}" cy="${y + 4}" r="7"/>
    <path class="a-fill" d="M${x - 3} ${y + 4} l3 3 l6 -7" stroke="none"/>`).join('')}
  <path class="a-stroke" d="M52 38 H160 M52 72 H160 M52 106 H160"/>
  <path class="a-stroke" d="M112 20 v14 M112 34 v10 M112 58 v10 M112 82 v10"/>
`);

const search = svg(`
  <circle class="a-soft" cx="92" cy="64" r="32"/>
  <circle class="a-fill" cx="78" cy="56" r="4"/><circle class="a-fill" cx="106" cy="62" r="4"/><circle class="a-fill" cx="88" cy="78" r="4"/><circle class="a-fill" cx="98" cy="50" r="4"/>
  <path class="a-stroke" d="M116 88 L158 130"/>
  <path class="a-stroke" d="M150 118 h20 M160 108 v20"/>
`);

const rag = svg(`
  <rect class="a-soft" x="20" y="26" width="70" height="88" rx="4"/>
  <path class="a-stroke" d="M30 42 H80 M30 56 H80 M30 70 H80 M30 84 H62"/>
  <path class="a-stroke" d="M90 50 H180 M90 66 H168 M90 82 H176"/>
  <path class="a-stroke" d="M134 46 L134 90 L176 90"/>
  <circle class="a-mid" cx="134" cy="46" r="4"/>
`);

const tools = svg(`
  <rect class="a-soft" x="24" y="34" width="48" height="34" rx="5"/>
  <rect class="a-soft" x="128" y="34" width="48" height="34" rx="5"/>
  <path class="a-stroke" d="M72 44 H128 M72 58 H128 M100 68 V84"/>
  <rect class="a-soft" x="68" y="84" width="64" height="24" rx="5"/>
  <path class="a-stroke" d="M100 84 V68"/>
`);

const lora = svg(`
  <rect class="a-soft" x="38" y="34" width="44" height="72" rx="4"/>
  <rect class="a-soft" x="118" y="34" width="44" height="72" rx="4"/>
  <path class="a-stroke" d="M82 46 H118 M82 70 H118 M82 94 H118"/>
  <path class="a-fill" d="M70 54 l8 8 l-8 8 l-8 -8 z" stroke="none"/>
`);

const memory = svg(`
  ${[[34, 92, 22], [62, 72, 22], [90, 50, 22], [118, 34, 22], [146, 58, 22]].map(([x, y, w]) =>
    `<rect class="a-soft" x="${x}" y="${y}" width="${w}" height="${112 - y}" rx="3"/>`).join('')}
  <path class="a-stroke" d="M20 112 H180"/>
  <path class="a-stroke" d="M34 28 V112 M62 48 V112 M90 26 V112 M118 14 V112 M146 40 V112"/>
`);

const bridge = svg(`
  <rect class="a-soft" x="20" y="28" width="56" height="32" rx="5"/>
  <rect class="a-soft" x="124" y="28" width="56" height="32" rx="5"/>
  <path class="a-stroke" d="M76 44 H124 M100 44 V72"/>
  <rect class="a-soft" x="68" y="72" width="64" height="26" rx="5"/>
  <path class="a-stroke" d="M48 60 V96 M152 60 V96 M48 96 H152 M48 96 l8 -5 v10 z M152 96 l-8 -5 v10 z"/>
`);

const gauge = svg(`
  <path class="a-stroke" d="M30 108 A70 70 0 0 1 170 108"/>
  <path class="a-fill" d="M100 108 L138 58 A70 70 0 0 0 100 38 Z" stroke="none" opacity="0.9"/>
  <circle class="a-soft" cx="100" cy="108" r="10"/>
  <path class="a-stroke" d="M30 108 h16 M154 108 h16"/>
`);

const defense = svg(`
  <path class="a-soft" d="M100 22 L158 42 V78 C158 102 134 118 100 124 C66 118 42 102 42 78 V42 Z"/>
  <path class="a-stroke" d="M100 22 L158 42 V78 C158 102 134 118 100 124 C66 118 42 102 42 78 V42 Z"/>
  <path class="a-stroke" d="M74 66 l16 16 l36 -40"/>
`);

const introAbout = svg(`
  <rect class="a-stroke" x="64" y="24" width="72" height="72" rx="6" transform="rotate(45 100 60)"/>
  <circle class="a-fill" cx="100" cy="60" r="8"/>
  <circle class="a-fill" cx="76" cy="30" r="4"/><circle class="a-fill" cx="124" cy="30" r="4"/>
`);

const introTest = svg(`
  <rect class="a-soft" x="36" y="26" width="128" height="88" rx="6"/>
  <path class="a-stroke" d="M52 44 H148 M52 66 H148 M52 88 H120"/>
  ${[[44, 40], [44, 62], [44, 84]].map(([x, y]) =>
    `<circle class="a-stroke" cx="${x}" cy="${y}" r="6"/>`).join('')}
  <path class="a-fill" d="M41 40 l3 3 l6 -7" stroke="none"/>
  <path class="a-stroke" d="M41 62 h0 M41 84 h0"/>
`);

const introPractice = svg(`
  ${[[36, 28], [52, 28], [68, 28], [84, 28], [100, 28], [116, 28]].map(([x, y], idx) =>
    `<rect class="${idx % 2 ? 'a-soft' : 'a-stroke'}" x="${x}" y="${y}" width="16" height="12" rx="2"/>`).join('')}
  ${[[36, 44], [52, 44], [68, 44], [84, 44], [100, 44], [116, 44]].map(([x, y], idx) =>
    `<rect class="${idx % 2 ? 'a-stroke' : 'a-soft'}" x="${x}" y="${y}" width="16" height="12" rx="2"/>`).join('')}
  <path class="a-stroke" d="M132 28 V40 H164 V52"/>
  <path class="a-stroke" d="M164 52 l-7 -6 v12 z"/>
`);

const INTRO_ART = {
  about: introAbout,
  test: introTest,
  practice: introPractice,
};

const MODULE_ART = [flow, matrix, distribution, gradient, clusters, autograd, bpe,
  triangle, layers, branching, chip, rubric, search, rag, tools, lora, memory, bridge,
  gauge, defense];

export function moduleArt(moduleNumber) {
  return MODULE_ART[(moduleNumber - 1) % MODULE_ART.length];
}

export function introArt(kind) {
  return INTRO_ART[kind] || introAbout;
}

