export const THEMES = [
  { id: 'snow', label: '눈꽃' },
  { id: 'tree', label: '트리' },
  { id: 'newyear', label: '새해 복' },
];

export const LIMITS = { nickname: 20, catchphrase: 12, content: 1000 };

export function esc(s) {
  return String(s ?? '').replace(/[&<>"']/g, (ch) => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;',
  })[ch]);
}

export function formatDate(iso) {
  const d = new Date(iso);
  return `${d.getMonth() + 1}월 ${d.getDate()}일 ${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`;
}

export function typeLines(box, lines, onDone) {
  const textEl = box.querySelector('.dialog-text');
  const nextEl = box.querySelector('.dialog-next');
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  let i = 0;
  let timer = null;
  let typing = false;

  function show(line) {
    clearInterval(timer);
    nextEl.hidden = true;
    if (reduce) {
      textEl.textContent = line;
      finishLine();
      return;
    }
    typing = true;
    let n = 0;
    textEl.textContent = '';
    timer = setInterval(() => {
      n += 1;
      textEl.textContent = line.slice(0, n);
      if (n >= line.length) {
        clearInterval(timer);
        finishLine();
      }
    }, 38);
  }

  function finishLine() {
    typing = false;
    if (i < lines.length - 1) nextEl.hidden = false;
    else {
      box.dataset.done = 'true';
      onDone?.();
    }
  }

  function advance() {
    if (typing) {
      clearInterval(timer);
      textEl.textContent = lines[i];
      finishLine();
      return;
    }
    if (i < lines.length - 1) {
      i += 1;
      show(lines[i]);
    }
  }

  box.addEventListener('click', advance);
  show(lines[0]);
}
