import './style.css';
import { startSnow } from './snow.js';
import { mountScenery, SNOWMAN, pineSvg } from './scenery.js';
import { renderCharacter } from './character.js';
import {
  isMock, currentUser, signIn, signOut, listLetters, countUnread, markRead, deleteLetter,
} from './store.js';
import { esc, formatDate, THEMES } from './ui.js';

startSnow(document.getElementById('snow'));
mountScenery();

const app = document.getElementById('app');
const state = {
  page: 0, pageSize: 24, view: 'village', unreadOnly: false, rows: [], total: 0, unread: 0,
};
let wanderTimer = null;

function login(message = '') {
  app.innerHTML = `
  <section class="card login">
    <div class="stage small">${SNOWMAN}</div>
    <div class="dialog static"><span class="dialog-name">눈사람 우체부</span>
      <p class="dialog-text">여기는 항불장군 전용 우편함이에요. 로그인해 주세요!</p></div>
    <form id="loginForm" class="login-form">
      <label class="field"><span class="field-label">이메일</span><input class="input" type="email" name="email" required autocomplete="username"></label>
      <label class="field"><span class="field-label">비밀번호</span><input class="input" type="password" name="password" required autocomplete="current-password"></label>
      <p class="error" id="err" ${message ? '' : 'hidden'}>${esc(message)}</p>
      <button class="btn primary" type="submit">우편함 열기 🔑</button>
    </form>
  </section>`;
  document.getElementById('loginForm').addEventListener('submit', async (e) => {
    e.preventDefault();
    const fd = new FormData(e.target);
    const btn = e.target.querySelector('button');
    btn.disabled = true;
    try {
      await signIn(fd.get('email'), fd.get('password'));
      board();
    } catch (err) {
      console.error(err);
      login('로그인에 실패했어요. 이메일/비밀번호를 확인해주세요.');
    }
  });
}

function board() {
  app.innerHTML = `
  <section class="board">
    <header class="card board-head">
      <div>
        <h1 class="title">항불장군 우편함 📮</h1>
        <p class="stats" id="stats">편지 세는 중…</p>
      </div>
      <div class="board-ctrl">
        <div class="seg" role="tablist">
          <button data-view="village">🏡 마을</button><button data-view="list">📜 목록</button>
        </div>
        <label class="chk"><input type="checkbox" id="unreadOnly"> 안 읽은 것만</label>
        ${isMock ? '' : '<button class="btn small ghost" id="logout">나가기</button>'}
      </div>
    </header>
    <div id="view"></div>
    <nav class="pager">
      <button class="btn small" id="prev">← 이전</button>
      <span id="pageInfo"></span>
      <button class="btn small" id="next">다음 →</button>
    </nav>
  </section>
  <dialog class="letter-dlg" id="dlg"></dialog>`;

  app.querySelector('.seg').addEventListener('click', (e) => {
    const b = e.target.closest('[data-view]');
    if (!b) return;
    state.view = b.dataset.view;
    renderView();
  });
  document.getElementById('unreadOnly').addEventListener('change', (e) => {
    state.unreadOnly = e.target.checked;
    state.page = 0;
    load();
  });
  document.getElementById('prev').addEventListener('click', () => { state.page -= 1; load(); });
  document.getElementById('next').addEventListener('click', () => { state.page += 1; load(); });
  document.getElementById('logout')?.addEventListener('click', async () => {
    await signOut();
    login();
  });
  const dlg = document.getElementById('dlg');
  dlg.addEventListener('click', (e) => { if (e.target === dlg) dlg.close(); });
  document.getElementById('view').addEventListener('click', (e) => {
    const b = e.target.closest('[data-id]');
    if (b) openLetter(b.dataset.id);
  });
  load();
}

async function load() {
  try {
    const [{ rows, total }, unread] = await Promise.all([
      listLetters({ page: state.page, pageSize: state.pageSize, unreadOnly: state.unreadOnly }),
      countUnread(),
    ]);
    Object.assign(state, { rows, total, unread });
    renderView();
  } catch (err) {
    console.error(err);
    document.getElementById('view').innerHTML = '<p class="card error">편지를 못 불러왔어요. 항불장군 계정이 맞는지 확인해주세요.</p>';
  }
}

function renderStats() {
  document.getElementById('stats').textContent = `${state.unreadOnly ? '안 읽은 편지' : '받은 편지'} ${state.total}통 · 안 읽음 ${state.unread}통`;
  const pages = Math.max(1, Math.ceil(state.total / state.pageSize));
  document.getElementById('pageInfo').textContent = `${state.page + 1} / ${pages}`;
  document.getElementById('prev').disabled = state.page <= 0;
  document.getElementById('next').disabled = state.page >= pages - 1;
  app.querySelectorAll('[data-view]').forEach((b) => b.classList.toggle('on', b.dataset.view === state.view));
}

function renderView() {
  clearInterval(wanderTimer);
  renderStats();
  const view = document.getElementById('view');
  if (!state.rows.length) {
    view.innerHTML = `<div class="card empty">${SNOWMAN}<p>아직 온 편지가 없어요.</p></div>`;
    return;
  }
  if (state.view === 'list') {
    view.innerHTML = `<div class="letter-list">${state.rows.map((r) => `
      <button class="letter-card ${r.is_read ? '' : 'unread'}" data-id="${esc(r.id)}">
        <span class="lc-char">${renderCharacter(r.villager)}</span>
        <span class="lc-body">
          <b>${esc(r.nickname)}</b>
          <small>${formatDate(r.created_at)}</small>
          <span class="lc-preview">${esc(r.content.slice(0, 70))}${r.content.length > 70 ? '…' : ''}</span>
        </span>
      </button>`).join('')}</div>`;
    return;
  }
  const rand = (min, max) => min + Math.random() * (max - min);
  view.innerHTML = `<div class="village card" id="village">
    <div class="v-decor" aria-hidden="true">${pineSvg(true, 'pine p1')}${pineSvg(false, 'pine p2')}${pineSvg(false, 'pine p3')}${pineSvg(true, 'pine p4')}</div>
    ${state.rows.map((r) => {
    const top = rand(6, 74);
    return `<button class="resident ${r.is_read ? '' : 'unread'}" data-id="${esc(r.id)}" style="left:${rand(2, 84)}%;top:${top}%;z-index:${Math.round(top)}" aria-label="${esc(r.nickname)}의 편지">
        <span class="r-mail" aria-label="안 읽음"></span>
        <span class="r-bubble">${r.catchphrase ? `안녕, ${esc(r.catchphrase)}!` : '…!'}</span>
        <span class="r-body">${renderCharacter(r.villager)}</span>
        <span class="r-name">${esc(r.nickname)}</span>
      </button>`;
  }).join('')}
  </div>`;
  startWandering();
}

function startWandering() {
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  wanderTimer = setInterval(() => {
    document.querySelectorAll('.resident').forEach((el) => {
      if (Math.random() > 0.35) return;
      const left = parseFloat(el.style.left);
      const top = parseFloat(el.style.top);
      const nl = Math.min(84, Math.max(2, left + (Math.random() - 0.5) * 24));
      const nt = Math.min(74, Math.max(6, top + (Math.random() - 0.5) * 16));
      el.classList.toggle('face-left', nl < left);
      el.classList.add('walking');
      el.style.left = `${nl}%`;
      el.style.top = `${nt}%`;
      el.style.zIndex = String(Math.round(nt));
      setTimeout(() => el.classList.remove('walking'), 2600);
    });
  }, 2200);
}

async function openLetter(id) {
  const r = state.rows.find((x) => x.id === id);
  if (!r) return;
  const theme = THEMES.some((t) => t.id === r.theme) ? r.theme : 'snow';
  const dlg = document.getElementById('dlg');
  dlg.innerHTML = `
    <div class="paper paper-${theme} open-letter">
      <div class="ol-head">
        <span class="ol-char">${renderCharacter(r.villager)}</span>
        <div><b>${esc(r.nickname)}</b>${r.catchphrase ? `<span class="cp">말버릇: “${esc(r.catchphrase)}”</span>` : ''}<small>${formatDate(r.created_at)}</small></div>
      </div>
      <div class="paper-to">To. 항불장군</div>
      <p class="ol-body"></p>
      <div class="actions row">
        <button class="btn ghost small" id="del">버리기</button>
        <button class="btn primary small" id="close">닫기</button>
      </div>
    </div>`;
  dlg.querySelector('.ol-body').textContent = r.content;
  dlg.querySelector('#close').addEventListener('click', () => dlg.close());
  dlg.querySelector('#del').addEventListener('click', async () => {
    if (!window.confirm(`${r.nickname} 님의 편지를 버릴까요? 되돌릴 수 없어요.`)) return;
    await deleteLetter(r.id);
    dlg.close();
    load();
  });
  dlg.showModal();
  if (!r.is_read) {
    try {
      await markRead(r.id);
      r.is_read = true;
      state.unread = Math.max(0, state.unread - 1);
      document.querySelectorAll(`[data-id="${CSS.escape(r.id)}"]`).forEach((el) => el.classList.remove('unread'));
      renderStats();
    } catch (err) {
      console.error(err);
    }
  }
}

currentUser().then((u) => (u ? board() : login()));
