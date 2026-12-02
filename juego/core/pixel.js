// pixel.js — renderer for the two pixel versions. Same layout logic, two art directions:
//   v01 «indie monocromático»: 1-bit, ink and paper, ordered dither, editorial inverted labels
//   v02 «Game Boy en grises»: four flat greys, chunky 160 px screens, double-ruled windows
import { G, CAST, OBJECTS, MEETING, curLine, fmt, text, textW, wrap, ditherRect, bayer, loadFont, loadSheet, spr, clamp, rnd, SFX, note } from './core.js';

const KEYS = ['ramon', 'javi', 'marta', 'pau', 'guest', 'tu'];
export function makePixelRenderer(V, base = './') {
  const GB = V === 'v02';
  const top = GB ? [160, 112] : [256, 180], bot = GB ? [160, 120] : [256, 192];
  // palette: in v01 everything is black/white; tones become dither densities
  const C = GB ? { ink: '#0e0f11', dark: '#54575c', mid: '#959a9f', light: '#ccd0d5', paper: '#eef1f4' } : { ink: '#000', paper: '#fff' };
  const fillTone = (g, x, y, w, h, k) => { if (GB) { g.fillStyle = k < 0.15 ? C.ink : k < 0.45 ? C.dark : k < 0.7 ? C.mid : k < 0.9 ? C.light : C.paper; g.fillRect(x, y, w, h); } else { g.fillStyle = C.ink; g.fillRect(x, y, w, h); if (k > 0) ditherRect(g, x, y, w, h, k, C.paper); } };
  let RS, MS, FONTH;
  const R = { id: V, top, bot, cards: GB ? 'gray4' : 'dither1', cardPalette: GB ? [[14, 15, 17], [84, 87, 92], [149, 153, 159], [204, 208, 213], [238, 241, 244]] : [[0, 0, 0], [255, 255, 255]] };

  // ---------- layout of the bottom screen (desk seen from above) ----------
  const L = GB ? { lamp: [22, 42], toast: [64, 44], mags: [108, 42], mug: [144, 46], phone: [18, 82], polish: [50, 84], buds: [84, 92], parcel: [132, 86] }
               : { lamp: [30, 42], toast: [96, 44], mags: [166, 40], mug: [228, 48], phone: [30, 118], polish: [82, 120], buds: [128, 136], parcel: [208, 124] };
  const sprOf = id => id === 'mug' ? (G.sips > 0 ? 'mug' : 'mug_empty') : id === 'phone' ? (G.phoneUp ? 'phone_up' : 'phone') : id === 'lamp' ? (G.lampOn ? 'lamp_on' : 'lamp') : id;
  R.micRect = GB ? [112, 106, 46, 12] : [182, 174, 70, 15];
  R.soundRect = GB ? [118, 101, 12, 10] : [196, 163, 16, 15];
  R.hit = (x, y) => { let best = null, bd = 1e9; for (const id in L) { const f = MS.f[sprOf(id)]; if (!f) continue; const [cx, cy] = L[id], w = f[2], h = f[3]; if (Math.abs(x - cx) < w / 2 + 2 && Math.abs(y - cy) < h / 2 + 2) { const d = Math.hypot(x - cx, y - cy); if (d < bd) { bd = d; best = id; } } } return best; };

  R.init = async () => { await loadFont(); FONTH = 7; RS = await loadSheet(base + 'retratos'); MS = await loadSheet(base + 'mesa'); R.meta = await (await fetch(base + 'retratos.json')).json(); };

  // ---------- small UI vocabulary ----------
  const box = (g, x, y, w, h, fill, line) => { g.fillStyle = line; g.fillRect(x, y, w, h); g.fillStyle = fill; g.fillRect(x + 1, y + 1, w - 2, h - 2); };
  const chip = (g, s, x, y, inv = true) => { const w = textW(s) + 4; g.fillStyle = inv ? C.ink : C.paper; g.fillRect(x, y, w, FONTH + 3); text(g, s, x + 2, y + 2, inv ? C.paper : C.ink); return w; };
  const gbWin = (g, x, y, w, h) => { g.fillStyle = C.ink; g.fillRect(x, y, w, h); g.fillStyle = C.paper; g.fillRect(x + 1, y + 1, w - 2, h - 2); g.fillStyle = C.ink; g.fillRect(x + 2, y + 2, w - 4, h - 4); g.fillStyle = C.paper; g.fillRect(x + 3, y + 3, w - 6, h - 6); };
  const win = (g, x, y, w, h) => GB ? gbWin(g, x, y, w, h) : box(g, x, y, w, h, C.paper, C.ink);

  // ---------- tile backgrounds: one place per person ----------
  function tileBg(g, i, x, y, w, h, t) {
    if (!GB) return tileBg1(g, i, x, y, w, h);
    const k = KEYS[i];
    if (k === 'ramon') { fillTone(g, x, y, w, h, 0.78); for (let yy = y + 3; yy < y + h; yy += 9) { g.fillStyle = C.dark; g.fillRect(x, yy, w, 1); for (let xx = x + ((yy / 9) % 2 ? 2 : 6); xx < x + w; xx += 5) g.fillRect(xx, yy - 7, 1 + (xx % 3), 7); } }
    else if (k === 'javi') { const hz = y + Math.round(h * 0.55); fillTone(g, x, y, w, hz - y, 0.92); fillTone(g, x, hz, w, 3, 0.35); fillTone(g, x, hz + 3, w, y + h - hz - 3, 0.62); g.fillStyle = C.dark; for (let k2 = 0; k2 < 6; k2++) g.fillRect(x + 6 + k2, y + h - 12 - k2 * 3, 2, 3); g.fillRect(x + 2, y + 6, 10, 1); g.fillRect(x + 6, y + 5, 6, 1); }
    else if (k === 'marta') { fillTone(g, x, y, w, h, 0.1); fillTone(g, x + w * 0.58, y + 3, w * 0.4, h * 0.5, 0.8); g.fillStyle = C.dark; g.fillRect(x + w * 0.58, y + h * 0.3, w * 0.4, 1); }
    else if (k === 'pau') { fillTone(g, x, y, w, h, 0.85); g.fillStyle = C.mid; for (let yy = y + h * 0.45; yy < y + h; yy += 5) g.fillRect(x, yy | 0, w, 1); for (let xx = x; xx < x + w; xx += 5) g.fillRect(xx, y + h * 0.45 | 0, 1, h * 0.55); fillTone(g, x + 4, y + 4, 16, 11, 0.4); }
    else if (k === 'tu') { fillTone(g, x, y, w, h, 0.88); fillTone(g, x + w - 16, y + 4, 12, 16, 0.3); g.fillStyle = C.ink; g.fillRect(x + w - 16, y + 4, 12, 1); }
    else { g.fillStyle = C.dark; g.fillRect(x, y, w, h); }
  }
  // v01: paper walls, a few ink lines; flat areas stay pure white so the faces carry the texture
  function tileBg1(g, i, x, y, w, h) {
    const k = KEYS[i], P = (a, b, c, d) => g.fillRect(x + a | 0, y + b | 0, c | 0, d | 0), ink = () => g.fillStyle = C.ink;
    g.fillStyle = C.paper; g.fillRect(x, y, w, h); ink();
    const frame = (a, b, c, d) => { P(a, b, c, 1); P(a, b + d - 1, c, 1); P(a, b, 1, d); P(a + c - 1, b, 1, d); };
    if (k === 'ramon') {            // office: one shelf with sparse spines on each side, wall left blank around the head
      [[2, 22], [w - 22, 20]].forEach(([sx, sw]) => { P(sx, 14, sw, 1); P(sx, 30, sw, 1);
        let xx = sx + 1; [3, 2, 3, 1, 2, 3, 2].forEach((bw, n) => { if (xx + bw > sx + sw - 1) return; const bh = 8 + (n * 5) % 5; if (n % 3 === 1) frame(xx, 14 - bh, bw + 1, bh); else P(xx, 14 - bh, bw, bh); xx += bw + 2; });
        xx = sx + 2; [2, 3, 2].forEach((bw, n) => { P(xx, 30 - 9 - n, bw, 9 + n); xx += bw + 3; }); }); }
    else if (k === 'javi') {        // home: horizon of a sofa back, one framed print, a lamp line
      const hz = Math.round(h * 0.62); P(0, hz, w, 1); P(0, hz + 2, w, 1);
      frame(4, 5, 16, 12); P(7, 12, 4, 1); P(9, 9, 1, 3); P(12, 10, 5, 1);
      P(w - 10, 4, 1, hz - 4); P(w - 14, 4, 9, 1); P(w - 13, 3, 7, 1); }
    else if (k === 'marta') {       // phone: corner of a window, two mullions
      frame(w * 0.6, 4, w * 0.36, h * 0.46); P(w * 0.6, 4 + h * 0.23, w * 0.36, 1); P(w * 0.78, 4, 1, h * 0.46); }
    else if (k === 'pau') {         // external: tiled kitchen wall, open grid, and a small frame
      const ty = Math.round(h * 0.5); P(0, ty, w, 1); for (let yy = ty + 8; yy < h; yy += 8) P(0, yy, w, 1); for (let xx = 4; xx < w; xx += 10) P(xx, ty, 1, h - ty);
      frame(4, 5, 14, 10); P(6, 12, 10, 1); }
    else if (k === 'tu') {          // you: a window and a cable, nothing else
      frame(w - 18, 4, 14, 18); P(w - 11, 4, 1, 18); P(w - 18, 12, 14, 1); }
    else { g.fillStyle = C.ink; g.fillRect(x, y, w, h); }   // guest, camera off: flat black
  }
  function portrait(g, i, x, y) {
    const k = KEYS[i], s = G.P[i], m = R.meta.cast[k];
    if (k === 'guest') { spr(g, RS, 'guest', x, y); return; }
    let dy = 0; if (s.nod && s.nod > 0.4) dy = 1; if (CAST[i].laggy && !(s.frozen > 0)) dy += Math.round(Math.sin(G.T * 9) * 0.6);
    if (CAST[i].you) dy += G.held || G.phoneUp ? 2 : Math.round(G.nod * 3);
    spr(g, RS, k, x, y + dy);
    const eye = s.blink ? 'eye_blink' : CAST[i].you && G.sleep > 0.55 ? 'eye_sleepy' : s.gaze[1] > 0 || s.mood === 'down' ? 'eye_down' : s.gaze[0] !== 0 ? 'eye_side' : 'eye_open';
    const brow = s.mood === 'frown' ? 'brow_frown' : s.mood === 'yawn' || s.mood === 'smile' ? 'brow_up' : 'brow';
    const mouth = s.mood === 'yawn' ? 'm_yawn' : s.talk && s.mouth ? (s.mouth === 2 ? 'm_open2' : 'm_open') : s.mood === 'smile' ? 'm_smile' : s.mood === 'frown' ? 'm_tight' : 'm_closed';
    const flip = s.gaze[0] < 0, bo = GB ? 2 : 3;
    m.eyes.forEach(([ex, ey], n) => { spr(g, RS, eye, x + ex, y + dy + ey, flip); spr(g, RS, brow, x + ex, y + dy + ey - bo, n === 1 && brow === 'brow_frown'); });
    spr(g, RS, mouth, x + m.mouth[0], y + dy + m.mouth[1]);
  }
  const cat = ['  # #     ', '  ####    ', ' #o#o#  # ', ' ######  #', '  ###### #', '  ####### ', '  # #  # #'];
  function drawCat(g, x, y) { for (let r = 0; r < cat.length; r++) for (let c = 0; c < cat[r].length; c++) { const ch = cat[r][c]; if (ch === ' ') continue; g.fillStyle = ch === 'o' ? C.paper : C.ink; g.fillRect(x + c, y + r, 1, 1); } }

  // ---------- TOP: the call ----------
  const TT = GB ? { gx: 2, gy: 10, gw: 156, gh: 74, cap: 86, bar: 101 } : { gx: 3, gy: 12, gw: 250, gh: 118, cap: 133, bar: 162 };
  const tiles = []; { const tw = Math.floor((TT.gw - 4) / 3), th = Math.floor((TT.gh - 2) / 2); for (let i = 0; i < 6; i++) tiles.push([TT.gx + (i % 3) * (tw + 2), TT.gy + Math.floor(i / 3) * (th + 2), tw, th]); }
  R.drawTop = (g, t) => {
    const [W, H] = top; g.fillStyle = C.ink; g.fillRect(0, 0, W, H);
    if (G.phase === 'welcome' || G.phase === 'end') return;
    if (G.phase === 'lobby') return lobby(g, t);
    if (G.phase === 'connect') { text(g, 'Conectando con la reunión…', W / 2, H / 2 - 8, C.paper, 'center'); const bw = GB ? 60 : 90, n = Math.floor((t * 6) % 10); for (let k = 0; k < 10; k++) { g.fillStyle = k <= n ? C.paper : (GB ? C.dark : C.ink); g.fillRect(W / 2 - bw / 2 + k * (bw / 10), H / 2 + 4, bw / 10 - 1, 3); } if (!GB) { g.fillStyle = C.paper; } return; }
    // header
    const blink = Math.floor(t * 1.6) % 2; g.fillStyle = C.paper; if (blink) g.fillRect(3, 3, 3, 3); text(g, 'REC', 9, 2, C.paper);
    text(g, GB ? 'SYNC SEMANAL' : 'Sync semanal', W / 2, 2, C.paper, 'center'); text(g, `10:${String(2 + Math.floor(G.callT / 60)).padStart(2, '0')}`, W - 3, 2, C.paper, 'right');
    const spk = curLine()[0];
    tiles.forEach(([x, y, w, h], i) => {
      if (!G.joined[i]) { g.fillStyle = GB ? C.dark : C.ink; g.fillRect(x, y, w, h); if (!GB) { g.fillStyle = C.paper; for (let k = 0; k < w; k += 3) g.fillRect(x + k, y, 1, 1), g.fillRect(x + k, y + h - 1, 1, 1); } return; }
      g.save(); g.beginPath(); g.rect(x, y, w, h); g.clip();
      tileBg(g, i, x, y, w, h, t);
      const S = R.meta.size; portrait(g, i, x + Math.round((w - S[0]) / 2) + (i === 2 && !GB ? -4 : 0), y + h - S[1] + (GB ? 3 : 4));
      if (KEYS[i] === 'pau') { const ct = (t % 19) / 19; if (ct < 0.6) drawCat(g, x - 12 + ct * (w + 24) / 0.6, y + h - 9); }
      if (KEYS[i] === 'marta') { const bw = Math.round(w * (GB ? 0.12 : 0.13)); fillTone(g, x, y, bw, h, 0); fillTone(g, x + w - bw, y, bw, h, 0); }       // vertical phone framing
      const s = G.P[i];
      if (s.frozen > 0 || G.freeze) { for (let r = 0; r < 4; r++) { const yy = y + ((t * 40 + r * 17) % h) | 0; g.drawImage(g.canvas, x, yy, w, 2, x + (r % 2 ? 3 : -3), yy, w, 2); } }
      g.restore();
      // chrome: name chip, mic, speaking frame, weak connection
      const name = GB ? CAST[i].short.toUpperCase().slice(0, 9) : CAST[i].name;
      const muted = CAST[i].you ? !G.mic : CAST[i].open ? false : !(spk === i);
      const cw = chip(g, name, x + 1, y + h - FONTH - 4, true);
      if (muted) spr(g, MS, 'i_micoff', x + cw + 5, y + h - FONTH + (GB ? -1 : 0));
      if (spk === i && !(s.frozen > 0)) { g.fillStyle = C.paper; g.fillRect(x, y, w, 1); g.fillRect(x, y + h - 1, w, 1); g.fillRect(x, y, 1, h); g.fillRect(x + w - 1, y, 1, h); if (Math.floor(t * 6) % 2) { g.fillRect(x + w - 8, y + 3, 1, 3); g.fillRect(x + w - 6, y + 2, 1, 5); g.fillRect(x + w - 4, y + 3, 1, 3); } }
      if (s.weak) chip(g, GB ? 'MALA CONEX.' : 'Conexión inestable', x + 1, y + 1, false);
    });
    // captions
    const cl = curLine();
    if (cl[0] >= 0) { const who = CAST[cl[0]].short, cap = cl[2] || cl[1], maxW = W - 8; const all = wrap(`${who}: ${cap}`, maxW), per = GB ? 1 : 2, page = Math.floor(G.lineT / (GB ? 1.7 : 3.4)) % Math.ceil(all.length / per), lines = all.slice(page * per, page * per + per);
      lines.forEach((ln, k) => { const y = TT.cap + k * (FONTH + 3); if (!GB) { g.fillStyle = C.ink; g.fillRect(2, y - 1, W - 4, FONTH + 3); } text(g, ln, 4, y, C.paper); });
      if (page === 0) { const nw = textW(who + ':'); g.fillStyle = C.paper; g.fillRect(3, TT.cap - 1, nw + 2, FONTH + 2); text(g, who + ':', 4, TT.cap, C.ink); } }
    // control bar
    const by = TT.bar; g.fillStyle = GB ? C.dark : C.ink; g.fillRect(0, by, W, H - by); if (!GB) { g.fillStyle = C.paper; g.fillRect(0, by, W, 1); }
    const icons = [G.mic ? 'i_mic' : 'i_micoff', 'i_cal', G.soundOn === false ? 'i_spkoff' : 'i_spk'];
    const bx = GB ? 70 : 112; icons.forEach((n, k) => { const x = bx + k * (GB ? 14 : 22), y = by + (GB ? 3 : 4); box(g, x - 2, y - 1, GB ? 12 : 16, GB ? 9 : 11, C.paper, C.paper); spr(g, MS, n, x + (GB ? 4 : 6), y + 4); });
    const hx = GB ? 116 : 186; g.fillStyle = C.paper; g.fillRect(hx, by + (GB ? 2 : 3), GB ? 22 : 34, GB ? 9 : 11); text(g, GB ? 'FIN' : 'Colgar', hx + (GB ? 11 : 17), by + (GB ? 3 : 5), C.ink, 'center');
    text(g, GB ? fmt(Math.min(MEETING, Math.max(0, G.T - G.startT)) * (G.live ? 1 : 0)) : 'Sync semanal', 4, by + (GB ? 3 : 5), C.paper);
    // HR notification
    if (G.toast) { const tw = GB ? 104 : 150, th = GB ? 30 : 34, tx = W - tw - 3, ty = TT.gy + 2; win(g, tx, ty, tw, th);
      spr(g, MS, G.toast.app === 'Correo' ? 'i_mail' : 'i_cal', tx + (GB ? 9 : 9), ty + (GB ? 8 : 8)); text(g, GB ? G.toast.app.toUpperCase() : G.toast.app, tx + (GB ? 16 : 17), ty + (GB ? 5 : 5), C.ink);
      const lines = wrap(G.toast.s, tw - 8).slice(0, 2); lines.forEach((ln, k) => text(g, ln, tx + 4, ty + (GB ? 14 : 15) + k * (FONTH + 2), C.ink)); }
    if (G.glitch > 0) { for (let k = 0; k < 18; k++) { const yy = Math.random() * H | 0; g.drawImage(g.canvas, 0, yy, W, 2, (Math.random() - 0.5) * 16 * G.glitch, yy, W, 2); } }
    lids(g, W, H);
  };
  function lobby(g, t) {
    const [W, H] = top, S = R.meta.size, px = GB ? 8 : 12, py = GB ? 14 : 18, pw = GB ? 76 : 120, ph = GB ? 70 : 112;
    box(g, px - 1, py - 1, pw + 2, ph + 2, C.paper, C.paper); g.save(); g.beginPath(); g.rect(px, py, pw, ph); g.clip(); tileBg(g, 5, px, py, pw, ph, t);
    const sc = GB ? 2 : 2; g.imageSmoothingEnabled = false; const tmp = document.createElement('canvas'); tmp.width = S[0]; tmp.height = S[1]; const tg = tmp.getContext('2d'); portrait(tg, 5, 0, 0); g.drawImage(tmp, px + (pw - S[0] * sc) / 2, py + ph - S[1] * sc + 4, S[0] * sc, S[1] * sc); g.restore();
    chip(g, 'Tú', px + 2, py + ph - FONTH - 5, true);
    const cx = GB ? 122 : 192; text(g, GB ? 'SYNC SEMANAL' : 'Sync semanal', cx, GB ? 32 : 50, C.paper, 'center');
    const lines = G.lobbyAdmitted ? (GB ? ['TE HAN', 'ADMITIDO'] : ['El anfitrión te ha', 'admitido en la reunión']) : (GB ? ['EL ANFITRIÓN', 'TE DEJARÁ', 'ENTRAR'] : ['El anfitrión te permitirá', 'entrar en breve']);
    lines.forEach((l, k) => text(g, l, cx, (GB ? 60 : 92) + k * (FONTH + 3), C.paper, 'center'));
    if (!G.lobbyAdmitted) for (let k = 0; k < 8; k++) { const a = k / 8 * Math.PI * 2 + t * 4, on = (k + Math.floor(t * 8)) % 8 < 3; g.fillStyle = on ? C.paper : (GB ? C.dark : C.ink); g.fillRect(Math.round(cx + Math.cos(a) * 5), Math.round((GB ? 48 : 76) + Math.sin(a) * 5), 2, 2); }
    [['i_micoff', 0], ['i_cal', 1]].forEach(([n, k]) => { const x = px + pw / 2 - 10 + k * 20, y = py + ph - 14; box(g, x - 7, y - 6, 14, 12, C.paper, C.ink); spr(g, MS, n, x, y); });
  }


  // ---------- ACCIONES: cada objeto se usa de verdad (uñas, bolitas de miga, paquete, revista, auricular) ----------
  // Una viñeta en primer plano sobre la mesa; avanza sola y más rápido si mueves el lápiz. Lo que haces deja huella.
  const A = { id: null, t: 0, k: 0, last: [0, 0], game: -1, nails: 0, balls: 0, pops: 0, page: 1, opened: false };
  const NAMES = { polish: 'Pintándote las uñas', toast: 'Haciendo bolitas de miga', parcel: 'Abriendo el paquete', mags: 'Hojeando una revista', buds: 'Con un auricular puesto' };
  R.actionLabel = () => A.id && NAMES[A.id];
  function resetIfNew() { if (A.game !== G.startT) { Object.assign(A, { game: G.startT, nails: 0, balls: 0, pops: 0, page: 1, opened: false, id: null }); } }
  function marks(g, W, H) {
    if (!G.live && G.phase !== 'ending') return; resetIfNew();
    const ink = C.ink;
    // uñas pintadas en la mano izquierda
    if (A.nails) { const hx = GB ? 28 : 44, hy = H - (GB ? 14 : 22); g.fillStyle = ink; for (let k = 0; k < Math.min(5, A.nails); k++) g.fillRect(hx - 8 + k * 4, hy - 9 - (k === 2 ? 1 : 0), 2, 2); }
    // bolitas de miga junto a la tostada
    if (A.balls) { const [tx, ty] = L.toast; for (let k = 0; k < Math.min(12, A.balls); k++) { const x = tx - 14 + (k % 6) * 5, y = ty + (GB ? 12 : 16) + Math.floor(k / 6) * 4; g.fillStyle = ink; g.fillRect(x, y, 3, 2); g.fillRect(x + 1, y - 1, 1, 1); } }
  }
  function action(g, W, H, t, dt) {
    resetIfNew();
    const id = G.held; if (!NAMES[id]) return;
    if (A.id !== id) { A.id = id; A.t = 0; A.k = 0; }
    const mv = Math.hypot(G.pointer.x - A.last[0], G.pointer.y - A.last[1]); A.last = [G.pointer.x, G.pointer.y];
    const speed = 1 + Math.min(2, mv / 3);                      // mover el lápiz acelera la acción
    A.t += dt * speed;
    const vw = GB ? 92 : 132, vh = GB ? 52 : 70, vx = Math.round((W - vw) / 2), vy = GB ? 30 : 40;
    win(g, vx, vy, vw, vh);
    g.save(); g.beginPath(); g.rect(vx + 2, vy + 2, vw - 4, vh - 4); g.clip();
    const cx = vx + vw / 2, cy = vy + vh / 2, ink = C.ink, paper = C.paper, sc = GB ? 0.7 : 1;
    const R2 = (x, y, w, h, c = ink) => { g.fillStyle = c; g.fillRect(Math.round(x), Math.round(y), Math.max(1, Math.round(w)), Math.max(1, Math.round(h))); };
    const frame = (x, y, w, h) => { R2(x, y, w, 1); R2(x, y + h - 1, w, 1); R2(x, y, 1, h); R2(x + w - 1, y, 1, h); };
    if (id === 'polish') {
      // mano abierta, cuatro dedos y el pulgar; el pincel pasa de uña en uña
      const per = 1.6, n = Math.min(5, Math.floor(A.t / per)), f = (A.t % per) / per;
      if (n > A.k) { A.k = n; A.nails = Math.max(A.nails, n); SFX.pick(); if (n === 5) note(pick(['Cinco uñas. Cero diapositivas.', 'Uñas listas. Nadie lo ha notado. Aún.', 'Secando. Como la reunión.']), 2.8); }
      const hx = cx - 30 * sc, hy = cy + 8 * sc;
      R2(hx, hy, 46 * sc, 16 * sc, paper); frame(hx, hy, 46 * sc, 16 * sc);                 // palma
      for (let k = 0; k < 4; k++) { const fx = hx + 4 * sc + k * 10 * sc, fh = (k === 1 || k === 2 ? 22 : 18) * sc, fy = hy - fh + 1; R2(fx, fy, 7 * sc, fh, paper); frame(fx, fy, 7 * sc, fh);
        const painted = k < n || (k === n && n < 5 && f > 0.5); if (painted) R2(fx + 1, fy + 1, 5 * sc, 5 * sc); else frame(fx + 1, fy + 1, 5 * sc, 5 * sc); }
      const tx = hx + 46 * sc, ty = hy + 2; R2(tx - 1, ty, 12 * sc, 7 * sc, paper); frame(tx - 1, ty, 12 * sc, 7 * sc); if (n >= 5) R2(tx + 6 * sc, ty + 1, 4 * sc, 5 * sc);
      // pincel
      if (n < 5) { const k = Math.min(3, n), bx = hx + 4 * sc + k * 10 * sc + 3 * sc + Math.sin(t * 18) * 1.5, by = hy - (k === 1 || k === 2 ? 22 : 18) * sc - 2;
        R2(bx - 1, by - 18 * sc, 3, 16 * sc); R2(bx, by - 2, 1, 3); }
      // frasco
      const bx2 = vx + vw - 22 * sc, by2 = vy + 10; R2(bx2, by2 + 8, 12 * sc, 14 * sc); R2(bx2 + 3 * sc, by2, 6 * sc, 8); ditherRect(g, Math.round(bx2 + 2), Math.round(by2 + 11), Math.round(8 * sc), 6, 0.5, paper);
    } else if (id === 'toast') {
      // la tostada pierde el borde y la miga se convierte en bolitas
      const per = 2.2, n = Math.floor(A.t / per), f = (A.t % per) / per;
      if (n > A.k) { A.k = n; A.balls++; SFX.tap(); if (A.balls === 6) note('Seis bolitas. Una por cada punto del orden del día.', 2.8); }
      const tx = vx + 10, ty = vy + 10, tw = 52 * sc, th = 44 * sc, bite = Math.min(14, A.balls * 1.5);
      R2(tx, ty, tw, th); ditherRect(g, Math.round(tx + 3), Math.round(ty + 3), Math.round(tw - 6 - bite), Math.round(th - 6), 0.25, paper);
      R2(tx + tw - bite - 3, ty + 3, bite, th - 6, paper);                                   // el borde arrancado
      for (let k = 0; k < 6; k++) R2(tx + tw - bite + (k * 7) % Math.max(1, bite), ty + 6 + k * 6 * sc, 1, 1);
      // la bolita que estás haciendo, entre dos dedos
      const rx = vx + vw - 40 * sc, ry = cy, r = 2 + f * 4; R2(rx - 12, ry - 14, 9, 22, paper); frame(rx - 12, ry - 14, 9, 22); R2(rx + 10, ry - 14, 9, 22, paper); frame(rx + 10, ry - 14, 9, 22);
      const wob = Math.sin(t * 20) * 1.5; R2(rx + 2 - r + wob, ry + 6 - r, r * 2, r * 2); R2(rx + 2 - r + 1 + wob, ry + 6 - r + 1, 1, 1, paper);
      for (let k = 0; k < Math.min(8, A.balls); k++) R2(vx + vw - 46 * sc + k * 5, vy + vh - 8, 3, 3);
    } else if (id === 'parcel') {
      // solapas que se abren y plástico de burbujas que vas explotando
      const open = Math.min(1, A.t / 1.2), cols = GB ? 5 : 7, rows = 3, total = cols * rows;
      if (open >= 1 && !A.opened) { A.opened = true; note(pick(['Plástico de burbujas. El mejor día del trimestre.', 'Segunda mano. Primera alegría.']), 2.6); }
      const pops = open < 1 ? 0 : Math.min(total, Math.floor((A.t - 1.2) / 0.45));
      if (pops > A.pops) { A.pops = pops; SFX.pick(); }
      const bw = vw - 30, bh = vh - 22, bx = vx + 15, by = vy + 14;
      R2(bx, by, bw, bh); R2(bx + 2, by + 2, bw - 4, bh - 4, paper);
      const fl = Math.round((1 - open) * (bw / 2)); R2(bx, by - 2, fl, bh + 2); R2(bx + bw - fl, by - 2, fl, bh + 2);   // solapas
      if (open >= 1) for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) { const k = r * cols + c, x = bx + 6 + c * ((bw - 12) / cols), y = by + 6 + r * ((bh - 10) / rows), d = Math.round(Math.min((bw - 12) / cols, (bh - 10) / rows) - 3);
        if (k < pops) { R2(x + d / 2 - 1, y + d / 2, 3, 1); } else { frame(x, y, d, d); R2(x + 1, y + 1, 1, 1); } }
      if (pops >= total && A.k === 0) { A.k = 1; note('Ni una burbuja viva. Ramón sigue hablando.', 2.6); }
    } else if (id === 'mags') {
      // revista abierta: pasas páginas
      const per = 1.8, n = Math.floor(A.t / per), f = (A.t % per) / per;
      if (n > A.k) { A.k = n; A.page += 2; SFX.flip(); }
      const pw = 46 * sc, ph = 50 * sc, mx = cx, my = vy + 8;
      R2(mx - pw, my, pw * 2, ph); R2(mx - pw + 1, my + 1, pw * 2 - 2, ph - 2, paper); R2(mx, my, 1, ph);
      for (let side = -1; side <= 1; side += 2) { const x0 = side < 0 ? mx - pw + 5 : mx + 5; R2(x0, my + 5, pw - 10, 12); ditherRect(g, Math.round(x0 + 1), Math.round(my + 6), Math.round(pw - 12), 10, side < 0 ? 0.5 : 0.25, paper);
        for (let l = 0; l < 6; l++) R2(x0, my + 21 + l * 4, (pw - 10) * (l === 5 ? 0.5 : 1), 1); }
      const turn = f < 0.25 ? f / 0.25 : 0; if (turn > 0) { const w = Math.round(pw * (1 - turn)); R2(mx, my, w, ph); R2(mx, my + 1, Math.max(0, w - 1), ph - 2, paper); }
      text(g, GB ? 'P.' + A.page : 'pág. ' + A.page, mx + pw - 2, my + ph - FONTH - 2, ink, 'right');
    } else if (id === 'buds') {
      // un auricular en la oreja (escondido tras el pelo) y la música que solo oyes tú
      const ex = cx - 20 * sc, ey = cy + 2;
      R2(ex - 10, ey - 16, 22, 30, paper); frame(ex - 10, ey - 16, 22, 30); frame(ex - 5, ey - 9, 10, 16);       // oreja
      R2(ex - 2, ey - 3, 6, 6); R2(ex + 2, ey + 3, 2, 10);                                                          // auricular
      for (let k = 0; k < 3; k++) { const ph2 = (t * 1.2 + k / 3) % 1, x = ex + 18 + ph2 * 40, y = ey - 4 - Math.sin(ph2 * 6) * 8 - k * 3; if (ph2 < 0.9) { R2(x, y, 3, 2); R2(x + 2, y - 7, 1, 7); if (k % 2) R2(x + 3, y - 7, 3, 1); } }
      if (A.t > 6 && A.k === 0) { A.k = 1; note(pick(['Esto suena mejor que el sync.', 'Un auricular. El otro, por si te preguntan.']), 2.6); }
    }
    g.restore();
    // título de la viñeta
    const lab = GB ? NAMES[id].toUpperCase() : NAMES[id]; const lw = textW(lab) + 6; g.fillStyle = ink; g.fillRect(vx, vy - FONTH - 4, lw, FONTH + 4); text(g, lab, vx + 3, vy - FONTH - 2, paper);
  }
  const pick = a => a[Math.floor(Math.random() * a.length)];

  // ---------- BOTTOM: the desk ----------
  function desk(g, W, H, t) {
    if (GB) { g.fillStyle = C.light; g.fillRect(0, 0, W, H); g.fillStyle = C.mid; for (let y = 3; y < H; y += 6) for (let x = (y * 7) % 11; x < W; x += 13) g.fillRect(x, y, 5, 1); }
    else { g.fillStyle = C.paper; g.fillRect(0, 0, W, H); g.fillStyle = C.ink;            // pale oak: long, broken grain lines
      for (let y = 9; y < H; y += 12) { let x = (y * 37) % 29; while (x < W) { const len = 5 + ((x * 13 + y * 7) % 17); g.fillRect(x, y + (x % 11 === 0 ? 1 : 0), len, 1); x += len + 14 + ((x + y) % 23); } } }
    // light from the window on the left: a soft band; lamp pool when on
    if (!GB) { for (let x = 0; x < 30; x++) for (let y = 0; y < H; y++) if (bayer(x, y) < 0.12 * (1 - x / 30)) { g.fillStyle = C.ink; } }
    if (G.lampOn) { const [lx, ly] = L.lamp, r = GB ? 34 : 54; for (let y = ly - r; y < ly + r; y++) for (let x = lx - r; x < lx + r; x++) { const d = Math.hypot(x - lx, y - ly) / r; if (d < 1 && bayer(x, y) > 0.55 + d * 0.45) { g.fillStyle = GB ? C.paper : C.paper; g.fillRect(x, y, 1, 1); } } }
  }
  R.drawBot = (g, t, dt) => {
    const [W, H] = bot; desk(g, W, H, t);
    if (G.phase === 'welcome' || G.phase === 'end') return;
    // objects
    for (const id in L) {
      if (id === G.held) continue; let [x, y] = L[id];
      if (id === 'phone' && G.phoneBuzz > 0 && (G.phoneBuzz % 0.42) < 0.3) { x += (Math.random() - 0.5) * 2; y += (Math.random() - 0.5) * 2; }
      if (id === 'mug' && G.drinking) { const d = G.drinking, up = d < 0.6 ? d / 0.6 : d < 1.5 ? 1 : Math.max(0, 1 - (d - 1.5) / 0.6); y -= up * (GB ? 60 : 90); x -= up * 10; }
      spr(g, MS, sprOf(id), x, y);
      if (id === 'mug' && G.sips > 0 && !G.drinking) { const temp = 1 - (G.live ? Math.min(1, (G.T - G.startT) / MEETING) : 0); if (temp > 0.2) for (let k = 0; k < 3; k++) { const p = (t * 0.5 + k / 3) % 1; g.fillStyle = GB ? C.paper : C.ink; g.fillRect(x - 3 + k * 3 + Math.round(Math.sin(t * 3 + k) * 1.5), y - 14 - p * 12, 1, 2); } }
    }
    // hover: corner brackets + label
    if (G.hover && G.live) { const id = G.hover, f = MS.f[sprOf(id)], [x, y] = L[id], w = f[2] + 4, h = f[3] + 4, x0 = Math.round(x - w / 2), y0 = Math.round(y - h / 2), a = 4, pulse = Math.floor(t * 4) % 2;
      g.fillStyle = C.ink; [[x0, y0, 1, 1], [x0 + w, y0, -1, 1], [x0, y0 + h, 1, -1], [x0 + w, y0 + h, -1, -1]].forEach(([cx, cy, sx, sy]) => { g.fillRect(Math.min(cx, cx + sx * a), cy, a, 1); g.fillRect(cx, Math.min(cy, cy + sy * a), 1, a); });
      if (pulse) { g.fillRect(x0 - 1, y0 - 1, 2, 2); } }
    // hands
    const px = clamp(G.pointer.x, 20, W - 20), py = clamp(G.pointer.y, GB ? 40 : 60, H + 8), idle = (performance.now() - G.pointer.last) / 1000;
    const drum = idle > 2 && !G.held ? Math.floor(t * 8) % 4 : -1;
    spr(g, MS, 'hand_l', (GB ? 28 : 44), H - (GB ? 14 : 22) + (drum === 0 || drum === 2 ? 1 : 0));
    if (!G.drinking) spr(g, MS, G.held ? 'hand_r_grip' : 'hand_r', px, py + (GB ? 14 : 20) + (G.live ? Math.round(G.nod * 2) : 0) + (drum === 1 ? 1 : 0));
    marks(g, W, H);
    if (G.held && G.live) action(g, W, H, t, dt);
    // HUD
    if (G.live || G.phase === 'ending') hud(g, W, H, t);
    lids(g, W, H);
  };
  function meter(g, x, y, label, v, t) {
    text(g, label, x, y, C.paper); const n = GB ? 6 : 8, bx = x + (GB ? 0 : textW(label) + 4), by = GB ? y + FONTH + 2 : y + 1, sw = GB ? 4 : 4;
    for (let k = 0; k < n; k++) { const on = v * n > k + 0.15, X = bx + k * (sw + 1); g.fillStyle = C.paper; g.fillRect(X, by, sw, 5);
      if (!on) { g.fillStyle = C.ink; g.fillRect(X + 1, by + 1, sw - 2, 3); continue; }
      const lvl = v > 0.9 ? 3 : v > 0.75 ? 2 : v > 0.5 ? 1 : 0; if (lvl === 3 && Math.floor(t * 2.5) % 2) continue;
      if (GB) { g.fillStyle = [C.light, C.mid, C.dark, C.ink][lvl]; g.fillRect(X + 1, by + 1, sw - 2, 3); } else if (lvl === 1) { g.fillStyle = C.ink; g.fillRect(X + 1, by + 2, sw - 2, 1); } else if (lvl === 2) { g.fillStyle = C.ink; g.fillRect(X + 1, by + 1, 1, 1); g.fillRect(X + 2, by + 3, 1, 1); } }
    return bx + n * (sw + 1);
  }
  function hud(g, W, H, t) {
    const el = fmt(Math.min(MEETING, Math.max(0, G.T - G.startT)));
    if (GB) { gbWin(g, 1, 1, 100, 26); g.fillStyle = C.ink; g.fillRect(3, 3, 96, 22); meter(g, 5, 4, 'SUEÑO', G.sleep, t); meter(g, 52, 4, 'SOSP.', G.susp, t); for (let k = 0; k < 3; k++) { g.fillStyle = C.paper; g.fillRect(5 + k * 6, 20, 4, 3); if (k >= G.strikes) { g.fillStyle = C.ink; g.fillRect(6 + k * 6, 21, 2, 1); } } text(g, el, 96, 18, C.paper, 'right'); }
    else { g.fillStyle = C.ink; g.fillRect(2, 2, 196, 13); let x = meter(g, 5, 5, 'SUEÑO', G.sleep, t) + 8; x = meter(g, x, 5, 'SOSPECHA', G.susp, t) + 8;
      for (let k = 0; k < 3; k++) { g.fillStyle = C.paper; g.fillRect(x + k * 7, 6, 5, 5); if (k >= G.strikes) { g.fillStyle = C.ink; g.fillRect(x + k * 7 + 1, 7, 3, 3); } } text(g, el, 195, 5, C.paper, 'right'); }
    // mic
    const [mx, my, mw, mh] = R.micRect; if (G.ask && Math.floor(t * 3) % 2) { g.fillStyle = C.ink; g.fillRect(mx - 2, my - 2, mw + 4, mh + 4); }
    g.fillStyle = G.mic ? C.paper : C.ink; g.fillRect(mx, my, mw, mh); g.fillStyle = G.mic ? C.ink : C.paper; g.fillRect(mx + 1, my + 1, mh - 2, mh - 2);
    spr(g, MS, G.mic ? 'i_mic' : 'i_micoff', mx + mh / 2, my + mh / 2); text(g, G.mic ? (GB ? 'ABIERTO' : 'Micro abierto') : (GB ? 'MUTE' : 'Silenciado'), mx + mh + 2, my + (mh - FONTH) / 2 + 1, G.mic ? C.ink : C.paper);
    // the question timer
    if (G.ask) { const bw = GB ? 72 : 100, bx = W - bw - 2, by = my - (GB ? 16 : 20); g.fillStyle = C.paper; g.fillRect(bx, by, bw, GB ? 13 : 15); g.fillStyle = C.ink; g.fillRect(bx + 1, by + 1, bw - 2, GB ? 11 : 13); text(g, GB ? 'ABRE EL MICRO' : 'Abre el micro y contesta', bx + bw / 2, by + 2, C.paper, 'center'); g.fillStyle = C.paper; g.fillRect(bx + 2, by + (GB ? 10 : 12), Math.max(0, (bw - 4) * (1 - G.ask.t / G.ask.dur)), 1); }
    // tip: name of the object under the stylus
    if (G.ask) {} else if (G.hover && !G.held) { const o = OBJECTS[G.hover], s = GB ? o.name.toUpperCase() : `${o.name} · ${o.verb}`; const w = Math.min(W - 6, textW(s) + 6); g.fillStyle = C.ink; g.fillRect((W - w) / 2, H - (GB ? 30 : 36), w, FONTH + 4); text(g, s, W / 2, H - (GB ? 28 : 34), C.paper, 'center'); }
    else if (G.held) { const s = GB ? 'TOCA PARA SOLTAR' : 'Toca otra vez para soltarlo'; const w = textW(s) + 6; g.fillStyle = C.ink; g.fillRect((W - w) / 2, H - (GB ? 30 : 36), w, FONTH + 4); text(g, s, W / 2, H - (GB ? 28 : 34), C.paper, 'center'); }
    // notes (hints, warnings)
    if (G.note) { const lines = wrap(GB ? G.note.text.toUpperCase() : G.note.text, W - 30).slice(0, 3), w = Math.max(...lines.map(textW)) + 8, h = lines.length * (FONTH + 3) + 4, x = (W - w) / 2, y = GB ? 30 : 22;
      const inv = G.note.warn; g.fillStyle = inv ? C.paper : C.ink; g.fillRect(x, y, w, h); g.fillStyle = inv ? C.ink : C.paper; g.fillRect(x + 1, y + 1, w - 2, h - 2); if (!inv) { g.fillStyle = C.ink; g.fillRect(x + 2, y + 2, w - 4, h - 4); }
      lines.forEach((l, k) => text(g, l, W / 2, y + 3 + k * (FONTH + 3), inv ? C.paper : C.paper, 'center')); }
  }
  // eyelids: dithered edge, closing from top and bottom; micro-sleeps snap them shut for a moment
  function lids(g, W, H) {
    if (!G.live) return; const microK = G.micro > 0 ? Math.sin(Math.min(1, (0.55 - G.micro) / 0.55) * Math.PI) : 0, asleep = G.asleepT >= 0 ? Math.min(1, G.asleepT / 0.5) : 0;
    const k = clamp(Math.max(0, G.sleep - 0.45) * 0.95 + G.nod * 0.25 + microK * 0.7 + asleep, 0, 1); if (k <= 0.01) return;
    const h = Math.round(H / 2 * k), band = GB ? 4 : 8; g.fillStyle = C.ink; g.fillRect(0, 0, W, h); g.fillRect(0, H - h, W, h);
    for (let y = 0; y < band; y++) for (let x = 0; x < W; x++) { const kk = 1 - y / band; if (bayer(x, y) < kk) { g.fillRect(x, h + y, 1, 1); g.fillRect(x, H - h - 1 - y, 1, 1); } }
  }
  return R;
}
