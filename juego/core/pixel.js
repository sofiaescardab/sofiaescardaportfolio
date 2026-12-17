// pixel.js — renderer for the two pixel versions. Same layout logic, two art directions:
//   v01 «indie monocromático»: 1-bit, ink and paper, ordered dither, editorial inverted labels
//   v02 «Game Boy en grises»: four flat greys, chunky 160 px screens, double-ruled windows
import { makeCloseup } from './closeup.js';
import { makeHands } from './manos.js';
import { clearText, G, CAST, OBJECTS, MEETING, curLine, fmt, text, textW, wrap, ditherRect, bayer, loadFont, loadSheet, spr, clamp, rnd, SFX, note } from './core.js';

const KEYS = ['ramon', 'javi', 'marta', 'pau', 'guest', 'tu'];
const NAME = ['Ramón', 'Javi MacBook Pro', 'iPhone de Marta', 'Pau', 'Invitado', 'Tú'];
export function makePixelRenderer(V, base = './') {
  const GB = V === 'v02';
  const top = GB ? [160, 112] : [256, 180], bot = GB ? [160, 120] : [256, 192];
  // palette: in v01 everything is black/white; tones become dither densities
  const C = GB ? { ink: '#0e0f11', dark: '#54575c', mid: '#959a9f', light: '#ccd0d5', paper: '#eef1f4' } : { ink: '#000', paper: '#fff' };
  const fillTone = (g, x, y, w, h, k) => { if (GB) { g.fillStyle = k < 0.15 ? C.ink : k < 0.45 ? C.dark : k < 0.7 ? C.mid : k < 0.9 ? C.light : C.paper; g.fillRect(x, y, w, h); } else { g.fillStyle = C.ink; g.fillRect(x, y, w, h); if (k > 0) ditherRect(g, x, y, w, h, k, C.paper); } };
  let RS, MS, FONTH;
  const R = { id: V, top, bot, cards: GB ? 'gray4' : 'dither1', cardPalette: GB ? [[14, 15, 17], [84, 87, 92], [149, 153, 159], [204, 208, 213], [238, 241, 244]] : [[0, 0, 0], [255, 255, 255]] };

  // ---------- layout of the bottom screen (desk seen from above) ----------
  const L = GB ? { parcel: [56, 40], polish: [100, 64], mug: [132, 38] } : { parcel: [112, 70], polish: [172, 120], mug: [218, 64] };
  const HANDS = makeHands({ W: bot[0], H: bot[1], k: GB ? 0.66 : 1.1 });
  const sprOf = id => id === 'mug' ? (G.sips > 0 ? 'mug' : 'mug_empty') : id === 'phone' ? (G.phoneUp ? 'phone_up' : 'phone') : id === 'lamp' ? (G.lampOn ? 'lamp_on' : 'lamp') : id;
  R.micRect = GB ? [140, 104, 18, 14] : [226, 164, 22, 20];
  R.openRect = GB ? [2, 29, 156, 73] : [8, 22, 240, 144];
  R.backRect = GB ? [2, 104, 18, 14] : [8, 164, 22, 20];
  const CU = makeCloseup({ ink: C.ink, paper: C.paper, bg: GB ? C.light : C.paper, upper: GB, plot: (g, x, y, t) => { g_ = g; plotHand(x, y, t); } });
  R.openTap = (id, x, y) => CU.tap(id, x, y);
  R.soundRect = GB ? [146, 99, 12, 11] : [232, 158, 16, 16];
  R.hit = (x, y) => { let best = null, bd = 1e9; for (const id in L) { const f = MS.f[sprOf(id)]; if (!f) continue; const [cx, cy] = L[id], w = f[2], h = f[3]; if (Math.abs(x - cx) < w / 2 + 2 && Math.abs(y - cy) < h / 2 + 2) { const d = Math.hypot(x - cx, y - cy); if (d < bd) { bd = d; best = id; } } } return best; };

  R.init = async () => { await loadFont(); FONTH = GB ? 7 : 9; RS = await loadSheet(base + 'retratos'); MS = await loadSheet(base + 'mesa'); R.meta = await (await fetch(base + 'retratos.json')).json(); };

  // ---------- small UI vocabulary ----------
  const box = (g, x, y, w, h, fill, line) => { g.fillStyle = line; g.fillRect(x, y, w, h); g.fillStyle = fill; g.fillRect(x + 1, y + 1, w - 2, h - 2); };
  const chip = (g, s, x, y, inv = true) => { const p = GB ? 2 : 3, w = textW(s) + p * 2; g.fillStyle = inv ? C.ink : C.paper; g.fillRect(x, y, w, FONTH + (GB ? 3 : 4)); text(g, s, x + p, y + 2, inv ? C.paper : C.ink); return w; };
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
  const TT = GB ? { gx: 2, gy: 10, gw: 156, gh: 74, cap: 86, bar: 101 } : { gx: 8, gy: 18, gw: 240, gh: 110, cap: 138, bar: 162 };
  const GAP = GB ? 2 : 4, tiles = []; { const tw = Math.floor((TT.gw - 2 * GAP) / 3), th = Math.floor((TT.gh - GAP) / 2); for (let i = 0; i < 6; i++) tiles.push([TT.gx + (i % 3) * (tw + GAP), TT.gy + Math.floor(i / 3) * (th + GAP), tw, th]); }
  R.drawTop = (g, t) => {
    const [W, H] = top; g.fillStyle = C.ink; g.fillRect(0, 0, W, H);
    if (G.phase === 'welcome' || G.phase === 'end') return;
    if (G.phase === 'lobby') return lobby(g, t);
    if (G.phase === 'connect') { text(g, 'Conectando con la reunión…', W / 2, H / 2 - 8, C.paper, 'center'); const bw = GB ? 60 : 90, n = Math.floor((t * 6) % 10); for (let k = 0; k < 10; k++) { g.fillStyle = k <= n ? C.paper : (GB ? C.dark : C.ink); g.fillRect(W / 2 - bw / 2 + k * (bw / 10), H / 2 + 4, bw / 10 - 1, 3); } if (!GB) { g.fillStyle = C.paper; } return; }
    // header
    const blink = Math.floor(t * 1.6) % 2; g.fillStyle = C.paper; const hm = GB ? 3 : 8; if (blink) g.fillRect(hm, GB ? 3 : 7, 3, 3); text(g, fmt(Math.min(MEETING, Math.max(0, G.T - G.startT))), W - hm, GB ? 2 : 5, C.paper, 'right');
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
      const name = GB ? CAST[i].short.toUpperCase().slice(0, 9) : (NAME[i] || CAST[i].name);
      const muted = CAST[i].you ? !G.mic : CAST[i].open ? false : !(spk === i);
      const cw = chip(g, name, x + (GB ? 1 : 3), y + h - FONTH - (GB ? 4 : 7), true);
      if (spk === i && !(s.frozen > 0)) { g.fillStyle = C.paper; g.fillRect(x, y, w, 1); g.fillRect(x, y + h - 1, w, 1); g.fillRect(x, y, 1, h); g.fillRect(x + w - 1, y, 1, h); if (Math.floor(t * 6) % 2) { g.fillRect(x + w - 8, y + 3, 1, 3); g.fillRect(x + w - 6, y + 2, 1, 5); g.fillRect(x + w - 4, y + 3, 1, 3); } }
    });
    // captions
    const cl = curLine();
    if (cl[0] >= 0) { const who = CAST[cl[0]].short, cap = cl[2] || cl[1];
      if (GB) { const all = wrap(`${who}: ${cap}`, W - 8), page = Math.floor(G.lineT / 1.7) % all.length; text(g, all[page], 4, TT.cap, C.paper); }
      else { const ind = textW(who) + 12, all = wrap(cap, TT.gw - ind), pages = Math.ceil(all.length / 2), page = Math.floor(G.lineT / 3.4) % pages, lines = all.slice(page * 2, page * 2 + 2);
        chip(g, who, TT.gx, TT.cap - 2, false); lines.forEach((ln, k) => text(g, ln, TT.gx + ind, TT.cap + k * 13, C.paper)); } }
    // control bar
    { const [sx, sy, sw, sh] = R.soundRect; spr(g, MS, G.soundOn === false ? 'i_spkoff' : 'i_spk', sx + sw / 2, sy + sh / 2); }
    // HR notification
    if (G.toast) { const tw = GB ? 104 : 150, th = GB ? 30 : 34, tx = W - tw - (GB ? 3 : TT.gx + 4), ty = TT.gy + (GB ? 2 : 4); win(g, tx, ty, tw, th);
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


  const pick = a => a[Math.floor(Math.random() * a.length)];

  // ---------- BOTTOM: the desk ----------
  function desk(g, W, H, t) {
    if (GB) { g.fillStyle = C.light; g.fillRect(0, 0, W, H); }
    else { g.fillStyle = C.paper; g.fillRect(0, 0, W, H); }
    // light from the window on the left: a soft band; lamp pool when on
    if (G.lampOn && L.lamp) { const [lx, ly] = L.lamp, r = GB ? 34 : 54; for (let y = ly - r; y < ly + r; y++) for (let x = lx - r; x < lx + r; x++) { const d = Math.hypot(x - lx, y - ly) / r; if (d < 1 && bayer(x, y) > 0.55 + d * 0.45) { g.fillStyle = GB ? C.paper : C.paper; g.fillRect(x, y, 1, 1); } } }
  }
  R.drawBot = (g, t, dt) => {
    const [W, H] = bot; g_ = g; desk(g, W, H, t);
    if (G.phase === 'welcome' || G.phase === 'end') return;
    if (G.phase === 'lobby' || G.phase === 'connect') return howTo(g, W, H, t);
    if (G.held && G.live) { CU.draw(g, G.held, R.openRect, R.backRect, t, dt); hud(g, W, H, t); lids(g, W, H); return; }
    // objects
    for (const id in L) {
      if (id === G.held) continue; let [x, y] = L[id];
      if (id === 'phone' && G.phoneBuzz > 0 && (G.phoneBuzz % 0.42) < 0.3) { x += (Math.random() - 0.5) * 2; y += (Math.random() - 0.5) * 2; }
      if (id === 'mug' && G.drinking) { const d = G.drinking, up = d < 0.6 ? d / 0.6 : d < 1.5 ? 1 : Math.max(0, 1 - (d - 1.5) / 0.6); y += up * (GB ? 70 : 110); x -= up * 12; }
      spr(g, MS, sprOf(id), x, y);
      if (id === 'mug' && G.sips > 0 && !G.drinking) { const temp = 1 - (G.live ? Math.min(1, (G.T - G.startT) / MEETING) : 0); if (temp > 0.2) for (let k = 0; k < 3; k++) { const p = (t * 0.5 + k / 3) % 1; g.fillStyle = GB ? C.paper : C.ink; g.fillRect(x - 3 + k * 3 + Math.round(Math.sin(t * 3 + k) * 1.5), y - 14 - p * 12, 1, 2); } }
    }
    // hover: corner brackets + label
    if (G.hover && G.live) { const id = G.hover, f = MS.f[sprOf(id)], [x, y] = L[id], w = f[2] + 4, h = f[3] + 4, x0 = Math.round(x - w / 2), y0 = Math.round(y - h / 2), a = 4, pulse = Math.floor(t * 4) % 2;
      g.fillStyle = C.ink; [[x0, y0, 1, 1], [x0 + w, y0, -1, 1], [x0, y0 + h, 1, -1], [x0 + w, y0 + h, -1, -1]].forEach(([cx, cy, sx, sy]) => { g.fillRect(Math.min(cx, cx + sx * a), cy, a, 1); g.fillRect(cx, Math.min(cy, cy + sy * a), 1, a); });
      if (pulse) { g.fillRect(x0 - 1, y0 - 1, 2, 2); } }
    // arms and hands
    CU.fresh(); const A = CU.state, idle = (performance.now() - G.pointer.last) / 1000, drum = idle > 2 && !G.held ? Math.floor(t * 7) % 5 : -1;
    const nails = A.coat > 1 ? 5 : A.nails || 0, sc = GB ? 0.62 : 1;
    let right = { x: clamp(G.pointer.x, 8, W - 8), y: clamp(G.pointer.y, 10, H + 4) + (G.live ? Math.round(G.nod * 2) : 0), lifted: true };
    if (G.drinking) { const d = G.drinking, up = d < 0.6 ? d / 0.6 : d < 1.5 ? 1 : Math.max(0, 1 - (d - 1.5) / 0.6), [mx, my] = L.mug; right = { x: mx + 6 * sc - up * 12, y: my + up * (GB ? 70 : 110), grip: true, lifted: true }; }
    HANDS.draw(plotHand, { left: { x: GB ? 26 : 42, y: H - (GB ? 18 : 30), nails, lift: drum >= 0 && drum < 4 ? drum : -1 }, right });
    // HUD
    if (G.live || G.phase === 'ending') hud(g, W, H, t);
    lids(g, W, H);
  };
  function plotHand(x, y, t) {
    if (GB) { g_.fillStyle = t < 0 ? C.mid : [C.ink, C.dark, C.mid, C.light, C.paper][t]; g_.fillRect(x, y, 1, 1); return; }
    const paper = t < 0 ? bayer(x, y) >= 0.22 : bayer(x, y) < t / 4; g_.fillStyle = paper ? C.paper : C.ink; g_.fillRect(x, y, 1, 1);
  }
  let g_;
  // ---------- before joining: what each thing does, in five lines ----------
  const HOW = [['mug', 'Café', 'Despierta. Hay dos.'], ['parcel', 'Bolsas de Vinted', 'Entretienen. Crujen.'], ['polish', 'Pintaúñas', 'Entretiene. Huele.'],
               ['mic', 'Micro', 'Ramón pregunta. Tú contestas.'], ['meters', 'Sueño y sospecha', 'Si se llenan, aviso.']];
  function sprFit(g, name, cx, cy, mw, mh) { const f = MS.f[name]; if (!f) return; const [sx, sy, w, h] = f, k = Math.min(1, mw / w, mh / h), dw = Math.max(1, Math.round(w * k)), dh = Math.max(1, Math.round(h * k)); g.imageSmoothingEnabled = false; g.drawImage(MS.img, sx, sy, w, h, Math.round(cx - dw / 2), Math.round(cy - dh / 2), dw, dh); }
  function howTo(g, W, H, t) {
    const ink = C.ink, x0 = GB ? 6 : 16, ic = GB ? 20 : 28, row = GB ? 19 : 27, y0 = GB ? 5 : 30, tx = x0 + ic + (GB ? 4 : 12);
    if (!GB) text(g, 'Normas.', x0, 12, ink);
    HOW.forEach(([k, name, desc], i) => { const y = y0 + i * row, cy = y + Math.round(row / 2) - (GB ? 2 : 3);
      if (k === 'mic') { const s = GB ? 13 : 18; g.fillStyle = ink; g.fillRect(x0 + ic / 2 - s / 2, cy - s / 2, s, s); g.fillStyle = C.paper; g.fillRect(x0 + ic / 2 - s / 2 + 1, cy - s / 2 + 1, s - 2, s - 2); spr(g, MS, 'i_micoff', x0 + ic / 2, cy); }
      else if (k === 'meters') { icon(g, 'z', x0 + 2, cy - 7, ink); icon(g, 'eye', x0 + 2, cy + 2, ink); g.fillStyle = ink; g.fillRect(x0 + 10, cy - 6, ic - 12, 3); g.fillRect(x0 + 10, cy + 3, Math.round((ic - 12) / 2), 3); }
      else sprFit(g, 'ic_' + k, x0 + ic / 2, cy, ic, row - 4);
      text(g, GB ? name.toUpperCase() : name, tx, cy - (GB ? 8 : 10), ink); text(g, desc, tx, cy + (GB ? 1 : 2), ink); });
    const msg = G.ready ? (G.lobbyAdmitted ? 'Entrando…' : 'Esperando al anfitrión…') : 'Toca para entrar', bh = GB ? FONTH + 5 : 18, w = textW(msg) + (GB ? 10 : 24), bx = GB ? Math.round((W - w) / 2) : x0, by = H - (GB ? 14 : 8 + bh);
    g.fillStyle = G.ready ? C.paper : ink; g.fillRect(bx, by, w, bh); if (G.ready) { g.fillStyle = ink; g.fillRect(bx, by, w, 1); g.fillRect(bx, by + bh - 1, w, 1); g.fillRect(bx, by, 1, bh); g.fillRect(bx + w - 1, by, 1, bh); }
    text(g, msg, bx + w / 2, by + Math.round((bh - FONTH) / 2) + (GB ? 0 : 1), G.ready ? ink : C.paper, 'center');
  }
  // tiny pixel icons: z for sleep, an eye for suspicion
  const ICONS = { z: ['#####', '...#.', '..#..', '.#...', '#####'], eye: ['.###.', '#.#.#', '#####', '.###.', '.....'] };
  function icon(g, k, x, y, c = C.paper) { g.fillStyle = c; ICONS[k].forEach((r, j) => [...r].forEach((c, i) => { if (c === '#') g.fillRect(x + i, y + j, 1, 1); })); }
  function meter(g, x, y, label, v, t) {
    if (label) text(g, label, x, y, C.paper); const n = GB ? 6 : 8, bx = x + (GB || !label ? 0 : textW(label) + 4), by = GB ? y + FONTH + 2 : y + 1, sw = GB ? 4 : 4;
    for (let k = 0; k < n; k++) { const on = v * n > k + 0.15, X = bx + k * (sw + 1); g.fillStyle = C.paper; g.fillRect(X, by, sw, 5);
      if (!on) { g.fillStyle = C.ink; g.fillRect(X + 1, by + 1, sw - 2, 3); continue; }
      const lvl = v > 0.9 ? 3 : v > 0.75 ? 2 : v > 0.5 ? 1 : 0; if (lvl === 3 && Math.floor(t * 2.5) % 2) continue;
      if (GB) { g.fillStyle = [C.light, C.mid, C.dark, C.ink][lvl]; g.fillRect(X + 1, by + 1, sw - 2, 3); } else if (lvl === 1) { g.fillStyle = C.ink; g.fillRect(X + 1, by + 2, sw - 2, 1); } else if (lvl === 2) { g.fillStyle = C.ink; g.fillRect(X + 1, by + 1, 1, 1); g.fillRect(X + 2, by + 3, 1, 1); } }
    return bx + n * (sw + 1);
  }
  // thin bar: outline, ink fill; blinks when nearly full
  function bar(g, x, y, w, v, t, ink, paper) { g.fillStyle = ink; g.fillRect(x, y, w, 5); g.fillStyle = paper; g.fillRect(x + 1, y + 1, w - 2, 3); if (v > 0.9 && Math.floor(t * 2.5) % 2) return; g.fillStyle = ink; g.fillRect(x + 1, y + 1, Math.round((w - 2) * clamp(v, 0, 1)), 3); }
  function hud(g, W, H, t) {
    const ink = C.ink, paper = GB ? C.light : C.paper, bw = GB ? 22 : 34;
    const m = GB ? 4 : 8, hy = GB ? 4 : 8, sq = GB ? 5 : 6, gap = GB ? 6 : 12;
    g.fillStyle = paper; g.fillRect(0, 0, W, GB ? 11 : 20);
    icon(g, 'z', m, hy, ink); bar(g, m + 8, hy, bw, G.sleep, t, ink, paper); const ex = m + 8 + bw + gap; icon(g, 'eye', ex, hy, ink); bar(g, ex + 8, hy, bw, G.susp, t, ink, paper);
    for (let k = 0; k < 3; k++) { const x = W - m - 3 * sq - 4 + k * (sq + 2); g.fillStyle = ink; g.fillRect(x, hy - (GB ? 0 : 1), sq, sq); if (k >= G.strikes) { g.fillStyle = paper; g.fillRect(x + 1, hy - (GB ? 0 : 1) + 1, sq - 2, sq - 2); } }
    // mic
    const [mx, my, mw, mh] = R.micRect; if (G.ask && Math.floor(t * 3) % 2) { g.fillStyle = C.ink; g.fillRect(mx - 2, my - 2, mw + 4, mh + 4); }
    g.fillStyle = G.mic ? C.paper : C.ink; g.fillRect(mx, my, mw, mh); g.fillStyle = G.mic ? C.ink : C.paper; g.fillRect(mx + 1, my + 1, mh - 2, mh - 2);
    g.fillStyle = C.ink; g.fillRect(mx + 1, my + 1, mw - 2, mh - 2); g.fillStyle = C.paper; if (G.mic) g.fillRect(mx + 3, my + 3, mw - 6, mh - 6); else g.fillRect(mx + 1, my + 1, mw - 2, mh - 2); spr(g, MS, G.mic ? 'i_mic' : 'i_micoff', mx + mw / 2, my + mh / 2);
    // the question timer
    if (G.ask) { const k = Math.max(0, 1 - G.ask.t / G.ask.dur), bh = Math.round((mh + 4) * k); g.fillStyle = C.ink; g.fillRect(mx - 6, my - 2, 3, mh + 4); g.fillStyle = C.paper; g.fillRect(mx - 5, my - 1 + (mh + 2 - bh), 1, bh); }
    // tip: name of the object under the stylus
    // notes (hints, warnings)
    if (G.note) { const lines = wrap(GB ? G.note.text.toUpperCase() : G.note.text, W - 30).slice(0, 3), w = Math.max(...lines.map(textW)) + (GB ? 8 : 16), h = lines.length * (FONTH + 3) + (GB ? 4 : 8), x = Math.round((W - w) / 2), y = GB ? 30 : H - 8 - h - 1;
      const inv = G.note.warn; g.fillStyle = inv ? C.paper : C.ink; g.fillRect(x, y, w, h); g.fillStyle = inv ? C.ink : C.paper; g.fillRect(x + 1, y + 1, w - 2, h - 2); if (!inv) { g.fillStyle = C.ink; g.fillRect(x + 2, y + 2, w - 4, h - 4); }
      lines.forEach((l, k) => text(g, l, W / 2, y + (GB ? 3 : 4) + k * (FONTH + 3), inv ? C.paper : C.paper, 'center')); }
  }
  // eyelids: dithered edge, closing from top and bottom; micro-sleeps snap them shut for a moment
  function lids(g, W, H) {
    if (!G.live) return; const microK = G.micro > 0 ? Math.sin(Math.min(1, (0.55 - G.micro) / 0.55) * Math.PI) : 0, asleep = G.asleepT >= 0 ? Math.min(1, G.asleepT / 0.5) : 0;
    const k = clamp(Math.max(0, G.sleep - 0.45) * 0.95 + G.nod * 0.25 + microK * 0.7 + asleep, 0, 1); if (k <= 0.01) return;
    const h = Math.round(H / 2 * k), band = GB ? 4 : 8; g.fillStyle = C.ink; g.fillRect(0, 0, W, h); g.fillRect(0, H - h, W, h); clearText(g, 0, 0, W, h + 2); clearText(g, 0, H - h - 2, W, h + 2);
    for (let y = 0; y < band; y++) for (let x = 0; x < W; x++) { const kk = 1 - y / band; if (bayer(x, y) < kk) { g.fillRect(x, h + y, 1, 1); g.fillRect(x, H - h - 1 - y, 1, 1); } }
  }
  return R;
}
