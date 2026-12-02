/* =========================================================
   art — everything drawn with light: faces, desk, hand,
   polish, bocadillo, mailer, items.
   ========================================================= */

/* ---------- cached layers (re-rendered if resolution changes) ---------- */
const _layers = {};
function layer(ctx, key, w, h, draw) {
  let L = _layers[key];
  if (!L || L.k !== K) {
    const c = document.createElement('canvas'); c.width = w * K; c.height = h * K;
    const g = c.getContext('2d'); g.setTransform(K, 0, 0, K, 0, 0); draw(g);
    L = _layers[key] = { c, k: K };
  }
  ctx.drawImage(L.c, 0, 0, w, h);
}
function hash(x, y) { let h = (x * 374761393 + y * 668265263) ^ 0x5bd1e995; h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967295; }

/* =========================================================
   PEOPLE (video call)
   ========================================================= */
function drawPersonR(ctx, cx, by, s, p, o = {}) {
  const y = v => by - v * s, X = v => cx + v * s;
  // torso
  rr(ctx, X(-22), y(15), 44 * s, 22 * s, 9 * s);
  ctx.fillStyle = lin(ctx, 0, y(15), 0, by, [[0, p.shirtL || p.shirt], [1, p.shirtD]]); ctx.fill();
  if (p.tie) { ctx.fillStyle = p.tie; ctx.beginPath(); ctx.moveTo(X(-2), y(15)); ctx.lineTo(X(2), y(15)); ctx.lineTo(X(3), by); ctx.lineTo(X(-3), by); ctx.fill(); }
  if (p.belt) { ctx.strokeStyle = 'rgba(10,10,12,0.9)'; ctx.lineWidth = 3 * s; ctx.beginPath(); ctx.moveTo(X(-16), y(13)); ctx.lineTo(X(10), by); ctx.stroke(); }
  // long hair behind
  if (p.style === 'long') { rr(ctx, X(-11.5), y(41), 23 * s, 30 * s, 10 * s); ctx.fillStyle = lin(ctx, X(-11), 0, X(11), 0, [[0, p.hairL], [0.5, p.hair], [1, p.hair]]); ctx.fill(); }
  if (p.style === 'bob') { rr(ctx, X(-11.5), y(40), 23 * s, 22 * s, 9 * s); ctx.fillStyle = lin(ctx, X(-11), 0, X(11), 0, [[0, p.hairL], [0.6, p.hair], [1, p.hairD || p.hair]]); ctx.fill(); }
  if (p.style === 'mid') { rr(ctx, X(-10.8), y(40), 21.6 * s, 25 * s, 9 * s); ctx.fillStyle = p.hair; ctx.fill(); }
  // neck
  ctx.fillStyle = lin(ctx, 0, y(21), 0, y(13), [[0, p.skinD], [1, p.skin]]); ctx.fillRect(X(-4), y(21), 8 * s, 8 * s);
  // ears + head
  ell(ctx, X(-9), y(29), 2 * s, 3 * s, p.skinD); ell(ctx, X(9), y(29), 2 * s, 3 * s, p.skinD);
  ctx.beginPath(); ctx.ellipse(cx, y(29.5), 9 * s, 11.5 * s, 0, 0, Math.PI * 2);
  ctx.fillStyle = rad(ctx, X(-3), y(33), 1 * s, cx, y(29), 13 * s, [[0, p.skinL], [0.55, p.skin], [1, p.skinD]]); ctx.fill();
  // hair on top
  const cap = (yy, rx, ry, col) => { ctx.save(); ctx.beginPath(); ctx.rect(X(-14), y(48), 28 * s, (48 - yy) * s); ctx.clip(); ell(ctx, cx, y(31), rx * s, ry * s, col); ctx.restore(); };
  switch (p.style) {
    case 'bald': ell(ctx, X(-8.3), y(29), 1.6 * s, 4 * s, p.hair); ell(ctx, X(8.3), y(29), 1.6 * s, 4 * s, p.hair); ell(ctx, X(-3), y(38), 3 * s, 1.2 * s, 'rgba(255,255,255,0.35)'); break;
    case 'short': cap(34, 9.8, 10, p.hair); ell(ctx, X(-3), y(40), 3.5 * s, 1.2 * s, p.hairL); break;
    case 'long': cap(35, 10.2, 10.5, p.hair); ell(ctx, X(-4), y(40), 4 * s, 1.3 * s, p.hairL); break;
    case 'bob': cap(33, 10.4, 11, p.hair); ctx.fillStyle = p.hair; ctx.fillRect(X(-9), y(35), 9 * s, 3 * s); ell(ctx, X(-3), y(40), 4 * s, 1.4 * s, p.hairL); break;
    case 'mid': cap(34, 10.2, 10.5, p.hair); ctx.fillStyle = p.hair; ctx.beginPath(); ctx.moveTo(X(-9), y(34)); ctx.quadraticCurveTo(X(-2), y(36), X(1), y(32)); ctx.lineTo(X(-9), y(30)); ctx.fill(); ell(ctx, X(-3), y(40), 3.5 * s, 1.2 * s, p.hairL); break;
    case 'beanie': cap(33, 10.5, 12, p.hat); ctx.fillStyle = p.hatD; ctx.fillRect(X(-10), y(35), 20 * s, 3 * s); ell(ctx, X(-4), y(41), 3 * s, 1.5 * s, 'rgba(255,255,255,0.25)'); break;
  }
  // beard
  if (p.beard) { ctx.save(); ctx.beginPath(); ctx.rect(X(-12), y(27), 24 * s, 12 * s); ctx.clip(); ell(ctx, cx, y(27), 9 * s, 9.5 * s, p.hair); ctx.restore(); }
  // eyes
  const e = o.eyes || 'front', ey = y(29.5), ex = 3.6 * s;
  const eye = (sx) => {
    const x = cx + sx * ex;
    if (e === 'closed') { ctx.strokeStyle = '#2a1a18'; ctx.lineWidth = 0.7 * s; ctx.beginPath(); ctx.arc(x, ey - 0.5 * s, 1.6 * s, 0.2, Math.PI - 0.2); ctx.stroke(); return; }
    const big = e === 'wide' ? 1.35 : 1;
    ell(ctx, x, ey, 1.8 * s * big, 1.15 * s * big, '#f6f1ee');
    const iy = e === 'down' ? ey + 0.45 * s : ey;
    ell(ctx, x + 0.1 * s, iy, 0.95 * s * big, 0.95 * s * big, '#2b1a14');
    ell(ctx, x - 0.3 * s, iy - 0.35 * s, 0.3 * s, 0.3 * s, '#ffffff');
    if (e === 'down' || e === 'half') { ctx.fillStyle = p.skin; ctx.fillRect(x - 2 * s, ey - 1.6 * s, 4 * s, (e === 'half' ? 1.5 : 1.2) * s); ctx.fillStyle = p.skinD; ctx.fillRect(x - 2 * s, ey - 0.35 * s + (e === 'half' ? 0.25 : 0) * s, 4 * s, 0.35 * s); }
  };
  eye(-1); eye(1);
  ctx.strokeStyle = p.brow || p.hair; ctx.lineWidth = 0.7 * s; ctx.lineCap = 'round';
  [-1, 1].forEach(sx => { ctx.beginPath(); ctx.moveTo(cx + sx * 2 * s, y(32.6)); ctx.lineTo(cx + sx * 5.4 * s, y(32.2 + (e === 'wide' ? 0.6 : 0))); ctx.stroke(); });
  ell(ctx, X(0.7), y(26.4), 1.1 * s, 1.7 * s, 'rgba(120,60,40,0.22)');
  if (p.glasses) { ctx.strokeStyle = '#121216'; ctx.lineWidth = 0.75 * s; rr(ctx, X(-6.2), y(31.3), 5.2 * s, 3.6 * s, 1.2 * s); ctx.stroke(); rr(ctx, X(1), y(31.3), 5.2 * s, 3.6 * s, 1.2 * s); ctx.stroke(); ctx.beginPath(); ctx.moveTo(X(-1), y(29.8)); ctx.lineTo(X(1), y(29.8)); ctx.stroke(); }
  // mouth
  const m = o.mouth || 'closed', my = y(23.3), mc = '#7c2b35';
  ctx.lineWidth = 0.8 * s; ctx.strokeStyle = mc;
  if (m === 'closed') { ctx.beginPath(); ctx.moveTo(X(-2), my); ctx.quadraticCurveTo(cx, my + 0.4 * s, X(2), my); ctx.stroke(); }
  else if (m === 'smile') { ctx.beginPath(); ctx.moveTo(X(-2.6), my - 0.5 * s); ctx.quadraticCurveTo(cx, my + 1.8 * s, X(2.6), my - 0.5 * s); ctx.stroke(); }
  else if (m === 'open') ell(ctx, cx, my + 0.3 * s, 1.7 * s, 1.2 * s, '#4a1018');
  else if (m === 'chew') ell(ctx, cx, my, 2.4 * s, 0.7 * s, '#4a1018');
  else if (m === 'yawn') ell(ctx, cx, my + 0.4 * s, 1.6 * s, 2.4 * s, '#3a0c12');
  else if (m === 'grimace') { fillRR(ctx, X(-2.8), my - 0.9 * s, 5.6 * s, 1.8 * s, 0.6 * s, '#fbf5ef'); ctx.strokeStyle = mc; ctx.strokeRect(X(-2.8), my - 0.9 * s, 5.6 * s, 1.8 * s); }
  else if (m === 'tongue') { ctx.beginPath(); ctx.moveTo(X(-2), my); ctx.lineTo(X(2), my); ctx.stroke(); ell(ctx, X(0.6), my + 0.9 * s, 1 * s, 0.8 * s, '#e0607a'); }
  // screen light on the face
  ctx.save(); ctx.globalCompositeOperation = 'soft-light';
  ell(ctx, cx, y(28), 9 * s, 11 * s, 'rgba(120,160,255,0.35)'); ctx.restore();
}

/* backgrounds of each person's room (soft, out of focus) */
function roomBg(ctx, kind, x, y, w, h, f) {
  const bokeh = (bx, by, r, col) => { ctx.fillStyle = rad(ctx, bx, by, 0, bx, by, r, [[0, col], [1, 'rgba(0,0,0,0)']]); ctx.fillRect(bx - r, by - r, r * 2, r * 2); };
  switch (kind) {
    case 'office':
      ctx.fillStyle = lin(ctx, x, y, x, y + h, [[0, '#24357f'], [1, '#0b1030']]); ctx.fillRect(x, y, w, h);
      for (let i = 0; i < 7; i++) { ctx.fillStyle = ['rgba(255,80,90,.35)', 'rgba(255,210,60,.3)', 'rgba(240,240,255,.25)', 'rgba(120,255,160,.25)'][i % 4]; ctx.fillRect(x + 4 + i * 4, y + 8 + (i % 2), 3, 12); ctx.fillRect(x + w - 30 + i * 4, y + 8, 3, 11 - (i % 3)); }
      ctx.fillStyle = 'rgba(0,0,0,.35)'; ctx.fillRect(x, y + 21, w, 2);
      bokeh(x + w * 0.8, y + h * 0.3, 14, 'rgba(255,220,150,.35)'); break;
    case 'pink':
      ctx.fillStyle = lin(ctx, x, y, x + w, y + h, [[0, '#c0185f'], [1, '#2c0618']]); ctx.fillRect(x, y, w, h);
      fillRR(ctx, x + 6, y + 6, 16, 22, 1, 'rgba(255,255,255,.28)'); fillRR(ctx, x + 9, y + 10, 10, 10, 1, 'rgba(10,10,20,.4)');
      bokeh(x + w - 10, y + 10, 16, 'rgba(255,170,210,.35)'); break;
    case 'car': {
      ctx.fillStyle = lin(ctx, x, y, x, y + h, [[0, '#2a2e3a'], [1, '#0b0c11']]); ctx.fillRect(x, y, w, h);
      const wx = x + w * 0.58, ww = w * 0.4;
      fillRR(ctx, wx, y + 4, ww, h * 0.45, 4, lin(ctx, wx, y, wx, y + h * 0.5, [[0, '#9fe8ff'], [1, '#3fa9d6']]));
      ctx.save(); rr(ctx, wx, y + 4, ww, h * 0.45, 4); ctx.clip();
      for (let k = 0; k < 4; k++) { const tx = wx + ((k * 11 - f * 1.2) % ww + ww) % ww; ctx.fillStyle = 'rgba(20,70,50,.7)'; ctx.fillRect(tx, y + h * 0.22, 5, h * 0.3); }
      ctx.restore(); break;
    }
    case 'kitchen':
      ctx.fillStyle = lin(ctx, x, y, x, y + h, [[0, '#b08a12'], [1, '#2a2004']]); ctx.fillRect(x, y, w, h);
      ctx.fillStyle = 'rgba(255,240,180,.18)'; for (let k = 6; k < w; k += 12) ctx.fillRect(x + k, y, 1, h * 0.6);
      bokeh(x + 12, y + 10, 14, 'rgba(255,250,210,.4)'); break;
    case 'green':
      ctx.fillStyle = lin(ctx, x, y, x + w, y + h, [[0, '#0d7a4f'], [1, '#03150d']]); ctx.fillRect(x, y, w, h);
      for (let k = 0; k < 6; k++) ell(ctx, x + w - 12 + Math.cos(k) * 6, y + 14 + Math.sin(k * 2) * 6, 4, 2, 'rgba(60,200,120,.35)', k);
      fillRR(ctx, x + 5, y + 5, 12, 16, 1, 'rgba(255,60,140,.3)'); break;
    case 'purple':
      ctx.fillStyle = lin(ctx, x, y, x + w, y + h, [[0, '#4b22a8'], [1, '#120728']]); ctx.fillRect(x, y, w, h);
      bokeh(x + 12, y + 12, 18, 'rgba(255,190,120,.45)'); bokeh(x + w - 8, y + 8, 10, 'rgba(255,80,160,.3)'); break;
  }
}

/* =========================================================
   DESK + OBJECTS
   ========================================================= */
function deskBg(g, h) {
  g.fillStyle = lin(g, 0, 0, 0, h, [[0, '#3b2517'], [1, '#140b06']]); g.fillRect(0, 0, SW, h);
  for (let i = 0; i < 70; i++) {
    const yy = (i * 2.9) % h, a = 0.05 + hash(i, 3) * 0.08;
    g.strokeStyle = `rgba(${hash(i, 1) > 0.5 ? '255,200,150' : '0,0,0'},${a})`; g.lineWidth = 0.4 + hash(i, 2) * 0.8;
    g.beginPath(); g.moveTo(0, yy); for (let x = 0; x <= SW; x += 16) g.lineTo(x, yy + Math.sin(x * 0.03 + i) * 1.6); g.stroke();
  }
  g.fillStyle = rad(g, 40, 40, 5, 40, 60, 180, [[0, 'rgba(255,190,120,0.28)'], [1, 'rgba(0,0,0,0)']]); g.fillRect(0, 0, SW, h);
}
function laptopEdge(ctx) {
  ctx.fillStyle = rad(ctx, SW / 2, -10, 10, SW / 2, 10, 150, [[0, 'rgba(90,130,255,0.45)'], [1, 'rgba(0,0,0,0)']]); ctx.fillRect(0, 0, SW, 100);
  ctx.fillStyle = lin(ctx, 0, 0, 0, 22, [[0, '#2b2e38'], [0.7, '#5a5f6e'], [1, '#1b1d24']]); rr(ctx, -6, -14, SW + 12, 34, 10); ctx.fill();
  ctx.fillStyle = 'rgba(0,0,0,0.5)'; for (let i = 0; i < 15; i++) fillRR(ctx, 14 + i * 15.5, 2, 12, 7, 1.5, 'rgba(10,10,14,0.85)');
  ctx.fillStyle = 'rgba(0,0,0,0.45)'; ctx.fillRect(0, 20, SW, 3);
}
function shadow(ctx, cx, cy, rx, ry, a = 0.5) { ctx.fillStyle = rad(ctx, cx, cy, 0, cx, cy, rx, [[0, `rgba(0,0,0,${a})`], [1, 'rgba(0,0,0,0)']]); ctx.save(); ctx.translate(cx, cy); ctx.scale(1, ry / rx); ctx.translate(-cx, -cy); ctx.fillRect(cx - rx, cy - rx, rx * 2, rx * 2); ctx.restore(); }

function polishBottle(ctx, cx, by, s, pol) {
  const [pc, pl, pd] = pol;
  shadow(ctx, cx + 6 * s, by, 22 * s, 6 * s, 0.6);
  rr(ctx, cx - 14 * s, by - 32 * s, 28 * s, 32 * s, 6 * s);
  ctx.fillStyle = lin(ctx, cx - 14 * s, 0, cx + 14 * s, 0, [[0, pd], [0.25, pc], [0.45, pl], [0.65, pc], [1, pd]]); ctx.fill();
  fillRR(ctx, cx - 14 * s, by - 7 * s, 28 * s, 7 * s, [0, 0, 6 * s, 6 * s], 'rgba(255,255,255,0.14)');
  fillRR(ctx, cx - 9 * s, by - 29 * s, 3 * s, 22 * s, 1.5 * s, 'rgba(255,255,255,0.55)');
  fillRR(ctx, cx + 7 * s, by - 28 * s, 1.5 * s, 18 * s, 1 * s, 'rgba(255,255,255,0.22)');
  fillRR(ctx, cx - 7 * s, by - 20 * s, 14 * s, 9 * s, 1 * s, 'rgba(255,255,255,0.85)');
  txt(ctx, 'Nº 17', cx, by - 13.5 * s, { size: 4.5 * s, color: pd, align: 'center' });
  ctx.fillStyle = lin(ctx, cx - 5 * s, 0, cx + 5 * s, 0, [[0, '#9aa0ad'], [0.5, '#f0f2f6'], [1, '#7a808c']]); ctx.fillRect(cx - 5 * s, by - 36 * s, 10 * s, 4 * s);
  rr(ctx, cx - 6.5 * s, by - 64 * s, 13 * s, 29 * s, 2.5 * s);
  ctx.fillStyle = lin(ctx, cx - 7 * s, 0, cx + 7 * s, 0, [[0, '#050506'], [0.35, '#3a3c44'], [0.5, '#16171c'], [1, '#020203']]); ctx.fill();
}

function bocadillo(ctx, cx, cy, s, bites, big) {
  const L = 100 * s, Hh = 26 * s, x0 = cx - L / 2, y0 = cy - Hh / 2;
  if (!big) { ctx.save(); ctx.translate(cx, cy + 10 * s); ctx.rotate(-0.12); fillRR(ctx, -62 * s, -18 * s, 124 * s, 36 * s, 2, 'rgba(240,232,212,0.92)'); ctx.strokeStyle = 'rgba(0,0,0,0.08)'; ctx.lineWidth = 0.6; for (let i = -50; i < 60; i += 14) { ctx.beginPath(); ctx.moveTo(i * s, -18 * s); ctx.lineTo(i * s + 6 * s, 18 * s); ctx.stroke(); } ctx.restore(); }
  shadow(ctx, cx + 4 * s, cy + Hh * 0.55, L * 0.55, 7 * s, 0.6);
  // bottom half of the bread
  rr(ctx, x0, cy - 1 * s, L, Hh / 2 + 1 * s, [2 * s, 2 * s, Hh / 2, Hh / 2]);
  ctx.fillStyle = lin(ctx, 0, cy, 0, cy + Hh / 2, [[0, '#d7954b'], [1, '#6b3a12']]); ctx.fill();
  // filling: jamón
  ctx.beginPath(); ctx.moveTo(x0 + 3 * s, cy);
  for (let x = 0; x <= L - 6 * s; x += 4 * s) ctx.lineTo(x0 + 3 * s + x, cy + 2.2 * s + Math.sin(x / s * 0.45) * 1.6 * s);
  ctx.lineTo(x0 + L - 3 * s, cy - 2 * s); ctx.lineTo(x0 + 3 * s, cy - 2 * s); ctx.closePath();
  ctx.fillStyle = lin(ctx, 0, cy - 2 * s, 0, cy + 4 * s, [[0, '#c0394a'], [1, '#7a1424']]); ctx.fill();
  ctx.strokeStyle = 'rgba(255,225,215,0.75)'; ctx.lineWidth = 0.7 * s; ctx.beginPath();
  for (let x = 0; x <= L - 8 * s; x += 4 * s) ctx.lineTo(x0 + 4 * s + x, cy + 0.6 * s + Math.sin(x / s * 0.45 + 1) * 1.2 * s); ctx.stroke();
  // top crust
  rr(ctx, x0, y0, L, Hh / 2 + 1 * s, [Hh / 2, Hh / 2, 2 * s, 2 * s]);
  ctx.fillStyle = lin(ctx, 0, y0, 0, cy, [[0, '#f6cf8a'], [0.45, '#d98d3a'], [1, '#a65d1e']]); ctx.fill();
  // scoring
  for (let i = 0; i < 5; i++) {
    const sx = x0 + L * (0.14 + i * 0.17);
    ctx.save(); ctx.translate(sx, y0 + Hh * 0.22); ctx.rotate(-0.5);
    fillRR(ctx, -7 * s, -1.6 * s, 14 * s, 3.2 * s, 1.6 * s, 'rgba(250,226,170,0.9)');
    fillRR(ctx, -7 * s, 0.6 * s, 14 * s, 1 * s, 0.5 * s, 'rgba(120,60,20,0.35)');
    ctx.restore();
  }
  ell(ctx, x0 + L * 0.3, y0 + 3 * s, L * 0.25, 1.6 * s, 'rgba(255,245,220,0.35)');
  // flour dust
  for (let i = 0; i < 40; i++) ell(ctx, x0 + hash(i, 7) * L, y0 + 2 * s + hash(i, 9) * Hh * 0.35, 0.35 * s, 0.35 * s, 'rgba(255,250,235,0.55)');
  // bites (where crumb was pinched out)
  bites.forEach(b => {
    const bx = x0 + b.u * L, byy = y0 + b.v * Hh;
    ell(ctx, bx, byy, b.r * s, b.r * 0.75 * s, '#b06a2a');
    ell(ctx, bx + 0.3 * s, byy + 0.4 * s, b.r * 0.82 * s, b.r * 0.6 * s, '#f1e0b5');
    for (let k = 0; k < 6; k++) ell(ctx, bx + (hash(k, b.r * 10 | 0) - 0.5) * b.r * 1.2 * s, byy + (hash(k + 3, 2) - 0.5) * b.r * 0.8 * s, 0.5 * s, 0.5 * s, 'rgba(200,160,90,0.8)');
  });
}

function mailer(ctx, cx, cy, s, p, open, labelSeed = 0) {
  const w = 150 * s, h = 100 * s, x0 = cx - w / 2, y0 = cy - h / 2;
  const stripY = y0 + 16 * s, tearX = x0 + w * p;
  shadow(ctx, cx + 6 * s, cy + h * 0.52, w * 0.56, 9 * s, 0.65);
  ctx.save();
  rr(ctx, x0, y0, w, h, 7 * s); ctx.clip();
  // body
  ctx.fillStyle = lin(ctx, x0, y0, x0 + w, y0 + h, [[0, '#ff6aa9'], [0.45, '#ff2e88'], [1, '#9d0e4b']]); ctx.fillRect(x0, y0, w, h);
  // plastic sheen
  ctx.globalCompositeOperation = 'screen';
  [[0.15, 14], [0.42, 6], [0.7, 18]].forEach(([u, ww]) => { ctx.save(); ctx.translate(x0 + w * u, y0); ctx.rotate(0.5); ctx.fillStyle = lin(ctx, 0, 0, ww * s, 0, [[0, 'rgba(255,255,255,0)'], [0.5, 'rgba(255,255,255,0.28)'], [1, 'rgba(255,255,255,0)']]); ctx.fillRect(0, -10 * s, ww * s, h * 1.6); ctx.restore(); });
  ctx.globalCompositeOperation = 'source-over';
  // wrinkles
  ctx.strokeStyle = 'rgba(80,0,30,0.25)'; ctx.lineWidth = 0.8 * s;
  [[0.1, 0.7, 0.35, 0.9], [0.55, 0.85, 0.8, 0.7], [0.2, 0.4, 0.3, 0.55]].forEach(([a, b, c, d]) => { ctx.beginPath(); ctx.moveTo(x0 + a * w, y0 + b * h); ctx.quadraticCurveTo(x0 + (a + c) / 2 * w, y0 + (b + d) / 2 * h - 4 * s, x0 + c * w, y0 + d * h); ctx.stroke(); });
  // label
  const lx = x0 + w * 0.5, ly = y0 + h * 0.4, lw = w * 0.4, lh = h * 0.46;
  ctx.save(); ctx.translate(lx + lw / 2, ly + lh / 2); ctx.rotate(-0.03);
  fillRR(ctx, -lw / 2, -lh / 2, lw, lh, 1.5 * s, '#fbfbfd');
  ctx.fillStyle = '#9aa0b4'; [0.12, 0.24, 0.36].forEach((v, i) => ctx.fillRect(-lw / 2 + 4 * s, -lh / 2 + v * lh, lw * (0.7 - i * 0.12), 1.4 * s));
  ctx.fillStyle = '#111'; for (let i = 0; i < 26; i++) { const bw = hash(i, labelSeed) > 0.6 ? 1.6 : 0.8; ctx.fillRect(-lw / 2 + 4 * s + i * 1.95 * s, lh * 0.04, bw * s, lh * 0.34); }
  ctx.restore();
  // adhesive strip + perforation
  ctx.fillStyle = 'rgba(255,255,255,0.18)'; ctx.fillRect(x0, y0, w, stripY - y0);
  ctx.fillStyle = 'rgba(255,220,235,0.9)'; for (let x = x0 + 3 * s; x < x0 + w; x += 5 * s) if (x > tearX || !p) ctx.fillRect(x, stripY, 2.5 * s, 1 * s);
  // torn part
  if (open || p > 0) {
    const tx = open ? x0 + w : tearX;
    ctx.fillStyle = '#2a0614'; ctx.fillRect(x0, y0, tx - x0, stripY - y0 + 2 * s);
    ctx.fillStyle = lin(ctx, 0, stripY - 4 * s, 0, stripY + 3 * s, [[0, '#3a0a1f'], [1, '#12030a']]);
    ctx.beginPath(); ctx.moveTo(x0, stripY + 2 * s);
    for (let x = x0; x <= tx; x += 3 * s) ctx.lineTo(x, stripY + 1 * s + (hash(x | 0, 5) - 0.5) * 2.4 * s);
    ctx.lineTo(tx, stripY - 6 * s); ctx.lineTo(x0, stripY - 6 * s); ctx.fill();
  }
  ctx.restore();
  // torn strip curling up
  if (!open && p > 0.02) {
    ctx.save(); ctx.translate(tearX, stripY);
    ctx.fillStyle = lin(ctx, 0, -16 * s, 0, 0, [[0, '#ffd1e6'], [1, '#ff5d9e']]);
    ctx.beginPath(); ctx.moveTo(0, 0); ctx.quadraticCurveTo(-6 * s, -12 * s, -16 * s * Math.min(1, p * 4), -18 * s); ctx.lineTo(-20 * s * Math.min(1, p * 4), -14 * s); ctx.quadraticCurveTo(-8 * s, -8 * s, -3 * s, 2 * s); ctx.fill();
    ctx.restore();
  }
}

/* ---------- items that come out of the parcels ---------- */
function item(ctx, it, cx, by, s) {
  shadow(ctx, cx, by, 26 * s, 4 * s, 0.55);
  const Y = v => by - v * s, X = v => cx + v * s;
  switch (it.k) {
    case 'cloth': {
      ctx.beginPath();
      ctx.moveTo(X(-7), Y(30)); ctx.quadraticCurveTo(cx, Y(26), X(7), Y(30));
      ctx.lineTo(X(20), Y(24)); ctx.lineTo(X(15), Y(15)); ctx.lineTo(X(11), Y(18)); ctx.lineTo(X(12), Y(1));
      ctx.lineTo(X(-12), Y(1)); ctx.lineTo(X(-11), Y(18)); ctx.lineTo(X(-15), Y(15)); ctx.lineTo(X(-20), Y(24)); ctx.closePath();
      ctx.fillStyle = lin(ctx, X(-20), 0, X(20), 0, [[0, it.d], [0.35, it.c], [0.6, it.c], [1, it.d]]); ctx.fill();
      ctx.strokeStyle = 'rgba(0,0,0,0.25)'; ctx.lineWidth = 0.7 * s;
      if (it.knit) for (let x = -10; x <= 10; x += 2.2) { ctx.beginPath(); ctx.moveTo(X(x), Y(26)); ctx.lineTo(X(x), Y(2)); ctx.stroke(); }
      ctx.beginPath(); ctx.moveTo(X(-4), Y(20)); ctx.quadraticCurveTo(X(0), Y(12), X(-2), Y(4)); ctx.stroke();
      if (it.stain) { ell(ctx, X(4), Y(12), 3.2 * s, 2.4 * s, 'rgba(90,55,20,0.85)'); ell(ctx, X(6), Y(9), 1.2 * s, 1 * s, 'rgba(90,55,20,0.8)'); }
      if (it.zip) { ctx.strokeStyle = '#d9d9e0'; ctx.lineWidth = 1 * s; ctx.beginPath(); ctx.moveTo(cx, Y(28)); ctx.lineTo(cx, Y(1)); ctx.stroke(); }
      break;
    }
    case 'duck': {
      ctx.fillStyle = rad(ctx, X(0), Y(16), 2, X(0), Y(14), 40 * s, [[0, 'rgba(255,220,120,0.45)'], [1, 'rgba(255,220,120,0)']]); ctx.fillRect(X(-40), Y(50), 80 * s, 50 * s);
      ctx.beginPath(); ctx.ellipse(X(-2), Y(9), 15 * s, 9 * s, 0, 0, Math.PI * 2); ctx.fillStyle = rad(ctx, X(-6), Y(13), 1, X(-2), Y(9), 16 * s, [[0, '#fff3b0'], [0.6, '#ffd21f'], [1, '#c79400']]); ctx.fill();
      ctx.beginPath(); ctx.ellipse(X(9), Y(21), 7 * s, 7 * s, 0, 0, Math.PI * 2); ctx.fillStyle = rad(ctx, X(7), Y(24), 1, X(9), Y(21), 8 * s, [[0, '#fff3b0'], [0.6, '#ffd21f'], [1, '#c79400']]); ctx.fill();
      ctx.fillStyle = '#ff7a1a'; ctx.beginPath(); ctx.moveTo(X(15), Y(22)); ctx.lineTo(X(22), Y(20)); ctx.lineTo(X(15), Y(18)); ctx.fill();
      ell(ctx, X(11), Y(23), 1 * s, 1 * s, '#1a1a1a');
      ctx.strokeStyle = '#222'; ctx.lineWidth = 0.8 * s; ctx.beginPath(); ctx.moveTo(X(-16), Y(6)); ctx.quadraticCurveTo(X(-26), Y(0), X(-30), Y(2)); ctx.stroke();
      break;
    }
    case 'sock':
      ctx.beginPath(); ctx.moveTo(X(-6), Y(32)); ctx.lineTo(X(5), Y(32)); ctx.lineTo(X(5), Y(12)); ctx.quadraticCurveTo(X(18), Y(10), X(18), Y(4)); ctx.quadraticCurveTo(X(18), Y(0), X(8), Y(0)); ctx.lineTo(X(-2), Y(0)); ctx.quadraticCurveTo(X(-6), Y(1), X(-6), Y(8)); ctx.closePath();
      ctx.fillStyle = lin(ctx, X(-6), 0, X(18), 0, [[0, '#c9ccd6'], [0.3, '#ffffff'], [1, '#b9bcc8']]); ctx.fill();
      ctx.fillStyle = '#ff3045'; ctx.fillRect(X(-6), Y(31), 11 * s, 2.5 * s); ctx.fillRect(X(-6), Y(27), 11 * s, 2.5 * s);
      break;
    case 'purse':
      ctx.strokeStyle = '#3c220f'; ctx.lineWidth = 2 * s; ctx.beginPath(); ctx.arc(cx, Y(20), 8 * s, Math.PI, 0); ctx.stroke();
      rr(ctx, X(-16), Y(21), 32 * s, 21 * s, 4 * s); ctx.fillStyle = lin(ctx, X(-16), 0, X(16), 0, [[0, '#5a3518'], [0.4, '#9a6534'], [1, '#4a2a12']]); ctx.fill();
      ctx.fillStyle = 'rgba(240,210,150,0.35)'; for (let i = 0; i < 5; i++) for (let j = 0; j < 3; j++) ell(ctx, X(-12 + i * 6), Y(17 - j * 6), 1.3 * s, 1.3 * s, 'rgba(240,210,150,0.35)');
      fillRR(ctx, X(-3), Y(19), 6 * s, 4 * s, 1 * s, '#ffd21f');
      break;
    case 'note':
      ctx.save(); ctx.translate(cx, Y(14)); ctx.rotate(-0.08);
      fillRR(ctx, -18 * s, -13 * s, 36 * s, 26 * s, 1 * s, '#fffdf4');
      ctx.strokeStyle = 'rgba(40,40,90,0.75)'; ctx.lineWidth = 0.8 * s;
      for (let l = 0; l < 3; l++) { ctx.beginPath(); ctx.moveTo(-13 * s, (-6 + l * 6) * s); for (let x = 0; x < (l === 2 ? 14 : 24); x += 2) ctx.lineTo((-13 + x) * s, (-6 + l * 6 + Math.sin(x * 1.3 + l) * 1.1) * s); ctx.stroke(); }
      ell(ctx, 10 * s, 6 * s, 2.4 * s, 2.2 * s, '#ff2e88');
      ctx.restore();
      break;
    case 'pack':
      mailer(ctx, cx, Y(14), s * 0.28 * (G ? G.pack.size : 1) / 0.7 * 0.7, 0, false, 3);
      break;
  }
}

/* =========================================================
   HAND (nails)
   ========================================================= */
const FINGERS = [
  { x: 66, y: 44, w: 27, h: 110 }, { x: 98, y: 28, w: 27, h: 126 },
  { x: 130, y: 34, w: 26, h: 120 }, { x: 161, y: 60, w: 22, h: 96 },
];
const THUMB = { cx: 50, cy: 132, ang: -0.95, w: 28, h: 74 };
function nailRects() {
  const n = FINGERS.map(f => ({ x: f.x + 4, y: f.y + 4, w: f.w - 8, h: 22 }));
  return [{ thumb: true, x: 0, y: -THUMB.h / 2 + 3, w: THUMB.w - 8, h: 20 }].concat(n);
}
const NAILS = nailRects();
function nailPath(ctx, n) {
  if (n.thumb) { ctx.save(); ctx.translate(THUMB.cx, THUMB.cy); ctx.rotate(THUMB.ang); rr(ctx, -n.w / 2, n.y, n.w, n.h, [n.w / 2, n.w / 2, 4, 4]); ctx.restore(); }
  else rr(ctx, n.x, n.y, n.w, n.h, [n.w / 2, n.w / 2, 4, 4]);
}
function finger(ctx, x, y, w, h) {
  rr(ctx, x, y, w, h, w / 2);
  ctx.fillStyle = lin(ctx, x, 0, x + w, 0, [[0, '#b8714b'], [0.18, '#f2b58f'], [0.45, '#e9a47c'], [0.85, '#c27954'], [1, '#8c4c33']]); ctx.fill();
  ctx.strokeStyle = 'rgba(110,50,30,0.35)'; ctx.lineWidth = 0.8;
  [0.44, 0.47, 0.7].forEach(v => { ctx.beginPath(); ctx.moveTo(x + w * 0.25, y + h * v); ctx.quadraticCurveTo(x + w / 2, y + h * v + 2, x + w * 0.75, y + h * v); ctx.stroke(); });
}
function drawHandR(ctx) {
  shadow(ctx, 132, 150, 110, 40, 0.55);
  // palm / back of hand
  rr(ctx, 58, 118, 132, 100, 34);
  ctx.fillStyle = lin(ctx, 58, 0, 190, 0, [[0, '#c27954'], [0.25, '#f0b28c'], [0.6, '#e5a078'], [1, '#9a5638']]); ctx.fill();
  // tendons
  ctx.strokeStyle = 'rgba(255,220,190,0.25)'; ctx.lineWidth = 2;
  [80, 111, 142, 170].forEach((x, i) => { ctx.beginPath(); ctx.moveTo(x, 150); ctx.quadraticCurveTo(x + 4, 175, x + 8 - i * 3, 200); ctx.stroke(); });
  // thumb
  ctx.save(); ctx.translate(THUMB.cx, THUMB.cy); ctx.rotate(THUMB.ang); finger(ctx, -THUMB.w / 2, -THUMB.h / 2, THUMB.w, THUMB.h + 20); ctx.restore();
  FINGERS.forEach(f => finger(ctx, f.x, f.y, f.w, f.h + 30));
  // nails
  NAILS.forEach(n => {
    nailPath(ctx, n);
    ctx.fillStyle = n.thumb ? '#f3c4b6' : lin(ctx, 0, n.y, 0, n.y + n.h, [[0, '#fbe6de'], [0.18, '#f6d2c6'], [1, '#dc9e8c']]); ctx.fill();
    ctx.strokeStyle = 'rgba(140,70,55,0.45)'; ctx.lineWidth = 0.8; ctx.stroke();
  });
}

/* =========================================================
   FINGERTIPS + BREAD BALL
   ========================================================= */
function fingertip(ctx, ax, ay, tx, ty, r) {
  const a = Math.atan2(ty - ay, tx - ax), len = Math.hypot(tx - ax, ty - ay);
  ctx.save(); ctx.translate(ax, ay); ctx.rotate(a);
  ctx.shadowColor = 'rgba(0,0,0,0.45)'; ctx.shadowBlur = 8; ctx.shadowOffsetY = 4;
  rr(ctx, -10, -r, len + r, r * 2, r);
  ctx.fillStyle = lin(ctx, 0, -r, 0, r, [[0, '#f6c4a0'], [0.35, '#eaa57d'], [0.8, '#c27954'], [1, '#8c4c33']]); ctx.fill();
  ctx.shadowColor = 'transparent';
  rr(ctx, len - r * 0.95, -r * 0.62, r * 1.2, r * 1.24, [r * 0.3, r * 0.62, r * 0.62, r * 0.3]);
  ctx.fillStyle = lin(ctx, 0, -r, 0, r, [[0, '#fde9e1'], [0.5, '#f1c5b7'], [1, '#d39686']]); ctx.fill();
  ell(ctx, len - r * 0.5, -r * 0.3, r * 0.35, r * 0.15, 'rgba(255,255,255,0.7)');
  ctx.strokeStyle = 'rgba(110,50,30,0.3)'; ctx.lineWidth = 0.8;
  ctx.beginPath(); ctx.moveTo(len * 0.55, -r * 0.6); ctx.quadraticCurveTo(len * 0.58, 0, len * 0.55, r * 0.6); ctx.stroke();
  ctx.restore();
}
function breadBall(ctx, cx, cy, r, round, ang, seed) {
  if (r < 1) return;
  shadow(ctx, cx + r * 0.3, cy + r * 0.95, r * 1.2, r * 0.35, 0.55);
  ctx.beginPath();
  const N = 40;
  for (let i = 0; i <= N; i++) {
    const a = i / N * Math.PI * 2;
    const n = Math.sin(a * 3 + seed[0] + ang) * 0.5 + Math.sin(a * 5 + seed[1] - ang * 0.7) * 0.35 + Math.sin(a * 2 + seed[2]) * 0.3;
    const rr2 = r * (1 + (1 - round) * 0.32 * n);
    const x = cx + Math.cos(a) * rr2, y = cy + Math.sin(a) * rr2;
    i ? ctx.lineTo(x, y) : ctx.moveTo(x, y);
  }
  ctx.closePath();
  ctx.fillStyle = rad(ctx, cx - r * 0.4, cy - r * 0.45, r * 0.1, cx, cy, r * 1.25, [[0, '#fff6dc'], [0.45, '#f0d9a6'], [0.85, '#c9a66a'], [1, '#8f6a3c']]); ctx.fill();
  ctx.save(); ctx.clip();
  for (let i = 0; i < 26; i++) {
    const a = hash(i, 1) * Math.PI * 2 + ang, d = Math.sqrt(hash(i, 2)) * r;
    const px = cx + Math.cos(a) * d, py = cy + Math.sin(a) * d * 0.95;
    ell(ctx, px, py, r * 0.08 * (1.3 - round), r * 0.06 * (1.3 - round), `rgba(${hash(i, 3) > 0.5 ? '150,110,60' : '255,245,220'},${0.55 - round * 0.35})`);
  }
  ctx.restore();
  if (round > 0.8) ell(ctx, cx - r * 0.38, cy - r * 0.42, r * 0.22, r * 0.14, `rgba(255,255,255,${(round - 0.8) * 3})`, -0.6);
}
