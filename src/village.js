import { renderCharacter } from './character.js';
import {
  WORLD, groundCanvas, paintCanvas, buildObjects, BLOCKERS, SPOTS, envelopeSvg, pigeonSvgs,
} from './village-art.js';
import { esc } from './ui.js';

const PLAYER_SPEED = 84;
const NPC_SPEED = 22;
const REACH = 30;
const BOUNDS = {
  x0: 10, y0: 58, x1: WORLD.w - 10, y1: WORLD.h - 4,
};
const GUIDE = {
  char: {
    kind: 'human', hair: 'bowl', hairColor: '#2b2522', skin: '#ffe6d1', expr: 'blank',
    top: 'tshirt', topColor: '#fffaf0', bottom: 'pants', bottomColor: '#3b3a46', hat: 'none',
  },
  x: 800,
  y: 206,
};
const PIGEON_HOME = [[304, 304], [322, 314], [342, 300], [290, 318]];
const HOUSE_LINES = {
  house1: ['누구세요? 아, 편지 쓰러 왔구나! 우체통은 광장에 있어요.', '지금 떡국 끓이는 중이라 바빠요~'],
  house2: ['쉿! 지금 항불장군 영상 보는 중이에요.', '한 번만 더 보고 나갈게요…'],
  house3: ['군고구마 구웠는데 하나 드실래요?', '아까 그 고구마 맛있었죠?'],
  house4: ['(아무도 없다. 문틈으로 고양이가 쳐다본다)', '(고양이가 하품을 했다)'],
  house5: ['올해 소원 빌었어요? 저는 비둘기랑 친해지는 거요.', '비둘기가 또 제 붕어빵 훔쳐갔어요…'],
};
const GIFTS = ['🧦 털양말', '🍠 군고구마', '🧣 목도리', '🍊 귤 한 봉지', '💌 하트 한 개', '🐟 붕어빵', '🧤 벙어리장갑', '⛄ 미니 눈사람', '🎫 항불장군 팬클럽 회원증', '🪨 그냥 돌멩이'];
const SNOW_LINES = ['…추워요', '…녹고 있어요', '당근 코 어디 갔지?', '저도 편지 쓰고 싶어요'];

const reduceMotion = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;

export function createVillage(root, {
  player, playerName, residents = [], onMailbox, onTalk,
}) {
  const objects = buildObjects();
  const solids = [
    ...BLOCKERS,
    ...objects.filter((o) => o.hit).map((o) => ({
      x0: o.x - o.hit[0] / 2, x1: o.x + o.hit[0] / 2, y0: o.y - o.hit[1], y1: o.y,
    })),
    {
      x0: GUIDE.x - 7, x1: GUIDE.x + 7, y0: GUIDE.y - 5, y1: GUIDE.y,
    },
  ];
  const [pigeonA, pigeonB] = pigeonSvgs();
  const byId = Object.fromEntries(objects.map((o) => [o.id, o]));
  const spotFor = (o) => {
    if (o.id.startsWith('house')) return { x: o.x + 22, y: o.y + 6, label: '🚪 똑똑' };
    if (o.id.startsWith('lamp')) return { x: o.x, y: o.y + 8, label: '💡 딸깍' };
    if (o.id.startsWith('pile')) return { x: o.x, y: o.y + 4, label: '🦶 눈 차기' };
    const map = {
      gifts: { x: o.x, y: o.y + 8, label: '🎁 열어보기' },
      xmas: { x: o.x - 20, y: o.y + 6, label: '✨ 트리 흔들기' },
      bench: { x: o.x, y: o.y + 7, label: '🪑 앉기' },
      minisnow: { x: o.x, y: o.y + 8, label: '💬 말 걸기' },
    };
    return map[o.id];
  };
  const interactive = new Map();
  objects.forEach((o) => {
    const sp = spotFor(o);
    if (sp) interactive.set(o.id, sp);
  });

  const thingHtml = (o) => {
    const extra = [
      o.smoke ? `<span class="smoke" style="left:${o.w / 2 + 12}px"><i></i><i></i><i></i></span>` : '',
      o.glow ? '<span class="lamp-glow"></span>' : '',
      o.id.startsWith('house') ? '<span class="door"><i></i><i></i></span>' : '',
    ].join('');
    const clickable = interactive.has(o.id) ? 'clickable' : '';
    return `<div class="thing ${o.flat ? 'flat' : ''} ${clickable}" data-obj="${o.id.replace(/\d+$/, '')}" data-id="${o.id}" style="left:${o.x - o.w / 2}px;top:${o.y - o.h}px;width:${o.w}px;height:${o.h}px;z-index:${o.flat ? 1 : Math.round(o.y)}">${o.svg}${extra}</div>`;
  };

  root.innerHTML = `
    <div class="viewport" id="vp" tabindex="0" aria-label="항불장군 마을. 방향키로 걸을 수 있어요">
      <div class="world" id="world" style="width:${WORLD.w}px;height:${WORLD.h}px">
        <canvas class="ground" id="ground"></canvas>
        <div class="fx-layer" id="fx"></div>
        ${objects.map(thingHtml).join('')}
        <div class="v-tag" style="left:${SPOTS.mailbox.x}px;top:${224 - 86}px">📮 우체통</div>
        <div class="v-tag" style="left:840px;top:110px">🎬 항불 극장</div>
        <div class="v-tag soft" style="left:322px;top:270px">비둘기 광장</div>
        <div class="v-env" id="env" hidden>${envelopeSvg()}</div>
      </div>
      <button class="btn primary v-act" id="vact" hidden></button>
    </div>`;

  const vp = root.querySelector('#vp');
  const world = root.querySelector('#world');
  const fx = root.querySelector('#fx');
  const actBtn = root.querySelector('#vact');
  const mailboxEl = world.querySelector('[data-obj="mailbox"]');
  paintCanvas(root.querySelector('#ground'), groundCanvas());
  const thingEl = (id) => world.querySelector(`[data-id="${id}"]`);

  const blocked = (x, y) => {
    if (x - 6 < BOUNDS.x0 || x + 6 > BOUNDS.x1 || y - 4 < BOUNDS.y0 || y > BOUNDS.y1) return true;
    return solids.some((s) => x + 6 > s.x0 && x - 6 < s.x1 && y > s.y0 && y - 4 < s.y1);
  };

  function makeActor(char, name, { cls = '', catchphrase = '' } = {}) {
    const el = document.createElement('div');
    el.className = `actor ${cls}`;
    el.innerHTML = `<span class="a-bubble" hidden></span><span class="a-body">${renderCharacter(char)}</span><span class="a-name">${esc(name)}</span>`;
    world.appendChild(el);
    return {
      el, x: 0, y: 0, tx: null, ty: null, face: 1, walking: false, catchphrase, idle: Math.random() * 3, stuck: 0,
      bubble: el.querySelector('.a-bubble'), body: el.querySelector('.a-body'), nameEl: el.querySelector('.a-name'),
    };
  }

  function place(a, x, y, lift = 0) {
    a.x = x;
    a.y = y;
    a.el.style.transform = `translate(${Math.round(x - 16)}px, ${Math.round(y - 38)}px)`;
    a.el.style.zIndex = String(Math.round(y) + lift);
  }

  function randomSpot() {
    for (let i = 0; i < 80; i += 1) {
      const x = 30 + Math.random() * (WORLD.w - 60);
      const y = 76 + Math.random() * (WORLD.h - 90);
      if (!blocked(x, y) && Math.hypot(x - SPOTS.mailbox.x, y - SPOTS.mailbox.y) > 44) return { x, y };
    }
    return { x: 560, y: 340 };
  }

  const me = makeActor(player, playerName || '나', { cls: 'me' });
  place(me, 560, 350, 1);

  const guide = makeActor(GUIDE.char, '릴스 안내원', { cls: 'guide' });
  place(guide, GUIDE.x, GUIDE.y);
  guide.el.insertAdjacentHTML('beforeend', '<span class="excl">!</span>');

  const npcs = [];
  function addResident(r) {
    const a = makeActor(r.villager, r.nickname, { catchphrase: r.catchphrase });
    const p = randomSpot();
    place(a, p.x, p.y);
    a.el.addEventListener('pointerdown', (e) => {
      e.stopPropagation();
      say(a, a.catchphrase ? `안녕, ${a.catchphrase}!` : '안녕!');
      burst(a.x, a.y - 40, ['#f49ac1', '#e8645a'], 6);
    });
    npcs.push(a);
    return a;
  }
  residents.forEach(addResident);

  const pigeons = PIGEON_HOME.map(([x, y], i) => {
    const el = document.createElement('div');
    el.className = 'pigeon';
    el.dataset.obj = 'pigeon';
    el.innerHTML = `<span class="pg-body"><span class="pg-a">${pigeonA}</span><span class="pg-b">${pigeonB}</span></span><span class="a-bubble" hidden></span>`;
    world.appendChild(el);
    const p = {
      el, x, y, hx: x, hy: y, face: i % 2 ? -1 : 1, peck: Math.random() * 2, fly: 0, bubble: el.querySelector('.a-bubble'),
    };
    return p;
  });

  function placePigeon(p) {
    const lift = p.fly > 0 ? Math.sin((p.fly / 0.6) * Math.PI) * 14 : 0;
    p.el.style.transform = `translate(${Math.round(p.x - 9)}px, ${Math.round(p.y - 15 - lift)}px)`;
    p.el.style.zIndex = String(Math.round(p.y));
    p.el.querySelector('.pg-body').style.transform = `scaleX(${p.face})`;
  }
  pigeons.forEach(placePigeon);

  function say(a, text, ms = 2200) {
    a.bubble.textContent = text;
    a.bubble.hidden = false;
    clearTimeout(a.sayTimer);
    a.sayTimer = setTimeout(() => { a.bubble.hidden = true; }, ms);
  }

  function burst(x, y, colors = ['#f4c542', '#e8645a', '#7fd1a7', '#7c9cf0', '#f49ac1'], n = 14) {
    if (reduceMotion()) return;
    for (let i = 0; i < n; i += 1) {
      const s = document.createElement('i');
      s.className = 'spark';
      const ang = Math.random() * Math.PI * 2;
      const dist = 14 + Math.random() * 26;
      s.style.left = `${x}px`;
      s.style.top = `${y}px`;
      s.style.background = colors[i % colors.length];
      s.style.setProperty('--dx', `${Math.round(Math.cos(ang) * dist)}px`);
      s.style.setProperty('--dy', `${Math.round(Math.sin(ang) * dist - 10)}px`);
      world.appendChild(s);
      setTimeout(() => s.remove(), 900);
    }
  }

  let stepDist = 0;
  let footLeft = false;
  function footprint(x, y) {
    if (reduceMotion()) return;
    const f = document.createElement('i');
    f.className = 'foot';
    footLeft = !footLeft;
    f.style.left = `${Math.round(x + (footLeft ? -3 : 2))}px`;
    f.style.top = `${Math.round(y - 1)}px`;
    fx.appendChild(f);
    setTimeout(() => f.remove(), 3200);
  }

  const keys = new Set();
  let paused = false;
  let scale = 2;
  let offX = 0;
  let offY = 0;
  let pendingAction = null;

  function layout() {
    const vw = vp.clientWidth;
    scale = vw >= 900 ? 3 : 2;
    world.style.setProperty('--s', String(scale));
    camera();
  }

  function camera() {
    const vw = vp.clientWidth;
    const vh = vp.clientHeight;
    const ww = WORLD.w * scale;
    const wh = WORLD.h * scale;
    offX = ww <= vw ? (vw - ww) / 2 : Math.min(0, Math.max(vw - ww, vw / 2 - me.x * scale));
    offY = wh <= vh ? (vh - wh) / 2 : Math.min(0, Math.max(vh - wh, vh / 2 - me.y * scale));
    world.style.transform = `translate(${Math.round(offX)}px, ${Math.round(offY)}px) scale(${scale})`;
  }

  const spotOf = (what) => {
    if (interactive.has(what)) return interactive.get(what);
    if (what === 'pigeon') {
      const p = pigeons.reduce((best, q) => (Math.hypot(q.x - me.x, q.y - me.y) < Math.hypot(best.x - me.x, best.y - me.y) ? q : best));
      return { x: p.x, y: p.y + 10 };
    }
    return SPOTS[what];
  };

  function nearest() {
    for (const what of ['mailbox', 'snowman', 'guide']) {
      const s = SPOTS[what];
      if (Math.hypot(me.x - s.x, me.y - s.y) < REACH) return what;
    }
    let best = null;
    let bestD = 20;
    interactive.forEach((sp, id) => {
      const d = Math.hypot(me.x - sp.x, me.y - sp.y);
      if (d < bestD) {
        best = id;
        bestD = d;
      }
    });
    if (best) return best;
    if (pigeons.some((p) => Math.hypot(me.x - p.x, me.y - p.y) < 26)) return 'pigeon';
    return null;
  }

  function floatText(x, y, text, cls = '') {
    const f = document.createElement('div');
    f.className = `float-txt ${cls}`;
    f.textContent = text;
    f.style.left = `${x}px`;
    f.style.top = `${y}px`;
    world.appendChild(f);
    setTimeout(() => f.remove(), 1600);
  }

  function objSay(x, y, text, ms = 2800) {
    const b = document.createElement('div');
    b.className = 'o-bubble';
    b.textContent = text;
    b.style.left = `${x}px`;
    b.style.top = `${y}px`;
    world.appendChild(b);
    setTimeout(() => b.remove(), ms);
  }

  const bump = (el) => {
    el.classList.remove('bump');
    void el.offsetWidth;
    el.classList.add('bump');
    setTimeout(() => el.classList.remove('bump'), 400);
  };

  const knockCount = {};
  let giftCount = 0;
  let sitting = false;
  const busy = new Set();

  function interact(id) {
    const o = byId[id];
    const el = thingEl(id);
    if (busy.has(id)) return;
    if (id.startsWith('house')) {
      busy.add(id);
      floatText(o.x + 8, o.y - 30, '똑똑!');
      bump(el);
      setTimeout(() => {
        el.classList.add('open');
        const lines = HOUSE_LINES[id];
        const n = knockCount[id] || 0;
        knockCount[id] = n + 1;
        objSay(o.x, o.y - o.h - 2, lines[n % lines.length]);
        if (id === 'house3' && n % 2 === 0) setTimeout(() => floatText(me.x, me.y - 46, '🍠 +1'), 600);
      }, 500);
      setTimeout(() => {
        el.classList.remove('open');
        busy.delete(id);
      }, 3400);
    } else if (id === 'gifts') {
      bump(el);
      const g = giftCount < 12 ? GIFTS[Math.floor(Math.random() * GIFTS.length)] : '📦 텅 비었어요';
      giftCount += 1;
      burst(o.x, o.y - 12, undefined, 16);
      floatText(o.x, o.y - 22, g, 'big');
    } else if (id === 'xmas') {
      bump(el);
      el.classList.add('party');
      burst(o.x, o.y - o.h + 6, ['#f4c542', '#fffaf0', '#f49ac1'], 18);
      floatText(o.x, o.y - o.h - 4, '반짝반짝 ✨');
      for (let i = 0; i < 10; i += 1) {
        setTimeout(() => burst(o.x + (Math.random() - 0.5) * 50, o.y - 20 - Math.random() * 50, ['#ffffff'], 3), i * 90);
      }
      setTimeout(() => el.classList.remove('party'), 3000);
    } else if (id === 'bench') {
      sitting = true;
      me.x = o.x;
      me.y = o.y + 1;
      me.el.classList.add('sit');
      say(me, '휴~ 잠깐 쉬어가요', 2400);
    } else if (id.startsWith('lamp')) {
      el.classList.toggle('off');
      floatText(o.x, o.y - o.h - 2, '딸깍');
    } else if (id === 'minisnow') {
      bump(el);
      objSay(o.x, o.y - o.h - 2, SNOW_LINES[Math.floor(Math.random() * SNOW_LINES.length)], 2200);
    } else if (id.startsWith('pile')) {
      busy.add(id);
      burst(o.x, o.y - 4, ['#ffffff', '#dceaf7'], 16);
      floatText(o.x, o.y - 14, '퍽!');
      el.classList.add('gone');
      setTimeout(() => {
        el.classList.remove('gone');
        busy.delete(id);
      }, 6000);
    }
  }

  function act(what) {
    if (interactive.has(what)) {
      interact(what);
      return;
    }
    if (what === 'mailbox') onMailbox?.();
    else {
      if (what === 'pigeon') pigeons.forEach((p) => { p.fly = 0.6; say(p, '구구', 1400); });
      onTalk?.(what);
    }
  }

  const LABELS = {
    mailbox: '📮 우체통 열기', snowman: '💬 말 걸기', guide: '🎬 영상 보기', pigeon: '🐦 비둘기',
  };
  let lastNear = null;
  function updatePrompt() {
    const near = nearest();
    if (near === lastNear) return;
    if (lastNear && interactive.has(lastNear)) thingEl(lastNear)?.classList.remove('glow');
    lastNear = near;
    mailboxEl.classList.toggle('glow', near === 'mailbox');
    if (near && interactive.has(near)) thingEl(near)?.classList.add('glow');
    actBtn.hidden = !near;
    if (near) actBtn.textContent = interactive.get(near)?.label || LABELS[near];
  }

  let twinkleT = 2;
  function twinkle(dt) {
    twinkleT -= dt;
    if (twinkleT > 0 || reduceMotion()) return;
    twinkleT = 1.2 + Math.random() * 1.6;
    const ids = [...interactive.keys()].filter((id) => !id.startsWith('pile') && !id.startsWith('lamp'));
    const o = byId[ids[Math.floor(Math.random() * ids.length)]];
    for (let i = 0; i < 3; i += 1) {
      const t = document.createElement('i');
      t.className = 'twinkle';
      t.style.left = `${Math.round(o.x - o.w / 2 + Math.random() * o.w)}px`;
      t.style.top = `${Math.round(o.y - o.h + Math.random() * o.h * 0.6)}px`;
      t.style.animationDelay = `${i * 0.15}s`;
      world.appendChild(t);
      setTimeout(() => t.remove(), 1400);
    }
  }

  function step(a, dx, dy, speed, dt) {
    const len = Math.hypot(dx, dy);
    if (!len) return false;
    const vx = (dx / len) * speed * dt;
    const vy = (dy / len) * speed * dt;
    let moved = false;
    if (!blocked(a.x + vx, a.y)) { a.x += vx; moved = true; }
    if (!blocked(a.x, a.y + vy)) { a.y += vy; moved = true; }
    if (Math.abs(dx) > 0.5) a.face = dx < 0 ? -1 : 1;
    return moved;
  }

  function setWalking(a, on) {
    if (a.walking === on) return;
    a.walking = on;
    a.el.classList.toggle('walking', on);
  }

  function updatePigeons(dt) {
    pigeons.forEach((p) => {
      const d = Math.hypot(me.x - p.x, me.y - p.y);
      if (d < 22 && p.fly <= 0 && me.walking) {
        p.fly = 0.6;
        const ang = Math.atan2(p.y - me.y, p.x - me.x);
        p.tx = p.x + Math.cos(ang) * 30;
        p.ty = p.y + Math.sin(ang) * 16;
        p.face = Math.cos(ang) < 0 ? -1 : 1;
        p.el.classList.add('flap');
      }
      if (p.fly > 0) {
        p.fly -= dt;
        if (p.tx !== undefined) {
          const nx = p.x + (p.tx - p.x) * Math.min(1, dt * 5);
          const ny = p.y + (p.ty - p.y) * Math.min(1, dt * 5);
          if (nx > BOUNDS.x0 && nx < BOUNDS.x1 && ny > BOUNDS.y0 && ny < BOUNDS.y1) {
            p.x = nx;
            p.y = ny;
          }
        }
        if (p.fly <= 0) {
          p.el.classList.remove('flap');
          p.tx = undefined;
        }
      } else {
        p.peck -= dt;
        if (p.peck <= 0) {
          p.el.classList.toggle('pecking');
          p.peck = 0.25 + Math.random() * 1.2;
          if (Math.random() < 0.12) {
            p.tx = p.hx + (Math.random() - 0.5) * 30;
            p.ty = p.hy + (Math.random() - 0.5) * 16;
            p.face = p.tx < p.x ? -1 : 1;
            p.fly = 0.35;
          }
        }
      }
      placePigeon(p);
    });
  }

  let last = performance.now();
  let raf = 0;
  let clock = 0;
  function tick(now) {
    const dt = Math.min(0.05, (now - last) / 1000);
    last = now;
    clock += dt;
    if (!paused) {
      let dx = 0;
      let dy = 0;
      if (keys.has('left')) dx -= 1;
      if (keys.has('right')) dx += 1;
      if (keys.has('up')) dy -= 1;
      if (keys.has('down')) dy += 1;
      if (dx || dy) {
        me.tx = null;
        pendingAction = null;
      }
      if (sitting && (dx || dy || me.tx !== null)) {
        sitting = false;
        me.el.classList.remove('sit');
        me.y += 6;
      }
      if (!dx && !dy && me.tx !== null) {
        dx = me.tx - me.x;
        dy = me.ty - me.y;
        if (Math.hypot(dx, dy) < 2) {
          me.tx = null;
          dx = 0;
          dy = 0;
          if (pendingAction && nearest() === pendingAction) act(pendingAction);
          pendingAction = null;
        }
      }
      const px = me.x;
      const py = me.y;
      const moving = (dx || dy) && step(me, dx, dy, PLAYER_SPEED, dt);
      if ((dx || dy) && !moving && me.tx !== null) {
        me.tx = null;
        if (pendingAction && nearest() === pendingAction) act(pendingAction);
        pendingAction = null;
      }
      if (moving) {
        stepDist += Math.hypot(me.x - px, me.y - py);
        if (stepDist > 7) {
          stepDist = 0;
          footprint(me.x, me.y);
        }
      }
      setWalking(me, Boolean(moving));
      me.body.style.transform = `scaleX(${me.face})`;
      place(me, me.x, me.y, 1);

      guide.face = me.x < guide.x ? -1 : 1;
      guide.body.style.transform = `scaleX(${guide.face})`;
      if (Math.floor(clock / 7) !== Math.floor((clock - dt) / 7)) say(guide, '영상 보고 가요!', 2000);

      npcs.forEach((a) => {
        if (a.tx === null) {
          a.idle -= dt;
          if (a.idle <= 0) {
            const p = Math.random() < 0.4 ? randomSpot() : { x: a.x + (Math.random() - 0.5) * 90, y: a.y + (Math.random() - 0.5) * 50 };
            a.tx = p.x;
            a.ty = p.y;
            a.stuck = 0;
          }
          setWalking(a, false);
          return;
        }
        const ddx = a.tx - a.x;
        const ddy = a.ty - a.y;
        const ok = Math.hypot(ddx, ddy) > 2 && step(a, ddx, ddy, NPC_SPEED, dt);
        if (!ok) a.stuck += dt;
        if (!ok || a.stuck > 0.4) {
          a.tx = null;
          a.idle = 1.5 + Math.random() * 4;
          if (Math.random() < 0.15) say(a, a.catchphrase ? `${a.catchphrase}~` : '♪', 1800);
        }
        setWalking(a, Boolean(ok));
        a.body.style.transform = `scaleX(${a.face})`;
        place(a, a.x, a.y);
      });
      updatePigeons(dt);
      twinkle(dt);
      camera();
      updatePrompt();
    }
    raf = requestAnimationFrame(tick);
  }

  const KEYMAP = {
    ArrowLeft: 'left', ArrowRight: 'right', ArrowUp: 'up', ArrowDown: 'down',
    a: 'left', d: 'right', w: 'up', s: 'down', A: 'left', D: 'right', W: 'up', S: 'down',
  };
  const typing = (t) => t && (t.tagName === 'INPUT' || t.tagName === 'TEXTAREA');

  function onKeyDown(e) {
    if (paused || typing(e.target) || e.isComposing) return;
    const dir = KEYMAP[e.key];
    if (dir) {
      keys.add(dir);
      e.preventDefault();
      return;
    }
    if ((e.key === 'Enter' || e.key === ' ') && !e.repeat) {
      const near = nearest();
      if (near) {
        e.preventDefault();
        act(near);
      }
    }
  }
  function onKeyUp(e) {
    const dir = KEYMAP[e.key];
    if (dir) keys.delete(dir);
  }

  function walkTo(what) {
    pendingAction = what;
    if (nearest() === what) {
      act(what);
      pendingAction = null;
      return;
    }
    const s = spotOf(what);
    me.tx = s.x;
    me.ty = s.y;
  }

  vp.addEventListener('pointerdown', (e) => {
    if (paused || e.target.closest('.v-act')) return;
    const rect = vp.getBoundingClientRect();
    const wx = (e.clientX - rect.left - offX) / scale;
    const wy = (e.clientY - rect.top - offY) / scale;
    const hit = e.target.closest('[data-obj], .guide');
    if (hit?.dataset.id && interactive.has(hit.dataset.id)) {
      walkTo(hit.dataset.id);
      return;
    }
    const obj = hit?.classList.contains('guide') ? 'guide' : hit?.dataset.obj;
    if (obj === 'billboard') {
      walkTo('guide');
      return;
    }
    if (['mailbox', 'snowman', 'guide', 'pigeon'].includes(obj)) {
      walkTo(obj);
      return;
    }
    pendingAction = null;
    me.tx = Math.max(BOUNDS.x0 + 8, Math.min(BOUNDS.x1 - 8, wx));
    me.ty = Math.max(BOUNDS.y0 + 6, Math.min(BOUNDS.y1, wy + 4));
  });
  actBtn.addEventListener('click', () => {
    const near = nearest();
    if (near) act(near);
  });

  window.addEventListener('keydown', onKeyDown);
  window.addEventListener('keyup', onKeyUp);
  window.addEventListener('resize', layout);
  window.addEventListener('blur', () => keys.clear());
  layout();
  raf = requestAnimationFrame(tick);
  vp.focus({ preventScroll: true });

  return {
    pause(on) {
      paused = on;
      keys.clear();
      if (on) setWalking(me, false);
      else vp.focus({ preventScroll: true });
    },
    setName(name) {
      me.nameEl.textContent = name || '나';
    },
    say: (text, ms) => say(me, text, ms),
    addResident,
    async postLetter() {
      const env = world.querySelector('#env');
      const flag = mailboxEl.querySelector('.flag');
      env.hidden = false;
      env.style.transition = 'none';
      env.style.transform = `translate(${me.x - 5}px, ${me.y - 30}px)`;
      void env.offsetWidth;
      const ms = reduceMotion() ? 0 : 700;
      env.style.transition = `transform ${ms}ms steps(8)`;
      env.style.transform = `translate(${SPOTS.mailbox.x - 5}px, ${224 - 52}px) scale(.4)`;
      await new Promise((r) => { setTimeout(r, ms); });
      env.hidden = true;
      flag?.classList.add('up');
      mailboxEl.classList.add('bump');
      burst(SPOTS.mailbox.x, 224 - 56, undefined, 22);
      setTimeout(() => mailboxEl.classList.remove('bump'), 400);
    },
    destroy() {
      cancelAnimationFrame(raf);
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
      window.removeEventListener('resize', layout);
    },
  };
}
