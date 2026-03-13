/* ══════════════════════════════════════════
   Thailand Light Atlas — main.js
   ══════════════════════════════════════════ */

// ── City Skyline Canvas — warm orange/yellow bokeh ────
(function () {
  const canvas = document.getElementById('heroCanvas');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  let W, H, buildings, lights;

  function rand(a, b) { return a + Math.random() * (b - a); }

  function genCity() {
    buildings = [];
    lights    = [];

    // ── Buildings: 3 depth layers ──
    const layers = [
      // far — thin, short, very dark
      { n: 18, minW: 30, maxW: 70,  minH: 0.15, maxH: 0.32, color: '#0e0c08' },
      // mid
      { n: 14, minW: 50, maxW: 110, minH: 0.22, maxH: 0.48, color: '#0b0908' },
      // near — wide, tall, slightly lighter
      { n:  9, minW: 70, maxW: 160, minH: 0.30, maxH: 0.60, color: '#100e0a' },
    ];

    layers.forEach((layer, li) => {
      const slot = W / layer.n;
      for (let i = 0; i < layer.n; i++) {
        const bw = rand(layer.minW, layer.maxW);
        const bh = rand(layer.minH, layer.maxH) * H;
        const bx = i * slot + rand(0, Math.max(0, slot - bw));
        const by = H - bh;
        buildings.push({ x: bx, y: by, w: bw, h: bh, color: layer.color, layer: li });

        // Windows — warm orange/yellow/white only
        const cols = Math.floor(bw / 11);
        const rows = Math.floor(bh / 15);
        const winColors = [
          '#ff9900','#ffb830','#ffd060','#ffe590',
          '#ffaa20','#ff8800','#fff0b0','#ffffff',
        ];
        for (let r = 0; r < rows; r++) {
          for (let c = 0; c < cols; c++) {
            if (Math.random() < 0.42) continue;
            const wx = bx + c * 11 + 3;
            const wy = by + r * 15 + 4;
            if (wx + 5 > bx + bw - 2 || wy + 8 > H - 2) continue;
            lights.push({
              x: wx, y: wy, w: 5, h: 8,
              color: winColors[Math.floor(Math.random() * winColors.length)],
              on:    Math.random() > 0.28,
              // bokeh blur radius (bigger = more blurry glow)
              bokeh: rand(8, 28),
              // flicker
              flickTimer: Math.floor(rand(20, 200)),
              flickDur:   Math.floor(rand(6, 40)),
              // breathing
              phase:      rand(0, Math.PI * 2),
              speed:      rand(0.003, 0.015),
            });
          }
        }
      }
    });
  }

  function draw() {
    ctx.clearRect(0, 0, W, H);

    const now = performance.now() * 0.001;

    // ── Sky — very dark warm black ──
    const sky = ctx.createLinearGradient(0, 0, 0, H);
    sky.addColorStop(0,   'rgba(4,3,2,0)');
    sky.addColorStop(0.6, 'rgba(10,7,3,0.25)');
    sky.addColorStop(1,   'rgba(18,12,4,0.5)');
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, W, H);

    // ── Buildings back→front ──
    for (let li = 0; li < 3; li++) {
      buildings.filter(b => b.layer === li).forEach(b => {
        ctx.fillStyle = b.color;
        ctx.fillRect(b.x, b.y, b.w, b.h);
      });
    }

    // ── Bokeh window lights ──
    lights.forEach(win => {
      // Flicker toggle
      win.flickTimer--;
      if (win.flickTimer <= 0) {
        if (Math.random() < 0.04) win.on = !win.on;
        win.flickTimer = win.flickDur;
      }
      if (!win.on) return;

      const breath = 0.7 + 0.3 * Math.sin(now * win.speed * Math.PI * 2 + win.phase);
      const cx = win.x + win.w / 2;
      const cy = win.y + win.h / 2;

      // Large soft bokeh glow — the key effect
      const grd = ctx.createRadialGradient(cx, cy, 0, cx, cy, win.bokeh);
      grd.addColorStop(0,   hexA(win.color, 0.55 * breath));
      grd.addColorStop(0.3, hexA(win.color, 0.22 * breath));
      grd.addColorStop(0.7, hexA(win.color, 0.06 * breath));
      grd.addColorStop(1,   hexA(win.color, 0));
      ctx.fillStyle = grd;
      ctx.fillRect(cx - win.bokeh, cy - win.bokeh, win.bokeh * 2, win.bokeh * 2);

      // Tiny bright core (the actual window)
      ctx.fillStyle = hexA(win.color, 0.7 * breath);
      ctx.fillRect(win.x, win.y, win.w, win.h);
    });

    // ── Warm street glow at base ──
    const ground = ctx.createLinearGradient(0, H * 0.78, 0, H);
    ground.addColorStop(0,   'rgba(0,0,0,0)');
    ground.addColorStop(0.5, 'rgba(80,45,5,0.2)');
    ground.addColorStop(1,   'rgba(50,28,3,0.12)');
    ctx.fillStyle = ground;
    ctx.fillRect(0, H * 0.78, W, H * 0.22);

    requestAnimationFrame(draw);
  }

  function hexA(hex, a) {
    const r = parseInt(hex.slice(1,3),16);
    const g = parseInt(hex.slice(3,5),16);
    const b = parseInt(hex.slice(5,7),16);
    return `rgba(${r},${g},${b},${Math.min(1,a).toFixed(3)})`;
  }

  function resize() {
    W = canvas.width  = canvas.offsetWidth;
    H = canvas.height = canvas.offsetHeight;
    genCity();
  }

  window.addEventListener('resize', resize);
  resize();
  draw();
})();

// ── Theme Toggle ──────────────────────────
const themeBtn = document.getElementById('themeBtn');
themeBtn.addEventListener('click', () => {
  const html = document.documentElement;
  const isDark = html.getAttribute('data-theme') === 'dark';
  const newTheme = isDark ? 'light' : 'dark';
  html.setAttribute('data-theme', newTheme);
  document.getElementById('iconSun').style.display  = newTheme === 'dark'  ? '' : 'none';
  document.getElementById('iconMoon').style.display = newTheme === 'light' ? '' : 'none';
  localStorage.setItem('theme', newTheme);
});
const savedTheme = localStorage.getItem('theme');
if (savedTheme) {
  document.documentElement.setAttribute('data-theme', savedTheme);
  document.getElementById('iconSun').style.display  = savedTheme === 'dark'  ? '' : 'none';
  document.getElementById('iconMoon').style.display = savedTheme === 'light' ? '' : 'none';
}

// ── Slider factory ────────────────────────
function makeSlider(wrapEl, dividerEl, overlayEl, imgBeforeEl, imgAfterEl) {
  let pct = 50;
  let dragging = false;

  function syncSize() {
    const wW = wrapEl.offsetWidth;
    const wH = wrapEl.offsetHeight;
    const nw = imgAfterEl.naturalWidth  || 800;
    const nh = imgAfterEl.naturalHeight || 1000;
    const scale = Math.min(wW / nw, wH / nh);
    const rw = nw * scale;
    const rh = nh * scale;
    const ox = (wW - rw) / 2;
    const oy = (wH - rh) / 2;

    imgBeforeEl.style.position = 'absolute';
    imgBeforeEl.style.left   = ox + 'px';
    imgBeforeEl.style.top    = oy + 'px';
    imgBeforeEl.style.width  = rw + 'px';
    imgBeforeEl.style.height = rh + 'px';
  }

  function setSlider(p) {
    pct = Math.max(2, Math.min(98, p));
    dividerEl.style.left  = pct + '%';
    overlayEl.style.width = pct + '%';
    syncSize();
  }

  function getPct(clientX) {
    const rect = wrapEl.getBoundingClientRect();
    return ((clientX - rect.left) / rect.width) * 100;
  }

  wrapEl.addEventListener('mousedown',  (e) => { dragging = true; setSlider(getPct(e.clientX)); e.preventDefault(); });
  wrapEl.addEventListener('touchstart', (e) => { dragging = true; setSlider(getPct(e.touches[0].clientX)); }, { passive: true });
  window.addEventListener('mousemove', (e) => { if (dragging) setSlider(getPct(e.clientX)); });
  window.addEventListener('mouseup',   ()  => { dragging = false; });
  window.addEventListener('touchmove', (e) => { if (dragging) setSlider(getPct(e.touches[0].clientX)); }, { passive: true });
  window.addEventListener('touchend',  ()  => { dragging = false; });
  window.addEventListener('resize', syncSize);
  imgAfterEl.addEventListener('load', syncSize);
  setSlider(50);
}

// ── Init ──────────────────────────────────
document.addEventListener('DOMContentLoaded', () => {
  makeSlider(
    document.getElementById('wrapNL'),
    document.getElementById('dividerNL'),
    document.getElementById('overlayNL'),
    document.getElementById('nlBefore'),
    document.getElementById('nlAfter')
  );
  makeSlider(
    document.getElementById('wrapLU'),
    document.getElementById('dividerLU'),
    document.getElementById('overlayLU'),
    document.getElementById('luBefore'),
    document.getElementById('luAfter')
  );

  const observer = new IntersectionObserver((entries) => {
    entries.forEach((entry, i) => {
      if (entry.isIntersecting)
        setTimeout(() => entry.target.classList.add('visible'), i * 80);
    });
  }, { threshold: 0.1 });
  document.querySelectorAll('.principle-card').forEach(c => observer.observe(c));
});