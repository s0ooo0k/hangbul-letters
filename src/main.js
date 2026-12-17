import './style.css';
import { startSnow } from './snow.js';
import { mountScenery, SNOWMAN, MAILBOX } from './scenery.js';
import {
  renderCharacter, normalize, randomCharacter, DEFAULT_ANIMAL, DEFAULT_HUMAN, BUILDER,
} from './character.js';
import {
  sendLetter, listResidents, letterCount, listLetters, setPass, clearPass, isWrongPass,
} from './store.js';
import { typeLines, THEMES, LIMITS } from './ui.js';
import { createVillage } from './village.js';

startSnow(document.getElementById('snow'));
mountScenery();

const app = document.getElementById('app');
const DRAFT_KEY = 'hangbul-draft';
const SENT_KEY = 'hangbul-last-sent';
const COOLDOWN_MS = 20_000;

const saved = (() => {
  try {
    return JSON.parse(localStorage.getItem(DRAFT_KEY) || '{}');
  } catch {
    return {};
  }
})();

const state = {
  char: saved.char ? normalize(saved.char) : null,
  nickname: saved.nickname || '',
  catchphrase: saved.catchphrase || '',
  content: saved.content || '',
  theme: THEMES.some((t) => t.id === saved.theme) ? saved.theme : 'snow',
  sentCount: saved.sentCount || 0,
  tab: 0,
};
let village = null;

function persist() {
  const {
    char, nickname, catchphrase, content, theme, sentCount,
  } = state;
  localStorage.setItem(DRAFT_KEY, JSON.stringify({
    char, nickname, catchphrase, content, theme, sentCount,
  }));
}

const THANKS = [
  '항불장군이 읽고 웃을 거예요. 아마도요.',
  '메리 크리스마스! 새해 복 많이 받으세요!',
  '감기 조심하고, 따뜻한 연말 보내세요!',
  '우체부 3년 차인데 이렇게 정성스러운 편지는 처음이에요.',
];
const SNOWMAN_TALK = [
  ['안녕하세요! 저는 이 마을 우체부예요.', '가운데 빨간 우체통에 편지를 넣으면 항불장군한테 바로 가요.', '편지는 항불장군만 열어볼 수 있으니까 편하게 써요!'],
  ['오늘 눈이 많이 오네요. 미끄러지지 않게 조심해요!'],
  ['편지 보낸 주민들은 이 마을에 남아서 산책해요.', '다른 주민을 누르면 인사해줘요.'],
];

const LINKS = {
  pigeon: 'https://www.instagram.com/reel/DYtXl7cSKty/',
  hate: 'https://www.instagram.com/hangbooljanggoon/reel/DV3O_fRErAz/',
  like: 'https://www.instagram.com/hangbooljanggoon/reel/DV5EbvtEmQp/',
};
const TALKS = {
  pigeon: () => ({
    name: '비둘기',
    lines: ['구구… 구구구…', '좆밥비둘기에 대해 아세요?'],
    links: [{ label: '🐦 좆밥비둘기 영상 보기', url: LINKS.pigeon }],
  }),
  guide: () => ({
    name: '릴스 안내원',
    lines: ['어서 와요, 여기는 항불 극장이에요.', '상대방이 나를 싫어하는지, 좋아하는지 궁금하지 않아요?', '항불장군이 알려주는 방법, 둘 다 보고 가요!'],
    links: [
      { label: '😠 싫어하는지 아는 방법', url: LINKS.hate },
      { label: '🥰 좋아하는지 아는 방법', url: LINKS.like },
    ],
  }),
  snowman: () => ({ name: '눈사람 우체부', lines: SNOWMAN_TALK[Math.floor(Math.random() * SNOWMAN_TALK.length)] }),
};

const screens = {
  intro, kind, builder, village: openVillage,
};

function go(name) {
  if (name !== 'village' && village) {
    village.destroy();
    village = null;
  }
  document.body.dataset.screen = name;
  app.classList.toggle('wide', name === 'village');
  screens[name]();
  window.scrollTo({ top: 0 });
}

app.addEventListener('click', (e) => {
  const target = e.target.closest('[data-go]');
  if (target) go(target.dataset.go);
});

const FIELD_ORDER = ['nick', 'cp', 'content'];

document.addEventListener('keydown', (e) => {
  if (e.key !== 'Enter' || e.isComposing || e.repeat) return;
  const t = e.target;
  if (t.tagName === 'TEXTAREA') {
    if (e.metaKey || e.ctrlKey) {
      e.preventDefault();
      document.getElementById('send')?.click();
    }
    return;
  }
  if (t.tagName === 'INPUT') {
    e.preventDefault();
    if (t.id === 'readPass') {
      document.getElementById('readOpen')?.click();
      return;
    }
    if (t.id === 'regName') {
      document.getElementById('toVillage')?.click();
      return;
    }
    const next = FIELD_ORDER[FIELD_ORDER.indexOf(t.id) + 1];
    if (next) document.getElementById(next)?.focus();
    return;
  }
  if (document.body.dataset.screen === 'village') {
    const talk = document.getElementById('talk');
    if (talk && !talk.hidden) {
      if (t.closest?.('.talk-links')) return;
      e.preventDefault();
      e.stopImmediatePropagation();
      const firstChoice = talk.querySelector('.talk-links [data-choice]');
      if (talk.dataset.closable === 'true') {
        if (firstChoice) firstChoice.click();
        else closeTalk();
      } else talk.click();
    }
    return;
  }
  if (t.tagName === 'BUTTON' && !t.matches('.opt, .swatch, .tab, .theme-btn')) return;
  const dlg = document.getElementById('dlg');
  if (dlg && dlg.dataset.done !== 'true') {
    e.preventDefault();
    dlg.click();
    return;
  }
  const primary = app.querySelector('.actions:not([hidden]) .btn.primary:not(:disabled)');
  if (primary) {
    e.preventDefault();
    primary.click();
  }
}, true);

function intro() {
  const back = Boolean(state.char);
  app.innerHTML = `
  <section class="card intro">
    <header class="sign">
      <span class="sign-sub">MERRY CHRISTMAS & HAPPY NEW YEAR</span>
      <h1>항불장군 마을 우체국</h1>
    </header>
    <div class="stage">${SNOWMAN}${MAILBOX}</div>
    <div class="dialog" id="dlg" role="button" tabindex="0" aria-live="polite">
      <span class="dialog-name">눈사람 우체부</span>
      <p class="dialog-text"></p>
      <span class="dialog-next" hidden>▼</span>
    </div>
    <div class="actions" id="acts" hidden>
      ${back ? '<button class="btn primary" data-go="village">마을로 가기</button><button class="btn" data-go="builder">주민 다시 꾸미기</button>' : '<button class="btn primary" data-go="kind">주민 등록하기</button>'}
    </div>
  </section>`;
  const lines = back
    ? [`${state.nickname || '주민'}님, 다시 왔군요! 마을에서 다들 기다리고 있어요.`]
    : [
      '안녕하세요! 여기는 눈 오는 항불장군 마을 우체국이에요.',
      '연말이라 항불장군한테 편지가 잔뜩 오고 있어요.',
      '편지를 보내려면 먼저 주민 등록을 해야 해요. 방금 생긴 규칙이에요.',
    ];
  typeLines(document.getElementById('dlg'), lines, () => { document.getElementById('acts').hidden = false; });
}

function kind() {
  app.innerHTML = `
  <section class="card">
    <h2 class="title">어떤 주민이 될래요?</h2>
    <div class="kind-grid">
      <button class="kind-card" data-kind="animal">${renderCharacter(DEFAULT_ANIMAL)}<b>동물 주민</b><small>고양이, 곰, 토끼…</small></button>
      <button class="kind-card" data-kind="human">${renderCharacter(DEFAULT_HUMAN)}<b>사람 주민</b><small>얼굴, 옷, 신발…</small></button>
    </div>
    <div class="actions"><button class="btn ghost" data-go="intro">← 처음으로</button></div>
  </section>`;
  app.querySelectorAll('[data-kind]').forEach((b) => b.addEventListener('click', () => {
    const k = b.dataset.kind;
    if (state.char?.kind !== k) state.char = normalize(k === 'animal' ? DEFAULT_ANIMAL : DEFAULT_HUMAN);
    state.tab = 0;
    persist();
    go('builder');
  }));
}

function fieldHtml(f) {
  const c = state.char;
  if (f.type === 'color') {
    return `<div class="field"><span class="field-label">${f.label}</span><div class="swatches">${f.palette.map((hex) => `
      <button class="swatch ${c[f.key] === hex ? 'on' : ''}" style="--c:${hex}" data-key="${f.key}" data-val="${hex}" aria-label="${f.label} ${hex}" aria-pressed="${c[f.key] === hex}"></button>`).join('')}
    </div></div>`;
  }
  return `<div class="field"><span class="field-label">${f.label}</span><div class="opts">${f.options.map((o) => `
    <button class="opt ${c[f.key] === o.id ? 'on' : ''}" data-key="${f.key}" data-val="${o.id}" aria-pressed="${c[f.key] === o.id}">
      ${renderCharacter({ ...c, [f.key]: o.id }, { className: 'thumb' })}<span>${o.label}</span>
    </button>`).join('')}
  </div></div>`;
}

function builder() {
  if (!state.char) {
    go('kind');
    return;
  }
  const tabs = BUILDER[state.char.kind];
  app.innerHTML = `
  <section class="card builder">
    <div class="preview-wrap">
      <div class="preview bob" id="preview"></div>
      <button class="btn small" id="rand">🎲 랜덤</button>
    </div>
    <label class="field reg-name">
      <span class="field-label">주민 이름 <small>(닉네임)</small></span>
      <input id="regName" class="input" maxlength="${LIMITS.nickname}" placeholder="예: 눈사람" autocomplete="nickname">
    </label>
    <nav class="tabs" role="tablist">${tabs.map((t, i) => `<button role="tab" class="tab" data-tab="${i}">${t.tab}</button>`).join('')}</nav>
    <div class="panel" id="panel"></div>
    <p class="error" id="regErr" hidden></p>
    <div class="actions row">
      <button class="btn ghost" data-go="kind">← 동물/사람</button>
      <button class="btn primary" id="toVillage">마을로 출발!</button>
    </div>
  </section>`;

  const preview = document.getElementById('preview');
  const panel = document.getElementById('panel');
  const nameInput = document.getElementById('regName');
  nameInput.value = state.nickname;
  nameInput.addEventListener('input', () => {
    state.nickname = nameInput.value;
    persist();
  });

  function refresh() {
    preview.innerHTML = renderCharacter(state.char);
    panel.innerHTML = tabs[state.tab].fields.map(fieldHtml).join('');
    app.querySelectorAll('.tab').forEach((t, i) => {
      t.classList.toggle('on', i === state.tab);
      t.setAttribute('aria-selected', String(i === state.tab));
    });
  }

  app.querySelector('.tabs').addEventListener('click', (e) => {
    const t = e.target.closest('[data-tab]');
    if (!t) return;
    state.tab = Number(t.dataset.tab);
    refresh();
  });
  panel.addEventListener('click', (e) => {
    const b = e.target.closest('[data-key]');
    if (!b) return;
    state.char = normalize({ ...state.char, [b.dataset.key]: b.dataset.val });
    persist();
    refresh();
    preview.classList.remove('pop');
    void preview.offsetWidth;
    preview.classList.add('pop');
  });
  document.getElementById('rand').addEventListener('click', () => {
    state.char = normalize(randomCharacter(state.char.kind));
    persist();
    refresh();
  });
  document.getElementById('toVillage').addEventListener('click', () => {
    if (!nameInput.value.trim()) {
      const err = document.getElementById('regErr');
      err.textContent = '주민 이름을 알려주세요!';
      err.hidden = false;
      nameInput.focus();
      return;
    }
    state.nickname = nameInput.value.trim();
    persist();
    go('village');
  });
  refresh();
}

function closeTalk() {
  const talk = document.getElementById('talk');
  if (!talk) return;
  talk.hidden = true;
  village?.pause(false);
}

function openTalk(lines, {
  name = '눈사람 우체부', links = [], choices = [], onDone,
} = {}) {
  const talk = document.getElementById('talk');
  const fresh = talk.cloneNode(true);
  talk.replaceWith(fresh);
  fresh.querySelector('.dialog-name').textContent = name;
  const linkBox = fresh.querySelector('.talk-links');
  linkBox.hidden = true;
  linkBox.innerHTML = links.map((l) => `<a class="btn small" href="${l.url}" target="_blank" rel="noopener noreferrer">${l.label} ↗</a>`).join('')
    + choices.map((c, i) => `<button type="button" class="btn small ${c.primary ? 'primary' : ''}" data-choice="${i}">${c.label}</button>`).join('');
  linkBox.addEventListener('click', (e) => {
    e.stopPropagation();
    const b = e.target.closest('[data-choice]');
    if (!b) return;
    closeTalk();
    choices[Number(b.dataset.choice)].run();
  });
  fresh.hidden = false;
  delete fresh.dataset.done;
  delete fresh.dataset.closable;
  village?.pause(true);
  typeLines(fresh, lines, () => {
    fresh.querySelector('.dialog-next').hidden = false;
    if (links.length || choices.length) linkBox.hidden = false;
    setTimeout(() => { fresh.dataset.closable = 'true'; }, 0);
    onDone?.();
  });
  fresh.addEventListener('click', () => {
    if (fresh.dataset.closable === 'true') closeTalk();
  });
}

async function openVillage() {
  if (!state.char) {
    go('kind');
    return;
  }
  app.innerHTML = `
  <section class="village-screen">
    <header class="card v-hud">
      <div>
        <h1 class="title">항불장군 마을</h1>
        <p class="v-sub">가운데 빨간 우체통에 항불장군한테 보낼 편지를 넣어주세요.</p>
      </div>
      <div class="v-chips">
        <span class="chip" id="population">주민 0명</span>
        <span class="chip">🔒 편지는 항불장군만</span>
      </div>
    </header>
    <div class="v-stage">
      <div id="villageRoot" class="village-root"></div>
      <div class="dialog talk" id="talk" role="button" tabindex="0" aria-live="polite" hidden>
        <span class="dialog-name">눈사람 우체부</span>
        <p class="dialog-text"></p>
        <div class="talk-links" hidden></div>
        <span class="dialog-next" hidden>▼</span>
      </div>
    </div>
    <p class="v-hint"><span class="desk-only-inline">방향키·WASD로 걷기 · 우체통 앞에서 <b>Enter</b> · </span>화면을 누르면 그쪽으로 걸어가요 · 우체통을 누르면 편지를 쓸 수 있어요</p>
    <div class="actions row v-bottom">
      <button class="btn ghost" data-go="builder">← 주민 다시 꾸미기</button>
    </div>
  </section>
  <dialog class="letter-dlg" id="letterDlg"></dialog>`;

  let residents = [];
  let count = 0;
  try {
    [residents, count] = await Promise.all([listResidents(150), letterCount()]);
  } catch (err) {
    console.error(err);
  }
  const mine = state.nickname.trim();
  const others = residents.filter((r) => r.nickname !== mine);
  const pop = document.getElementById('population');
  const setPop = () => { pop.textContent = `주민 ${others.length + 1}명 · 편지 ${count}통`; };
  setPop();

  if (document.body.dataset.screen !== 'village') return;
  village = createVillage(document.getElementById('villageRoot'), {
    player: state.char,
    playerName: mine,
    residents: others,
    onMailbox: () => openTalk(['편지를 보낼까요? 읽을까요?'], {
      name: '빨간 우체통',
      choices: [
        { label: '✉️ 편지 보내기', primary: true, run: openLetter },
        { label: '📖 편지 읽기', run: openReader },
      ],
    }),
    onTalk: (id) => {
      const t = TALKS[id]?.();
      if (t) openTalk(t.lines, { name: t.name, links: t.links });
    },
  });

  function openLetter() {
    village.pause(true);
    const dlg = document.getElementById('letterDlg');
    dlg.innerHTML = letterFormHtml();
    dlg.showModal();
    bindLetterForm(dlg, async () => {
      dlg.close();
      count += 1;
      setPop();
      await village.postLetter();
      village.setName(state.nickname.trim());
      openTalk([
        `${state.nickname.trim()}님 편지가 우체통에 쏙 들어갔어요!`,
        THANKS[Math.floor(Math.random() * THANKS.length)],
        '이제 이 마을 주민이에요. 천천히 구경하고 가요!',
      ]);
    });
    dlg.addEventListener('close', () => {
      if (document.getElementById('talk')?.hidden !== false) village?.pause(false);
    }, { once: true });
    dlg.addEventListener('click', (e) => { if (e.target === dlg) dlg.close(); });
  }

  function openReader() {
    village.pause(true);
    const dlg = document.getElementById('letterDlg');
    dlg.innerHTML = `
    <form class="card letter-step reader" id="readForm">
      <div class="reader-top">${MAILBOX}</div>
      <p class="reader-msg">🔒 비밀번호를 입력하면<br>항불이만 편지를 읽을 수 있어요</p>
      <label class="field">
        <span class="field-label">비밀번호</span>
        <input id="readPass" class="input" type="password" required autocomplete="current-password">
      </label>
      <p class="error" id="readErr" hidden></p>
      <div class="actions row">
        <button type="button" class="btn ghost" id="readCancel">닫기</button>
        <button type="submit" class="btn primary" id="readOpen">우편함 열기 🔑</button>
      </div>
    </form>`;
    dlg.showModal();
    const form = dlg.querySelector('#readForm');
    const input = dlg.querySelector('#readPass');
    const err = dlg.querySelector('#readErr');
    const btn = dlg.querySelector('#readOpen');
    input.focus();
    dlg.querySelector('#readCancel').addEventListener('click', () => dlg.close());
    form.addEventListener('submit', async (e) => {
      e.preventDefault();
      if (!input.value) return;
      btn.disabled = true;
      err.hidden = true;
      setPass(input.value);
      try {
        await listLetters({ page: 0, pageSize: 1, unreadOnly: false });
        window.location.href = './mailbox.html';
      } catch (ex) {
        clearPass();
        err.textContent = isWrongPass(ex) ? '비밀번호가 달라요. 항불이만 열 수 있어요!' : '우편함을 못 열었어요. 잠시 뒤에 다시 해주세요.';
        err.hidden = false;
        btn.disabled = false;
        input.select();
      }
    });
    dlg.addEventListener('close', () => {
      if (document.getElementById('talk')?.hidden !== false) village?.pause(false);
    }, { once: true });
    dlg.addEventListener('click', (e) => { if (e.target === dlg) dlg.close(); });
  }

  if (!state.sentCount) {
    openTalk(['어서 와요! 여기가 항불장군 마을이에요.', '가운데 빨간 우체통까지 걸어가서 편지를 넣어주세요!', '마을 구석구석에 뭐가 숨어 있을지도 몰라요. 비둘기라든가…']);
  }
}

function letterFormHtml() {
  return `
  <section class="card letter-step">
    <div class="me">
      <div class="me-char bob">${renderCharacter(state.char)}</div>
      <div class="bubble" id="bubble"></div>
    </div>
    <label class="field">
      <span class="field-label">주민 이름 <small>(닉네임)</small></span>
      <input id="nick" class="input" maxlength="${LIMITS.nickname}" placeholder="예: 눈사람" autocomplete="nickname">
    </label>
    <label class="field">
      <span class="field-label">말버릇 <small>(선택)</small></span>
      <input id="cp" class="input" maxlength="${LIMITS.catchphrase}" placeholder="예: 뀨, 했삼, 냥">
    </label>
    <div class="field">
      <span class="field-label">편지지</span>
      <div class="themes">${THEMES.map((t) => `<button type="button" class="theme-btn paper-${t.id}" data-theme="${t.id}">${t.label}</button>`).join('')}</div>
    </div>
    <div class="paper" id="paper">
      <div class="paper-to">To. 항불장군</div>
      <textarea id="content" maxlength="${LIMITS.content}" rows="8" placeholder="올해 고마웠던 것, 재밌었던 영상, 새해 인사… 편하게 써주세요"></textarea>
      <div class="paper-foot"><span>From. <b id="from"></b></span><span class="count"><span id="cnt">0</span>/${LIMITS.content}</span></div>
    </div>
    <p class="lock">🔒 이 편지는 항불장군만 열어볼 수 있어요</p>
    <p class="lock desk-only">Ctrl(⌘) + Enter 를 누르면 바로 보내져요</p>
    <p class="error" id="err" hidden></p>
    <div class="actions row">
      <button type="button" class="btn ghost" id="cancel">닫기</button>
      <button type="button" class="btn primary" id="send">우체통에 넣기 📮</button>
    </div>
  </section>`;
}

function bindLetterForm(root, onSent) {
  const $ = (id) => root.querySelector(`#${id}`);
  const nick = $('nick');
  const cp = $('cp');
  const content = $('content');
  const paper = $('paper');
  const err = $('err');
  nick.value = state.nickname;
  cp.value = state.catchphrase;
  content.value = state.content;

  function sync() {
    state.nickname = nick.value;
    state.catchphrase = cp.value;
    state.content = content.value;
    $('from').textContent = nick.value.trim() || '???';
    $('bubble').textContent = cp.value.trim() ? `안녕하세요, ${cp.value.trim()}!` : '편지 쓰는 중...';
    $('cnt').textContent = content.value.length;
    paper.className = `paper paper-${state.theme}`;
    root.querySelectorAll('[data-theme]').forEach((b) => b.classList.toggle('on', b.dataset.theme === state.theme));
    persist();
  }
  [nick, cp, content].forEach((el) => el.addEventListener('input', sync));
  root.querySelector('.themes').addEventListener('click', (e) => {
    const b = e.target.closest('[data-theme]');
    if (!b) return;
    state.theme = b.dataset.theme;
    sync();
  });
  sync();
  setTimeout(() => (nick.value ? content : nick).focus(), 50);

  $('cancel').addEventListener('click', () => root.close?.());

  const sendBtn = $('send');
  sendBtn.addEventListener('click', async () => {
    err.hidden = true;
    const nickname = nick.value.trim();
    const body = content.value.trim();
    const showErr = (msg) => {
      err.textContent = msg;
      err.hidden = false;
    };
    if (!nickname) return showErr('주민 이름을 알려주세요!');
    if (!body) return showErr('편지가 텅 비었어요. 한 줄이라도 써주세요!');
    const last = Number(localStorage.getItem(SENT_KEY) || 0);
    if (Date.now() - last < COOLDOWN_MS) return showErr('방금 보냈어요! 20초 뒤에 다시 보내주세요.');

    sendBtn.disabled = true;
    sendBtn.textContent = '보내는 중…';
    try {
      await sendLetter({
        nickname, catchphrase: cp.value.trim(), content: body, theme: state.theme, villager: state.char,
      });
      localStorage.setItem(SENT_KEY, String(Date.now()));
      state.content = '';
      state.nickname = nickname;
      state.sentCount += 1;
      persist();
      onSent();
    } catch (e) {
      console.error(e);
      showErr('보내기에 실패했어요. 잠시 후 다시 해주세요.');
      sendBtn.disabled = false;
      sendBtn.textContent = '우체통에 넣기 📮';
    }
    return undefined;
  });
}

go('intro');
