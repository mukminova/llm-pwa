const STROKE = '#2D56C6';
const SOFT = '#CBD5F1';

function svg(inner: string): string {
  return `<svg class="module-art" viewBox="0 0 200 140" aria-hidden="true" focusable="false">
    <style>.a-stroke{fill:none;stroke:${STROKE};stroke-width:2;stroke-linecap:round;stroke-linejoin:round}
    .a-soft{fill:${SOFT};stroke:${STROKE};stroke-width:2}.a-fill{fill:${STROKE}}</style>${inner}</svg>`;
}

const flow = svg(`
  <rect class="a-soft" x="16" y="34" width="34" height="22" rx="4"/>
  <rect class="a-soft" x="82" y="30" width="36" height="30" rx="4"/>
  <rect class="a-soft" x="150" y="34" width="34" height="22" rx="4"/>
  <path class="a-stroke" d="M50 45 H82 M118 45 H150"/>
  <circle class="a-fill" cx="66" cy="20" r="3"/><circle class="a-fill" cx="92" cy="16" r="3"/><circle class="a-fill" cx="118" cy="20" r="3"/>
  <path class="a-stroke" d="M66 17 V34 M92 13 V30 M118 17 V34"/>
  <rect class="a-soft" x="70" y="80" width="60" height="24" rx="4"/>
  <path class="a-stroke" d="M100 66 V80"/><circle class="a-fill" cx="100" cy="60" r="4"/>`);

const matrix = svg(`
  ${[0, 1, 2].map((r) => [0, 1, 2].map((c) =>
    `<rect class="a-soft" x="${32 + c * 44}" y="${28 + r * 30}" width="32" height="20" rx="3"/>`).join('')).join('')}
  <path class="a-stroke" d="M32 112 h132 M56 60 l44 36 M56 88 l44 24"/>`);

const distribution = svg(`
  <path class="a-stroke" d="M20 112 H180 M20 112 V20"/>
  ${[[34, 88], [62, 64], [90, 42], [118, 50], [146, 76]].map(([x, h]) =>
    `<rect class="a-soft" x="${x}" y="${h}" width="20" height="${112 - h}" rx="3"/>`).join('')}
  <path class="a-stroke" d="M24 40 C60 96, 120 96, 176 40"/>`);

const gradient = svg(`
  <path class="a-stroke" d="M20 36 C56 36, 40 78, 76 78 C112 78, 96 112, 140 112 H176"/>
  <circle class="a-fill" cx="44" cy="52" r="4"/><circle class="a-fill" cx="100" cy="62" r="4"/><circle class="a-fill" cx="152" cy="98" r="4"/>
  <path class="a-stroke" d="M44 52 l-6 -18 M100 62 l6 -18 M152 98 l6 -16"/>`);

const about = svg(`
  <rect class="a-stroke" x="64" y="24" width="72" height="72" rx="6" transform="rotate(45 100 60)"/>
  <circle class="a-fill" cx="100" cy="60" r="8"/><circle class="a-fill" cx="76" cy="30" r="4"/><circle class="a-fill" cx="124" cy="30" r="4"/>`);

const test = svg(`
  <rect class="a-soft" x="36" y="26" width="128" height="88" rx="6"/>
  <path class="a-stroke" d="M52 44 H148 M52 66 H148 M52 88 H120"/>
  ${[[44, 40], [44, 62], [44, 84]].map(([x, y]) => `<circle class="a-stroke" cx="${x}" cy="${y}" r="6"/>`).join('')}
  <path class="a-fill" d="M41 40 l3 3 l6 -7"/>`);

const practice = svg(`
  ${[[36, 28], [52, 28], [68, 28], [84, 28], [100, 28], [116, 28]].map(([x, y], idx) =>
    `<rect class="${idx % 2 ? 'a-soft' : 'a-stroke'}" x="${x}" y="${y}" width="16" height="12" rx="2"/>`).join('')}
  ${[[36, 44], [52, 44], [68, 44], [84, 44], [100, 44], [116, 44]].map(([x, y], idx) =>
    `<rect class="${idx % 2 ? 'a-stroke' : 'a-soft'}" x="${x}" y="${y}" width="16" height="12" rx="2"/>`).join('')}
  <path class="a-stroke" d="M132 28 V40 H164 V52"/>`);

const MOTIFS = [flow, matrix, distribution, gradient];

export function moduleArt(number: number): string {
  return MOTIFS[(number - 1) % MOTIFS.length];
}

export function introArt(kind: 'about' | 'test' | 'practice'): string {
  if (kind === 'test') return test;
  if (kind === 'practice') return practice;
  return about;
}

