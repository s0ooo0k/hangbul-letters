import {
  Canvas, E, R, P, and, or, above, below, scaled, SHADOW_COLOR,
} from './pixel.js';

export const WORLD = { w: 1120, h: 380 };

const SNOW = '#fbfdff';
const snowOpts = { outlineColor: '#9fb6cf', shadeColor: '#dceaf7' };

const LIGHTS_A = [[7, 14], [12, 16], [5, 21], [10, 22], [15, 23], [9, 18], [13, 11]];
const LIGHTS_B = [[14, 15], [8, 23], [13, 20], [6, 17], [11, 13], [4, 24], [16, 19]];

function pine(s, { lights = false, star = false } = {}) {
  const t = scaled(20, 30, s);
  const tiers = [P([[10, 2], [17, 12], [3, 12]]), P([[10, 6], [19, 19], [1, 19]]), P([[10, 11], [20, 27], [0, 27]])];
  t.fill(E(10, 29, 8, 1.4), SHADOW_COLOR);
  t.part(R(8, 25, 4, 4), '#8b5e3c');
  tiers.slice().reverse().forEach((tier) => t.part(tier, '#3f8f6b'));
  t.part(and(tiers[0], above(5)), SNOW, snowOpts);
  t.part(and(tiers[1], above(10), (x) => x > 5 && x < 14), SNOW, snowOpts);
  t.part(and(tiers[2], above(16), (x) => x > 5 && x < 14), SNOW, snowOpts);
  if (lights) {
    t.dots(LIGHTS_A, '#f4c542');
    t.dots(LIGHTS_B, '#e8645a');
  }
  if (star) t.part(P([[10, -1], [12, 2], [10, 4], [8, 2]]), '#f4c542');
  return t.canvas;
}

function lightsLayer(s, list, colors) {
  const t = scaled(20, 30, s);
  list.forEach((p, i) => t.dots([p], colors[i % colors.length]));
  return t.canvas.rects();
}

function house(roof) {
  const t = scaled(48, 46, 1);
  t.fill(E(24, 44.5, 24, 1.6), SHADOW_COLOR);
  t.part(R(34, 3, 5, 12), '#8a5a44');
  t.part(R(33, 1, 7, 3), SNOW, snowOpts);
  t.part(R(5, 19, 38, 26), '#f2d3a2');
  const roofShape = P([[0, 22], [24, 3], [48, 22]]);
  t.part(roofShape, roof);
  t.part(and(roofShape, above(11)), SNOW, snowOpts);
  t.part(R(9, 26, 10, 8), '#ffe08a', { outlineColor: '#6b4a35', shadeColor: '#f4c542' });
  t.fill(or(R(13, 26, 1, 8), R(9, 29, 10, 1)), '#6b4a35');
  t.part(R(27, 28, 11, 17), '#8b5e3c');
  t.part(E(32.5, 32.5, 3, 3), '#3f8f6b');
  t.dots([[32, 30]], '#e0453a');
  t.dots([[35, 37]], '#f4c542');
  return t.canvas;
}

function lamp() {
  const t = scaled(10, 34, 1);
  t.fill(E(5, 33, 4, 1), SHADOW_COLOR);
  t.part(R(4, 8, 2, 26), '#3b3a46', { outline: false });
  t.part(R(1, 2, 8, 8), '#3b3a46');
  t.part(R(3, 4, 4, 4), '#ffe08a', { outline: false, shadeIt: false });
  t.part(R(0, 0, 10, 3), SNOW, snowOpts);
  return t.canvas;
}

function bigMailbox(s) {
  const t = scaled(28, 38, s);
  t.fill(E(14, 36.5, 9, 1.4), SHADOW_COLOR);
  t.part(R(11, 18, 5, 18), '#8b5e3c');
  t.part(or(R(3, 9, 21, 12), and(E(13.5, 10, 10.5, 7.5), above(10))), '#e0453a');
  t.part(and(E(13.5, 5.5, 11, 4), above(6)), SNOW, snowOpts);
  t.fill(R(8, 12, 11, 1), '#7a1f1a');
  t.fill(R(10, 15, 7, 4), '#fffaf0');
  t.dots([[10, 15], [11, 16], [12, 17], [13, 17], [14, 17], [15, 16], [16, 15]], '#c94c43');
  return t.canvas;
}

function mailboxFlag(s) {
  const t = scaled(28, 38, s);
  t.fill(R(24, 7, 1, 9), '#6b4a35');
  t.part(R(24, 6, 4, 4), '#f4c542');
  return t.canvas.rects();
}

function snowman(s = 1, hat = true) {
  const t = scaled(32, 40, s);
  t.fill(E(16, 38.5, 10, 1.6), SHADOW_COLOR);
  t.dots([[8, 24], [7, 23], [6, 22], [5, 21], [4, 20], [3, 19], [5, 19], [5, 18], [24, 24], [25, 23], [26, 22], [27, 21], [28, 20], [27, 19]], '#7a5236');
  t.part(E(16, 30, 10, 8.4), SNOW, snowOpts);
  t.dots([[16, 27], [16, 31], [16, 35]], '#3b3a46');
  t.part(E(16, 15.5, 8.2, 7.6), SNOW, snowOpts);
  t.part(R(19, 22, 3, 6), '#c94c43');
  t.part(and(E(16, 22.5, 9, 2.6), below(21)), '#e8645a');
  if (hat) {
    t.part(and(E(16, 10, 8.6, 5.5), above(10)), '#34558b');
    t.part(R(6, 9, 20, 2), '#26406d');
    t.dots([[15, 6], [16, 6], [15, 7], [16, 7]], '#f4c542');
  } else {
    t.part(R(11, 4, 10, 6), '#3b3a46');
    t.part(R(8, 9, 16, 2), '#3b3a46');
  }
  t.fill(or(R(12, 14, 2, 2), R(19, 14, 2, 2)), '#231a21');
  t.dots([[12, 14], [19, 14]], '#ffffff');
  t.dots([[16, 17], [17, 17], [18, 17], [16, 18], [17, 18], [19, 18], [20, 18]], '#f29b4b');
  t.dots([[13, 20], [14, 21], [15, 21], [16, 21], [17, 21], [18, 20]], '#231a21');
  t.dots([[10, 18], [11, 18], [21, 18], [22, 18]], '#f59aa6');
  return t.canvas;
}

function billboard() {
  const t = scaled(84, 62, 1);
  t.fill(E(42, 60.5, 34, 1.6), SHADOW_COLOR);
  t.part(R(14, 40, 5, 21), '#6b4a35');
  t.part(R(65, 40, 5, 21), '#6b4a35');
  t.part(R(2, 4, 80, 40), '#8b5e3c');
  t.part(R(7, 9, 70, 30), '#2b2d42', { outlineColor: '#15151f', shadeColor: '#25263a' });
  t.part(P([[36, 15], [36, 33], [50, 24]]), '#ffffff', { outlineColor: '#9fa3c0' });
  t.fill(or(R(11, 12, 6, 2), R(11, 16, 4, 2)), '#e8645a');
  t.fill(and(R(10, 34, 64, 2), (x) => Math.floor(x) % 4 < 2), '#f4c542');
  t.part(and(E(42, 4, 42, 4), above(4)), SNOW, snowOpts);
  return t.canvas;
}

function bench() {
  const t = scaled(34, 18, 1);
  t.fill(E(17, 17, 15, 1.2), SHADOW_COLOR);
  t.part(R(4, 10, 3, 7), '#5a3b2a');
  t.part(R(27, 10, 3, 7), '#5a3b2a');
  t.part(R(1, 7, 32, 4), '#a06e47');
  t.part(R(1, 1, 32, 4), '#a06e47');
  t.part(R(2, 0, 30, 2), SNOW, snowOpts);
  return t.canvas;
}

function gifts() {
  const t = scaled(30, 18, 1);
  t.fill(E(15, 17, 14, 1.2), SHADOW_COLOR);
  t.part(R(1, 6, 12, 11), '#e8645a');
  t.fill(or(R(6, 6, 2, 11), R(1, 10, 12, 2)), '#f4c542');
  t.part(R(14, 9, 14, 8), '#4fa3d9');
  t.fill(or(R(20, 9, 2, 8), R(14, 12, 14, 2)), '#fffaf0');
  t.part(R(8, 1, 9, 6), '#7fd1a7');
  t.fill(R(12, 1, 1, 6), '#e8645a');
  return t.canvas;
}

function snowPile(w) {
  const t = scaled(w, 8, 1);
  t.part(and(E(w / 2, 8, w / 2, 7), above(7)), SNOW, snowOpts);
  return t.canvas;
}

export function pigeonSvgs() {
  const frame = (peck) => {
    const k = new Canvas(18, 16);
    k.fill(E(9, 15, 6, 1), SHADOW_COLOR);
    k.dots([[7, 14], [8, 14], [11, 14], [12, 14]], '#e3874f');
    k.part(E(9, 10, 6.5, 4), '#8b97b5');
    k.part(P([[2, 8], [0, 11], [5, 11]]), '#5e6a86');
    k.dots([[6, 9], [8, 9], [10, 9]], '#6f7a98');
    if (peck) {
      k.part(E(14.5, 11, 2.6, 2.6), '#5e6a86');
      k.dots([[13, 9], [13, 10]], '#6fae9b');
      k.dots([[15, 10]], '#f4c542');
      k.dots([[17, 12], [17, 13]], '#e3a86b');
    } else {
      k.part(E(14, 5.5, 2.8, 2.8), '#5e6a86');
      k.dots([[12, 8], [13, 8], [12, 9]], '#6fae9b');
      k.dots([[14, 8], [11, 9]], '#9b6fb4');
      k.dots([[15, 5]], '#f4c542');
      k.dots([[17, 6], [17, 7]], '#e3a86b');
    }
    return k.svg('pigeon-frame');
  };
  return [frame(false), frame(true)];
}

export function envelopeSvg() {
  const k = new Canvas(10, 8);
  k.part(R(0, 0, 10, 8), '#fffaf0', { outlineColor: '#5a3b2a' });
  k.dots([[2, 2], [3, 3], [4, 4], [5, 4], [6, 3], [7, 2]], '#c94c43');
  return k.svg('env-sprite');
}

export const PLAZA = { x: 560, y: 236 };

const hash = (x, y) => {
  let h = (x * 374761393 + y * 668265263) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
};

const ROADS = [
  [0, 232, WORLD.w, 22],
  [549, 232, 22, WORLD.h - 232],
  [101, 140, 18, 92],
  [251, 120, 18, 112],
  [831, 196, 18, 36],
  [981, 130, 18, 102],
  [1001, 254, 18, 76],
];

export function groundCanvas() {
  const { w, h } = WORLD;
  const k = new Canvas(w, h);
  k.fill((x, y) => {
    const tx = Math.floor(x / 16);
    const ty = Math.floor(y / 16);
    return (tx + ty) % 2 === 0;
  }, '#f4f8fc');
  k.fill((x, y) => (Math.floor(x / 16) + Math.floor(y / 16)) % 2 === 1, '#f1f6fb');
  k.fill((x, y) => {
    const cx = Math.floor(x / 4);
    const cy = Math.floor(y / 2);
    return hash(cx, cy) < 0.07 && (x + y) % 2 === 0;
  }, '#dfe9f5');
  k.fill((x, y) => hash(x, y) < 0.004, '#ffffff');
  k.fill((x, y) => hash(x + 7, y + 3) < 0.0016, '#c7d7ea');

  const road = or(...ROADS.map(([x, y, rw, rh]) => R(x, y, rw, rh)));
  const plaza = E(PLAZA.x, PLAZA.y, 88, 44);
  const stone = (x, y) => {
    const row = Math.floor(y / 4);
    const off = row % 2 ? 3 : 0;
    const mortar = y % 4 === 3 || (x + off) % 6 === 5;
    return { mortar, id: hash(Math.floor((x + off) / 6), row) };
  };
  k.fill((x, y) => road(x, y) && !plaza(x, y), '#e3e9f0');
  k.fill((x, y) => road(x, y) && !plaza(x, y) && stone(x, y).mortar, '#c4d0de');
  k.fill((x, y) => road(x, y) && !plaza(x, y) && !stone(x, y).mortar && stone(x, y).id < 0.25, '#d5dee8');
  k.fill((x, y) => road(x, y) && !plaza(x, y) && hash(x, y + 99) < 0.05, '#f7fafd');
  k.fill((x, y) => road(x, y) && !plaza(x, y) && (!road(x, y - 1) || !road(x, y + 1) || !road(x - 1, y) || !road(x + 1, y)), '#aebdd0');

  const cell = (x, y) => {
    const r = Math.hypot((x + 0.5 - PLAZA.x) / 2, y + 0.5 - PLAZA.y);
    const ring = Math.floor(r / 6);
    const segs = Math.max(1, ring * 7);
    const ang = Math.atan2(y + 0.5 - PLAZA.y, (x + 0.5 - PLAZA.x) / 2) + Math.PI;
    const seg = Math.floor((ang / (Math.PI * 2)) * segs + (ring % 2) * 0.5) % segs;
    return ring * 1000 + seg;
  };
  k.fill(plaza, '#ede4d5');
  k.fill((x, y) => plaza(x, y) && hash(cell(x, y), 3) < 0.3, '#e3d7c3');
  k.fill((x, y) => plaza(x, y) && (cell(x, y) !== cell(x + 1, y) || cell(x, y) !== cell(x, y + 1)), '#cbb899');
  k.fill((x, y) => plaza(x, y) && hash(x, y + 5) < 0.05, '#fbf6ee');
  k.fill((x, y) => plaza(x, y) && (!plaza(x, y - 1) || !plaza(x, y + 1) || !plaza(x - 1, y) || !plaza(x + 1, y)), '#a9916f');
  k.fill((x, y) => plaza(x, y) && plaza(x, y - 1) && !plaza(x, y - 2) && y > PLAZA.y, '#a9916f');

  const pond = E(150, 318, 74, 30);
  k.part(pond, '#bfe3f5', { outlineColor: '#5b8fbd', shadeColor: '#a9d6ef' });
  k.fill((x, y) => pond(x, y) && pond(x, y - 2) && !pond(x, y - 3), '#8fc3e3');
  k.fill((x, y) => pond(x, y) && (x - y * 2 + 2000) % 23 === 0 && hash(Math.floor(x / 8), Math.floor(y / 8)) < 0.6, '#ffffff');
  k.dots([[118, 316], [119, 317], [120, 317], [121, 318], [122, 319], [121, 320], [178, 324], [179, 325], [180, 325], [181, 326], [180, 327]], '#7fb2d6');

  const tufts = [];
  for (let i = 0; i < 90; i += 1) {
    const x = Math.floor(hash(i, 11) * (w - 20)) + 10;
    const y = Math.floor(hash(i, 23) * (h - 70)) + 62;
    if (!road(x, y) && !plaza(x, y) && !pond(x, y + 2)) tufts.push([x, y]);
  }
  tufts.forEach(([x, y], i) => {
    if (i % 5 === 0) {
      k.dots([[x, y], [x + 2, y], [x + 1, y - 1]], '#e8645a');
      k.dots([[x, y + 1], [x + 1, y + 1], [x + 2, y + 1]], '#3f7a5a');
    } else {
      k.dots([[x, y], [x + 2, y - 1], [x + 4, y]], '#5f9e78');
      k.dots([[x + 1, y + 1], [x + 2, y + 1], [x + 3, y + 1], [x + 2, y]], '#3f7a5a');
      k.dots([[x - 1, y + 2], [x + 5, y + 2]], '#ffffff');
    }
  });
  k.fill(or(R(300, 300, 1, 1), R(312, 306, 1, 1), R(326, 298, 1, 1), R(340, 310, 1, 1), R(318, 316, 1, 1), R(296, 312, 1, 1)), '#c9a27a');

  const fence = (x0, y0, len) => {
    for (let x = x0; x < x0 + len; x += 1) {
      const post = (x - x0) % 6 === 0;
      if (post) {
        k.dots([[x, y0 - 4], [x, y0 - 3], [x, y0 - 2], [x, y0 - 1], [x, y0]], '#7a5236');
        k.dots([[x, y0 - 5]], '#ffffff');
      } else {
        k.dots([[x, y0 - 3], [x, y0 - 1]], '#a06e47');
      }
    }
  };
  fence(80, 158, 18);
  fence(124, 158, 20);
  fence(228, 138, 20);
  fence(274, 138, 20);
  fence(958, 148, 20);
  fence(1004, 148, 20);
  return k;
}

export function paintCanvas(el, k) {
  el.width = k.w;
  el.height = k.h;
  const ctx = el.getContext('2d');
  for (let y = 0; y < k.h; y += 1) {
    let x = 0;
    while (x < k.w) {
      const c = k.px[y * k.w + x];
      if (!c) {
        x += 1;
        continue;
      }
      let run = 1;
      while (x + run < k.w && k.px[y * k.w + x + run] === c) run += 1;
      ctx.fillStyle = c;
      ctx.fillRect(x, y, run, 1);
      x += run;
    }
  }
}

const PINE = pine(1.6);
const PINE_LIGHTS = pine(1.6, { lights: true });
const SMALL_PINE = pine(1.2);
const XMAS_S = 2.8;

const sprite = (id, canvas, x, y, opts = {}) => ({
  id,
  x,
  y,
  w: canvas.w,
  h: canvas.h,
  svg: canvas.svg(`obj obj-${id.replace(/\d+$/, '')}`, opts.extra || ''),
  hit: opts.hit,
  flat: opts.flat,
  smoke: opts.smoke,
  glow: opts.glow,
});

export const HOUSES = [
  ['house1', '#c2453d', 110, 140],
  ['house2', '#4f7fc1', 260, 120],
  ['house3', '#3f8f6b', 990, 130],
  ['house4', '#9b6fb4', 1010, 330],
  ['house5', '#f29b4b', 420, 118],
];

export function buildObjects() {
  const xmasExtra = `<g class="tw tw-a">${lightsLayer(XMAS_S, LIGHTS_A, ['#f4c542', '#7c9cf0', '#f49ac1'])}</g>`
    + `<g class="tw tw-b">${lightsLayer(XMAS_S, LIGHTS_B, ['#e8645a', '#fffaf0', '#7fd1a7'])}</g>`;
  const objs = [
    sprite('mailbox', bigMailbox(1.8), 560, 224, { hit: [32, 10], extra: `<g class="flag">${mailboxFlag(1.8)}</g>` }),
    sprite('xmas', pine(XMAS_S, { star: true }), 464, 208, { hit: [26, 10], extra: xmasExtra }),
    sprite('gifts', gifts(), 492, 214, { hit: [26, 6] }),
    sprite('snowman', snowman(), 652, 232, { hit: [18, 8] }),
    sprite('billboard', billboard(), 840, 186, { hit: [70, 8] }),
    sprite('bench', bench(), 330, 286, { hit: [30, 6] }),
    sprite('minisnow', snowman(0.75, false), 736, 330, { hit: [14, 6] }),
    sprite('lamp1', lamp(), 520, 266, { hit: [6, 4], glow: true }),
    sprite('lamp2', lamp(), 600, 266, { hit: [6, 4], glow: true }),
    sprite('lamp3', lamp(), 300, 228, { hit: [6, 4], glow: true }),
    sprite('lamp4', lamp(), 780, 228, { hit: [6, 4], glow: true }),
    sprite('pile1', snowPile(18), 380, 360, { flat: true }),
    sprite('pile2', snowPile(14), 700, 170, { flat: true }),
    sprite('pile3', snowPile(16), 880, 360, { flat: true }),
    sprite('pile4', snowPile(20), 210, 200, { flat: true }),
  ];
  HOUSES.forEach(([id, roof, x, y]) => objs.push(sprite(id, house(roof), x, y, { hit: [46, 22], smoke: true })));
  const trees = [
    [16, 44, PINE], [48, 40, SMALL_PINE], [180, 50, PINE_LIGHTS], [330, 44, SMALL_PINE], [360, 52, PINE],
    [500, 46, SMALL_PINE], [620, 44, PINE], [680, 50, SMALL_PINE], [760, 46, PINE_LIGHTS], [900, 44, SMALL_PINE],
    [930, 52, PINE], [1060, 46, PINE_LIGHTS], [1104, 60, SMALL_PINE],
    [14, 176, PINE], [1106, 196, PINE], [20, 372, PINE_LIGHTS], [40, 290, SMALL_PINE], [250, 376, SMALL_PINE],
    [470, 372, PINE], [660, 374, SMALL_PINE], [820, 300, PINE], [940, 376, PINE_LIGHTS], [1100, 372, PINE],
    [370, 176, SMALL_PINE], [720, 300, SMALL_PINE], [1080, 280, SMALL_PINE], [200, 170, SMALL_PINE],
  ];
  trees.forEach(([x, y, c], i) => objs.push(sprite(`tree${i}`, c, x, y, { hit: [14, 8] })));
  return objs;
}

export const BLOCKERS = [
  { x0: 82, y0: 296, x1: 218, y1: 342 },
];

export const SPOTS = {
  mailbox: { x: 560, y: 240 },
  snowman: { x: 652, y: 246 },
  guide: { x: 824, y: 214 },
};
