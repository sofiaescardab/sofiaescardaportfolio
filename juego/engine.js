/* =========================================================
   engine — two DS screens (top 256x180, bottom 256x192 touch),
   crisp hi-dpi rendering, input, sound, film grain.
   ========================================================= */
const SW = 256, TH = 180, BH = 192;
const topCv = document.getElementById('top'), botCv = document.getElementById('bot');
const T = topCv.getContext('2d'), B = botCv.getContext('2d');
let K = 2;

function fit() {
  const css = topCv.parentElement.getBoundingClientRect().width || 256;
  K = Math.max(1, Math.min(4, Math.ceil(css * (window.devicePixelRatio || 1) / SW)));
  topCv.width = SW * K; topCv.height = TH * K;
  botCv.width = SW * K; botCv.height = BH * K;
}
fit(); addEventListener('resize', fit);
function begin(ctx) { ctx.setTransform(K, 0, 0, K, 0, 0); ctx.imageSmoothingEnabled = true; ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over'; ctx.shadowBlur = 0; ctx.shadowColor = 'transparent'; }

/* ---------- colours ---------- */
const C = {
  void: '#050507', ink: '#0d0e14', panel: '#15161f', line: '#262838',
  white: '#f4f4f6', grey: '#a2a6b8', dim: '#5d6177',
  pink: '#ff2e88', pinkL: '#ff86bb', pinkD: '#a3104f',
  blue: '#2f5bff', cyan: '#3fe0ff', lime: '#c6ff00', yellow: '#ffd21f',
  orange: '#ff7a1a', red: '#ff3045', green: '#27d17f', purple: '#7c3aed',
};
const FONT = 'Helvetica, "Helvetica Neue", Arial, sans-serif';

/* ---------- drawing helpers ---------- */
function rr(ctx, x, y, w, h, r) { ctx.beginPath(); ctx.roundRect ? ctx.roundRect(x, y, w, h, r) : ctx.rect(x, y, w, h); }
function fillRR(ctx, x, y, w, h, r, fill) { rr(ctx, x, y, w, h, r); ctx.fillStyle = fill; ctx.fill(); }
function lin(ctx, x0, y0, x1, y1, stops) { const g = ctx.createLinearGradient(x0, y0, x1, y1); stops.forEach(([o, c]) => g.addColorStop(o, c)); return g; }
function rad(ctx, x0, y0, r0, x1, y1, r1, stops) { const g = ctx.createRadialGradient(x0, y0, r0, x1, y1, r1); stops.forEach(([o, c]) => g.addColorStop(o, c)); return g; }
function ell(ctx, cx, cy, rx, ry, fill, rot = 0) { ctx.beginPath(); ctx.ellipse(cx, cy, Math.max(0.1, rx), Math.max(0.1, ry), rot, 0, Math.PI * 2); ctx.fillStyle = fill; ctx.fill(); }
function txt(ctx, s, x, y, o = {}) {
  ctx.font = `${o.weight || 700} ${o.size || 10}px ${FONT}`;
  ctx.textAlign = o.align || 'left'; ctx.textBaseline = o.base || 'alphabetic';
  if (o.ls) ctx.letterSpacing = o.ls + 'px'; else if ('letterSpacing' in ctx) ctx.letterSpacing = '0px';
  if (o.shadow) { ctx.fillStyle = o.shadow; ctx.fillText(s, x + 0.6, y + 0.8); }
  ctx.fillStyle = o.color || C.white; ctx.fillText(s, x, y);
}
function wrapText(ctx, s, maxW, size, weight = 700) {
  ctx.font = `${weight} ${size}px ${FONT}`;
  const words = s.split(' '), out = []; let cur = '';
  for (const w of words) { const t = cur ? cur + ' ' + w : w; if (ctx.measureText(t).width <= maxW || !cur) cur = t; else { out.push(cur); cur = w; } }
  if (cur) out.push(cur);
  return out;
}

/* ---------- film grain + vignette ---------- */
const grain = (() => {
  const c = document.createElement('canvas'); c.width = c.height = 128;
  const g = c.getContext('2d'), d = g.createImageData(128, 128);
  for (let i = 0; i < d.data.length; i += 4) { const v = Math.random() * 255; d.data[i] = d.data[i + 1] = d.data[i + 2] = v; d.data[i + 3] = 255; }
  g.putImageData(d, 0, 0); return c;
})();
function post(ctx, h, amount = 0.07) {
  ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.globalAlpha = amount; ctx.globalCompositeOperation = 'overlay';
  const ox = (Math.random() * 128) | 0, oy = (Math.random() * 128) | 0;
  ctx.fillStyle = ctx.createPattern(grain, 'repeat');
  ctx.translate(-ox, -oy); ctx.fillRect(ox, oy, ctx.canvas.width, ctx.canvas.height);
  ctx.restore();
  ctx.save(); begin(ctx);
  ctx.fillStyle = rad(ctx, SW / 2, h / 2, h * 0.35, SW / 2, h / 2, SW * 0.75, [[0, 'rgba(0,0,0,0)'], [1, 'rgba(0,0,0,0.55)']]);
  ctx.fillRect(0, 0, SW, h);
  ctx.restore();
}

/* ---------- input ---------- */
const keys = { up: 0, down: 0, left: 0, right: 0, a: 0, b: 0, x: 0, y: 0, start: 0, select: 0 };
const hits = { up: 0, down: 0, left: 0, right: 0, a: 0, b: 0, x: 0, y: 0, start: 0, select: 0 };
const pressed = k => hits[k] > 0, held = k => keys[k] > 0;
const btnEls = {};
document.querySelectorAll('[data-btn]').forEach(el => { btnEls[el.dataset.btn] = el; });
function press(k) { if (!keys[k]) hits[k]++; keys[k] = 1; btnEls[k] && btnEls[k].classList.add('is-down'); Sound.unlock(); }
function release(k) { keys[k] = 0; btnEls[k] && btnEls[k].classList.remove('is-down'); }
const KEYMAP = {
  ArrowUp: 'up', KeyW: 'up', ArrowDown: 'down', KeyS: 'down', ArrowLeft: 'left', KeyA: 'left', ArrowRight: 'right', KeyD: 'right',
  KeyZ: 'a', KeyK: 'a', Space: 'a', KeyX: 'b', KeyJ: 'b', KeyC: 'x', KeyV: 'y',
  Enter: 'start', ShiftLeft: 'select', ShiftRight: 'select', KeyM: 'select',
};
addEventListener('keydown', e => { const k = KEYMAP[e.code]; if (!k) return; e.preventDefault(); if (!e.repeat) press(k); });
addEventListener('keyup', e => { const k = KEYMAP[e.code]; if (!k) return; e.preventDefault(); release(k); });
addEventListener('blur', () => { for (const k in keys) release(k); ptr.down = false; });
Object.entries(btnEls).forEach(([k, el]) => {
  el.addEventListener('pointerdown', e => { e.preventDefault(); try { el.setPointerCapture(e.pointerId); } catch (_) {} press(k); });
  ['pointerup', 'pointercancel', 'lostpointercapture'].forEach(ev => el.addEventListener(ev, () => release(k)));
  el.addEventListener('contextmenu', e => e.preventDefault());
});

/* touch / mouse on the bottom screen (stylus) */
const ptr = { x: 0, y: 0, down: false, tap: false, tapX: 0, tapY: 0, px: 0, py: 0, moved: 0, touch: false };
function ptrPos(e) { const r = botCv.getBoundingClientRect(); return [(e.clientX - r.left) / r.width * SW, (e.clientY - r.top) / r.height * BH]; }
botCv.addEventListener('pointerdown', e => {
  e.preventDefault(); Sound.unlock(); try { botCv.setPointerCapture(e.pointerId); } catch (_) {}
  ptr.touch = e.pointerType !== 'mouse';
  [ptr.x, ptr.y] = ptrPos(e); ptr.px = ptr.x; ptr.py = ptr.y; ptr.down = true; ptr.tap = true; ptr.tapX = ptr.x; ptr.tapY = ptr.y; ptr.moved = 0;
  stylusEl && stylusEl.classList.add('down');
});
botCv.addEventListener('pointermove', e => { [ptr.x, ptr.y] = ptrPos(e); });
['pointerup', 'pointercancel'].forEach(ev => botCv.addEventListener(ev, () => { ptr.down = false; stylusEl && stylusEl.classList.remove('down'); }));

/* the DS stylus lives on the console (outside the game) and follows the mouse over the touch screen */
const stylusEl = document.getElementById('stylus'), dsEl = document.getElementById('ds');
document.addEventListener('pointermove', e => {
  if (!stylusEl) return;
  const r = botCv.getBoundingClientRect(), over = e.pointerType === 'mouse' && e.clientX >= r.left && e.clientX <= r.right && e.clientY >= r.top && e.clientY <= r.bottom;
  stylusEl.classList.toggle('on', over);
  if (over) { const d = dsEl.getBoundingClientRect(); stylusEl.style.left = (e.clientX - d.left) + 'px'; stylusEl.style.top = (e.clientY - d.top) + 'px'; }
});

/* images */
const IMG = {};
['1-mesa.webp', '2-mano.jpg', '3-sandwich.webp', '4-paquete.webp', '5-llamada.jpg'].forEach(f => { const i = new Image(); i.src = 'imagenes/' + f; IMG[f.split('-')[1].split('.')[0]] = i; });
const imgReady = () => Object.values(IMG).every(i => i.complete && i.naturalWidth);
topCv.addEventListener('pointerdown', e => { e.preventDefault(); press('a'); });
topCv.addEventListener('pointerup', () => release('a'));
function endInputFrame() { for (const k in hits) hits[k] = 0; ptr.tap = false; ptr.moved += Math.hypot(ptr.x - ptr.px, ptr.y - ptr.py); ptr.px = ptr.x; ptr.py = ptr.y; }
const inBox = (x, y, bx, by, bw, bh) => x >= bx && x <= bx + bw && y >= by && y <= by + bh;
const tapIn = (bx, by, bw, bh) => ptr.tap && inBox(ptr.tapX, ptr.tapY, bx, by, bw, bh);

/* ---------- sound ---------- */
const Sound = (() => {
  let ac = null, nb = null;
  function unlock() {
    if (!ac) {
      try { ac = new (window.AudioContext || window.webkitAudioContext)(); } catch (_) { return; }
      nb = ac.createBuffer(1, ac.sampleRate * 0.6, ac.sampleRate);
      const d = nb.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    }
    if (ac.state === 'suspended') ac.resume();
  }
  function tone(f, d, o = {}) {
    if (!ac) return; const t = ac.currentTime + (o.delay || 0);
    const osc = ac.createOscillator(), g = ac.createGain();
    osc.type = o.type || 'sine'; osc.frequency.setValueAtTime(f, t); if (o.to) osc.frequency.exponentialRampToValueAtTime(o.to, t + d);
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(o.vol || 0.08, t + 0.008); g.gain.exponentialRampToValueAtTime(0.0001, t + d);
    osc.connect(g).connect(ac.destination); osc.start(t); osc.stop(t + d + 0.05);
  }
  function noise(d, o = {}) {
    if (!ac) return; const t = ac.currentTime + (o.delay || 0);
    const s = ac.createBufferSource(); s.buffer = nb;
    const f = ac.createBiquadFilter(); f.type = o.filter || 'bandpass'; f.frequency.value = o.freq || 3000; f.Q.value = o.q || 0.8;
    const g = ac.createGain(); g.gain.setValueAtTime(o.vol || 0.08, t); g.gain.exponentialRampToValueAtTime(0.0001, t + d);
    s.connect(f).connect(g).connect(ac.destination); s.start(t, Math.random() * 0.3); s.stop(t + d + 0.05);
  }
  return { unlock, tone, noise };
})();
const SFX = {
  tap:    () => Sound.tone(1200, 0.05, { vol: 0.04 }),
  ok:     () => { Sound.tone(880, 0.07, { vol: 0.05 }); Sound.tone(1320, 0.1, { delay: 0.06, vol: 0.05 }); },
  back:   () => Sound.tone(520, 0.08, { vol: 0.04, to: 380 }),
  join:   () => { Sound.tone(660, 0.14, { vol: 0.12 }); Sound.tone(990, 0.3, { delay: 0.13, vol: 0.12 }); },
  leave:  () => { Sound.tone(990, 0.14, { vol: 0.12 }); Sound.tone(660, 0.35, { delay: 0.13, vol: 0.12 }); },
  alert:  () => { for (let i = 0; i < 3; i++) Sound.tone(1480, 0.07, { delay: i * 0.11, vol: 0.06, type: 'triangle' }); },
  buzz:   () => { Sound.tone(140, 0.45, { type: 'sawtooth', vol: 0.05, to: 70 }); Sound.noise(0.3, { freq: 380, vol: 0.05 }); },
  phew:   () => { Sound.tone(523, 0.09, { vol: 0.05 }); Sound.tone(784, 0.14, { delay: 0.08, vol: 0.05 }); },
  brush:  () => Sound.noise(0.06, { freq: 7000, vol: 0.015 }),
  roll:   () => Sound.noise(0.06, { freq: 650, vol: 0.03, q: 2 }),
  pinch:  () => { Sound.noise(0.09, { freq: 1600, vol: 0.06, q: 1.2 }); Sound.noise(0.05, { freq: 4000, vol: 0.03, delay: 0.05 }); },
  tear:   () => Sound.noise(0.1, { freq: 2000 + Math.random() * 3000, vol: 0.1, q: 0.5 }),
  reveal: () => [784, 988, 1175, 1568].forEach((f, i) => Sound.tone(f, 0.12, { delay: i * 0.07, vol: 0.05, type: 'triangle' })),
  mute:   on => Sound.tone(on ? 520 : 820, 0.08, { vol: 0.05, to: on ? 360 : 1040 }),
  sparkle:() => [1568, 2093, 2637].forEach((f, i) => Sound.tone(f, 0.08, { delay: i * 0.05, vol: 0.03 })),
  win:    () => [523, 659, 784, 1046, 784, 1046].forEach((f, i) => Sound.tone(f, 0.16, { delay: i * 0.13, vol: 0.06, type: 'triangle' })),
  lose:   () => [392, 330, 262, 196].forEach((f, i) => Sound.tone(f, 0.24, { delay: i * 0.2, type: 'triangle', vol: 0.12 })),
};
function vibrate(ms) { try { if (navigator.vibrate && (!navigator.userActivation || navigator.userActivation.hasBeenActive)) navigator.vibrate(ms); } catch (_) {} }

const rand = (a, b) => a + Math.random() * (b - a);
const pick = arr => arr[(Math.random() * arr.length) | 0];
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const lerp = (a, b, t) => a + (b - a) * t;
const ease = t => 1 - Math.pow(1 - clamp(t, 0, 1), 3);
