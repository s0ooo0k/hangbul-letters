export function shade(hex, amt) {
  const n = parseInt(hex.slice(1), 16);
  const t = amt < 0 ? 0 : 255;
  const p = Math.abs(amt);
  const ch = (v) => Math.round((t - v) * p + v);
  const r = ch(n >> 16);
  const g = ch((n >> 8) & 255);
  const b = ch(n & 255);
  return `#${((1 << 24) | (r << 16) | (g << 8) | b).toString(16).slice(1)}`;
}

export const E = (cx, cy, rx, ry) => (x, y) => ((x + 0.5 - cx) / rx) ** 2 + ((y + 0.5 - cy) / ry) ** 2 <= 1;
export const R = (x0, y0, w, h) => (x, y) => x + 0.5 >= x0 && x + 0.5 < x0 + w && y + 0.5 >= y0 && y + 0.5 < y0 + h;
export const RR = (x0, y0, w, h) => (x, y) => R(x0, y0, w, h)(x, y)
  && !((x === x0 || x === x0 + w - 1) && (y === y0 || y === y0 + h - 1));
export const P = (pts) => (x, y) => {
  const px = x + 0.5;
  const py = y + 0.5;
  let inside = false;
  for (let i = 0, j = pts.length - 1; i < pts.length; j = i, i += 1) {
    const [xi, yi] = pts[i];
    const [xj, yj] = pts[j];
    if ((yi > py) !== (yj > py) && px < ((xj - xi) * (py - yi)) / (yj - yi) + xi) inside = !inside;
  }
  return inside;
};
export const or = (...fs) => (x, y) => fs.some((f) => f(x, y));
export const and = (...fs) => (x, y) => fs.every((f) => f(x, y));
export const not = (f) => (x, y) => !f(x, y);
export const below = (row) => (x, y) => y + 0.5 >= row;
export const above = (row) => (x, y) => y + 0.5 < row + 1;
export const sym = (f, w) => or(f, (x, y) => f(w - 1 - x, y));

export class Canvas {
  constructor(w, h) {
    this.w = w;
    this.h = h;
    this.px = new Array(w * h).fill(null);
  }

  set(x, y, c) {
    if (x >= 0 && y >= 0 && x < this.w && y < this.h) this.px[y * this.w + x] = c;
  }

  dots(list, color) {
    list.forEach(([x, y]) => this.set(x, y, color));
    return this;
  }

  fill(fn, color) {
    for (let y = 0; y < this.h; y += 1) {
      for (let x = 0; x < this.w; x += 1) if (fn(x, y)) this.set(x, y, color);
    }
    return this;
  }

  part(fn, color, {
    outline = true, shadeIt = true, outlineColor, shadeColor,
  } = {}) {
    const { w, h } = this;
    const m = (x, y) => x >= 0 && y >= 0 && x < w && y < h && fn(x, y);
    const edge = (x, y) => m(x, y) && (!m(x - 1, y) || !m(x + 1, y) || !m(x, y - 1) || !m(x, y + 1));
    const oc = outlineColor || shade(color, -0.55);
    const sc = shadeColor || shade(color, -0.16);
    for (let y = 0; y < h; y += 1) {
      for (let x = 0; x < w; x += 1) {
        if (!m(x, y)) continue;
        if (outline && edge(x, y)) this.set(x, y, oc);
        else if (shadeIt && (outline ? (edge(x + 1, y) || edge(x, y + 1)) : (!m(x + 1, y) || !m(x, y + 1)))) this.set(x, y, sc);
        else this.set(x, y, color);
      }
    }
    return this;
  }

  stamp(other, ox, oy) {
    for (let y = 0; y < other.h; y += 1) {
      for (let x = 0; x < other.w; x += 1) {
        const c = other.px[y * other.w + x];
        if (c) this.set(ox + x, oy + y, c);
      }
    }
    return this;
  }

  rects() {
    let out = '';
    for (let y = 0; y < this.h; y += 1) {
      let x = 0;
      while (x < this.w) {
        const c = this.px[y * this.w + x];
        if (!c) {
          x += 1;
          continue;
        }
        let run = 1;
        while (x + run < this.w && this.px[y * this.w + x + run] === c) run += 1;
        out += `<rect x="${x}" y="${y}" width="${run}" height="1" fill="${c}"/>`;
        x += run;
      }
    }
    return out;
  }

  svg(className = '', extra = '') {
    return `<svg class="${className}" viewBox="0 0 ${this.w} ${this.h}" xmlns="http://www.w3.org/2000/svg" shape-rendering="crispEdges" aria-hidden="true">${this.rects()}${extra}</svg>`;
  }
}

export function scaled(w, h, s) {
  const k = new Canvas(Math.round(w * s), Math.round(h * s));
  const sc = (fn) => (x, y) => fn((x + 0.5) / s - 0.5, (y + 0.5) / s - 0.5);
  const kit = {
    canvas: k,
    part: (fn, c, o) => { k.part(sc(fn), c, o); return kit; },
    fill: (fn, c) => { k.fill(sc(fn), c); return kit; },
    dots: (list, c) => {
      k.fill(sc((x, y) => list.some(([a, b]) => Math.floor(x + 0.5) === a && Math.floor(y + 0.5) === b)), c);
      return kit;
    },
  };
  return kit;
}

export const SHADOW_COLOR = 'rgba(27,58,92,.18)';
