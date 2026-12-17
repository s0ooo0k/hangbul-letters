import {
  Canvas, E, R, P, and, or, above, below, SHADOW_COLOR,
} from './pixel.js';

const SNOW = '#fbfdff';
const SNOW_LINE = '#9fb6cf';
const SNOW_SHADE = '#dceaf7';
const snowOpts = { outlineColor: SNOW_LINE, shadeColor: SNOW_SHADE };

function pineSprite(lights = false) {
  const k = new Canvas(20, 28);
  const green = '#3f8f6b';
  const tiers = [P([[10, 0], [17, 10], [3, 10]]), P([[10, 4], [19, 17], [1, 17]]), P([[10, 9], [20, 25], [0, 25]])];
  k.part(R(8, 23, 4, 5), '#8b5e3c');
  tiers.slice().reverse().forEach((t) => k.part(t, green));
  k.part(and(tiers[0], above(3)), SNOW, snowOpts);
  k.part(and(tiers[1], above(8), (x) => x > 5 && x < 14), SNOW, snowOpts);
  k.part(and(tiers[2], above(14), (x) => x > 5 && x < 14), SNOW, snowOpts);
  if (lights) k.dots([[7, 12], [12, 14], [5, 19], [10, 20], [15, 21], [9, 16]], '#f4c542').dots([[14, 13], [8, 21], [13, 18]], '#e8645a');
  return k;
}

function houseSprite() {
  const k = new Canvas(40, 32);
  k.part(R(6, 1, 4, 9), '#8a5a44');
  k.part(R(3, 13, 34, 19), '#f2d3a2');
  k.part(P([[0, 15], [20, 1], [40, 15]]), '#c2453d');
  k.part(and(P([[0, 15], [20, 1], [40, 15]]), above(7)), SNOW, snowOpts);
  k.part(R(6, 18, 9, 7), '#ffe08a', { outlineColor: '#8b5e3c' });
  k.fill(or(R(10, 18, 1, 7), R(6, 21, 9, 1)), '#8b5e3c');
  k.part(R(24, 19, 8, 13), '#8b5e3c');
  k.dots([[30, 25]], '#f4c542');
  return k;
}

export function pineSvg(lights = false, className = 'pine') {
  return pineSprite(lights).svg(className);
}

export function mountScenery() {
  const el = document.querySelector('.scenery');
  if (!el) return;
  const k = new Canvas(240, 64);
  k.part((x, y) => y > 26 + 5 * Math.sin(x / 26) + 2 * Math.sin(x / 9), '#e1eefa', { outlineColor: '#b9d1ea', shadeIt: false });
  [[4, 8, true], [30, 14], [82, 10], [146, 6, true], [168, 14], [222, 4, true]]
    .forEach(([x, y, l]) => k.stamp(pineSprite(l), x, y));
  k.stamp(houseSprite(), 186, 6);
  k.part((x, y) => y > 44 + 3 * Math.sin((x + 30) / 20), SNOW, { outlineColor: '#c9dcee', shadeIt: false });
  [[48, 30, true], [108, 32], [200, 30]].forEach(([x, y, l]) => k.stamp(pineSprite(l), x, y));
  el.innerHTML = k.svg('scenery-art').replace('<svg ', '<svg preserveAspectRatio="xMidYMax slice" ');
}

function snowmanSprite() {
  const k = new Canvas(32, 40);
  k.fill(E(16, 38.5, 10, 1.6), SHADOW_COLOR);
  const twig = '#7a5236';
  k.dots([[8, 24], [7, 23], [6, 22], [5, 21], [4, 20], [3, 19], [5, 19], [5, 18]], twig);
  k.part(E(16, 30, 10, 8.4), SNOW, snowOpts);
  k.dots([[16, 27], [16, 31], [16, 35]], '#3b3a46');
  k.part(E(16, 15.5, 8.2, 7.6), SNOW, snowOpts);
  k.part(R(19, 22, 3, 6), '#c94c43');
  k.part(and(E(16, 22.5, 9, 2.6), below(21)), '#e8645a');
  k.dots([[10, 23], [11, 24], [12, 25], [13, 26], [14, 27], [15, 28], [17, 29], [18, 30], [19, 30], [20, 31]], '#6b4a35');
  k.part(R(20, 30, 9, 6), '#b07d56');
  k.part(R(22, 27, 5, 4), '#fffaf0', { outlineColor: '#a89c86' });
  k.dots([[24, 28]], '#e8645a');
  k.part(and(E(16, 10, 8.6, 5.5), above(10)), '#34558b');
  k.part(R(6, 9, 20, 2), '#26406d');
  k.dots([[15, 6], [16, 6], [15, 7], [16, 7]], '#f4c542');
  k.fill(or(R(12, 14, 2, 2), R(19, 14, 2, 2)), '#231a21');
  k.dots([[12, 14], [19, 14]], '#ffffff');
  k.dots([[16, 17], [17, 17], [18, 17], [16, 18], [17, 18], [19, 18], [20, 18]], '#f29b4b');
  k.dots([[13, 20], [14, 21], [15, 21], [16, 21], [17, 21], [18, 20]], '#231a21');
  k.dots([[10, 18], [11, 18], [21, 18], [22, 18]], '#f59aa6');
  return k;
}

function mailboxSprite() {
  const k = new Canvas(28, 38);
  k.fill(E(14, 36.5, 8, 1.4), SHADOW_COLOR);
  k.part(R(11, 18, 5, 18), '#8b5e3c');
  const box = or(R(3, 9, 21, 12), and(E(13.5, 10, 10.5, 7.5), above(10)));
  k.part(box, '#e0453a');
  k.part(and(E(13.5, 5.5, 11, 4), above(6)), SNOW, snowOpts);
  k.fill(R(8, 12, 11, 1), '#7a1f1a');
  k.fill(or(R(10, 15, 7, 4)), '#fffaf0');
  k.dots([[10, 15], [11, 16], [12, 17], [13, 17], [14, 17], [15, 16], [16, 15]], '#c94c43');
  return k;
}

const flag = () => {
  const k = new Canvas(28, 38);
  k.fill(R(24, 7, 1, 9), '#6b4a35');
  k.part(R(24, 6, 4, 4), '#f4c542');
  return k.rects();
};

export const SNOWMAN = snowmanSprite().svg('npc');
export const MAILBOX = mailboxSprite().svg('mailbox', `<g class="flag">${flag()}</g>`);

