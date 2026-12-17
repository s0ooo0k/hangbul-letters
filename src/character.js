import {
  Canvas, E, R, RR, P, or, and, not, below, above, sym, shade, SHADOW_COLOR,
} from './pixel.js';

export const PALETTE = [
  '#fffaf0', '#f4c542', '#f29b4b', '#e8645a', '#f49ac1', '#c9a0ef', '#7c9cf0',
  '#6cc3e0', '#7fd1a7', '#9bbf5a', '#b07d56', '#8a8796', '#3b3a46',
];
export const SKINS = ['#ffe6d1', '#fbd2b0', '#eab38a', '#c98c5f', '#9a6440', '#bfe3c8'];
export const HAIR_COLORS = [
  '#2b2522', '#5b3a29', '#a5683c', '#e9c46a', '#f2f2f2', '#e8645a', '#f49ac1', '#7c9cf0', '#7fd1a7',
];

export const ANIMALS = [
  { id: 'cat', label: '고양이' },
  { id: 'dog', label: '강아지' },
  { id: 'rabbit', label: '토끼' },
  { id: 'bear', label: '곰' },
  { id: 'penguin', label: '펭귄' },
  { id: 'frog', label: '개구리' },
  { id: 'sheep', label: '양' },
];
export const EXPRESSIONS = [
  { id: 'smile', label: '방긋' },
  { id: 'happy', label: '신남' },
  { id: 'blank', label: '멍' },
  { id: 'wink', label: '찡긋' },
  { id: 'wow', label: '놀람' },
  { id: 'sleepy', label: '졸림' },
];
export const HAIRS = [
  { id: 'bowl', label: '바가지' },
  { id: 'short', label: '짧은머리' },
  { id: 'spiky', label: '삐죽머리' },
  { id: 'bob', label: '단발' },
  { id: 'long', label: '긴머리' },
  { id: 'bun', label: '똥머리' },
  { id: 'none', label: '민머리' },
];
export const TOPS = [
  { id: 'sweater', label: '눈꽃 스웨터' },
  { id: 'padding', label: '롱패딩' },
  { id: 'santa', label: '산타옷' },
  { id: 'hoodie', label: '후드티' },
  { id: 'tshirt', label: '반팔 (추움)' },
];
export const BOTTOMS = [
  { id: 'pants', label: '바지' },
  { id: 'shorts', label: '반바지' },
  { id: 'skirt', label: '치마' },
  { id: 'pajama', label: '잠옷바지' },
];
export const HATS = [
  { id: 'none', label: '없음' },
  { id: 'santa', label: '산타모자' },
  { id: 'beanie', label: '털모자' },
  { id: 'earmuff', label: '귀마개' },
  { id: 'antler', label: '루돌프' },
];

export const DEFAULT_ANIMAL = { kind: 'animal', species: 'cat', color: '#f4c542', expr: 'smile', scarf: '#e8645a' };
export const DEFAULT_HUMAN = {
  kind: 'human', hair: 'bowl', hairColor: '#2b2522', skin: '#ffe6d1', expr: 'blank',
  top: 'sweater', topColor: '#7fd1a7', bottom: 'pants', bottomColor: '#3b3a46', hat: 'none',
};

export const BUILDER = {
  animal: [
    { tab: '종류', fields: [{ key: 'species', label: '어떤 동물?', type: 'options', options: ANIMALS }] },
    { tab: '털 색', fields: [{ key: 'color', label: '털 색', type: 'color', palette: PALETTE }] },
    { tab: '표정', fields: [{ key: 'expr', label: '표정', type: 'options', options: EXPRESSIONS }] },
    { tab: '목도리', fields: [{ key: 'scarf', label: '목도리 색', type: 'color', palette: PALETTE }] },
  ],
  human: [
    {
      tab: '얼굴',
      fields: [
        { key: 'hair', label: '머리 모양', type: 'options', options: HAIRS },
        { key: 'hairColor', label: '머리 색', type: 'color', palette: HAIR_COLORS },
        { key: 'skin', label: '피부 색', type: 'color', palette: SKINS },
        { key: 'expr', label: '표정', type: 'options', options: EXPRESSIONS },
      ],
    },
    {
      tab: '몸통',
      fields: [
        { key: 'top', label: '상의', type: 'options', options: TOPS },
        { key: 'topColor', label: '상의 색', type: 'color', palette: PALETTE },
      ],
    },
    {
      tab: '다리',
      fields: [
        { key: 'bottom', label: '하의', type: 'options', options: BOTTOMS },
        { key: 'bottomColor', label: '하의 색', type: 'color', palette: PALETTE },
      ],
    },
    { tab: '모자', fields: [{ key: 'hat', label: '모자', type: 'options', options: HATS }] },
  ],
};

const HEX = /^#[0-9a-f]{6}$/i;
const pick = (v, list, def) => (list.some((o) => o.id === v) ? v : def);
const col = (v, def) => (typeof v === 'string' && HEX.test(v) ? v.toLowerCase() : def);

export function normalize(raw) {
  const r = raw && typeof raw === 'object' ? raw : {};
  if (r.kind === 'animal') {
    const d = DEFAULT_ANIMAL;
    return {
      kind: 'animal',
      species: pick(r.species, ANIMALS, d.species),
      color: col(r.color, d.color),
      expr: pick(r.expr, EXPRESSIONS, d.expr),
      scarf: col(r.scarf, d.scarf),
    };
  }
  const d = DEFAULT_HUMAN;
  return {
    kind: 'human',
    hair: pick(r.hair, HAIRS, d.hair),
    hairColor: col(r.hairColor, d.hairColor),
    skin: col(r.skin, d.skin),
    expr: pick(r.expr, EXPRESSIONS, d.expr),
    top: pick(r.top, TOPS, d.top),
    topColor: col(r.topColor, d.topColor),
    bottom: pick(r.bottom, BOTTOMS, d.bottom),
    bottomColor: col(r.bottomColor, d.bottomColor),
    hat: pick(r.hat, HATS, d.hat),
  };
}

const any = (list) => list[Math.floor(Math.random() * list.length)];

export function randomCharacter(kind) {
  if (kind === 'animal') {
    return {
      kind, species: any(ANIMALS).id, color: any(PALETTE), expr: any(EXPRESSIONS).id, scarf: any(PALETTE),
    };
  }
  return {
    kind: 'human', hair: any(HAIRS).id, hairColor: any(HAIR_COLORS), skin: any(SKINS), expr: any(EXPRESSIONS).id,
    top: any(TOPS).id, topColor: any(PALETTE), bottom: any(BOTTOMS).id, bottomColor: any(PALETTE), hat: any(HATS).id,
  };
}

const W = 32;
const H = 40;
const INK = '#231a21';
const WHITE = '#ffffff';
const RED = '#d9534f';
const PINK = '#f59aa6';
const SHOE = '#6b4a35';

function shadowOf(k) {
  k.fill(E(16, 38.5, 9, 1.6), SHADOW_COLOR);
}

function face(k, expr, {
  lx = 11, rx = 19, ey = 16, mouthY = ey + 4, cheekY = ey + 3, noMouth = false,
} = {}) {
  k.dots([[lx - 2, cheekY], [lx - 1, cheekY], [rx + 2, cheekY], [rx + 3, cheekY]], PINK);
  const eye = (x) => {
    k.fill(R(x, ey, 2, 3), INK);
    k.set(x, ey, WHITE);
  };
  const arc = (x) => k.dots([[x - 1, ey + 2], [x, ey + 1], [x + 1, ey + 1], [x + 2, ey + 2]], INK);
  const dot = (x) => k.fill(R(x, ey + 1, 2, 2), INK);
  const flat = (x) => k.fill(R(x - 1, ey + 2, 4, 1), INK);
  const my = mouthY;
  const smile = () => k.dots([[14, my], [15, my + 1], [16, my + 1], [17, my]], INK);
  switch (expr) {
    case 'happy':
      arc(lx); arc(rx);
      if (!noMouth) {
        k.fill(R(14, my, 4, 1), INK);
        k.fill(R(15, my + 1, 2, 1), RED);
      }
      break;
    case 'blank':
      dot(lx); dot(rx);
      if (!noMouth) k.fill(R(15, my, 2, 1), INK);
      break;
    case 'wink':
      eye(lx); arc(rx);
      if (!noMouth) smile();
      break;
    case 'wow':
      eye(lx); eye(rx);
      if (!noMouth) k.fill(R(15, my, 2, 2), '#a8323a');
      break;
    case 'sleepy':
      flat(lx); flat(rx);
      if (!noMouth) k.fill(R(15, my + 1, 2, 1), INK);
      k.dots([[25, 2], [26, 2], [27, 2], [26, 3], [25, 4], [26, 4], [27, 4], [29, 0], [30, 0], [29, 1], [30, 1]], '#5b7fb5');
      break;
    default:
      eye(lx); eye(rx);
      if (!noMouth) smile();
  }
}

function drawAnimal(c) {
  const k = new Canvas(W, H);
  const fur = c.color;
  const dark = shade(fur, -0.2);
  const light = shade(fur, 0.55);
  const s = c.species;
  const penguin = s === 'penguin';
  const feet = penguin ? '#f29b4b' : dark;
  const EY = 15;
  let faceOpts = { ey: EY };

  shadowOf(k);
  k.part(R(10, 32, 5, 5), feet);
  k.part(R(17, 32, 5, 5), feet);
  k.part(sym(E(8.5, 27, 2.4, 3.4), W), dark);
  k.part(E(16, 28, 8, 6), fur);
  k.part(E(16, 29.5, 4.5, 3.5), penguin ? '#fffaf0' : light, { outline: false, shadeIt: false });
  k.part(R(19, 23, 3, 6), shade(c.scarf, -0.12));
  k.part(and(E(16, 23, 9.5, 3), below(21)), c.scarf);

  if (s === 'cat') k.part(sym(P([[4, 12], [6, 1], [14, 6]]), W), fur);
  if (s === 'bear') {
    k.part(sym(E(7, 6.5, 3.4, 3.4), W), fur);
    k.part(sym(E(7, 6.5, 1.6, 1.6), W), light, { outline: false, shadeIt: false });
  }
  if (s === 'rabbit') k.part(sym(E(11, 5, 2.6, 6), W), fur);
  if (s === 'frog') k.part(sym(E(10.5, 7.5, 4.4, 4), W), fur);

  k.part(E(16, 14.5, 11.5, 9.5), fur);

  if (s === 'cat') k.dots([[7, 5], [7, 6], [8, 6], [24, 5], [24, 6], [23, 6]], '#ffb3c1');
  if (s === 'rabbit') k.fill(sym(R(10, 1, 2, 5), W), '#ffc4d0');
  if (s === 'dog') k.part(sym(E(5, 15, 3, 6), W), dark);
  if (s === 'frog') {
    k.part(sym(E(10.5, 7.5, 2.9, 2.6), W), '#fffdf5', { outline: false, shadeIt: false });
    faceOpts = { lx: 10, rx: 20, ey: 6, mouthY: 19, cheekY: 17 };
  }
  if (s === 'sheep') {
    k.part(sym(E(4.5, 15, 2.8, 3), W), '#d9b98f');
    k.dots([[4, 15], [27, 15]], '#8a6a45');
    k.part(sym(or(E(8.5, 9.5, 3.4, 3.2), E(12, 6.5, 3.6, 3.2), E(16, 5.5, 3.6, 3.2)), W), '#fffaf0', { outlineColor: '#a89c86', shadeColor: '#ece3d0' });
  }
  if (penguin) {
    k.part(or(sym(E(12.5, 15.5, 4.6, 5), W), E(16, 19.5, 7, 3.5)), '#fffaf0', { outline: false, shadeIt: false });
    faceOpts = { ey: EY, noMouth: true };
  } else if (s !== 'frog') {
    k.part(E(16, EY + 3.5, 7.5, 4.5), light, { outline: false, shadeIt: false });
  }

  face(k, c.expr, faceOpts);

  const nose = [[15, EY + 3], [16, EY + 3]];
  if (s === 'cat' || s === 'rabbit') k.dots(nose, '#e57b8b');
  if (s === 'dog' || s === 'bear') k.dots(nose, INK);
  if (s === 'sheep') k.dots(nose, '#9c6b5a');
  if (penguin) k.part(R(14, EY + 3, 4, 3), '#f29b4b');
  return k;
}

function drawHuman(c) {
  const k = new Canvas(W, H);
  const { skin } = c;
  const hair = c.hairColor;
  const top = c.topColor;
  const topDark = shade(top, -0.2);
  const bottom = c.bottomColor;

  shadowOf(k);

  if (c.hair === 'bob') k.part(and(E(16, 15, 12.5, 11), above(23)), hair);
  if (c.hair === 'long') k.part(or(and(E(16, 15, 12.5, 11), above(20)), RR(4, 15, 24, 15)), hair);

  const skinLegs = () => {
    k.part(R(11, 30, 4, 6), skin);
    k.part(R(17, 30, 4, 6), skin);
  };
  switch (c.bottom) {
    case 'shorts':
      skinLegs();
      k.part(R(9, 29, 14, 4), bottom);
      break;
    case 'skirt':
      skinLegs();
      k.part(P([[9, 29], [23, 29], [25, 34], [7, 34]]), bottom);
      break;
    default:
      k.part(R(10, 29, 5, 7), bottom);
      k.part(R(17, 29, 5, 7), bottom);
      if (c.bottom === 'pajama') k.dots([[12, 31], [11, 33], [13, 34], [18, 31], [20, 33], [19, 34]], WHITE);
  }
  k.part(R(9, 35, 6, 3), SHOE);
  k.part(R(17, 35, 6, 3), SHOE);

  if (c.top === 'tshirt') {
    k.part(sym(R(6, 26, 4, 4), W), skin);
    k.part(sym(R(6, 24, 4, 3), W), top);
  } else {
    k.part(sym(R(6, 24, 4, 6), W), top);
  }
  k.part(sym(R(6, 29, 4, 3), W), skin);

  if (c.top === 'hoodie') k.part(E(16, 23.5, 7.5, 2.6), topDark);
  if (c.top === 'padding') {
    k.part(RR(8, 23, 16, 13), top);
    k.fill(and(R(9, 27, 14, 1), (x) => x % 2 === 0), topDark);
    k.fill(and(R(9, 31, 14, 1), (x) => x % 2 === 0), topDark);
  } else {
    k.part(RR(9, 23, 14, 8), top);
  }
  switch (c.top) {
    case 'santa':
      k.fill(R(10, 27, 12, 1), '#3b3a46');
      k.dots([[15, 27], [16, 27]], '#f4c542');
      k.fill(R(10, 29, 12, 1), '#fffaf0');
      k.fill(R(12, 24, 8, 1), '#fffaf0');
      break;
    case 'hoodie':
      k.fill(R(12, 27, 8, 2), topDark);
      k.dots([[14, 24], [14, 25], [17, 24], [17, 25]], WHITE);
      break;
    case 'sweater':
      k.fill(R(12, 24, 8, 1), topDark);
      k.fill(and(R(10, 26, 12, 2), (x, y) => (x + y) % 2 === 0), '#fffaf0');
      break;
    case 'tshirt':
      k.dots([[14, 24], [15, 25], [16, 25], [17, 24]], topDark);
      break;
    default:
  }

  k.part(sym(E(5.2, 17, 1.8, 2.2), W), skin);
  k.part(E(16, 15, 10.5, 9), skin);
  face(k, c.expr, { ey: 16 });

  const bangsOnly = and(E(16, 14, 11.2, 9.2), (x, y) => y <= 11 || (y <= 13 && Math.abs(x + 0.5 - 16) > 7));
  switch (c.hair) {
    case 'bowl':
      k.part(or(and(E(16, 14, 11.5, 9.5), above(13)), R(4, 13, 4, 6), R(24, 13, 4, 6)), hair);
      break;
    case 'short':
      k.part(bangsOnly, hair);
      break;
    case 'spiky':
      k.part(or(bangsOnly, sym(or(P([[5, 11], [4, 2], [12, 7]]), P([[10, 7], [11, 0], [16, 6]])), W)), hair);
      break;
    case 'bob':
    case 'long':
      k.part(or(and(E(16, 14, 11.2, 9.2), above(11)), sym(R(4, 11, 3, c.hair === 'bob' ? 10 : 13), W)), hair);
      break;
    case 'bun':
      k.part(E(16, 3.5, 3.6, 3.2), hair);
      k.part(bangsOnly, hair);
      break;
    default:
      k.dots([[10, 8], [11, 8], [9, 9]], shade(skin, 0.5));
  }

  switch (c.hat) {
    case 'santa':
      k.part(P([[5, 11], [10, 3], [17, 0], [24, 1], [29, 5], [27, 11]]), '#e0453a');
      k.part(R(4, 9, 24, 3), '#fffaf0', { outlineColor: '#a89c86' });
      k.part(E(28.5, 5, 2.6, 2.6), '#fffaf0', { outlineColor: '#a89c86' });
      break;
    case 'beanie':
      k.part(and(E(16, 11, 11.5, 9), above(10)), '#4fa3d9');
      k.fill(and(R(7, 6, 18, 1), (x) => x % 2 === 1), WHITE);
      k.part(R(5, 9, 22, 3), '#3a86bd');
      k.part(E(16, 2, 2.6, 2.2), '#fffaf0', { outlineColor: '#a89c86' });
      break;
    case 'earmuff':
      k.part(and(E(16, 14, 12, 10.5), not(E(16, 14, 10.2, 8.7)), above(15)), '#f49ac1');
      k.part(sym(E(4.5, 17, 2.8, 3.2), W), '#fffaf0', { outlineColor: '#d0679b' });
      break;
    case 'antler':
      k.fill(sym(or(R(8, 0, 2, 7), R(5, 2, 3, 2), R(10, 3, 2, 1)), W), '#8b5e3c');
      k.dots([[15, 19], [16, 19]], '#e0453a');
      break;
    default:
  }
  return k;
}

const cache = new Map();

export function renderCharacter(raw, { className = '' } = {}) {
  const c = normalize(raw);
  const key = JSON.stringify(c);
  let body = cache.get(key);
  if (!body) {
    body = (c.kind === 'animal' ? drawAnimal(c) : drawHuman(c)).rects();
    cache.set(key, body);
  }
  return `<svg class="villager ${className}" viewBox="0 0 ${W} ${H}" xmlns="http://www.w3.org/2000/svg" shape-rendering="crispEdges" aria-hidden="true">${body}</svg>`;
}
