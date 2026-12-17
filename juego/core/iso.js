// iso.js — v03 «isométrico»: the agency as a small inhabitable world.
// Bottom: your corner of the studio in 2:1 isometric pixel art (oak floor, window light, shelves, prints, plants,
// a glass room where Ramón sits — and walks out of to stand behind you when he's watching).
// Top: the call, every person printed as a duotone in their own colour.
import { makeCloseup } from './closeup.js';
import { G, CAST, OBJECTS, MEETING, curLine, fmt, text, textW, wrap, loadFont, loadSheet, spr, clamp, bayer } from './core.js';

const KEYS = ['ramon', 'javi', 'marta', 'pau', 'guest', 'tu'];
const P = { ink: '#2b2321', paper: '#f4efe6', cream: '#efe6d3', wallL: '#e8e1d4', wallLs: '#d9d0c0', wallR: '#efe9dd', floor: '#d6b48a', floorD: '#c49f74', floorL: '#e2c49c', rug: '#b9583d', rugD: '#94432e',
  oak: '#c99d6b', oakD: '#a87c4e', oakT: '#ddb886', white: '#f7f4ee', grey: '#a9aaa8', greyD: '#7d7f82', glass: '#bcd3d6', glassD: '#93b0b4', plant: '#5f7d45', plantD: '#425c30', pot: '#c9b9a2', potD: '#a8977f',
  book: ['#b9583d', '#4d6a8a', '#e3b341', '#6a7650', '#2b2321'], lime: '#c8dc3c', red: '#d64a35', yellow: '#efc140', orange: '#e7862f', green: '#7ea84b' };
const RAMP = { ramon: ['#1d2016', '#4a5236', '#7d8758', '#c3c7a2', '#f1efe2'], javi: ['#241a08', '#7a5512', '#c79a2e', '#ecd58e', '#fbf5e2'], marta: ['#10182a', '#2f4a70', '#5f80aa', '#b3c6dc', '#eef2f7'],
  pau: ['#2a120c', '#7a3424', '#bf6a4a', '#e9b79c', '#fbefe6'], tu: ['#17161d', '#4a4757', '#8a8798', '#cfccd8', '#f4f3f8'], guest: ['#1a1b1e', '#4b4e54', '#8b8f96', '#c8ccd2', '#eef0f3'] };

export function makeIsoRenderer(base = './') {
  const top = [256, 180], bot = [208, 156];
  let RS, IS, FONTH = 7;
  const R = { id: 'v03', top, bot, cards: 'warm' };
  R.init = async () => { await loadFont(); RS = await loadSheet(base + 'retratos'); IS = await loadSheet(base + 'iso'); R.meta = await (await fetch(base + 'retratos.json')).json(); };

  /* ---------- isometric primitives (pixel exact, 2:1) ---------- */
  const OX = 98, OY = 30;
  const S = (x, y, z = 0) => [OX + (x - y), OY + (x + y) / 2 - z];
  function fillPoly(g, pts, col) {
    g.fillStyle = col; const ys = pts.map(p => p[1]);
    for (let y = Math.max(0, Math.floor(Math.min(...ys))); y <= Math.min(bot[1] - 1, Math.ceil(Math.max(...ys))); y++) {
      const yc = y + 0.5, xs = [];
      for (let i = 0; i < pts.length; i++) { const [x1, y1] = pts[i], [x2, y2] = pts[(i + 1) % pts.length]; if ((y1 <= yc && yc < y2) || (y2 <= yc && yc < y1)) xs.push(x1 + (yc - y1) * (x2 - x1) / (y2 - y1)); }
      xs.sort((a, b) => a - b); for (let k = 0; k + 1 < xs.length; k += 2) { const a = Math.round(xs[k]), b = Math.round(xs[k + 1]); if (b > a) g.fillRect(a, y, b - a, 1); }
    }
  }
  function line(g, a, b, col) { g.fillStyle = col; let [x0, y0] = a.map(Math.round), [x1, y1] = b.map(Math.round); const dx = Math.abs(x1 - x0), dy = Math.abs(y1 - y0), sx = x0 < x1 ? 1 : -1, sy = y0 < y1 ? 1 : -1; let e = dx - dy; for (let n = 0; n < 600; n++) { g.fillRect(x0, y0, 1, 1); if (x0 === x1 && y0 === y1) break; const e2 = 2 * e; if (e2 > -dy) { e -= dy; x0 += sx; } if (e2 < dx) { e += dx; y0 += sy; } } }
  // a box from (x,y,z) of size (w,d,h); colours: top, left(+y face), right(+x face)
  function box(g, x, y, z, w, d, h, top, left, right, out = P.ink) {
    const T = [S(x, y, z + h), S(x + w, y, z + h), S(x + w, y + d, z + h), S(x, y + d, z + h)];
    const Lf = [S(x, y + d, z + h), S(x + w, y + d, z + h), S(x + w, y + d, z), S(x, y + d, z)];
    const Rf = [S(x + w, y, z + h), S(x + w, y + d, z + h), S(x + w, y + d, z), S(x + w, y, z)];
    fillPoly(g, Lf, left); fillPoly(g, Rf, right); fillPoly(g, T, top);
    if (out) { [[T[0], T[1]], [T[1], T[2]], [T[2], T[3]], [T[3], T[0]], [Lf[3], Lf[2]], [Rf[2], Rf[3]], [Lf[0], Lf[3]], [Rf[1], Rf[2]], [Rf[0], Rf[3]]].forEach(([a, b]) => line(g, a, b, out)); }
  }
  const wallX = (g, x0, x1, z0, z1, col) => fillPoly(g, [S(x0, 0, z1), S(x1, 0, z1), S(x1, 0, z0), S(x0, 0, z0)], col);      // left wall plane (y = 0)
  const wallY = (g, y0, y1, z0, z1, col) => fillPoly(g, [S(0, y0, z1), S(0, y1, z1), S(0, y1, z0), S(0, y0, z0)], col);      // right wall plane (x = 0)

  /* ---------- the studio ---------- */
  const DESK = { x: 44, y: 58, w: 62, d: 30, h: 22 };
  const ON = { mug: [94, 70], polish: [72, 80], parcel: [52, 76] };
  const objScreen = id => S(ON[id][0], ON[id][1], DESK.h);
  const sprOf = id => id === 'mug' ? (G.sips > 0 ? 'mug' : 'mug_empty') : id === 'phone' ? (G.phoneUp ? 'phone_up' : 'phone') : id === 'lamp' ? (G.lampOn ? 'lamp_on' : 'lamp') : id;
  R.hit = (x, y) => { let best = null, bd = 1e9; for (const id in ON) { const f = IS.f[sprOf(id)]; const [sx, sy] = objScreen(id), w = f[2], h = f[3]; if (Math.abs(x - sx) < w / 2 + 3 && y > sy - h - 3 && y < sy + 3) { const d = Math.hypot(x - sx, y - (sy - h / 2)); if (d < bd) { bd = d; best = id; } } } return best; };
  R.micRect = [142, 139, 62, 14];
  R.openRect = [2, 31, 204, 104];
  R.backRect = [4, 139, 20, 14];
  const CU = makeCloseup({ ink: P.ink, paper: P.paper });
  R.openTap = (id, x, y) => CU.tap(id, x, y);
  R.soundRect = [152, 163, 16, 15];

  function room(g, t) {
    g.fillStyle = '#3a302b'; g.fillRect(0, 0, bot[0], bot[1]);
    // walls
    wallX(g, 0, 170, 0, 90, P.wallL); wallY(g, 0, 170, 0, 90, P.wallR);
    wallX(g, 0, 170, 0, 5, P.wallLs); wallY(g, 0, 170, 0, 5, '#ded6c8');                                // skirting
    // floor: oak planks along x
    fillPoly(g, [S(0, 0), S(170, 0), S(170, 170), S(0, 170)], P.floor);
    for (let y = 8; y < 170; y += 8) line(g, S(0, y), S(170, y), P.floorD);
    for (let y = 0; y < 170; y += 8) for (let x = ((y / 8) % 2) * 22 + 10; x < 170; x += 44) line(g, S(x, y), S(x, y + 8), P.floorD);
    // window on the left wall + light on the floor
    wallX(g, 64, 112, 24, 70, '#cfe0e3'); for (let z = 28; z < 70; z += 5) line(g, S(64, 0, z), S(112, 0, z), '#b4c9cd');
    [[64, 112, 24, 26], [64, 112, 68, 70]].forEach(([a, b, z0, z1]) => wallX(g, a, b, z0, z1, P.white)); [64, 88, 111].forEach(x => wallX(g, x, x + 1, 24, 70, P.white));
    fillPoly(g, [S(64, 2), S(112, 2), S(126, 44), S(78, 44)], P.floorL);
    // shelf with books + a print on the left wall
    box(g, 12, 0, 46, 40, 8, 2, P.oakT, P.oakD, P.oak, null); for (let k = 0; k < 9; k++) box(g, 14 + k * 4, 1, 48, 3, 6, 8 + (k * 7 % 5), P.book[k % 5], P.book[(k + 2) % 5], P.book[k % 5], null);
    wallX(g, 18, 46, 14, 38, P.ink); wallX(g, 20, 44, 16, 36, '#f1e6cf'); fillPoly(g, [S(26, 0, 32), S(38, 0, 32), S(38, 0, 20), S(26, 0, 20)], P.rug); fillPoly(g, [S(30, 0, 28), S(34, 0, 28), S(34, 0, 24), S(30, 0, 24)], P.yellow);
    // right wall: pinboard with swatches, the glass room door
    wallY(g, 16, 54, 30, 60, '#c9a77c'); [P.rug, P.yellow, P.plant, '#4d6a8a', P.ink, P.lime].forEach((c, k) => wallY(g, 20 + (k % 3) * 11, 27 + (k % 3) * 11, 36 + Math.floor(k / 3) * 12, 44 + Math.floor(k / 3) * 12, c));
    wallY(g, 84, 122, 0, 68, P.glass); wallY(g, 84, 86, 0, 68, P.greyD); wallY(g, 120, 122, 0, 68, P.greyD); wallY(g, 84, 122, 66, 68, P.greyD); for (let y = 88; y < 120; y += 10) line(g, S(0, y, 4), S(0, y + 6, 60), '#d8e7e9');
    // rug
    fillPoly(g, [S(36, 50), S(116, 50), S(116, 100), S(36, 100)], P.rug); fillPoly(g, [S(40, 54), S(112, 54), S(112, 96), S(40, 96)], P.rugD); fillPoly(g, [S(42, 56), S(110, 56), S(110, 94), S(42, 94)], P.rug);
    // a colleague's empty desk at the back, monitor, chair
    box(g, 8, 18, 0, 30, 16, 20, P.oakT, P.oakD, P.oak); box(g, 16, 20, 20, 12, 3, 12, P.ink, '#3a3c44', '#2a2b31'); box(g, 20, 21, 20, 4, 6, 3, P.greyD, P.greyD, P.grey); box(g, 18, 38, 0, 10, 10, 12, '#4d6a8a', '#3b5470', '#46617f');
    // tall plant in the corner
    box(g, 4, 4, 0, 12, 12, 12, P.pot, P.potD, P.pot); for (let k = 0; k < 14; k++) { const a = k * 2.4, r = 6 + (k % 4) * 2, [sx, sy] = S(10 + Math.cos(a) * r * 0.6, 10 + Math.sin(a) * r * 0.6, 14 + k * 3); fillPoly(g, [[sx - 3, sy], [sx, sy - 4 - (k % 3)], [sx + 3, sy], [sx, sy + 2]], k % 2 ? P.plant : P.plantD); }
    // the window light breathes a little, leaves outside move the shadow
    const lf = Math.sin(t * 0.7) * 2; fillPoly(g, [S(84 + lf, 10), S(90 + lf, 10), S(92 + lf, 20), S(86 + lf, 20)], P.floor);
  }
  function deskAndYou(g, t) {
    const D = DESK;
    // you, seated behind your desk, facing us across it
    const you = youFrame(); const [yx, yy] = S(D.x + D.w / 2, D.y - 4, D.h - 4);
    box(g, D.x + D.w / 2 - 8, D.y - 16, 0, 16, 12, 14, '#3b3d45', '#2a2b31', '#33353c');                                  // chair back
    spr(g, IS, 'you_' + you, yx, yy + (G.live ? Math.round(G.nod * 3) : 0) + (G.jolt > 0.5 ? -1 : 0));
    // desk
    box(g, D.x, D.y, 0, 3, 3, D.h, P.oakD, P.oakD, P.oak); box(g, D.x + D.w - 3, D.y, 0, 3, 3, D.h, P.oakD, P.oakD, P.oak); box(g, D.x, D.y + D.d - 3, 0, 3, 3, D.h, P.oakD, P.oakD, P.oak); box(g, D.x + D.w - 3, D.y + D.d - 3, 0, 3, 3, D.h, P.oakD, P.oakD, P.oak);
    box(g, D.x, D.y, D.h - 3, D.w, D.d, 3, P.oakT, P.oakD, P.oak);
    // laptop, lid towards us, lime sticker
    box(g, D.x + 22, D.y + 2, D.h, 18, 12, 1, P.grey, P.greyD, P.grey); fillPoly(g, [S(D.x + 22, D.y + 2, D.h + 1), S(D.x + 40, D.y + 2, D.h + 1), S(D.x + 40, D.y + 2, D.h + 13), S(D.x + 22, D.y + 2, D.h + 13)], '#bfc0c2');
    line(g, S(D.x + 22, D.y + 2, D.h + 13), S(D.x + 40, D.y + 2, D.h + 13), P.ink); const [lx, ly] = S(D.x + 31, D.y + 2, D.h + 7); g.fillStyle = P.lime; g.fillRect(lx - 1, ly - 1, 3, 2);
    if (G.lampOn) { const [cx, cy] = objScreen('lamp'); for (let y = -16; y < 16; y++) for (let x = -30; x < 30; x++) { const d = Math.hypot(x / 30, y / 16); if (d < 1 && bayer(cx + x, cy + y) > 0.45 + d * 0.55) { g.fillStyle = '#f6dc8c'; g.fillRect(cx + x, cy + y + 4, 1, 1); } } }
    // things on the desk, back to front
    Object.keys(ON).sort((a, b) => (ON[a][0] + ON[a][1]) - (ON[b][0] + ON[b][1])).forEach(id => {
      if (id === G.held) return; let [sx, sy] = objScreen(id);
      if (id === 'mug' && G.drinking) return; if (id === 'phone' && G.phoneUp) return;
      if (id === 'phone' && G.phoneBuzz > 0 && (G.phoneBuzz % 0.42) < 0.3) { sx += Math.round(Math.random() * 2 - 1); }
      spr(g, IS, sprOf(id), sx, sy);
      if (id === 'mug' && G.sips > 0) { const temp = 1 - (G.live ? Math.min(1, (G.T - G.startT) / MEETING) : 0); if (temp > 0.2) for (let k = 0; k < 2; k++) { const p = (t * 0.5 + k / 2) % 1; g.fillStyle = '#ffffff'; g.fillRect(sx - 1 + k * 2 + Math.round(Math.sin(t * 3 + k)), sy - 13 - p * 8, 1, 2); } }
      if (id === G.hover && Math.floor(t * 4) % 2) { const f = IS.f[sprOf(id)]; g.strokeStyle = P.white; g.lineWidth = 1; g.strokeRect(Math.round(sx - f[2] / 2) - 1.5, Math.round(sy - f[3]) - 1.5, f[2] + 3, f[3] + 3); }
    });
    if (G.held) { const [sx, sy] = S(D.x + D.w / 2, D.y + 6, D.h + 6); spr(g, IS, sprOf(G.held), sx, sy + Math.sin(t * 2)); }
  }
  function youFrame() {
    if (!G.live && G.phase !== 'ending') return 'idle';
    if (G.asleepT >= 0 || G.sleep > 0.85 || G.micro > 0) return 'sleep';
    if (G.drinking) return 'drink'; if (G.phoneUp) return 'phone'; if (G.held) return 'hold';
    const s = G.P[5]; if (s.talk && s.mouth) return 'talk'; if (G.sleep > 0.6) return 'down'; return s.blink ? 'blink' : 'idle';
  }
  // Ramón: in his glass room; walks over to stand behind you while he's watching
  const ram = { x: 2, y: 104, show: false, frame: 'stand', flip: false };
  function ramon(g, t, dt) {
    const want = G.live && (G.watchK > 0.3 || G.susp > 0.7) ? [76, 44] : [-6, 104];
    const dx = want[0] - ram.x, dy = want[1] - ram.y, d = Math.hypot(dx, dy), sp = 42 * dt;
    if (d > 1) { ram.x += dx / d * Math.min(sp, d); ram.y += dy / d * Math.min(sp, d); ram.frame = Math.floor(t * 6) % 2 ? 'walk1' : 'walk2'; ram.flip = dx - dy < 0; } else ram.frame = want[0] > 0 ? 'look' : 'stand';
    ram.show = ram.x > 0;
    if (!ram.show) return; const [sx, sy] = S(ram.x, ram.y, 0); spr(g, IS, 'ramon_' + ram.frame, sx, sy, ram.flip);
  }

  /* ---------- UI: warm dark panels, needs-bars, cream type ---------- */
  const pill = (g, s, x, y, bg = P.ink, fg = P.paper) => { const w = textW(s) + 6; g.fillStyle = bg; g.fillRect(x + 1, y, w - 2, FONTH + 4); g.fillRect(x, y + 1, w, FONTH + 2); text(g, s, x + 3, y + 2, fg); return w; };
  function bar(g, x, y, w, v, t) { g.fillStyle = P.ink; g.fillRect(x, y, w, 5); g.fillStyle = '#4a3f3b'; g.fillRect(x + 1, y + 1, w - 2, 3); const c = v > 0.9 ? P.red : v > 0.75 ? P.orange : v > 0.5 ? P.yellow : P.green; if (v > 0.9 && Math.floor(t * 2.5) % 2) return; g.fillStyle = c; g.fillRect(x + 1, y + 1, Math.round((w - 2) * v), 3); }
  function hud(g, t) {
    const el = fmt(Math.min(MEETING, Math.max(0, G.T - G.startT)));
    g.fillStyle = P.ink; g.fillRect(3, 3, 128, 25); g.fillRect(2, 4, 130, 23);
    text(g, 'Sueño', 7, 6, P.paper); bar(g, 46, 7, 50, G.sleep, t); text(g, 'Sospecha', 7, 16, P.paper); bar(g, 46, 17, 50, G.susp, t);
    for (let k = 0; k < 3; k++) { g.fillStyle = k < G.strikes ? P.red : '#4a3f3b'; g.fillRect(101 + k * 8, 7, 6, 6); } text(g, el, 128, 16, P.paper, 'right');
    const [mx, my, mw, mh] = R.micRect; if (G.ask && Math.floor(t * 3) % 2) { g.fillStyle = P.yellow; g.fillRect(mx - 2, my - 2, mw + 4, mh + 4); }
    g.fillStyle = G.mic ? P.paper : P.ink; g.fillRect(mx, my, mw, mh); g.fillStyle = G.mic ? P.green : P.red; g.fillRect(mx + 3, my + 3, mh - 6, mh - 6); text(g, G.mic ? 'Micro abierto' : 'Silenciado', mx + mh, my + 3, G.mic ? P.ink : P.paper);
    if (G.ask) { const bw = 116, bx = 208 - bw - 4, by = my - 18; g.fillStyle = P.yellow; g.fillRect(bx, by, bw, 14); text(g, 'Abre el micro y contesta', bx + bw / 2, by + 2, P.ink, 'center'); g.fillStyle = P.ink; g.fillRect(bx + 2, by + 11, Math.max(0, (bw - 4) * (1 - G.ask.t / G.ask.dur)), 1); }
    const tip = null;
    if (tip) { const w = textW(tip) + 6; pill(g, tip, Math.max(2, Math.round((208 - w) / 2)), 122); }
    if (G.note) { const lines = wrap(G.note.text, 180).slice(0, 3), w = Math.max(...lines.map(textW)) + 10, h = lines.length * (FONTH + 3) + 5, x = Math.round((208 - w) / 2), y = 32;
      g.fillStyle = G.note.warn ? P.red : P.ink; g.fillRect(x, y, w, h); lines.forEach((l, k) => text(g, l, 104, y + 3 + k * (FONTH + 3), P.paper, 'center')); }
  }
  function lids(g, W, H) {
    if (!G.live) return; const microK = G.micro > 0 ? Math.sin(Math.min(1, (0.55 - G.micro) / 0.55) * Math.PI) : 0, asleep = G.asleepT >= 0 ? Math.min(1, G.asleepT / 0.5) : 0;
    const k = clamp(Math.max(0, G.sleep - 0.45) * 0.95 + G.nod * 0.25 + microK * 0.7 + asleep, 0, 1); if (k <= 0.01) return;
    const h = Math.round(H / 2 * k); g.fillStyle = '#16110f'; g.fillRect(0, 0, W, h); g.fillRect(0, H - h, W, h);
    for (let y = 0; y < 8; y++) for (let x = 0; x < W; x++) if (bayer(x, y) < 1 - y / 8) { g.fillRect(x, h + y, 1, 1); g.fillRect(x, H - h - 1 - y, 1, 1); }
  }
  R.drawBot = (g, t, dt) => {
    room(g, t);
    if (G.phase === 'welcome' || G.phase === 'end') { deskAndYou(g, t); return; }
    if (G.phase === 'lobby' || G.phase === 'connect') {                                // what each thing does, then tap to join
      const [W, H] = R.bot; g.fillStyle = P.paper; g.fillRect(0, 0, W, H);
      [['Café', 'Despierta. Solo hay dos.'], ['Bolsas de Vinted', 'Entretienen. Y crujen.'], ['Pintaúñas', 'Entretiene. Huele un poco.'], ['Micro', 'Si Ramón pregunta, ábrelo.'], ['Sueño y sospecha', 'Si se llena alguno, aviso.']]
        .forEach(([a, b], i) => { text(g, a, 12, 10 + i * 24, P.ink); text(g, b, 12, 19 + i * 24, P.ink); });
      const msg = G.ready ? (G.lobbyAdmitted ? 'Entrando…' : 'Esperando al anfitrión…') : 'Toca para entrar', w = textW(msg) + 10;
      g.fillStyle = P.ink; g.fillRect((W - w) / 2 | 0, H - 20, w, 13); text(g, msg, W / 2, H - 18, P.paper, 'center'); return; }
    // depth: Ramón behind you when he stands there, otherwise in front of the glass door
    if (ram.y < DESK.y) { ramon(g, t, dt); deskAndYou(g, t); } else { deskAndYou(g, t); ramon(g, t, dt); }
    if (G.held && G.live) CU.draw(g, G.held, R.openRect, R.backRect, t, dt);
    if (G.live || G.phase === 'ending') hud(g, t);
    lids(g, 208, 156);
  };

  /* ---------- TOP: the call ---------- */
  const tiles = []; { const gx = 3, gy = 12, gw = 250, gh = 118, tw = Math.floor((gw - 4) / 3), th = Math.floor((gh - 2) / 2); for (let i = 0; i < 6; i++) tiles.push([gx + (i % 3) * (tw + 2), gy + Math.floor(i / 3) * (th + 2), tw, th]); }
  function tileBg(g, i, x, y, w, h, t) {
    const r = RAMP[KEYS[i]]; g.fillStyle = r[3]; g.fillRect(x, y, w, h);
    const k = KEYS[i];
    if (k === 'ramon') { g.fillStyle = r[2]; for (let yy = y + 6; yy < y + h; yy += 12) { g.fillRect(x, yy, w, 2); for (let xx = x + 3; xx < x + w - 4; xx += 6) g.fillRect(xx, yy - 9, 4, 9); } }
    if (k === 'javi') { g.fillStyle = r[4]; g.fillRect(x, y, w, h * 0.55); g.fillStyle = '#7fb6c9'; g.fillRect(x, y + h * 0.55, w, 4); g.fillStyle = '#e8cf94'; g.fillRect(x, y + h * 0.55 + 4, w, h); }
    if (k === 'marta') { g.fillStyle = r[0]; g.fillRect(x, y, w, h); g.fillStyle = r[3]; g.fillRect(x + w * 0.55, y + 4, w * 0.42, h * 0.5); g.fillStyle = r[1]; g.fillRect(x + w * 0.55, y + h * 0.3, w * 0.42, 2); }
    if (k === 'pau') { g.fillStyle = r[4]; for (let yy = y + h * 0.45 | 0; yy < y + h; yy += 6) for (let xx = x; xx < x + w; xx += 6) g.fillRect(xx, yy, 5, 5); g.fillStyle = r[2]; g.fillRect(x + 5, y + 5, 16, 11); }
    if (k === 'tu') { g.fillStyle = r[4]; g.fillRect(x + w - 18, y + 4, 13, 17); g.fillStyle = P.lime; g.fillRect(x + w - 15, y + 8, 7, 7); }
    if (k === 'guest') { g.fillStyle = r[1]; g.fillRect(x, y, w, h); }
  }
  function portrait(g, i, x, y) {
    const k = KEYS[i], s = G.P[i], m = R.meta.cast[k]; if (k === 'guest') { spr(g, RS, 'guest', x, y); return; }
    let dy = (s.nod && s.nod > 0.4 ? 1 : 0) + (CAST[i].laggy && !(s.frozen > 0) ? Math.round(Math.sin(G.T * 9) * 0.6) : 0) + (CAST[i].you ? (G.held || G.phoneUp ? 2 : Math.round(G.nod * 3)) : 0);
    spr(g, RS, k, x, y + dy);
    const eye = s.blink ? 'eye_blink' : CAST[i].you && G.sleep > 0.55 ? 'eye_sleepy' : s.gaze[1] > 0 || s.mood === 'down' ? 'eye_down' : s.gaze[0] !== 0 ? 'eye_side' : 'eye_open';
    const brow = s.mood === 'frown' ? 'brow_frown' : s.mood === 'yawn' || s.mood === 'smile' ? 'brow_up' : 'brow';
    const mouth = s.mood === 'yawn' ? 'm_yawn' : s.talk && s.mouth ? (s.mouth === 2 ? 'm_open2' : 'm_open') : s.mood === 'smile' ? 'm_smile' : s.mood === 'frown' ? 'm_tight' : 'm_closed';
    m.eyes.forEach(([ex, ey], n) => { spr(g, RS, eye, x + ex, y + dy + ey, s.gaze[0] < 0); spr(g, RS, brow, x + ex, y + dy + ey - 3, n === 1 && brow === 'brow_frown'); });
    spr(g, RS, mouth, x + m.mouth[0], y + dy + m.mouth[1]);
  }
  R.drawTop = (g, t) => {
    const [W, H] = top; g.fillStyle = '#211b19'; g.fillRect(0, 0, W, H);
    if (G.phase === 'welcome' || G.phase === 'end') return;
    if (G.phase === 'lobby') {
      const px = 12, py = 18, pw = 120, ph = 112; tileBg(g, 5, px, py, pw, ph, t); const S2 = R.meta.size, c = document.createElement('canvas'); c.width = S2[0]; c.height = S2[1]; portrait(c.getContext('2d'), 5, 0, 0);
      g.imageSmoothingEnabled = false; g.drawImage(c, px + (pw - S2[0] * 2) / 2, py + ph - S2[1] * 2 + 4, S2[0] * 2, S2[1] * 2); pill(g, 'Tú', px + 3, py + ph - 14);
      text(g, 'Sync semanal', 192, 50, P.paper, 'center'); (G.lobbyAdmitted ? ['El anfitrión te ha', 'admitido en la reunión'] : ['El anfitrión te permitirá', 'entrar en breve']).forEach((l, k) => text(g, l, 192, 92 + k * 10, P.cream, 'center'));
      if (!G.lobbyAdmitted) for (let k = 0; k < 8; k++) { const a = k / 8 * Math.PI * 2 + t * 4; g.fillStyle = (k + Math.floor(t * 8)) % 8 < 3 ? P.lime : '#4a3f3b'; g.fillRect(Math.round(192 + Math.cos(a) * 5), Math.round(76 + Math.sin(a) * 5), 2, 2); }
      return;
    }
    if (G.phase === 'connect') { text(g, 'Conectando con la reunión…', W / 2, H / 2 - 8, P.paper, 'center'); for (let k = 0; k < 10; k++) { g.fillStyle = k <= Math.floor((t * 6) % 10) ? P.lime : '#4a3f3b'; g.fillRect(W / 2 - 45 + k * 9, H / 2 + 4, 8, 3); } return; }
    g.fillStyle = P.red; if (Math.floor(t * 1.6) % 2) g.fillRect(4, 4, 3, 3); text(g, 'REC', 10, 2, P.cream); text(g, 'Sync semanal', W / 2, 2, P.cream, 'center'); text(g, `10:${String(2 + Math.floor(G.callT / 60)).padStart(2, '0')}`, W - 3, 2, P.cream, 'right');
    const spk = curLine()[0];
    tiles.forEach(([x, y, w, h], i) => {
      if (!G.joined[i]) { g.fillStyle = '#2b2321'; g.fillRect(x, y, w, h); return; }
      g.save(); g.beginPath(); g.rect(x, y, w, h); g.clip(); tileBg(g, i, x, y, w, h, t);
      const S2 = R.meta.size; portrait(g, i, x + Math.round((w - S2[0]) / 2) + (i === 2 ? -4 : 0), y + h - S2[1] + 4);
      if (KEYS[i] === 'marta') { g.fillStyle = '#10182a'; g.fillRect(x, y, 10, h); g.fillRect(x + w - 10, y, 10, h); }
      const s = G.P[i]; if (s.frozen > 0 || G.freeze) for (let r = 0; r < 4; r++) { const yy = y + ((t * 40 + r * 17) % h) | 0; g.drawImage(g.canvas, x, yy, w, 2, x + (r % 2 ? 3 : -3), yy, w, 2); }
      g.restore();
      const r = RAMP[KEYS[i]], muted = CAST[i].you ? !G.mic : CAST[i].open ? false : spk !== i;
      const cw = pill(g, CAST[i].name, x + 2, y + h - FONTH - 6, r[0], r[4]);
      if (muted) { g.fillStyle = P.red; g.fillRect(x + cw + 4, y + h - FONTH - 4, 6, 6); g.fillStyle = P.paper; g.fillRect(x + cw + 6, y + h - FONTH - 3, 2, 4); }
      if (spk === i && !(s.frozen > 0)) { g.fillStyle = P.lime; g.fillRect(x, y, w, 2); g.fillRect(x, y + h - 2, w, 2); g.fillRect(x, y, 2, h); g.fillRect(x + w - 2, y, 2, h); }
      if (s.weak) pill(g, 'Conexión inestable', x + 2, y + 2, P.paper, P.ink);
    });
    const cl = curLine(); if (cl[0] >= 0) { const who = CAST[cl[0]].short, all = wrap(`${who}: ${cl[2] || cl[1]}`, W - 10), page = Math.floor(G.lineT / 3.4) % Math.ceil(all.length / 2); all.slice(page * 2, page * 2 + 2).forEach((ln, k) => text(g, ln, 5, 134 + k * 10, P.paper)); }
    g.fillStyle = '#2b2321'; g.fillRect(0, 160, W, 20); text(g, 'Sync semanal', 5, 166, P.cream);
    const ICO = { mic: ['  ##  ', ' #  # ', ' #  # ', ' #  # ', '# ## #', '  ##  ', ' #### '], cam: ['        ', '#####  #', '#   # ##', '#   ####', '#   # ##', '#####  #', '        '], spk: ['   #   ', '  ##  #', '####  #', '####  #', '####  #', '  ##  #', '   #   '] };
    const ico = (rows, x, y) => { g.fillStyle = P.paper; rows.forEach((r, j) => [...r].forEach((c, i) => { if (c === '#') g.fillRect(x + i, y + j, 1, 1); })); };
    [[G.mic ? P.green : P.red, 120, 'mic'], ['#4a3f3b', 138, 'cam'], ['#4a3f3b', 156, 'spk']].forEach(([c, x, k]) => { g.fillStyle = c; g.fillRect(x, 164, 14, 12); ico(ICO[k], x + 3, 166); }); g.fillStyle = P.red; g.fillRect(186, 164, 40, 12); text(g, 'Colgar', 206, 166, P.paper, 'center');
    if (G.toast) { const tw = 150, tx = W - tw - 4, ty = 14; g.fillStyle = P.paper; g.fillRect(tx, ty, tw, 34); g.fillStyle = G.toast.app === 'Correo' ? '#4d6a8a' : P.red; g.fillRect(tx, ty, 4, 34); text(g, G.toast.app, tx + 8, ty + 3, P.greyD); wrap(G.toast.s, tw - 12).slice(0, 2).forEach((l, k) => text(g, l, tx + 8, ty + 13 + k * 9, P.ink)); }
    if (G.glitch > 0) for (let k = 0; k < 18; k++) { const yy = Math.random() * H | 0; g.drawImage(g.canvas, 0, yy, W, 2, (Math.random() - 0.5) * 16 * G.glitch, yy, W, 2); }
    lids(g, W, H);
  };
  return R;
}
