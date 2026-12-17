import{d as $,m as E,v as L,p as u,i as m,e as d,j as M,k as g,q as v,r as p,w as b,x as r,T as S,y as I,z as k}from"./ui-Dm626YeY.js";$(document.getElementById("snow"));E();const c=document.getElementById("app"),s={page:0,pageSize:24,view:"village",unreadOnly:!1,rows:[],total:0,unread:0};let y=null;function o(a=""){c.innerHTML=`
  <section class="card login">
    <div class="stage small">${m}</div>
    <div class="dialog static"><span class="dialog-name">눈사람 우체부</span>
      <p class="dialog-text">여기는 항불장군 전용 우편함이에요. 비밀번호를 알려주세요!</p></div>
    <form id="loginForm" class="login-form">
      <label class="field"><span class="field-label">비밀번호</span><input class="input" type="password" name="password" required autocomplete="current-password" autofocus></label>
      <p class="error" id="err" ${a?"":"hidden"}>${d(a)}</p>
      <button class="btn primary" type="submit">우편함 열기 🔑</button>
    </form>
  </section>`,document.getElementById("loginForm").addEventListener("submit",async e=>{e.preventDefault();const t=new FormData(e.target),n=e.target.querySelector("button");n.disabled=!0,M(String(t.get("password")||""));try{await g({page:0,pageSize:1,unreadOnly:!1}),h()}catch(l){u(),o(v(l)?"비밀번호가 달라요.":"우편함을 못 열었어요. 잠시 뒤에 다시 해주세요.")}})}function h(){c.innerHTML=`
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
        <button class="btn small ghost" id="logout">나가기</button>
      </div>
    </header>
    <div id="view"></div>
    <nav class="pager">
      <button class="btn small" id="prev">← 이전</button>
      <span id="pageInfo"></span>
      <button class="btn small" id="next">다음 →</button>
    </nav>
  </section>
  <dialog class="letter-dlg" id="dlg"></dialog>`,c.querySelector(".seg").addEventListener("click",e=>{const t=e.target.closest("[data-view]");t&&(s.view=t.dataset.view,w())}),document.getElementById("unreadOnly").addEventListener("change",e=>{s.unreadOnly=e.target.checked,s.page=0,i()}),document.getElementById("prev").addEventListener("click",()=>{s.page-=1,i()}),document.getElementById("next").addEventListener("click",()=>{s.page+=1,i()}),document.getElementById("logout").addEventListener("click",()=>{u(),o()});const a=document.getElementById("dlg");a.addEventListener("click",e=>{e.target===a&&a.close()}),document.getElementById("view").addEventListener("click",e=>{const t=e.target.closest("[data-id]");t&&x(t.dataset.id)}),i()}async function i(){try{const{rows:a,total:e,unread:t}=await g({page:s.page,pageSize:s.pageSize,unreadOnly:s.unreadOnly});Object.assign(s,{rows:a,total:e,unread:t}),w()}catch(a){if(v(a)){u(),o("비밀번호가 바뀌었어요. 다시 입력해주세요.");return}document.getElementById("view").innerHTML='<p class="card error">편지를 못 불러왔어요. 잠시 뒤에 다시 해주세요.</p>'}}function f(){document.getElementById("stats").textContent=`${s.unreadOnly?"안 읽은 편지":"받은 편지"} ${s.total}통 · 안 읽음 ${s.unread}통`;const a=Math.max(1,Math.ceil(s.total/s.pageSize));document.getElementById("pageInfo").textContent=`${s.page+1} / ${a}`,document.getElementById("prev").disabled=s.page<=0,document.getElementById("next").disabled=s.page>=a-1,c.querySelectorAll("[data-view]").forEach(e=>e.classList.toggle("on",e.dataset.view===s.view))}function w(){clearInterval(y),f();const a=document.getElementById("view");if(!s.rows.length){a.innerHTML=`<div class="card empty">${m}<p>아직 온 편지가 없어요.</p></div>`;return}if(s.view==="list"){a.innerHTML=`<div class="letter-list">${s.rows.map(t=>`
      <button class="letter-card ${t.is_read?"":"unread"}" data-id="${d(t.id)}">
        <span class="lc-char">${p(t.villager)}</span>
        <span class="lc-body">
          <b>${d(t.nickname)}</b>
          <small>${b(t.created_at)}</small>
          <span class="lc-preview">${d(t.content.slice(0,70))}${t.content.length>70?"…":""}</span>
        </span>
      </button>`).join("")}</div>`;return}const e=(t,n)=>t+Math.random()*(n-t);a.innerHTML=`<div class="village card" id="village">
    <div class="v-decor" aria-hidden="true">${r(!0,"pine p1")}${r(!1,"pine p2")}${r(!1,"pine p3")}${r(!0,"pine p4")}</div>
    ${s.rows.map(t=>{const n=e(6,74);return`<button class="resident ${t.is_read?"":"unread"}" data-id="${d(t.id)}" style="left:${e(2,84)}%;top:${n}%;z-index:${Math.round(n)}" aria-label="${d(t.nickname)}의 편지">
        <span class="r-mail" aria-label="안 읽음"></span>
        <span class="r-bubble">${t.catchphrase?`안녕, ${d(t.catchphrase)}!`:"…!"}</span>
        <span class="r-body">${p(t.villager)}</span>
        <span class="r-name">${d(t.nickname)}</span>
      </button>`}).join("")}
  </div>`,B()}function B(){window.matchMedia("(prefers-reduced-motion: reduce)").matches||(y=setInterval(()=>{document.querySelectorAll(".resident").forEach(a=>{if(Math.random()>.35)return;const e=parseFloat(a.style.left),t=parseFloat(a.style.top),n=Math.min(84,Math.max(2,e+(Math.random()-.5)*24)),l=Math.min(74,Math.max(6,t+(Math.random()-.5)*16));a.classList.toggle("face-left",n<e),a.classList.add("walking"),a.style.left=`${n}%`,a.style.top=`${l}%`,a.style.zIndex=String(Math.round(l)),setTimeout(()=>a.classList.remove("walking"),2600)})},2200))}async function x(a){const e=s.rows.find(l=>l.id===a);if(!e)return;const t=S.some(l=>l.id===e.theme)?e.theme:"snow",n=document.getElementById("dlg");if(n.innerHTML=`
    <div class="paper paper-${t} open-letter">
      <div class="ol-head">
        <span class="ol-char">${p(e.villager)}</span>
        <div><b>${d(e.nickname)}</b>${e.catchphrase?`<span class="cp">말버릇: “${d(e.catchphrase)}”</span>`:""}<small>${b(e.created_at)}</small></div>
      </div>
      <div class="paper-to">To. 항불장군</div>
      <p class="ol-body"></p>
      <div class="actions row">
        <button class="btn ghost small" id="del">버리기</button>
        <button class="btn primary small" id="close">닫기</button>
      </div>
    </div>`,n.querySelector(".ol-body").textContent=e.content,n.querySelector("#close").addEventListener("click",()=>n.close()),n.querySelector("#del").addEventListener("click",async()=>{window.confirm(`${e.nickname} 님의 편지를 버릴까요? 되돌릴 수 없어요.`)&&(await I(e.id),n.close(),i())}),n.showModal(),!e.is_read)try{await k(e.id),e.is_read=!0,s.unread=Math.max(0,s.unread-1),document.querySelectorAll(`[data-id="${CSS.escape(e.id)}"]`).forEach(l=>l.classList.remove("unread")),f()}catch(l){console.error(l)}}L()?h():o();
