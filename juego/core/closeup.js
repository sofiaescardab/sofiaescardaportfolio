// ¿Tienes unos minutos? — objetos abiertos.
// Al tocar un objeto de la mesa se abre a pantalla completa. Nada avanza solo: cada toque es un gesto
// (una uña, una bolita de miga, una burbuja, una página, una canción, una foto). «Volver a la mesa» lo cierra.
// Se dibuja en un espacio de diseño de 120 × 72 escalado a píxeles enteros; vale para las tres versiones.
import { G, MEETING, SFX, text, ditherRect } from './core.js';
import { makeHands } from './manos.js';

const DW = 120, DH = 72;
const pick = a => a[Math.floor(Math.random() * a.length)];
const TRACKS = ['Ruido marrón · 3 h', 'Lo-fi para fingir que trabajas', 'Boleros de tu padre', 'Podcast: cómo salir de una reunión', 'Lluvia sobre un parking', 'Concentración profunda (vol. 4)'];
// what comes out of each bag (from the first versions of the game)
const INSIDE = [
  ['Bolso de imitación', 'de otra imitación.', 'purse'], ['Un jersey de lana', 'talla 2 años.', 'knit'], ['Lo que pediste', 'pero en marrón.', 'dark'],
  ['Una lámpara', 'con forma de pato.', 'duck'], ['Un solo calcetín', '«El otro se perdió.»', 'sock'], ['Chaqueta vintage', 'huele a abuela.', 'zip'],
  ['Vestido «como nuevo»', 'tiene una mancha.', 'stain'], ['Otro paquete', 'más pequeño.', 'pack'], ['Una nota:', '«Perdón por el embalaje.»', 'note'],
];
const PHOTOS = ['Coco con jersey', 'Coco, ofendido', 'Mamá', 'Coco con jersey (2)'];

export function makeCloseup({ ink, paper, bg = paper, upper = false, plot = null }) {
  let BIG = null, BIGkey = '';
  const S = { game: -1 };
  function fresh() { if (S.game === G.startT) return; Object.assign(S, { game: G.startT, nails: 0, coat: 1, balls: 0, tape: 0, pops: [], vase: false, page: 1, turn: 0, turnDir: 1, bag: 0, bagOpen: false, bud: false, track: -1, photo: 0, swipe: 0, tapT: 9, last: null, used: {} }); }
  fresh();
  let V = null;                                              // current mapping of the design space onto the screen
  const lab = s => upper ? s.toUpperCase() : s;

  // ---------- tap: one gesture; returns true if it entertained you ----------
  function tap(id, sx, sy) {
    fresh(); if (!V) return false;
    const x = (sx - V.ox) / V.u, y = (sy - V.oy) / V.u; S.tapT = 0; S.used[id] = 1;
    if (id === 'polish') {
      if (S.nails >= 5) { S.nails = 0; S.coat++; }
      S.nails++; SFX.pick(); return true;
    }
    if (id === 'toast') {
      if (S.balls >= 12) return false;
      S.balls++; SFX.tap(); return true;
    }
    if (id === 'parcel') {                                   // two tugs at the strip, then what's inside; next tap, next bag
      if (S.bagOpen) { S.bagOpen = false; S.tape = 0; S.bag = (S.bag + 1) % INSIDE.length; SFX.put(); return true; }
      S.tape++; SFX.pick(); if (S.tape >= 2) { S.bagOpen = true; SFX.flip(); } return true;
    }
    if (id === 'mags') {
      if (x < DW / 2) { if (S.page <= 1) return false; S.page -= 2; S.turnDir = -1; }
      else { S.page += 2; S.turnDir = 1; if (S.page > 31) S.page = 1; }
      S.turn = 1; SFX.flip(); return true;
    }
    if (id === 'buds') {
      if (!S.bud) { S.bud = true; S.track = 0; SFX.pick(); return true; }
      S.track = (S.track + 1) % TRACKS.length; SFX.tap(); return true;
    }
    if (id === 'phone') { S.photo = (S.photo + 1) % PHOTOS.length; S.swipe = 1; SFX.tap(); return true; }
    return false;                                            // the mug is handled by the game (a sip)
  }

  // ---------- draw ----------
  function draw(g, id, rect, backRect, t, dt) {
    fresh();
    const [rx, ry, rw, rh] = rect, u = Math.max(1, Math.floor(Math.min(rw / DW, rh / DH))), ox = rx + Math.floor((rw - DW * u) / 2), oy = ry + Math.floor((rh - DH * u) / 2);
    V = { u, ox, oy }; S.tapT += dt; S.turn = Math.max(0, S.turn - dt * 4); S.swipe = Math.max(0, S.swipe - dt * 4);
    const X = v => ox + Math.round(v * u), Y = v => oy + Math.round(v * u);
    const P = (x, y, w, h, c = ink) => { g.fillStyle = c; g.fillRect(X(x), Y(y), Math.max(1, Math.round(w * u)), Math.max(1, Math.round(h * u))); };
    const F = (x, y, w, h) => { P(x, y, w, 1); P(x, y + h - 1, w, 1); P(x, y, 1, h); P(x + w - 1, y, 1, h); };
    const Dt = (x, y, w, h, k) => ditherRect(g, X(x), Y(y), Math.round(w * u), Math.round(h * u), k, paper);    // ink area with paper dots
    const disk = (cx, cy, r, c, ring = 0) => { for (let y = Math.floor(cy - r); y <= cy + r; y++) for (let x = Math.floor(cx - r); x <= cx + r; x++) { const d = Math.hypot(x + 0.5 - cx, y + 0.5 - cy); if (d <= r && (!ring || d > r - ring)) P(x, y, 1, 1, c); } };
    const T = (s, x, y, c = ink, al = 'left') => text(g, lab(s), X(x), Y(y), c, al);
    const live = (G.engage || 0) > 0.05;
    function drawItem(k, cx, cy) {
      if (k === 'purse') { disk(cx, cy - 10, 9, ink, 2); P(cx - 16, cy - 8, 32, 22, bg); P(cx - 14, cy - 6, 28, 18); P(cx - 13, cy - 5, 26, 16, paper); P(cx - 14, cy - 6, 28, 5); P(cx - 2, cy - 2, 4, 3); Dt(cx - 12, cy + 2, 24, 8, 0.85); }
      else if (k === 'duck') { disk(cx - 3, cy + 4, 11, ink); disk(cx - 3, cy + 4, 10, paper); disk(cx + 8, cy - 8, 6, ink); disk(cx + 8, cy - 8, 5, paper); P(cx + 13, cy - 9, 6, 3); P(cx + 9, cy - 10, 2, 2); P(cx - 8, cy + 2, 8, 1); P(cx - 18, cy + 14, 30, 1); }
      else if (k === 'sock') { P(cx - 6, cy - 16, 11, 22); P(cx - 6, cy + 6, 20, 10); disk(cx + 13, cy + 11, 5, ink); P(cx - 5, cy - 15, 9, 20, paper); P(cx - 5, cy + 6, 18, 9, paper); disk(cx + 13, cy + 11, 4, paper); for (let y = cy - 15; y < cy - 9; y += 2) P(cx - 5, y, 9, 1); }
      else if (k === 'pack') { P(cx - 12, cy - 8, 24, 18); P(cx - 11, cy - 7, 22, 16, paper); P(cx - 11, cy - 5, 22, 2); P(cx - 5, cy - 1, 10, 6); P(cx - 4, cy, 8, 4, paper); }
      else if (k === 'note') { P(cx - 12, cy - 14, 24, 28); P(cx - 11, cy - 13, 22, 26, paper); for (let l = 0; l < 5; l++) P(cx - 8, cy - 9 + l * 5, l === 4 ? 9 : 16, 1); }
      else {                                                                                                                // prendas: jersey, marrón, chaqueta, vestido
        const dress = k === 'stain', top = cy - 16, bot = dress ? cy + 18 : cy + 14;
        P(cx - 22, top, 44, 10); P(cx - 12, top, 24, bot - top); if (dress) P(cx - 16, cy + 4, 32, bot - cy - 4);
        P(cx - 21, top + 1, 42, 8, paper); P(cx - 11, top + 1, 22, bot - top - 2, paper); if (dress) P(cx - 15, cy + 5, 30, bot - cy - 6, paper);
        P(cx - 4, top, 8, 4, bg); P(cx - 4, top + 3, 8, 1);                                                                   // cuello
        if (k === 'knit') for (let x = cx - 10; x < cx + 10; x += 3) P(x, top + 4, 1, bot - top - 6);
        if (k === 'dark' || k === 'zip') Dt(cx - 11, top + 1, 22, bot - top - 2, 0.25), Dt(cx - 21, top + 1, 42, 8, 0.25);
        if (k === 'zip') P(cx, top + 3, 1, bot - top - 4, paper);
        if (k === 'stain') { disk(cx + 4, cy + 2, 3, ink); P(cx + 7, cy + 5, 2, 2); }
      }
    }                     // things only move while you are using them

    // panel
    g.fillStyle = bg; g.fillRect(rx, ry, rw, rh);
    g.save(); g.beginPath(); g.rect(rx + 1, ry + 1, rw - 2, rh - 2); g.clip();

    if (id === 'polish') {                                                                                                // tu mano izquierda, grande, y el frasco
      const key = [rx, ry, rw, rh, u].join(); if (key !== BIGkey) { BIG = makeHands({ W: rx + rw, H: ry + rh, k: u * 1.05 }); BIGkey = key; }
      const tips = [], put = plot ? (x, y, t) => plot(g, x, y, t) : (x, y, t) => { g.fillStyle = t >= 0 && t < 2 ? ink : t < 0 ? ((x + y) & 1 ? ink : paper) : paper; g.fillRect(x, y, 1, 1); };
      BIG.draw(put, { left: { x: X(44), y: Y(DH) + 8 * u, a: 0.12, nails: S.coat > 1 ? 5 : S.nails, tips }, right: null });
      const bx = 96, by = 14; P(bx, by + 14, 16, 20); Dt(bx + 2, by + 18, 12, 12, 0.35); P(bx + 4, by, 8, 14); P(bx + 3, by + 12, 10, 2, paper);      // frasco
      if (S.tapT < 0.5 && S.nails > 0 && tips[S.nails - 1]) { const [fx, fy] = tips[S.nails - 1], w = Math.round(Math.sin(S.tapT * 30) * 1.5 * u);   // pincel
        g.fillStyle = ink; g.fillRect(fx + w, fy - 24 * u, 2 * u, 20 * u); g.fillRect(fx + w - u, fy - 5 * u, 4 * u, 4 * u); }
    } else if (id === 'toast') {
      disk(40, 38, 31, ink); disk(40, 38, 30, paper); disk(40, 38, 25, ink, 1);                                                // plato
      const tx = 20, ty = 18, tw = 40, th = 38;
      P(tx, ty, tw, th); Dt(tx + 3, ty + 3, tw - 6, th - 6, 0.82);                                                             // corteza y miga
      const seg = [], per = 2 * (tw + th); for (let k = 0; k < 12; k++) seg.push(k / 12 * per);
      for (let k = 0; k < S.balls; k++) { const a = seg[k], L = per / 12; let x, y, w, h;                                      // trozos de borde arrancados
        if (a < tw) { x = tx + a; y = ty; w = L; h = 3; } else if (a < tw + th) { x = tx + tw - 3; y = ty + (a - tw); w = 3; h = L; } else if (a < 2 * tw + th) { x = tx + tw - (a - tw - th) - L; y = ty + th - 3; w = L; h = 3; } else { x = tx; y = ty + th - (a - 2 * tw - th) - L; w = 3; h = L; }
        P(x, y, Math.min(w, tw), Math.min(h, th), paper); }
      for (let k = 0; k < S.balls; k++) { const bx = 80 + (k % 4) * 8, by = 22 + Math.floor(k / 4) * 9; disk(bx, by, 2.6, ink); P(bx - 1, by - 1, 1, 1, paper); }    // bolitas
      if (S.tapT < 0.4 && S.balls) { const k = S.balls - 1, bx = 80 + (k % 4) * 8, by = 22 + Math.floor(k / 4) * 9; F(bx - 5, by - 5, 10, 10); }
    } else if (id === 'parcel') {
      const it = INSIDE[S.bag], bx = 22, by = 6, bw = 76, bh = 44;
      if (!S.bagOpen) {                                                                                                  // bolsa cerrada: tira que se arranca
        P(bx + 3, by + 3, bw, bh); Dt(bx + 3, by + 3, bw, bh, 0.6); P(bx, by, bw, bh); P(bx + 1, by + 1, bw - 2, bh - 2, paper);
        const sy = by + 5, torn = Math.round((bw - 4) * S.tape / 2); P(bx + 2 + torn, sy, bw - 4 - torn, 4); Dt(bx + 2 + torn, sy + 1, bw - 4 - torn, 2, 0.35);
        if (S.tape) for (let x = 0; x < torn; x += 4) P(bx + 2 + x, sy + 2, 2, 1);
        P(bx + 24, by + 16, 28, 18, paper); F(bx + 24, by + 16, 28, 18); P(bx + 27, by + 19, 14, 2); P(bx + 27, by + 23, 20, 1); for (let x = 0; x < 20; x += 2) P(bx + 27 + x, by + 26, 1, 5);
        for (let k = 0; k < INSIDE.length; k++) (k === S.bag ? P : F)(60 - INSIDE.length * 2 + k * 4, 56, 2, 2);         // cuántas bolsas quedan
      } else {
        const cx = 60, cy = 26; drawItem(it[2], cx, cy);
        T(it[0], cx, 50, ink, 'center'); T(it[1], cx, 59, ink, 'center');
      }
    } else if (id === 'mags') {
      const mx = 60, my = 4, pw = 52, ph = 64;
      P(mx - pw, my, pw * 2, ph); P(mx - pw + 1, my + 1, pw * 2 - 2, ph - 2, paper); P(mx, my, 1, ph);
      for (let side = 0; side < 2; side++) { const p = S.page + side, x0 = side ? mx + 5 : mx - pw + 5, w = pw - 10, kind = (p * 7 + 3) % 4;
        if (kind === 0) { P(x0, my + 5, w, 28); Dt(x0 + 1, my + 6, w - 2, 26, 0.45); for (let l = 0; l < 6; l++) P(x0, my + 37 + l * 4, l === 5 ? w / 2 : w, 1); }
        else if (kind === 1) { P(x0, my + 6, w * 0.8, 4); P(x0, my + 12, w * 0.55, 4); for (let l = 0; l < 9; l++) P(x0, my + 22 + l * 4, l % 4 === 3 ? w * 0.6 : w, 1); }
        else if (kind === 2) { P(x0 - 4, my + 1, w + 8, ph - 2); Dt(x0 - 4, my + 1, w + 8, ph - 2, 0.7); disk(x0 + w / 2, my + 26, 11, ink); disk(x0 + w / 2, my + 26, 9, paper); }
        else { for (let c = 0; c < 2; c++) for (let l = 0; l < 12; l++) P(x0 + c * (w / 2 + 2), my + 6 + l * 4, w / 2 - 2, 1); P(x0, my + 54, w, 4); }
        T(String(p), side ? mx + pw - 4 : mx - pw + 4, my + ph - 7, ink, side ? 'right' : 'left'); }
      if (S.turn > 0) { const w = Math.round(pw * S.turn); if (S.turnDir > 0) { P(mx, my, w, ph); P(mx, my + 1, Math.max(0, w - 1), ph - 2, paper); } else { P(mx - w, my, w, ph); P(mx - w + 1, my + 1, Math.max(0, w - 1), ph - 2, paper); } }
    } else if (id === 'buds') {
      for (let x = 2; x < 26; x += 3) P(x, 0, 1, DH);                                                                          // pelo
      const ex = 32, ey = 10; P(ex, ey, 30, 50, paper); F(ex, ey, 30, 50); P(ex + 1, ey, 28, 1, paper);
      F(ex + 7, ey + 9, 16, 30); P(ex + 12, ey + 18, 6, 12);                                                                    // oreja
      if (S.bud) { disk(ex + 15, ey + 22, 6, ink); disk(ex + 15, ey + 22, 3, paper); P(ex + 14, ey + 28, 3, 22); }              // auricular puesto
      else { disk(90, 40, 6, ink); disk(90, 40, 3, paper); P(89, 46, 3, 16); }                                                 // auricular en la mesa
      if (S.bud) {
        for (let k = 0; k < 7; k++) { const h = live ? 3 + Math.abs(Math.sin(t * (5 + k) + k * 2)) * 10 : 2; P(70 + k * 5, 62 - h, 3, h); } }
    } else if (id === 'phone') {
      const px = 38, py = 1, pw = 44, ph = 70; P(px, py, pw, ph); P(px + 2, py + 6, pw - 4, ph - 13, paper); P(px + pw / 2 - 4, py + 2, 8, 1, paper); P(px + pw / 2 - 3, py + ph - 4, 6, 2, paper);
      const sx = px + 2 + Math.round(S.swipe * 30), sy = py + 6, sw = pw - 4, sh = ph - 13;
      g.save(); g.beginPath(); g.rect(X(px + 2), Y(sy), sw * u, sh * u); g.clip();
      const ph2 = S.photo, cx = sx + sw / 2;
      if (ph2 === 2) { P(sx + 3, sy + 4, sw - 10, 18); T('Mamá', sx + 5, sy + 6, paper); T('¿Has visto', sx + 5, sy + 14, paper); P(sx + 7, sy + 26, sw - 10, 10); T('En una reunión', sx + 9, sy + 28, ink); F(sx + 7, sy + 26, sw - 10, 10); P(sx + 3, sy + 40, sw - 14, 10); T('Pues mira.', sx + 5, sy + 42, paper); }
      else { const lie = ph2 === 1; Dt(sx, sy, sw, sh, 0.08);                                                                    // foto: Coco
        const hy = lie ? sy + 30 : sy + 16; disk(cx, hy, 9, ink); disk(cx, hy, 8, paper); P(cx - 10, hy - 6, 4, 10); P(cx + 6, hy - 6, 4, 10);   // cabeza y orejas
        P(cx - 4, hy - 2, 2, 2); P(cx + 2, hy - 2, 2, 2); P(cx - 1, hy + 2, 3, 2); if (lie) P(cx - 3, hy + 5, 6, 1);
        const by = hy + 8; P(cx - 11, by, 22, lie ? 10 : 18); for (let y = by + 2; y < by + (lie ? 10 : 18); y += 3) P(cx - 10, y, 20, 1, paper);    // jersey a rayas
        if (ph2 === 3) { P(cx - 8, hy - 3, 16, 3); P(cx - 1, hy - 3, 2, 1, paper); } }
      g.restore();
      for (let k = 0; k < PHOTOS.length; k++) (k === S.photo ? P : F)(px + pw / 2 - 7 + k * 4, py + ph - 9, 2, 2);
    } else if (id === 'mug') {                                                                                         // hacia ti: baja y se acerca
      const d = G.drinking || 0, up = d < 0.6 ? d / 0.6 : d < 1.5 ? 1 : Math.max(0, 1 - (d - 1.5) / 0.6), z = 1 + up * 0.6, cx = 56, cy = 34 + up * 44;
      P(cx + 22 * z, cy - 5 * z, 16 * z, 10 * z); P(cx + 24 * z, cy - 3 * z, 12 * z, 6 * z, paper);                         // asa
      disk(cx, cy, 25 * z, ink); disk(cx, cy, 23 * z, paper); disk(cx, cy, 20 * z, ink, 1);                                 // taza
      if (G.sips >= 2) { disk(cx, cy, 18 * z, ink); P(cx - 8 * z, cy - 9 * z, 5, 2, paper); }
      else if (G.sips === 1) { disk(cx, cy, 18 * z, ink); for (let y = -18; y < 18; y++) for (let x = -18; x < 18; x++) if (Math.hypot(x, y) < 12 && ((x + y) & 3) === 0) P(cx + x * z, cy + y * z, 1, 1, paper); }
      else { for (let a = 0; a < 40; a++) { const r = 15 + (a % 3), an = a / 40 * Math.PI * 2; if (a % 4) P(cx + Math.cos(an) * r, cy + Math.sin(an) * r, 1, 1); } }
      const temp = 1 - Math.min(1, (G.T - G.startT) / MEETING); if (G.sips > 0 && temp > 0.2 && !d) for (let k = 0; k < 3; k++) { const p = (t * 0.4 + k / 3) % 1; P(cx - 6 + k * 6 + Math.sin(t * 2 + k) * 2, cy - 30 - p * 10, 1, 3); }
    }
    g.restore();

    // back to the desk: one square button
    const [bx, by, bw, bh] = backRect; g.fillStyle = ink; g.fillRect(bx, by, bw, bh); g.fillStyle = paper; g.fillRect(bx + 1, by + 1, bw - 2, bh - 2);
    text(g, '«', bx + Math.round(bw / 2), by + Math.round((bh - 7) / 2), ink, 'center');
  }
  return { tap, draw, state: S, fresh };
}
