/* =========================================================
   CÁMARA ENCENDIDA — Sofía Escarda
   Top screen: the video call. Bottom screen: your desk (touch),
   drawn from Sofía's ink illustrations. Black & white; red = alarm.
   ========================================================= */
const MEETING_SECONDS = 240;
Object.assign(C, { pink: '#ffffff', pinkL: '#ffffff', lime: '#ffffff', yellow: '#ffffff', cyan: '#ffffff', green: '#ffffff', orange: '#ffffff' });
const INK = '#111111', PAPER = '#f6f6f3';

const PEOPLE = [
  { name: 'Jefe',  room: 'office',  skin: '#e6ad86', skinL: '#f7cdaa', skinD: '#b97b57', hair: '#b9bcc8', hairL: '#e2e4ec', style: 'bald', glasses: true, shirt: '#e9ebf2', shirtL: '#ffffff', shirtD: '#9a9eb0', tie: '#d61f35', brow: '#8a8c96' },
  { name: 'Marta', room: 'pink',    skin: '#d39066', skinL: '#eab08a', skinD: '#9e6140', hair: '#1a0f0b', hairL: '#4a2c20', style: 'long', shirt: '#1c1c24', shirtL: '#33343f', shirtD: '#09090c' },
  { name: 'Dani',  room: 'car',     skin: '#a96a45', skinL: '#c98a63', skinD: '#784526', hair: '#0e0e0e', hairL: '#2e2e2e', style: 'short', shirt: '#b9f000', shirtL: '#dcff5a', shirtD: '#6f9400', belt: true },
  { name: 'Lucía', room: 'kitchen', skin: '#f0c6a4', skinL: '#ffe0c8', skinD: '#c99673', hair: '#e9ad2c', hairL: '#ffd979', hairD: '#a8740f', style: 'bob', shirt: '#2f5bff', shirtL: '#5f83ff', shirtD: '#1a37b0' },
  { name: 'Borja', room: 'green',   skin: '#dfa47a', skinL: '#f4c39d', skinD: '#ac7350', hair: '#5a3920', hairL: '#7d5433', style: 'beanie', hat: '#ff7a1a', hatD: '#c4570c', beard: true, shirt: '#2a2d39', shirtL: '#3c4050', shirtD: '#121319' },
  { name: 'Tú',    room: 'purple',  skin: '#e9a47c', skinL: '#f8cba8', skinD: '#b8714b', hair: '#2a1712', hairL: '#55331f', style: 'mid', shirt: '#ff2e88', shirtL: '#ff6aa9', shirtD: '#a3104f' },
];
const NAME_COL = ['#ffffff', '#ffffff', '#ffffff', '#ffffff', '#ffffff', '#ffffff'];
const TILES = [[4, 16], [88, 16], [172, 16], [4, 75], [88, 75], [172, 75]], TW = 80, TH_ = 56;

/* ---------- guion ---------- */
const SCRIPT = [
  { s: 0, t: 'Bueno, ¿estamos todos?' },
  { s: 0, t: 'Esperamos un minuto a que entre la gente.' },
  { s: 2, t: 'Hola, ¿me oís? Voy en el coche.' },
  { s: 0, t: 'Te oímos, Dani. Más o menos.' },
  { s: 1, t: '(Se le mueve la boca)' },
  { s: 0, t: 'Marta, estás en silencio.' },
  { s: 3, t: 'Perdón, estoy comiendo.', loud: true, ev: 'eat' },
  { s: 0, t: 'Os comparto pantalla.', ev: 'shareOn' },
  { s: 0, t: '¿Se ve mi pantalla?' },
  { s: 2, t: 'Se ve un Excel.' },
  { s: 0, t: 'Es el Excel.' },
  { s: 0, t: 'Si vais a la pestaña 14...' },
  { s: 4, t: 'Perdón, se me ha subido el gato.', loud: true, ev: 'cat' },
  { s: 0, t: 'Como dijimos en la sync de la sync...' },
  { s: 2, t: 'Os dejo, entro en un túnel.', ev: 'tunnelOn' },
  { s: 3, t: 'Yo lo veo. Pero no lo veo.' },
  { s: 0, t: 'Dejo de compartir.', ev: 'shareOff' },
  { s: 0, t: '¿Lo aparcamos o lo accionamos?' },
  { s: 4, t: 'Accionémoslo en otra reunión.' },
  { s: -1, t: 'Marta, sigues en silencio.', loud: true },
  { s: 2, t: '¡Piiiiiii! Perdón, un taxi.', loud: true, ev: 'tunnelOff' },
  { s: 2, t: 'He vuelto. ¿Qué me he perdido?' },
  { s: 0, t: 'Nada. Todo.' },
  { s: 3, t: 'Le falta un poco de alma.' },
  { s: 0, t: 'El alma va en la fase dos.' },
  { s: 4, t: 'El gato dice que no.', loud: true, ev: 'cat' },
  { s: 0, t: 'Os vuelvo a compartir.', ev: 'shareOn' },
  { s: 0, t: 'Es el mismo Excel, pero en azul.' },
  { s: 3, t: 'Me gustaba más el otro azul.' },
  { s: 0, t: 'Dejo de compartir.', ev: 'shareOff' },
  { s: 1, t: '¿Me oís ahora?', ev: 'martaOn' },
  { s: -1, t: '¡Sí!', loud: true },
  { s: 0, t: '¡Por fin! ¿Qué ibas a decir?' },
  { s: 1, t: 'Nada, ya lo has dicho tú.' },
  { s: 0, t: 'Perfecto. Seguimos por correo.' },
  { s: 0, t: 'Aunque, ya que estamos...' },
  { s: 2, t: 'No, tú.', loud: true },
  { s: 0, t: 'No, tú, tú.', loud: true },
  { s: 0, t: 'Lo dejo para la semana que viene.' },
];
const FILLER = [
  { s: 0, t: '¿Alguien tiene algo más?' }, { s: 3, t: '(Sigue comiendo)', loud: true },
  { s: 0, t: '¿Seguís ahí?' }, { s: 4, t: 'Yo tengo otra a y media.' }, { s: 0, t: 'Vale. Vale, vale, vale.' },
];
const CALLS = ['¿Tú qué opinas?', '¿Verdad que sí?', '¿Te parece bien?', '¿Lo ves tú también?', '¿Me sigues?', '¿Estás de acuerdo?', '¿Tú cómo lo ves?'];
const YES = ['Sí, sí, totalmente.', 'Clarísimo.', 'Lo iba a decir yo.', 'Sí. Eso. Exacto.', 'Buen punto, sí.'];
const MSG = {
  sus:  { title: 'Te han pillado',    sub: '"¿Qué estás haciendo?"' },
  bore: { title: 'Te has dormido',    sub: '"¿Hola? ¿Sigues ahí?"' },
  call: { title: 'Ni caso',           sub: '"¿Hola? ¿Te he perdido?"' },
  mute: { title: 'Estás en silencio', sub: '"No se te oye nada"' },
};
const ITEMS = [
  { t: 'Bolso de imitación', s: 'de otra imitación.', k: 'purse' },
  { t: 'Un jersey de lana', s: 'talla 2 años.', k: 'cloth', knit: true, small: true },
  { t: 'Lo que pediste', s: 'pero en marrón.', k: 'cloth', dark: true },
  { t: 'Una lámpara', s: 'con forma de pato.', k: 'duck' },
  { t: 'Un solo calcetín', s: '"El otro se perdió."', k: 'sock' },
  { t: 'Chaqueta vintage', s: 'huele a abuela.', k: 'cloth', zip: true, dark: true },
  { t: 'Vestido "como nuevo"', s: 'tiene una mancha.', k: 'cloth', stain: true },
];
const NEST = { t: 'Otro paquete', s: 'más pequeño.', k: 'pack' };
const FINAL = { t: 'Una nota:', s: '"Perdón por el embalaje."', k: 'note' };

/* ---------- image geometry (measured on Sofía's illustrations) ---------- */
const FITY = 24, FITS = SW / 1376;                       // 16:9 images fitted to the width
const MANO = { sx: 560, sy: 40, sw: 940, sh: 705 };     // 4:3 crop of the hand
const NAILE = [                                          // nail ellipses in screen coords
  { x: 84.4, y: 49.3, rx: 6, ry: 7.4, r: 0 }, { x: 122, y: 36.2, rx: 6.4, ry: 7, r: 0 },
  { x: 156.8, y: 50.9, rx: 6, ry: 7, r: 0 }, { x: 190.6, y: 86.6, rx: 5, ry: 6, r: 0.25 },
  { x: 34.6, y: 133.4, rx: 6, ry: 6.9, r: -0.6 },
];
const DESK_OBJ = [
  { key: 'nails', label: 'Pintaúñas', box: [26, 56, 32, 56] },
  { key: 'miga',  label: 'Sándwich',  box: [68, 62, 86, 70] },
  { key: 'pack',  label: 'Paquete',   box: [162, 50, 92, 90] },
];
const SAND = { ball: { x: 92, y: 91 }, bread: [150, 60, 74, 34], box: [140, 54, 92, 70] };
const BAG = { sx: 400, sy: 45, sw: 565, sh: 690, perf: 0.085 }; // bag crop in 4-paquete

/* ---------- state ---------- */
let sceneName = '', scene = null, st = 0, paused = false;
const SCENES = {};
function go(name) { sceneName = name; scene = SCENES[name]; st = 0; paused = false; scene.enter && scene.enter(); }
const store = { get n() { return +(localStorage.getItem('cam-survived') || 0); }, set n(v) { try { localStorage.setItem('cam-survived', v); } catch (_) {} } };

const MS = 3;
const mask = document.createElement('canvas'); mask.width = SW * MS; mask.height = BH * MS;
const mctx = mask.getContext('2d');
const polishLayer = document.createElement('canvas'); polishLayer.width = mask.width; polishLayer.height = mask.height;
const pctx = polishLayer.getContext('2d');
function nailPath(ctx, n, grow = 0) { ctx.beginPath(); ctx.ellipse(n.x, n.y, n.rx + grow, n.ry + grow, n.r, 0, Math.PI * 2); }
const idMap = (() => {
  const c = document.createElement('canvas'); c.width = mask.width; c.height = mask.height;
  const g = c.getContext('2d'); g.setTransform(MS, 0, 0, MS, 0, 0);
  NAILE.forEach((n, i) => { g.fillStyle = `rgb(${i + 1},0,0)`; nailPath(g, n); g.fill(); });
  const d = g.getImageData(0, 0, c.width, c.height).data, out = new Uint8Array(c.width * c.height);
  for (let i = 0; i < out.length; i++) out[i] = d[i * 4 + 3] > 200 ? d[i * 4] : 0;
  return out;
})();
const nailArea = NAILE.map((_, i) => idMap.reduce((a, v) => a + (v === i + 1), 0));

let G = null;
function newGame() {
  mctx.setTransform(1, 0, 0, 1, 0, 0); mctx.clearRect(0, 0, mask.width, mask.height);
  G = {
    f: 0, time: 0, mode: 'idle', sel: 0, sus: 0, bore: 0, strikes: 0, muted: false,
    li: -1, line: null, lineT: 2, sharing: false, shareN: 0, tunnel: false, martaMuted: true,
    catT: -1, eatT: 0, call: null, reply: null, nextCall: 24, freeze: 0, msg: null, noisy: false, tearing: false, answer: 0,
    nails: { bx: 128, by: 100, jx: 0, jy: 0, last: null, done: [0, 0, 0, 0, 0], cover: [0, 0, 0, 0, 0], mess: 0, spark: null, used: false },
    miga: { holes: [], r: 0, round: 0, ang: 0, lastA: null, rollAcc: 0, fly: null, idle: 0, shone: false, kbLast: -1, seed: [rand(0, 6), rand(0, 6), rand(0, 6)] },
    pack: { n: 0, p: 0, open: false, item: null, size: 1, rise: 0, lastX: null, pool: ITEMS.slice(1).sort(() => Math.random() - 0.5) },
  };
  G.pack.pool.unshift(ITEMS[0]);
}

/* =========================================================
   MEETING LOGIC
   ========================================================= */
const lineDur = l => 3.4 + l.t.length * 0.085;
function nextLine() {
  G.li++;
  const l = G.li < SCRIPT.length ? SCRIPT[G.li] : pick(FILLER);
  G.line = l; G.lineT = lineDur(l);
  switch (l.ev) {
    case 'shareOn': G.sharing = true; G.shareN++; break;
    case 'shareOff': G.sharing = false; break;
    case 'cat': G.catT = 0; break;
    case 'tunnelOn': G.tunnel = true; break;
    case 'tunnelOff': G.tunnel = false; break;
    case 'martaOn': G.martaMuted = false; break;
    case 'eat': G.eatT = 60 * 40; break;
  }
}
const isLoud = () => !!(G.line && G.line.loud && !G.call && !G.reply);
const speakerNow = () => G.call ? G.call.s : G.reply ? 5 : G.line ? G.line.s : null;
function strike(kind) {
  G.strikes++; G.freeze = 150; G.msg = MSG[kind]; G.mode = 'idle'; G.call = null; G.reply = null;
  if (kind === 'sus') G.sus = 0.3;
  if (kind === 'bore') G.bore = 0.15;
  G.nextCall = G.time + rand(18, 26);
  SFX.buzz(); vibrate(160);
}
function updateCall() {
  if (G.reply) { if (--G.reply.timer <= 0) G.reply = null; return; }
  if (!G.call) {
    if (G.time >= G.nextCall && G.time < MEETING_SECONDS - 10) {
      const avail = [0, 3, 4]; if (!G.tunnel) avail.push(2); if (!G.martaMuted) avail.push(1);
      const total = Math.round(60 * (G.time < 120 ? 3 : 2.4));
      G.call = { s: pick(avail), t: pick(CALLS), timer: total, total };
      SFX.alert(); vibrate(60);
    }
    return;
  }
  const c = G.call; c.timer--;
  if (c.timer < c.total - 12 && G.mode === 'idle' && !G.muted) {
    G.call = null; G.reply = { t: pick(YES), timer: 130 };
    G.sus = Math.max(0, G.sus - 0.25); SFX.phew();
    G.nextCall = G.time + rand(15, 26) * (G.time > 140 ? 0.8 : 1);
  } else if (c.timer <= 0) strike(G.muted && G.mode === 'idle' ? 'mute' : 'call');
}
const drowsy = () => G ? clamp((G.bore - 0.45) / 0.55, 0, 1) : 0;

/* =========================================================
   DRAWING HELPERS (ink style)
   ========================================================= */
function fitWide(ctx, img) {
  if (!img.complete) { ctx.fillStyle = '#ddd'; ctx.fillRect(0, 0, SW, BH); return; }
  const h = 768 * FITS;
  ctx.drawImage(img, 0, 0, 1376, 40, 0, 0, SW, FITY + 1);                  // stretch the wood above
  ctx.drawImage(img, 0, 728, 1376, 40, 0, FITY + h - 1, SW, BH - FITY - h + 1); // and below
  ctx.drawImage(img, 0, FITY, SW, h);
}
function laptopInk(ctx) {
  ctx.fillStyle = INK; ctx.fillRect(0, 0, SW, 18);
  for (let i = 0; i < 15; i++) { rr(ctx, 6 + i * 16.6, 3, 13.5, 5.5, 1.2); ctx.strokeStyle = '#4a4a4a'; ctx.lineWidth = 0.6; ctx.stroke(); }
  for (let i = 0; i < 14; i++) { rr(ctx, 14 + i * 16.6, 10, 13.5, 5.5, 1.2); ctx.strokeStyle = '#4a4a4a'; ctx.lineWidth = 0.6; ctx.stroke(); }
  ctx.fillStyle = 'rgba(0,0,0,0.25)'; ctx.fillRect(0, 18, SW, 3);
}
function inkStroke(ctx, w = 0.8) { ctx.strokeStyle = INK; ctx.lineWidth = w; ctx.lineJoin = 'round'; ctx.lineCap = 'round'; ctx.stroke(); }
function halftone(ctx, alpha = 0.35) {           // dot screen over the current path
  ctx.save(); ctx.clip(); ctx.fillStyle = `rgba(17,17,17,${alpha})`;
  for (let y = 0; y < BH; y += 2.2) for (let x = (y / 2.2) % 2 ? 1.1 : 0; x < SW; x += 2.2) ctx.fillRect(x, y, 0.7, 0.7);
  ctx.restore();
}
function blob(ctx, x, y, r, seed, wob = 0.16) {
  ctx.beginPath();
  for (let i = 0; i <= 30; i++) { const a = i / 30 * Math.PI * 2, rr2 = r * (1 + wob * (Math.sin(a * 5 + seed) * 0.5 + Math.sin(a * 7 + seed * 2) * 0.35 + (hash(i, seed * 10 | 0) - 0.5) * 0.6)); i ? ctx.lineTo(x + Math.cos(a) * rr2, y + Math.sin(a) * rr2 * 0.8) : ctx.moveTo(x + Math.cos(a) * rr2, y + Math.sin(a) * rr2 * 0.8); }
  ctx.closePath();
}
function chip(ctx, s, x, y, o = {}) {
  ctx.font = `700 ${o.size || 9}px ${FONT}`; const w = ctx.measureText(s).width + 12, h = (o.size || 9) + 6;
  fillRR(ctx, x - w / 2, y - h + 4, w, h, h / 2, o.bg || PAPER); ctx.strokeStyle = INK; ctx.lineWidth = 0.9; rr(ctx, x - w / 2, y - h + 4, w, h, h / 2); ctx.stroke();
  txt(ctx, s, x, y, { size: o.size || 9, align: 'center', color: o.color || INK });
}
function hint(ctx, s, x, y) { chip(ctx, s, x, y, { size: 9, bg: 'rgba(17,17,17,0.85)', color: '#fff' }); }
function tapRing(ctx, x, y) { const t = (G.f % 50) / 50; ctx.strokeStyle = `rgba(17,17,17,${1 - t})`; ctx.lineWidth = 1.4; ctx.beginPath(); ctx.arc(x, y, 4 + t * 12, 0, Math.PI * 2); ctx.stroke(); ell(ctx, x, y, 3, 3, INK); }

/* items drawn in ink (provisional until the illustration sheet exists) */
function itemInk(ctx, it, cx, by, s) {
  const X = v => cx + v * s, Y = v => by - v * s;
  ctx.save(); ctx.fillStyle = 'rgba(0,0,0,0.25)'; ctx.beginPath(); ctx.ellipse(cx + 3 * s, by + 1, 22 * s, 3.5 * s, 0, 0, Math.PI * 2); ctx.fill(); ctx.restore();
  const shade = (dark) => lin(ctx, X(-20), 0, X(20), 0, dark ? [[0, '#8a8a8a'], [0.4, '#b9b9b9'], [1, '#6a6a6a']] : [[0, '#e4e4e4'], [0.4, '#ffffff'], [1, '#bdbdbd']]);
  switch (it.k) {
    case 'cloth': {
      const k = it.small ? 0.62 : 1;
      ctx.save(); ctx.translate(cx, by); ctx.scale(k, k); ctx.translate(-cx, -by);
      ctx.beginPath(); ctx.moveTo(X(-7), Y(30)); ctx.quadraticCurveTo(cx, Y(26), X(7), Y(30)); ctx.lineTo(X(20), Y(24)); ctx.lineTo(X(15), Y(15)); ctx.lineTo(X(11), Y(18)); ctx.lineTo(X(12), Y(1)); ctx.lineTo(X(-12), Y(1)); ctx.lineTo(X(-11), Y(18)); ctx.lineTo(X(-15), Y(15)); ctx.lineTo(X(-20), Y(24)); ctx.closePath();
      ctx.fillStyle = shade(it.dark); ctx.fill(); inkStroke(ctx, 1);
      if (it.knit) for (let x = -10; x <= 10; x += 2.4) { ctx.beginPath(); ctx.moveTo(X(x), Y(26)); ctx.lineTo(X(x), Y(3)); inkStroke(ctx, 0.4); }
      if (it.zip) { ctx.beginPath(); ctx.moveTo(cx, Y(28)); ctx.lineTo(cx, Y(1)); inkStroke(ctx, 0.9); }
      ctx.beginPath(); ctx.moveTo(X(-4), Y(20)); ctx.quadraticCurveTo(X(0), Y(12), X(-2), Y(4)); inkStroke(ctx, 0.5);
      if (it.stain) { blob(ctx, X(4), Y(12), 3.4 * s, 2, 0.35); ctx.fillStyle = INK; ctx.fill(); }
      ctx.restore(); break;
    }
    case 'duck':
      ctx.beginPath(); ctx.ellipse(X(-2), Y(9), 15 * s, 9 * s, 0, 0, Math.PI * 2); ctx.fillStyle = shade(); ctx.fill(); inkStroke(ctx, 1);
      ctx.beginPath(); ctx.ellipse(X(9), Y(21), 7 * s, 7 * s, 0, 0, Math.PI * 2); ctx.fillStyle = shade(); ctx.fill(); inkStroke(ctx, 1);
      ctx.beginPath(); ctx.moveTo(X(15), Y(22)); ctx.lineTo(X(22), Y(20)); ctx.lineTo(X(15), Y(18)); ctx.closePath(); ctx.fillStyle = '#777'; ctx.fill(); inkStroke(ctx, 0.8);
      ell(ctx, X(11), Y(23), 1 * s, 1 * s, INK);
      ctx.beginPath(); ctx.moveTo(X(-16), Y(6)); ctx.quadraticCurveTo(X(-26), Y(0), X(-30), Y(2)); inkStroke(ctx, 0.9); break;
    case 'sock':
      ctx.beginPath(); ctx.moveTo(X(-6), Y(32)); ctx.lineTo(X(5), Y(32)); ctx.lineTo(X(5), Y(12)); ctx.quadraticCurveTo(X(18), Y(10), X(18), Y(4)); ctx.quadraticCurveTo(X(18), Y(0), X(8), Y(0)); ctx.lineTo(X(-2), Y(0)); ctx.quadraticCurveTo(X(-6), Y(1), X(-6), Y(8)); ctx.closePath();
      ctx.fillStyle = shade(); ctx.fill(); inkStroke(ctx, 1);
      ctx.fillStyle = INK; ctx.fillRect(X(-6), Y(31), 11 * s, 2 * s); ctx.fillRect(X(-6), Y(27), 11 * s, 2 * s); break;
    case 'purse':
      ctx.beginPath(); ctx.arc(cx, Y(20), 8 * s, Math.PI, 0); inkStroke(ctx, 1.6 * s);
      rr(ctx, X(-16), Y(21), 32 * s, 21 * s, 4 * s); ctx.fillStyle = shade(true); ctx.fill(); inkStroke(ctx, 1);
      ctx.font = `700 ${4 * s}px ${FONT}`; ctx.fillStyle = '#eee'; ctx.textAlign = 'center';
      for (let i = 0; i < 4; i++) for (let j = 0; j < 3; j++) { ctx.save(); ctx.translate(X(-11 + i * 7.5), Y(15 - j * 6)); ctx.rotate(0.25); ctx.fillText('ƆC', 0, 0); ctx.restore(); }
      break;
    case 'note':
      ctx.save(); ctx.translate(cx, Y(14)); ctx.rotate(-0.08);
      rr(ctx, -18 * s, -13 * s, 36 * s, 26 * s, 1 * s); ctx.fillStyle = PAPER; ctx.fill(); inkStroke(ctx, 1);
      for (let l = 0; l < 3; l++) { ctx.beginPath(); ctx.moveTo(-13 * s, (-6 + l * 6) * s); for (let x = 0; x < (l === 2 ? 14 : 24); x += 2) ctx.lineTo((-13 + x) * s, (-6 + l * 6 + Math.sin(x * 1.3 + l) * 1.1) * s); inkStroke(ctx, 0.6); }
      ctx.restore(); break;
    case 'pack': {
      const k = G.pack.size * 0.7;
      drawBag(ctx, cx, by - 30 * k, k * 0.55, 0, false); break;
    }
  }
}

/* bag from Sofía's parcel illustration, at any size */
function drawBag(ctx, cx, cy, k, p, open) {
  const img = IMG.paquete; if (!img.complete) return;
  const w = BAG.sw * 0.25 * k, h = BAG.sh * 0.25 * k, x0 = cx - w / 2, y0 = cy - h / 2;
  ctx.drawImage(img, BAG.sx, BAG.sy, BAG.sw, BAG.sh, x0, y0, w, h);
  const perfY = y0 + h * BAG.perf, topY = y0 + h * 0.015, tearX = x0 + w * 0.02 + w * 0.96 * (open ? 1 : p);
  if (open || p > 0) {
    // the strip is gone: wood shows through, and the opening is dark
    ctx.save(); ctx.beginPath(); ctx.rect(x0, y0 - 1, tearX - x0, perfY - y0 + 1); ctx.clip();
    ctx.drawImage(img, BAG.sx - 360, BAG.sy, BAG.sw * 0.6, BAG.sh * 0.15, x0, y0 - 1, w, h * 0.15);
    ctx.restore();
    ctx.beginPath(); ctx.moveTo(x0 + w * 0.02, perfY - 1);
    for (let x = x0 + w * 0.02; x <= tearX; x += 2) ctx.lineTo(x, perfY + 1.2 + (hash(x | 0, 3) - 0.5) * 1.6);
    ctx.lineTo(tearX, perfY - 1); ctx.closePath(); ctx.fillStyle = INK; ctx.fill();
    ctx.beginPath(); ctx.moveTo(x0 + w * 0.02, perfY - 1); ctx.lineTo(tearX, perfY - 1); inkStroke(ctx, 0.8);
  }
  if (!open && p > 0.02) { // the torn strip curling up at the tear front
    ctx.save(); ctx.translate(tearX, perfY);
    ctx.beginPath(); ctx.moveTo(0, 0); ctx.quadraticCurveTo(-5 * k, -10 * k, -14 * k * Math.min(1, p * 4), -15 * k); ctx.lineTo(-17 * k * Math.min(1, p * 4), -11 * k); ctx.quadraticCurveTo(-7 * k, -6 * k, -3 * k, 1);
    ctx.closePath(); ctx.fillStyle = PAPER; ctx.fill(); inkStroke(ctx, 0.8);
    ctx.restore();
  }
}

/* bread ball in ink */
function breadBallInk(ctx, cx, cy, r, round, ang, seed) {
  if (r < 1) return;
  ctx.save(); ctx.fillStyle = 'rgba(0,0,0,0.22)'; ctx.beginPath(); ctx.ellipse(cx + r * 0.3, cy + r * 0.9, r * 1.1, r * 0.3, 0, 0, Math.PI * 2); ctx.fill(); ctx.restore();
  ctx.beginPath();
  for (let i = 0; i <= 40; i++) {
    const a = i / 40 * Math.PI * 2, n = Math.sin(a * 3 + seed[0] + ang) * 0.5 + Math.sin(a * 5 + seed[1] - ang * 0.7) * 0.35 + Math.sin(a * 2 + seed[2]) * 0.3;
    const rr2 = r * (1 + (1 - round) * 0.3 * n), x = cx + Math.cos(a) * rr2, y = cy + Math.sin(a) * rr2;
    i ? ctx.lineTo(x, y) : ctx.moveTo(x, y);
  }
  ctx.closePath();
  ctx.fillStyle = rad(ctx, cx - r * 0.4, cy - r * 0.45, r * 0.1, cx, cy, r * 1.2, [[0, '#ffffff'], [0.55, '#efefe9'], [1, '#a9a9a3']]); ctx.fill();
  ctx.save(); ctx.clip();
  ctx.beginPath(); ctx.ellipse(cx + r * 0.45, cy + r * 0.45, r * 0.9, r * 0.75, 0.6, 0, Math.PI * 2); halftone(ctx, 0.55);
  for (let i = 0; i < 14; i++) { const a = hash(i, 1) * 6.28 + ang, d = Math.sqrt(hash(i, 2)) * r; ell(ctx, cx + Math.cos(a) * d, cy + Math.sin(a) * d, 0.5, 0.5, `rgba(17,17,17,${0.6 - round * 0.45})`); }
  ctx.restore();
  ctx.beginPath();
  for (let i = 0; i <= 40; i++) { const a = i / 40 * Math.PI * 2, n = Math.sin(a * 3 + seed[0] + ang) * 0.5 + Math.sin(a * 5 + seed[1] - ang * 0.7) * 0.35 + Math.sin(a * 2 + seed[2]) * 0.3; const rr2 = r * (1 + (1 - round) * 0.3 * n); i ? ctx.lineTo(cx + Math.cos(a) * rr2, cy + Math.sin(a) * rr2) : ctx.moveTo(cx + Math.cos(a) * rr2, cy + Math.sin(a) * rr2); }
  ctx.closePath(); inkStroke(ctx, 0.9);
  if (round > 0.9) { ctx.strokeStyle = '#fff'; ctx.lineWidth = 0.8; ctx.beginPath(); ctx.arc(cx - r * 0.35, cy - r * 0.35, r * 0.3, 3.4, 4.6); ctx.stroke(); }
}

/* =========================================================
   ACTIVITIES
   ========================================================= */
const LOOK_BTN = [4, 4, 40, 24], MIC_BTN = [204, 176, 50, 16];

const ACT = {
  nails: {
    update() {
      const n = G.nails, k = 1 + G.sus * 2.2;
      n.jx = (Math.sin(G.f * 0.11) * 0.9 + Math.sin(G.f * 0.29 + 1.3) * 0.55) * k;
      n.jy = (Math.sin(G.f * 0.13 + 2) * 0.7 + Math.sin(G.f * 0.23) * 0.5) * k;
      let painting = false;
      if (ptr.down && !inBox(ptr.x, ptr.y, ...LOOK_BTN) && ptr.y < 174) { n.bx = ptr.x; n.by = ptr.y - (ptr.touch ? 14 : 0); painting = true; }
      else {
        const sp = 1.1;
        if (held('left')) n.bx -= sp; if (held('right')) n.bx += sp; if (held('up')) n.by -= sp; if (held('down')) n.by += sp;
        n.bx = clamp(n.bx, 2, 254); n.by = clamp(n.by, 2, 172); painting = held('a');
      }
      const tip = { x: n.bx + n.jx, y: n.by + n.jy };
      if (painting) {
        n.used = true;
        mctx.setTransform(MS, 0, 0, MS, 0, 0); mctx.strokeStyle = '#fff'; mctx.lineWidth = 3.2; mctx.lineCap = 'round';
        mctx.beginPath(); const a = n.last || tip; mctx.moveTo(a.x, a.y); mctx.lineTo(tip.x + 0.01, tip.y); mctx.stroke();
        n.last = tip; if (G.f % 6 === 0) SFX.brush();
      } else n.last = null;
      if (n.spark && --n.spark.t <= 0) n.spark = null;
      if (G.f % 12 === 0 && n.used) {
        const d = mctx.getImageData(0, 0, mask.width, mask.height).data, cnt = [0, 0, 0, 0, 0]; let mess = 0;
        for (let i = 0, j = 3; i < idMap.length; i++, j += 4) if (d[j] > 128) { const id = idMap[i]; if (id) cnt[id - 1]++; else mess++; }
        n.mess = mess / (MS * MS);
        cnt.forEach((c, i) => { n.cover[i] = c / nailArea[i]; if (!n.done[i] && n.cover[i] > 0.88) { n.done[i] = 1; n.spark = { i, t: 40 }; SFX.sparkle(); } });
      }
    },
    draw(ctx) {
      const n = G.nails;
      if (IMG.mano.complete) ctx.drawImage(IMG.mano, MANO.sx, MANO.sy, MANO.sw, MANO.sh, 0, 0, SW, BH);
      // polish (black lacquer), also where you slipped
      pctx.setTransform(1, 0, 0, 1, 0, 0); pctx.globalCompositeOperation = 'source-over';
      pctx.clearRect(0, 0, polishLayer.width, polishLayer.height); pctx.drawImage(mask, 0, 0);
      pctx.globalCompositeOperation = 'source-in'; pctx.fillStyle = '#141414'; pctx.fillRect(0, 0, polishLayer.width, polishLayer.height);
      pctx.globalCompositeOperation = 'source-over';
      ctx.drawImage(polishLayer, 0, 0, SW, BH);
      NAILE.forEach((nl, i) => {
        if (n.cover[i] < 0.5) return;
        ctx.save(); nailPath(ctx, nl); ctx.clip(); ctx.translate(nl.x, nl.y); ctx.rotate(nl.r);
        fillRR(ctx, -nl.rx * 0.55, -nl.ry * 0.6, nl.rx * 0.35, nl.ry * 1.1, 1, 'rgba(255,255,255,0.85)');
        ctx.restore();
        nailPath(ctx, nl, 0.2); inkStroke(ctx, 0.6);
      });
      if (n.spark) {
        const nl = NAILE[n.spark.i], r = 3 + (40 - n.spark.t) * 0.25, cx = nl.x, cy = nl.y - nl.ry - 4;
        ctx.strokeStyle = `rgba(17,17,17,${n.spark.t / 40})`; ctx.lineWidth = 1;
        ctx.beginPath(); ctx.moveTo(cx - r, cy); ctx.lineTo(cx + r, cy); ctx.moveTo(cx, cy - r); ctx.lineTo(cx, cy + r); ctx.stroke();
      }
      // the brush (bottle cap) in ink
      const tx = n.bx + n.jx, ty = n.by + n.jy;
      ctx.save(); ctx.translate(tx, ty); ctx.rotate(-0.8);
      ctx.fillStyle = 'rgba(0,0,0,0.2)'; ctx.fillRect(18, 4, 80, 8);
      rr(ctx, 12, -4.5, 80, 9, 2.5); ctx.fillStyle = lin(ctx, 0, -4.5, 0, 4.5, [[0, '#555'], [0.3, '#1a1a1a'], [1, '#000']]); ctx.fill(); inkStroke(ctx, 0.8);
      ctx.fillStyle = '#fff'; ctx.fillRect(16, -3, 70, 0.8);
      rr(ctx, 7, -1.6, 6, 3.2, 0.6); ctx.fillStyle = '#ccc'; ctx.fill(); inkStroke(ctx, 0.5);
      ctx.beginPath(); ctx.moveTo(0, 0); ctx.quadraticCurveTo(2, -2.6, 8, -2); ctx.lineTo(8, 2); ctx.quadraticCurveTo(2, 2.6, 0, 0); ctx.fillStyle = INK; ctx.fill();
      ctx.restore();
      if (!n.used) hint(ctx, 'Arrastra el pincel sobre las uñas', 128, 168);
    },
  },

  miga: {
    update() {
      const m = G.miga, b = SAND.bread;
      m.idle++;
      if (m.fly) {
        if (++m.fly.t >= 18) { m.fly = null; m.r = m.r === 0 ? 6 : Math.min(12, m.r + 1.2); m.round = m.r === 6 ? 0.05 : m.round * 0.6; SFX.pinch(); }
        return;
      }
      const tapBread = ptr.tap && inBox(ptr.tapX, ptr.tapY, ...SAND.box);
      if ((tapBread || pressed('a')) && m.holes.length < 9) {
        let x, y;
        if (tapBread) { x = clamp(ptr.tapX, b[0] + 4, b[0] + b[2] - 4); y = clamp(ptr.tapY, b[1] + 4, b[1] + b[3] - 4); }
        else { const i = m.holes.length; x = b[0] + 8 + (i % 4) * 17; y = b[1] + 8 + Math.floor(i / 4) * 12; }
        m.holes.push({ x, y, r: 3.2 + Math.random() * 1.4, seed: Math.random() * 6 });
        m.fly = { x, y, t: 0 }; m.idle = 0;
        return;
      }
      if (m.r > 0) {
        const B = SAND.ball;
        if (ptr.down && Math.hypot(ptr.x - B.x, ptr.y - B.y) < m.r + 46) {
          const a = Math.atan2(ptr.y - B.y, ptr.x - B.x);
          if (m.lastA !== null) {
            let da = a - m.lastA; while (da > Math.PI) da -= 2 * Math.PI; while (da < -Math.PI) da += 2 * Math.PI;
            m.ang += da; m.round = Math.min(1, m.round + Math.abs(da) * 0.03 * (1 - m.round * 0.6));
            m.rollAcc += Math.abs(da); if (m.rollAcc > 0.9) { m.rollAcc = 0; SFX.roll(); }
            if (Math.abs(da) > 0.01) m.idle = 0;
          }
          m.lastA = a;
        } else m.lastA = null;
        ['up', 'right', 'down', 'left'].forEach((d, i) => {
          if (!pressed(d)) return;
          if (m.kbLast >= 0) { const diff = (i - m.kbLast + 4) % 4; if (diff === 1 || diff === 3) { m.round = Math.min(1, m.round + (1 - m.round) * 0.05); m.ang += (diff === 1 ? 1 : -1) * 0.6; m.idle = 0; SFX.roll(); } }
          m.kbLast = i;
        });
      }
      if (m.round > 0.95 && !m.shone) { m.shone = true; SFX.sparkle(); }
      if (m.round < 0.85) m.shone = false;
    },
    draw(ctx) {
      const m = G.miga, B = SAND.ball;
      fitWide(ctx, IMG.sandwich);
      m.holes.forEach(h => {
        blob(ctx, h.x, h.y, h.r, h.seed); ctx.fillStyle = '#fbfaf4'; ctx.fill(); inkStroke(ctx, 0.75);
        blob(ctx, h.x + 0.6, h.y + 0.7, h.r * 0.6, h.seed + 1); halftone(ctx, 0.5);
        for (let k = 0; k < 4; k++) ell(ctx, h.x + (hash(k, h.seed * 9 | 0) - 0.5) * h.r * 3, h.y + h.r + 2 + hash(k + 2, 1) * 4, 0.6, 0.5, INK);
      });
      if (m.fly) { const k = ease(m.fly.t / 18); blob(ctx, lerp(m.fly.x, B.x, k), lerp(m.fly.y, B.y, k) - Math.sin(k * Math.PI) * 14, 2.4, 1); ctx.fillStyle = '#fbfaf4'; ctx.fill(); inkStroke(ctx, 0.6); }
      if (m.r > 0) breadBallInk(ctx, B.x, B.y, m.r, m.round, m.ang, m.seed);
      if (m.r === 0) { hint(ctx, 'Toca el pan para coger miga', 128, 168); tapRing(ctx, 186, 78); }
      else if (m.round < 0.5 && m.idle > 50) {
        hint(ctx, 'Gira el dedo alrededor de la bola', 128, 168);
        ctx.strokeStyle = INK; ctx.lineWidth = 1; ctx.setLineDash([3, 3]); ctx.lineDashOffset = -G.f * 0.4;
        ctx.beginPath(); ctx.arc(B.x, B.y, m.r + 14, 0, Math.PI * 2); ctx.stroke(); ctx.setLineDash([]);
      } else if (m.round > 0.95) hint(ctx, 'Perfecta.', 128, 168);
    },
  },

  pack: {
    geom() { const k = G.pack.size, w = BAG.sw * 0.25 * k, h = BAG.sh * 0.25 * k, cy = 96 - (1 - k) * 10, y0 = cy - h / 2; return { k, w, h, x0: 128 - w / 2, y0, cy, perf: y0 + h * BAG.perf }; },
    update() {
      const P = G.pack, g = this.geom();
      if (!P.open) {
        let dp = 0;
        if (ptr.down && Math.abs(ptr.y - g.perf) < 18 + 6 * P.size) { if (P.lastX !== null && ptr.x > P.lastX) dp = (ptr.x - P.lastX) / g.w; P.lastX = ptr.x; }
        else P.lastX = null;
        if (held('a')) dp = 0.006;
        G.tearing = dp > 0;
        if (dp > 0) {
          P.p = Math.min(1, P.p + Math.min(dp, 0.03)); G.noisy = true;
          if (G.f % 5 === 0) SFX.tear();
          if (P.p >= 1) { P.open = true; P.rise = 0; P.item = P.n < 3 ? P.pool[P.n] : (P.size * 0.7 >= 0.22 ? NEST : FINAL); P.n++; SFX.reveal(); }
        }
      } else {
        if (P.rise < 1) P.rise = Math.min(1, P.rise + 0.03);
        if ((pressed('a') || (ptr.tap && !inBox(ptr.tapX, ptr.tapY, ...LOOK_BTN) && ptr.tapY < 174)) && P.item !== FINAL && P.rise >= 1) {
          if (P.item === NEST) P.size *= 0.7; else P.size = 1;
          P.open = false; P.p = 0; P.item = null; P.lastX = null; SFX.ok();
        }
      }
    },
    draw(ctx) {
      const P = G.pack, g = this.geom(), img = IMG.paquete;
      if (img.complete) ctx.drawImage(img, 0, 0, 380, 768, 0, 0, SW, BH);   // wood
      drawBag(ctx, 128, g.cy, g.k, P.p, P.open);
      if (P.open && P.item) {
        const e = ease(P.rise), iy = lerp(g.perf + 20, 104, e);
        ctx.save(); ctx.globalAlpha = e; ctx.strokeStyle = 'rgba(17,17,17,0.35)'; ctx.lineWidth = 0.7;
        for (let r = 0; r < 14; r++) { const a = -Math.PI / 2 + (r - 6.5) * 0.17; ctx.beginPath(); ctx.moveTo(128 + Math.cos(a) * 34, iy - 22 + Math.sin(a) * 34); ctx.lineTo(128 + Math.cos(a) * 54, iy - 22 + Math.sin(a) * 54); ctx.stroke(); }
        ctx.restore();
        itemInk(ctx, P.item, 128, iy, 1.8);
        fillRR(ctx, 24, 128, 208, 40, 8, 'rgba(17,17,17,0.9)');
        txt(ctx, P.item.t, 128, 145, { size: 13, align: 'center' });
        txt(ctx, P.item.s, 128, 161, { size: 11, align: 'center', color: '#cfcfcf', weight: 500 });
      } else if (P.p === 0) {
        hint(ctx, 'Desliza el dedo por la línea de puntos', 128, 168);
        const fx = g.x0 + 10 + ((G.f * 1.4) % (g.w - 20)); tapRing(ctx, fx, g.perf);
      }
      if (!G.muted && !P.open && (G.f >> 4) % 2) chip(ctx, 'Hace ruido: silénciate', 200, 158, { size: 8.5, bg: '#ff3045', color: '#fff' });
    },
  },
};

/* =========================================================
   TOP SCREEN: the call (grayscale via CSS while the portraits are provisional)
   ========================================================= */
function yourFace() {
  if (G.freeze > 0 && G.msg === MSG.bore) return { eyes: 'closed', mouth: 'open' };
  if (G.mode === 'idle') {
    if (G.reply) return { eyes: 'front', mouth: (G.f >> 3) % 2 ? 'open' : 'smile' };
    if (G.bore > 0.85) return { eyes: 'closed', mouth: 'open' };
    if (G.bore > 0.6) return { eyes: 'half', mouth: G.f % 160 < 45 ? 'yawn' : 'closed' };
    return { eyes: G.f % 200 < 7 ? 'closed' : 'front' };
  }
  if (G.mode === 'nails') return { eyes: 'down', mouth: 'tongue' };
  if (G.mode === 'pack' && G.tearing) return { eyes: 'wide', mouth: 'grimace' };
  return { eyes: 'down' };
}
function micIcon(ctx, x, y, s, col, off) {
  fillRR(ctx, x - 1.6 * s, y - 4 * s, 3.2 * s, 5.5 * s, 1.6 * s, col);
  ctx.strokeStyle = col; ctx.lineWidth = 0.8 * s; ctx.beginPath(); ctx.arc(x, y, 3 * s, 0.1, Math.PI - 0.1); ctx.moveTo(x, y + 3 * s); ctx.lineTo(x, y + 4.5 * s); ctx.stroke();
  if (off) { ctx.strokeStyle = C.red; ctx.lineWidth = 1.1 * s; ctx.beginPath(); ctx.moveTo(x - 4 * s, y - 4.5 * s); ctx.lineTo(x + 4 * s, y + 4.5 * s); ctx.stroke(); }
}
/* portraits from Sofía's call illustration (3x2 grid) */
const CALL_SRC = [[15, 14, 436, 364], [465, 14, 446, 364], [925, 14, 437, 364], [15, 390, 436, 365], [465, 390, 446, 365], [925, 390, 437, 365]];
/* where eyes and mouth are in the illustration (source pixels) */
const FACE = [
  { e: [[213.7, 146.3], [268.5, 146]], m: [241, 212], mw: 32 },
  { e: [[665, 146], [717.6, 146]], m: [693, 202], mw: 30 },
  { e: [[1114, 146], [1162, 146]], m: [1139.5, 200], mw: 30 },
  { e: [[219.6, 519.6], [269.4, 519.6]], m: null, mw: 30 },          // Lucía is eating: mouth already busy
  { e: [[666, 527.8], [717.6, 527.8]], m: [692.2, 587.5], mw: 28 },
  { e: [[1126.9, 530.5], [1180.3, 530.5]], m: [1153, 583], mw: 31 },
];
const LID = '#eeebe6';
function callImg(ctx, i, x, y, w, h, dy = 0, zoom = 1, face = null) {
  const [sx, sy, sw, sh] = CALL_SRC[i], tr = w / h;
  let cw = sw, ch = sw / tr; if (ch > sh) { ch = sh; cw = sh * tr; }
  cw /= zoom; ch /= zoom;
  const cx = sx + (sw - cw) / 2, cy = sy + (sh - ch) * 0.3, k = w / cw;
  // tiny head movement, different for each person
  const t = (G ? G.f : st) + i * 53, bx = Math.sin(t * 0.021 + i) * 0.5 * (w / 80), by = Math.sin(t * 0.017 + i * 2) * 0.35 * (w / 80);
  ctx.drawImage(IMG.llamada, cx, cy, cw, ch, x + bx, y + dy + by, w, h);       // the person slides down in the frame…
  if (dy > 0) ctx.drawImage(IMG.llamada, cx, sy + 2, cw, 6, x, y, w, dy + by + 1); // …and the wall above stretches to fill
  if (face) drawFaceFx(ctx, FACE[i], v => x + bx + (v - cx) * k, v => y + dy + by + (v - cy) * k, k, face);
}
/* eyelids, open mouths, yawns… drawn in ink over the illustration */
function drawFaceFx(ctx, F, X, Y, k, f) {
  const ew = 9.5 * k, eh = 5 * k;
  if (f.lids > 0) F.e.forEach(([ex, ey]) => {
    const px = X(ex), py = Y(ey);
    ctx.save(); ctx.beginPath(); ctx.ellipse(px, py, ew, eh, 0, 0, Math.PI * 2); ctx.clip();
    ctx.fillStyle = LID; ctx.fillRect(px - ew, py - eh, ew * 2, eh * 2 * f.lids + 0.2);
    ctx.restore();
    ctx.beginPath();
    if (f.lids >= 0.95) { ctx.moveTo(px - ew * 0.9, py - eh * 0.1); ctx.quadraticCurveTo(px, py + eh * 0.9, px + ew * 0.9, py - eh * 0.1); }
    else { const ly = py - eh + eh * 2 * f.lids; ctx.moveTo(px - ew * 0.95, ly); ctx.quadraticCurveTo(px, ly + eh * 0.35, px + ew * 0.95, ly); }
    inkStroke(ctx, Math.max(0.5, 1.4 * k * 3));
  });
  if (!F.m) return;
  const mx = X(F.m[0]), my = Y(F.m[1]), mw = F.mw * k;
  if (f.yawn) {
    ctx.beginPath(); ctx.ellipse(mx, my + mw * 0.15, mw * 0.32, mw * 0.42, 0, 0, Math.PI * 2); ctx.fillStyle = '#1a1214'; ctx.fill(); inkStroke(ctx, 0.6);
  } else if (f.grimace) {
    rr(ctx, mx - mw * 0.42, my - mw * 0.1, mw * 0.84, mw * 0.22, mw * 0.06); ctx.fillStyle = '#fff'; ctx.fill(); inkStroke(ctx, Math.max(0.5, 3 * k));
    ctx.beginPath(); ctx.moveTo(mx - mw * 0.4, my + mw * 0.01); ctx.lineTo(mx + mw * 0.4, my + mw * 0.01); inkStroke(ctx, Math.max(0.3, 1.5 * k));
  } else if (f.talk > 0) {
    ctx.beginPath(); ctx.ellipse(mx, my + mw * 0.06, mw * (0.22 + 0.08 * f.talk), mw * 0.07 + mw * 0.13 * f.talk, 0, 0, Math.PI * 2);
    ctx.fillStyle = '#1a1214'; ctx.fill();
    ctx.beginPath(); ctx.moveTo(mx - mw * 0.3, my); ctx.quadraticCurveTo(mx, my - mw * 0.06, mx + mw * 0.3, my); inkStroke(ctx, Math.max(0.4, 2 * k));
  }
}
const blinkOf = i => { const g = G ? G.f : st, per = 170 + i * 37, ph = (g + i * 61) % per; return ph < 4 ? 1 : ph < 7 ? 0.5 : 0; };
const talkOf = i => { const g = (G ? G.f : st) >> 2, v = hash(g, i + 1); return v < 0.3 ? 0 : v < 0.65 ? 0.55 : 1; };
function faceState(i, speaking) {
  const f = { lids: blinkOf(i), talk: speaking && i !== 3 ? talkOf(i) : 0 };
  if (i !== 5 || !G) return f;
  const o = yourFace();
  if (o.eyes === 'closed') f.lids = 1;
  else if (o.eyes === 'half') f.lids = Math.max(f.lids, 0.6);
  else if (o.eyes === 'down') f.lids = Math.max(f.lids, 0.5);
  else if (o.eyes === 'wide') f.lids = 0;
  if (o.mouth === 'yawn') f.yawn = true;
  else if (o.mouth === 'grimace') f.grimace = true;
  else if (o.mouth === 'open' || o.mouth === 'smile') f.talk = G.reply ? talkOf(5) : 0.4;
  return f;
}
function drawTileR(ctx, i, x, y, w, h, s) {
  const p = PEOPLE[i], sp = speakerNow(), speaking = sp === i || (sp === -1 && i !== 5);
  ctx.save(); rr(ctx, x, y, w, h, 4); ctx.clip();
  if (IMG.llamada.complete && IMG.llamada.naturalWidth && !(i === 2 && G.tunnel)) {
    let dy = 0, zoom = 1;
    if (i === 5) {
      if (G.mode !== 'idle') dy += h * 0.12;                      // looking down at the desk
      dy += drowsy() * h * 0.28;                                  // head sinking with sleep
      if (G.freeze > 0 && G.msg === MSG.bore) dy = h * 0.5;
      if (G.mode === 'pack' && G.tearing) zoom = 1.06;
    }
    if (i === 2 && (G.f % 47) < 3) dy -= 1;
    callImg(ctx, i, x, y, w, h, dy, zoom, faceState(i, speaking));
    if (i === 5 && G.mode !== 'idle') { ctx.fillStyle = 'rgba(0,0,0,0.08)'; ctx.fillRect(x, y, w, h); }
    if (i === 5 && drowsy() > 0) { ctx.fillStyle = `rgba(0,0,0,${drowsy() * 0.35})`; ctx.fillRect(x, y, w, h); }
  } else if (i === 2 && G.tunnel) {
    ctx.fillStyle = '#0a0b10'; ctx.fillRect(x, y, w, h);
    txt(ctx, 'Conexión inestable', x + w / 2, y + h / 2 + 3, { size: 7.5, align: 'center', color: C.dim, weight: 600 });
  } else {
    roomBg(ctx, p.room, x, y, w, h, G.f);
    let o = {}, dy = 0;
    if (i === 5) { o = yourFace(); dy = drowsy() * 10 * s; }
    else {
      if (speaking && (G.f >> 3) % 2) o.mouth = 'open';
      if (i === 1 && G.martaMuted && speaking) o.mouth = (G.f >> 2) % 2 ? 'open' : 'closed';
      if (i === 3 && G.eatT > 0) o.mouth = (G.f >> 3) % 2 ? 'chew' : 'closed';
      if (i === 0 && G.sharing) o.eyes = 'down';
      if (i === 2) dy = (G.f % 47) < 3 ? 1 : 0;
    }
    drawPersonR(ctx, x + w / 2, y + h + dy, s, p, o);
    if (i === 3 && G.eatT > 0) { ctx.save(); ctx.translate(x + w / 2 + 9 * s, y + h - 22 * s); ctx.rotate(-0.3); fillRR(ctx, -6 * s, -3 * s, 14 * s, 6 * s, 3 * s, '#d9954b'); ctx.restore(); }
    if (i === 4 && G.catT >= 0) { const cxp = x + w + 10 - G.catT * 0.45; ell(ctx, cxp, y + h - 10, 16, 8, '#e9832e'); ell(ctx, cxp - 15, y + h - 17, 7, 6, '#e9832e'); ctx.fillStyle = '#e9832e'; ctx.beginPath(); ctx.moveTo(cxp - 20, y + h - 21); ctx.lineTo(cxp - 18, y + h - 28); ctx.lineTo(cxp - 15, y + h - 22); ctx.moveTo(cxp - 13, y + h - 22); ctx.lineTo(cxp - 10, y + h - 28); ctx.lineTo(cxp - 9, y + h - 20); ctx.fill(); }
  }
  ctx.font = `700 7.5px ${FONT}`; const nw = ctx.measureText(p.name).width + 8;
  fillRR(ctx, x + 3, y + h - 12, nw, 9.5, 3, 'rgba(5,5,8,0.62)'); txt(ctx, p.name, x + 7, y + h - 4.8, { size: 7.5 });
  if ((i === 1 && G.martaMuted) || (i === 5 && G.muted)) { fillRR(ctx, x + w - 13, y + h - 13, 10, 10, 3, 'rgba(5,5,8,0.7)'); micIcon(ctx, x + w - 8, y + h - 8.5, 0.75, '#fff', true); }
  ctx.restore();
  ctx.lineWidth = 1.5;
  if (G.call && G.call.s === i) { ctx.strokeStyle = (G.f >> 3) % 2 ? '#fff' : 'rgba(255,255,255,0.3)'; rr(ctx, x + 0.75, y + 0.75, w - 1.5, h - 1.5, 4); ctx.stroke(); }
  else if (speaking && !G.call) { ctx.strokeStyle = '#fff'; rr(ctx, x + 0.75, y + 0.75, w - 1.5, h - 1.5, 4); ctx.stroke(); }
  if (i === 5 && G.call && (G.f >> 3) % 2) { ctx.strokeStyle = '#fff'; ctx.lineWidth = 3; rr(ctx, x + 1.5, y + 1.5, w - 3, h - 3, 4); ctx.stroke(); }
}
function drawExcel(ctx) {
  const x = 4, y = 16, w = 248, h = 115, blue = G.shareN > 1;
  fillRR(ctx, x, y, w, h, 4, '#ffffff');
  ctx.save(); rr(ctx, x, y, w, h, 4); ctx.clip();
  ctx.fillStyle = blue ? '#3a3a3a' : '#222'; ctx.fillRect(x, y, w, 12);
  txt(ctx, blue ? 'Q3_final_v7_AZUL.xlsx' : 'Q3_final_v7.xlsx', x + 6, y + 8.8, { size: 7.5 });
  ctx.fillStyle = '#eef1f4'; ctx.fillRect(x, y + 12, w, 8);
  ctx.strokeStyle = '#e1e5ea'; ctx.lineWidth = 0.6;
  for (let gy = y + 20; gy < y + h; gy += 7) { ctx.beginPath(); ctx.moveTo(x, gy); ctx.lineTo(x + w, gy); ctx.stroke(); }
  for (let gx = x + 14; gx < x + w; gx += 32) { ctx.beginPath(); ctx.moveTo(gx, y + 12); ctx.lineTo(gx, y + h); ctx.stroke(); }
  for (let r = 0; r < 13; r++) for (let c = 0; c < 7; c++) { const cx = x + 17 + c * 32, cy = y + 22 + r * 7; if ((r * 3 + c * 5) % 11 === 0) { ctx.fillStyle = '#e8e8e8'; ctx.fillRect(cx - 2, cy - 1.5, 30, 6.5); } ctx.fillStyle = '#9aa3ad'; ctx.fillRect(cx, cy + 1, 8 + ((r * 7 + c * 3) % 14), 2); }
  ctx.restore();
  drawTileR(ctx, 5, 190, 92, 58, 36, 0.8);
}
function captionData() {
  if (G.call) return { name: PEOPLE[G.call.s].name, t: G.call.t, col: '#fff' };
  if (G.reply) return { name: 'Tú', t: G.reply.t, col: '#fff' };
  if (G.line) return { name: G.line.s < 0 ? 'Todos' : PEOPLE[G.line.s].name, t: G.line.t, col: '#e6e6e6' };
  return null;
}
function drawCaptionR(ctx, d, y0 = 136) {
  if (!d) return;
  ctx.font = `700 12.5px ${FONT}`; const nw = ctx.measureText(d.name + ': ').width;
  ctx.font = `500 12.5px ${FONT}`;
  const words = d.t.split(' '), lines = ['']; let maxW = 240 - nw;
  for (const w of words) { const t = lines[lines.length - 1] ? lines[lines.length - 1] + ' ' + w : w; if (ctx.measureText(t).width <= maxW || !lines[lines.length - 1]) lines[lines.length - 1] = t; else { lines.push(w); maxW = 240; } }
  txt(ctx, d.name + ':', 8, y0 + 14, { size: 12.5, color: '#fff', weight: 700 });
  lines.slice(0, 2).forEach((ln, k) => txt(ctx, ln, k ? 8 : 8 + nw, y0 + 14 + k * 16, { size: 12.5, color: d.col, weight: 500 }));
}
function drawCall(ctx) {
  ctx.fillStyle = '#0b0b0b'; ctx.fillRect(0, 0, SW, TH);
  if ((G.f >> 5) % 2) ell(ctx, 8, 7.5, 2.2, 2.2, '#fff');
  txt(ctx, G.sharing ? 'Jefe está compartiendo' : 'Sync semanal Q3', 15, 10.5, { size: 8, color: '#9a9a9a', weight: 500 });
  const rem = Math.max(0, Math.ceil(MEETING_SECONDS - G.time));
  txt(ctx, Math.floor(rem / 60) + ':' + String(rem % 60).padStart(2, '0'), 250, 10.5, { size: 9, align: 'right' });
  if (G.sharing) drawExcel(ctx); else TILES.forEach(([x, y], i) => drawTileR(ctx, i, x, y, TW, TH_, 1.12));
  drawCaptionR(ctx, captionData());
  if (isLoud()) for (let k = 0; k < 3; k++) { const hh = 2 + ((G.f >> 2) + k * 2) % 5; ctx.fillStyle = '#fff'; ctx.fillRect(240 + k * 3, 147 - hh, 2, hh); }
  if (G.call) { ctx.fillStyle = '#fff'; ctx.fillRect(0, TH - 2, SW * G.call.timer / G.call.total, 2); }
}

/* =========================================================
   BOTTOM SCREEN: desk + UI
   ========================================================= */
function drawDesk(ctx) {
  fitWide(ctx, IMG.mesa); laptopInk(ctx);
  // pinched holes also show on the sandwich at the desk
  G.miga.holes.slice(0, 4).forEach((h, i) => { blob(ctx, 104 + i * 6, 88 + (i % 2) * 4, 1.8, h.seed); ctx.fillStyle = '#fbfaf4'; ctx.fill(); inkStroke(ctx, 0.5); });
  if (G.pack.n > 0) { ctx.save(); ctx.beginPath(); ctx.rect(160, 50, 96, 14); ctx.clip(); ctx.restore(); }
  const o = DESK_OBJ[G.sel], [bx, by, bw, bh] = o.box, pulse = (Math.sin(G.f * 0.12) + 1) / 2;
  ctx.setLineDash([3, 3]); ctx.lineDashOffset = -G.f * 0.3; ctx.strokeStyle = `rgba(17,17,17,${0.5 + pulse * 0.5})`; ctx.lineWidth = 1;
  rr(ctx, bx - 3, by - 3, bw + 6, bh + 6, 6); ctx.stroke(); ctx.setLineDash([]);
  DESK_OBJ.forEach((ob, i) => chip(ctx, ob.label, ob.box[0] + ob.box[2] / 2, 166, i === G.sel ? { bg: INK, color: '#fff' } : {}));
  if (G.time < 12) hint(ctx, 'Toca algo para entretenerte', 128, 36);
}
function drawUI(ctx) {
  ctx.fillStyle = INK; ctx.fillRect(0, 176, SW, 16);
  const eyeC = G.sus > 0.7 && (G.f >> 3) % 2 ? C.red : '#fff';
  ell(ctx, 10, 184, 5, 3, eyeC); ell(ctx, 10, 184, 1.8, 1.8, INK);
  fillRR(ctx, 19, 182.5, 50, 3, 1.5, '#3a3a3a'); fillRR(ctx, 19, 182.5, 50 * G.sus, 3, 1.5, G.sus > 0.7 ? C.red : '#fff');
  const moonC = G.bore > 0.7 && (G.f >> 3) % 2 ? C.red : '#fff';
  ell(ctx, 82, 184, 4, 4, moonC); ell(ctx, 84, 182.5, 3.4, 3.4, INK);
  fillRR(ctx, 90, 182.5, 50, 3, 1.5, '#3a3a3a'); fillRR(ctx, 90, 182.5, 50 * G.bore, 3, 1.5, G.bore > 0.7 ? C.red : '#fff');
  for (let k = 0; k < 3; k++) ell(ctx, 158 + k * 8, 184, 2.4, 2.4, k < G.strikes ? C.red : '#3a3a3a');
  const [mx, my, mw, mh] = MIC_BTN;
  fillRR(ctx, mx, my + 2, mw, mh - 4, 6, G.muted ? C.red : '#fff');
  micIcon(ctx, mx + 9, my + 8.5, 0.8, G.muted ? '#fff' : INK, false);
  txt(ctx, G.muted ? 'Silencio' : 'Micro', mx + 16, my + 11.3, { size: 7.5, color: G.muted ? '#fff' : INK });
  if (G.mode !== 'idle') {
    const [lx, ly, lw, lh] = LOOK_BTN, alarm = G.call && (G.f >> 3) % 2;
    fillRR(ctx, lx, ly, lw, lh, 8, alarm ? C.red : INK);
    ell(ctx, lx + 13, ly + 12, 6, 3.6, '#fff'); ell(ctx, lx + 13, ly + 12, 2.2, 2.2, alarm ? C.red : INK);
    txt(ctx, 'B', lx + 29, ly + 15.5, { size: 9, color: 'rgba(255,255,255,0.6)' });
  }
  if (G.call && G.mode !== 'idle') {
    const pulse = 1 + Math.sin(G.f * 0.3) * 0.04;
    ctx.save(); ctx.translate(128, 86); ctx.scale(pulse, pulse);
    fillRR(ctx, -70, -22, 140, 44, 12, 'rgba(255,48,69,0.96)');
    txt(ctx, '¡Te están hablando!', 0, -4, { size: 12, align: 'center' });
    txt(ctx, 'Toca aquí o pulsa B', 0, 12, { size: 9, align: 'center', weight: 500 });
    ctx.restore();
  }
  if (G.call && G.mode === 'idle' && G.muted) chip(ctx, '¡Quita el silencio! →', 160, 168, { size: 10, bg: C.red, color: '#fff' });
}

/* =========================================================
   SCENES
   ========================================================= */
function droopFx(ctx, h, z, nod, sleeping) {
  const lid = sleeping ? h : Math.max(0, z - 0.3) / 0.7 * (h * 0.32 + nod * h * 0.14);
  if (lid > 0) {
    ctx.fillStyle = lin(ctx, 0, 0, 0, lid + 8, [[0, '#000'], [0.85, '#000'], [1, 'rgba(0,0,0,0)']]); ctx.fillRect(0, 0, SW, lid + 8);
    ctx.fillStyle = lin(ctx, 0, h - lid - 8, 0, h, [[0, 'rgba(0,0,0,0)'], [0.15, '#000'], [1, '#000']]); ctx.fillRect(0, h - lid - 8, SW, lid + 8);
  }
}
const droopOf = () => { const z = drowsy(), nod = z > 0 ? (Math.sin(G.f * 0.04) * 0.5 + 0.5) : 0, sleeping = G.freeze > 0 && G.msg === MSG.bore; return { z, nod, sleeping, d: sleeping ? 60 : (z * 0.8 + nod * z * 0.4) * 34 }; };

SCENES.play = {
  enter() { newGame(); },
  update() {
    if (pressed('start')) { paused = !paused; SFX.tap(); }
    if (paused) { if (ptr.tap) paused = false; return; }
    if (pressed('select') || tapIn(...MIC_BTN)) { G.muted = !G.muted; SFX.mute(G.muted); }
    G.f++;
    if (G.freeze > 0) { if (--G.freeze === 0 && G.strikes >= 3) go('over'); return; }
    const dt = 1 / 60;
    G.time += dt;
    if (G.catT >= 0 && ++G.catT > 260) G.catT = -1;
    if (G.eatT > 0) G.eatT--;
    if (!G.call && !G.reply) { G.lineT -= dt; if (G.lineT <= 0) nextLine(); }
    updateCall();
    G.tearing = false;
    const lookTap = tapIn(...LOOK_BTN) || (G.call && G.mode !== 'idle' && tapIn(58, 64, 140, 44));
    if (G.mode === 'idle') {
      if (pressed('left')) { G.sel = (G.sel + 2) % 3; SFX.tap(); }
      if (pressed('right')) { G.sel = (G.sel + 1) % 3; SFX.tap(); }
      let start = pressed('a');
      DESK_OBJ.forEach((o, i) => { const [x, y, w, h] = o.box; if (tapIn(x - 4, y - 4, w + 8, h + 8) || tapIn(x, 158, w, 12)) { G.sel = i; start = true; } });
      if (start) { G.mode = DESK_OBJ[G.sel].key; SFX.ok(); ptr.tap = false; }
    } else if (pressed('b') || lookTap) { G.mode = 'idle'; SFX.back(); }
    else ACT[G.mode].update();
    const loud = isLoud();
    if (G.mode === 'idle') { G.bore += dt / (G.sharing ? 12 : 16); G.sus -= dt / 5; }
    else {
      G.bore -= dt / 6;
      let r = { nails: 1 / 17, miga: 1 / 26, pack: 1 / 20 }[G.mode];
      if (G.noisy && !G.muted && !loud) r += 1 / 2.4;
      G.sus += dt * r * (G.sharing ? 0.35 : 1);
    }
    G.noisy = false;
    G.sus = clamp(G.sus, 0, 1); G.bore = clamp(G.bore, 0, 1);
    if (G.sus >= 1) strike('sus'); else if (G.bore >= 1) strike('bore');
    if (G.time >= MEETING_SECONDS && !G.call && G.freeze === 0) go('question');
  },
  drawTop(ctx) {
    const D = droopOf();
    ctx.save(); ctx.translate(0, D.d); drawCall(ctx); ctx.restore();
    ctx.fillStyle = '#000'; ctx.fillRect(0, 0, SW, D.d);
    droopFx(ctx, TH, D.z, D.nod, D.sleeping);
    if (G.freeze > 0 && G.msg) {
      ctx.fillStyle = 'rgba(255,255,255,0.95)'; ctx.fillRect(0, 56, SW, 62);
      txt(ctx, G.msg.title, 128, 84, { size: 20, align: 'center', color: INK });
      txt(ctx, G.msg.sub, 128, 104, { size: 11, align: 'center', weight: 500, color: INK });
    }
  },
  drawBot(ctx) {
    const D = droopOf();
    ctx.save(); ctx.translate(0, D.d);
    if (G.mode === 'idle') drawDesk(ctx); else ACT[G.mode].draw(ctx);
    ctx.restore();
    ctx.fillStyle = '#000'; ctx.fillRect(0, 0, SW, D.d);
    droopFx(ctx, BH, D.z, D.nod, D.sleeping);
    drawUI(ctx);
    if (G.freeze > 0 && G.msg) { fillRR(ctx, 60, 70, 136, 50, 10, C.red); txt(ctx, G.msg.title, 128, 92, { size: 13, align: 'center' }); for (let k = 0; k < 3; k++) ell(ctx, 112 + k * 16, 106, 4, 4, k < G.strikes ? '#fff' : 'rgba(255,255,255,0.3)'); }
    if (paused) { ctx.fillStyle = 'rgba(17,17,17,0.88)'; ctx.fillRect(0, 0, SW, BH); txt(ctx, 'Pausa', 128, 90, { size: 20, align: 'center' }); txt(ctx, 'La reunión no se pausa. Pero vale.', 128, 110, { size: 9.5, align: 'center', color: '#aaa', weight: 500 }); }
  },
};

/* ---------- title / how-to / join ---------- */
function bigButton(ctx, label, y) {
  const pulse = 1 + Math.sin(st * 0.12) * 0.03;
  ctx.save(); ctx.translate(128, y); ctx.scale(pulse, pulse);
  fillRR(ctx, -70, -16, 140, 32, 16, '#fff'); rr(ctx, -70, -16, 140, 32, 16); ctx.strokeStyle = INK; ctx.lineWidth = 1.2; ctx.stroke();
  txt(ctx, label, 0, 4.5, { size: 12, align: 'center', color: INK });
  ctx.restore();
}
const bigTapped = y => tapIn(58, y - 18, 140, 36);
function webcam(ctx, cx, cy, s, on) {
  fillRR(ctx, cx - 40 * s, cy - 14 * s, 80 * s, 28 * s, 14 * s, lin(ctx, 0, cy - 14 * s, 0, cy + 14 * s, [[0, '#3a3a3a'], [1, '#0e0e0e']]));
  ell(ctx, cx, cy, 11 * s, 11 * s, '#050505');
  ctx.fillStyle = rad(ctx, cx - 3 * s, cy - 3 * s, 0.5, cx, cy, 9 * s, [[0, '#9a9a9a'], [0.4, '#2a2a2a'], [1, '#050505']]); ctx.beginPath(); ctx.arc(cx, cy, 8 * s, 0, Math.PI * 2); ctx.fill();
  ell(ctx, cx - 3 * s, cy - 3.5 * s, 2 * s, 1.3 * s, 'rgba(255,255,255,0.7)', -0.6);
  if (on) { ctx.fillStyle = rad(ctx, cx + 24 * s, cy, 0, cx + 24 * s, cy, 9 * s, [[0, 'rgba(255,255,255,0.9)'], [1, 'rgba(255,255,255,0)']]); ctx.fillRect(cx + 15 * s, cy - 9 * s, 18 * s, 18 * s); }
  ell(ctx, cx + 24 * s, cy, 1.8 * s, 1.8 * s, on ? '#fff' : '#333');
}
function deskDim(ctx, a = 0.55) { fitWide(ctx, IMG.mesa); laptopInk(ctx); ctx.fillStyle = `rgba(17,17,17,${a})`; ctx.fillRect(0, 0, SW, BH); }

SCENES.boot = {
  update() { if (st > 140 || ((ptr.tap || pressed('a') || pressed('start')) && st > 10)) go('title'); },
  drawTop(ctx) { ctx.fillStyle = '#000'; ctx.fillRect(0, 0, SW, TH); ctx.globalAlpha = clamp(st / 40, 0, 1) * clamp((140 - st) / 30, 0, 1); txt(ctx, 'Sofía Escarda', 128, 96, { size: 16, align: 'center', weight: 300, ls: 2 }); ctx.globalAlpha = 1; },
  drawBot(ctx) { ctx.fillStyle = '#000'; ctx.fillRect(0, 0, SW, BH); },
};
SCENES.title = {
  update() { if (pressed('start') || pressed('a') || ptr.tap) { SFX.ok(); go('howto'); } },
  drawTop(ctx) {
    ctx.fillStyle = rad(ctx, 128, 60, 10, 128, 90, 200, [[0, '#262626'], [1, '#000']]); ctx.fillRect(0, 0, SW, TH);
    webcam(ctx, 128, 58, 1.3, (st >> 5) % 2 === 0);
    txt(ctx, 'Cámara encendida', 128, 128, { size: 24, align: 'center' });
    txt(ctx, 'Aguanta la reunión. Que no te pillen.', 128, 148, { size: 10, align: 'center', color: '#9a9a9a', weight: 500 });
  },
  drawBot(ctx) {
    deskDim(ctx);
    bigButton(ctx, 'Entrar a la reunión', 96);
    const n = store.n; if (n > 0) txt(ctx, n + (n === 1 ? ' reunión sobrevivida' : ' reuniones sobrevividas'), 128, 140, { size: 9, align: 'center' });
    txt(ctx, 'Un juego de Sofía Escarda', 128, 178, { size: 8, align: 'center', color: '#bbb', weight: 500 });
  },
};
SCENES.howto = {
  update() { if (st > 20 && (pressed('a') || pressed('start') || ptr.tap)) { SFX.ok(); go('join'); } },
  drawTop(ctx) {
    ctx.fillStyle = '#000'; ctx.fillRect(0, 0, SW, TH);
    txt(ctx, '4:00', 128, 70, { size: 46, align: 'center' });
    txt(ctx, 'de reunión.', 128, 94, { size: 14, align: 'center' });
    txt(ctx, 'Arriba, lo que ven ellos.', 128, 128, { size: 11, align: 'center', color: '#9a9a9a', weight: 500 });
    txt(ctx, 'Abajo, lo que haces tú.', 128, 144, { size: 11, align: 'center', color: '#9a9a9a', weight: 500 });
  },
  drawBot(ctx) {
    deskDim(ctx, 0.82);
    const rows = [['Toca un objeto', 'para entretenerte.'], ['Si te hablan,', 'mira a cámara (B).'], ['Si haces ruido,', 'silénciate (micro).']];
    rows.forEach(([a, b], i) => { txt(ctx, a, 30, 34 + i * 34, { size: 11 }); txt(ctx, b, 30, 48 + i * 34, { size: 11, color: '#b5b5b5', weight: 500 }); ell(ctx, 18, 38 + i * 34, 3, 3, '#fff'); });
    bigButton(ctx, 'Vale', 160);
  },
};
SCENES.join = {
  update() { if (st === 100) SFX.join(); if (st > 130) go('play'); },
  drawTop(ctx) {
    ctx.fillStyle = '#000'; ctx.fillRect(0, 0, SW, TH);
    if (st < 60) { for (let i = 0; i < 10; i++) { const a = i / 10 * Math.PI * 2 + st * 0.1; ell(ctx, 128 + Math.cos(a) * 14, 80 + Math.sin(a) * 14, 1.8, 1.8, `rgba(255,255,255,${0.15 + (i / 10) * 0.85})`); } txt(ctx, 'Conectando…', 128, 120, { size: 10, align: 'center', color: '#9a9a9a', weight: 500 }); }
    else { ctx.save(); rr(ctx, 48, 14, 160, 120, 8); ctx.clip(); if (IMG.llamada.complete) callImg(ctx, 5, 48, 14, 160, 120, 0, 1, { lids: blinkOf(5), talk: 0 }); else { roomBg(ctx, "purple", 48, 14, 160, 120, st); drawPersonR(ctx, 128, 164, 2.4, PEOPLE[5], {}); } ctx.restore(); txt(ctx, 'Estás guapísima.', 128, 156, { size: 11, align: 'center' }); txt(ctx, '(No mires tu cara)', 128, 170, { size: 9, align: 'center', color: '#777', weight: 500 }); }
  },
  drawBot(ctx) {
    fitWide(ctx, IMG.mesa); laptopInk(ctx);
    if (st > 60) { fillRR(ctx, 60, 70, 136, 50, 10, 'rgba(17,17,17,0.88)'); txt(ctx, 'Cámara: encendida', 128, 90, { size: 10, align: 'center' }); txt(ctx, 'Micro: encendido', 128, 106, { size: 10, align: 'center', color: '#bbb' }); }
  },
};

/* ---------- end of meeting ---------- */
const ANSWERS = [
  { a: '¿Puedes repetirlo todo?', r: 'Claro. Empiezo desde el principio.', end: 'De momento.' },
  { a: 'Ninguna. Clarísimo.', r: 'Genial. El lunes lo presentas tú.', end: 'El lunes presentas tú.' },
  { a: 'Esto podía ser un email.', r: 'Lo hablamos en otra reunión.', end: 'Habrá otra reunión.' },
];
SCENES.question = {
  enter() { G.sel = 0; G.answer = -1; G.mode = 'idle'; G.sharing = false; G.call = null; G.bore = 0; G.reply = null; G.line = { s: 0, t: 'Bueno, ¿alguna pregunta?' }; this.stage = 0; this.t = 0; },
  update() {
    G.f++; this.t++;
    if (this.stage === 0 && this.t === 170) { G.line = { s: 0, t: '¿Tú?' }; SFX.alert(); }
    if (this.stage === 0 && this.t > 190) {
      if (pressed('up')) { G.sel = (G.sel + 2) % 3; SFX.tap(); }
      if (pressed('down')) { G.sel = (G.sel + 1) % 3; SFX.tap(); }
      let pk = pressed('a') ? G.sel : -1;
      ANSWERS.forEach((_, i) => { if (tapIn(16, 38 + i * 42, 224, 34)) pk = i; });
      if (pk >= 0) { G.answer = pk; this.stage = 1; this.t = 0; G.line = null; G.reply = { t: ANSWERS[pk].a, timer: 1e9 }; SFX.ok(); }
    } else if (this.stage === 1) {
      if (this.t === 140) { G.reply = null; G.line = { s: 0, t: G.answer === 2 ? '...' : ANSWERS[G.answer].r }; }
      if (G.answer === 2 && this.t === 240) G.line = { s: 0, t: ANSWERS[2].r };
      if (this.t === (G.answer === 2 ? 420 : 340)) SFX.leave();
      if (this.t > (G.answer === 2 ? 460 : 380)) { store.n = store.n + 1; go('result'); }
    }
  },
  drawTop(ctx) {
    ctx.fillStyle = '#0b0b0b'; ctx.fillRect(0, 0, SW, TH);
    txt(ctx, 'Sync semanal Q3', 15, 10.5, { size: 8, color: '#9a9a9a', weight: 500 }); txt(ctx, '0:00', 250, 10.5, { size: 9, align: 'right' });
    ctx.save(); rr(ctx, 4, 16, 248, 115, 4); ctx.clip(); if (IMG.llamada.complete) callImg(ctx, 0, 4, 16, 248, 115, 0, 1, { lids: blinkOf(0), talk: G.line && G.line.t !== "..." ? talkOf(0) : 0 }); else { roomBg(ctx, "office", 4, 16, 248, 115, G.f); drawPersonR(ctx, 128, 161, 2.6, PEOPLE[0], {}); } ctx.restore();
    drawTileR(ctx, 5, 190, 92, 58, 36, 0.8);
    drawCaptionR(ctx, G.reply ? { name: 'Tú', t: G.reply.t, col: '#fff' } : G.line ? { name: 'Jefe', t: G.line.t, col: '#e6e6e6' } : null);
  },
  drawBot(ctx) {
    fitWide(ctx, IMG.mesa); laptopInk(ctx);
    if (this.stage === 0 && this.t > 190) {
      ctx.fillStyle = 'rgba(17,17,17,0.82)'; ctx.fillRect(0, 0, SW, BH);
      txt(ctx, 'No has escuchado nada.', 128, 26, { size: 10, align: 'center', color: '#aaa', weight: 500 });
      ANSWERS.forEach((an, i) => { const on = i === G.sel; fillRR(ctx, 16, 38 + i * 42, 224, 34, 10, on ? '#fff' : 'rgba(255,255,255,0.1)'); txt(ctx, an.a, 128, 59 + i * 42, { size: 11.5, align: 'center', color: on ? INK : '#ddd' }); });
    }
  },
};
SCENES.result = {
  update() { if (st === 12) SFX.win(); if (st > 40 && (pressed('a') || bigTapped(156))) { SFX.ok(); go('join'); } if (st > 40 && pressed('start')) go('title'); },
  drawTop(ctx) {
    ctx.fillStyle = rad(ctx, 128, 80, 10, 128, 90, 200, [[0, '#2a2a2a'], [1, '#000']]); ctx.fillRect(0, 0, SW, TH);
    txt(ctx, 'Sobreviviste.', 128, 82, { size: 28, align: 'center' });
    txt(ctx, ANSWERS[G.answer].end, 128, 108, { size: 13, align: 'center', color: '#bbb', weight: 500 });
  },
  drawBot(ctx) {
    deskDim(ctx, 0.85);
    const done = G.nails.done.reduce((a, b) => a + b, 0);
    const rows = [['Uñas pintadas', done + ' de 5' + (G.nails.mess > 200 ? ' (regular)' : '')], ['Bola de miga', G.miga.r ? Math.round(G.miga.round * 100) + '% redonda' : 'ni empezada'], ['Paquetes abiertos', '' + G.pack.n], ['Pilladas', G.strikes + ' de 3']];
    rows.forEach(([a, b], i) => { txt(ctx, a, 28, 34 + i * 22, { size: 10.5, color: '#aaa', weight: 500 }); txt(ctx, b, 228, 34 + i * 22, { size: 10.5, align: 'right' }); });
    txt(ctx, store.n + (store.n === 1 ? ' reunión sobrevivida' : ' reuniones sobrevividas'), 128, 126, { size: 9, align: 'center' });
    bigButton(ctx, 'Otra reunión', 156);
  },
};
SCENES.over = {
  enter() { SFX.lose(); },
  update() { if (st > 40 && (pressed('a') || bigTapped(140))) { SFX.ok(); go('join'); } if (st > 40 && pressed('start')) go('title'); },
  drawTop(ctx) {
    ctx.fillStyle = '#000'; ctx.fillRect(0, 0, SW, TH);
    txt(ctx, 'Te han sacado', 128, 76, { size: 24, align: 'center' });
    txt(ctx, 'de la llamada.', 128, 100, { size: 14, align: 'center', color: '#9a9a9a', weight: 500 });
    const t = Math.floor(G.time); txt(ctx, 'Aguantaste ' + Math.floor(t / 60) + ':' + String(t % 60).padStart(2, '0') + ' de 4:00', 128, 136, { size: 10, align: 'center', color: '#666', weight: 500 });
  },
  drawBot(ctx) {
    deskDim(ctx, 0.85);
    txt(ctx, '"Ya te lo resumo por mail."', 128, 70, { size: 12, align: 'center', color: '#bbb', weight: 500 });
    bigButton(ctx, 'Volver a entrar', 140);
  },
};

/* =========================================================
   LOOP
   ========================================================= */
document.addEventListener('visibilitychange', () => { if (document.hidden && sceneName === 'play') paused = true; });
let acc = 0, last = performance.now();
function frame(now) {
  acc += Math.min(100, now - last); last = now;
  while (acc >= 1000 / 60) { scene.update(); st++; endInputFrame(); acc -= 1000 / 60; }
  begin(T); scene.drawTop(T); post(T, TH, 0.05);
  begin(B); scene.drawBot(B); post(B, BH, 0.04);
  requestAnimationFrame(frame);
}
go('boot');
requestAnimationFrame(frame);
