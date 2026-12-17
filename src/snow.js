export function startSnow(canvas) {
  const ctx = canvas.getContext('2d');
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  let w = 0;
  let h = 0;
  let flakes = [];

  const make = (y) => ({
    x: Math.random() * w,
    y: y ?? Math.random() * h,
    r: [2, 2, 3, 4][Math.floor(Math.random() * 4)],
    vy: 0.35 + Math.random() * 0.9,
    sway: Math.random() * Math.PI * 2,
    swaySpeed: 0.006 + Math.random() * 0.012,
    alpha: 0.55 + Math.random() * 0.45,
  });

  function resize() {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    w = window.innerWidth;
    h = window.innerHeight;
    canvas.width = w * dpr;
    canvas.height = h * dpr;
    canvas.style.width = `${w}px`;
    canvas.style.height = `${h}px`;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    const count = Math.round(Math.min(160, (w * h) / 9000));
    flakes = Array.from({ length: count }, () => make());
  }

  function draw() {
    ctx.clearRect(0, 0, w, h);
    for (const f of flakes) {
      ctx.globalAlpha = f.alpha;
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(Math.round(f.x / 2) * 2, Math.round(f.y / 2) * 2, f.r, f.r);
    }
    ctx.globalAlpha = 1;
  }

  function step() {
    for (const f of flakes) {
      f.sway += f.swaySpeed;
      f.y += f.vy;
      f.x += Math.sin(f.sway) * 0.5;
      if (f.y > h + 5) Object.assign(f, make(-5));
    }
    draw();
    if (!document.hidden) requestAnimationFrame(step);
  }

  resize();
  window.addEventListener('resize', resize);
  if (reduce) {
    draw();
    return;
  }
  document.addEventListener('visibilitychange', () => {
    if (!document.hidden) requestAnimationFrame(step);
  });
  requestAnimationFrame(step);
}
