// ¿Tienes unos minutos? — objetos abiertos.
// Al tocar un objeto de la mesa se abre a pantalla completa. Nada avanza solo: cada toque es un gesto
// (una uña, una bolita de miga, una burbuja, una página, una canción, una foto). «Volver a la mesa» lo cierra.
// Se dibuja en un espacio de diseño de 120 × 72 escalado a píxeles enteros; vale para las tres versiones.
import { G, OBJECTS, MEETING, note, SFX, text, textW, wrap, ditherRect } from './core.js';

const DW = 120, DH = 72;
const pick = a => a[Math.floor(Math.random() * a.length)];
const TRACKS = ['Ruido marrón · 3 h', 'Lo-fi para fingir que trabajas', 'Boleros de tu padre', 'Podcast: cómo salir de una reunión', 'Lluvia sobre un parking', 'Concentración profunda (vol. 4)'];
const PHOTOS = ['Coco con jersey', 'Coco, ofendido', 'Mamá', 'Coco con jersey (2)'];
const HINTS = { polish: 'Toca una uña', toast: 'Toca el borde para arrancar miga', parcel: 'Toca para abrirlo', mags: 'Toca a la derecha para pasar página', buds: 'Toca para ponértelo', phone: 'Toca para pasar foto', mug: 'Toca la taza para beber' };
const TITLE = { polish: 'Pintaúñas', toast: 'Tostada', parcel: 'Paquete de segunda mano', mags: 'Revista', buds: 'Auricular', phone: 'Móvil', mug: 'Café' };

export function makeCloseup({ ink, paper, upper = false }) {
  const S = { game: -1 };
  function fresh() { if (S.game === G.startT) return; Object.assign(S, { game: G.startT, nails: 0, coat: 1, balls: 0, tape: 0, pops: [], vase: false, page: 1, turn: 0, turnDir: 1, bud: false, track: -1, photo: 0, swipe: 0, tapT: 9, last: null, used: {} }); }
  fresh();
  let V = null;                                              // current mapping of the design space onto the screen
  const lab = s => upper ? s.toUpperCase() : s;

  // ---------- tap: one gesture; returns true if it entertained you ----------
  function tap(id, sx, sy) {
    fresh(); if (!V) return false;
    const x = (sx - V.ox) / V.u, y = (sy - V.oy) / V.u; S.tapT = 0; S.used[id] = 1;
    if (id === 'polish') {
      if (S.nails >= 5) { S.nails = 0; S.coat++; note(pick(['Segunda capa. La reunión también va por la segunda.', 'Otra capa. Nadie ha dicho nada. Aún.']), 2.6); }
      S.nails++; SFX.pick(); if (S.nails === 5) note(pick(['Cinco uñas. Cero diapositivas.', 'Uñas listas. Secando, como la reunión.']), 2.6); return true;
    }
    if (id === 'toast') {
      if (S.balls >= 12) { if (!S.toastDone) { S.toastDone = 1; note('No queda borde. Solo miga y reunión.', 2.6); } return false; }
      S.balls++; SFX.tap(); if (S.balls === 6) note('Seis bolitas. Una por cada punto del orden del día.', 2.8); return true;
    }
    if (id === 'parcel') {
      if (S.tape < 3) { S.tape++; SFX.pick(); if (S.tape === 3) note(pick(['Plástico de burbujas. El mejor día del trimestre.', 'Segunda mano. Primera alegría.']), 2.6); return true; }
      if (S.vase) return false;
      const cells = []; for (let r = 0; r < 3; r++) for (let c = 0; c < 7; c++) cells.push([r, c]);
      const live = cells.filter(([r, c]) => !S.pops.includes(r * 7 + c)); if (!live.length) return false;
      let best = live[0], bd = 1e9; live.forEach(([r, c]) => { const d = Math.hypot(x - (24 + c * 11 + 4), y - (20 + r * 13 + 4)); if (d < bd) { bd = d; best = [r, c]; } });
      S.pops.push(best[0] * 7 + best[1]); SFX.pick();
      if (S.pops.length === 21) { S.vase = true; note('Un jarrón de segunda mano. Ya venía con una grieta. Como el proyecto.', 3); }
      return true;
    }
    if (id === 'mags') {
      if (x < DW / 2) { if (S.page <= 1) return false; S.page -= 2; S.turnDir = -1; }
      else { S.page += 2; S.turnDir = 1; if (S.page > 31) { S.page = 1; note('Contraportada: anuncio de colonia. Vuelves a empezar.', 2.6); } }
      S.turn = 1; SFX.flip(); return true;
    }
    if (id === 'buds') {
      if (!S.bud) { S.bud = true; S.track = 0; SFX.pick(); note('Un auricular. El otro, por si te preguntan.', 2.6); return true; }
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
    const live = (G.engage || 0) > 0.05;                     // things only move while you are using them

    // panel
    g.fillStyle = ink; g.fillRect(rx, ry, rw, rh); g.fillStyle = paper; g.fillRect(rx + 1, ry + 1, rw - 2, rh - 2);
    g.save(); g.beginPath(); g.rect(rx + 1, ry + 1, rw - 2, rh - 2); g.clip();

    if (id === 'polish') {
      const hx = 14, hy = 42;
      P(hx, hy, 60, 28, paper); F(hx, hy, 60, 28);                                                   // palma
      for (let k = 0; k < 4; k++) { const fh = k === 1 || k === 2 ? 30 : 25, fx = hx + 3 + k * 14, fy = hy - fh + 1;
        P(fx, fy, 11, fh, paper); F(fx, fy, 11, fh); P(fx + 2, fy + fh - 6, 7, 1);                   // dedo y nudillo
        const painted = k < S.nails; if (painted) { P(fx + 2, fy + 2, 7, 7); if (S.coat > 1) P(fx + 3, fy + 3, 1, 2, paper); } else F(fx + 2, fy + 2, 7, 7); }
      P(hx + 59, hy + 6, 22, 11, paper); F(hx + 59, hy + 6, 22, 11); if (S.nails >= 5) P(hx + 73, hy + 8, 6, 7); else F(hx + 73, hy + 8, 6, 7);     // pulgar
      const bx = 96, by = 14; P(bx, by + 14, 16, 20); Dt(bx + 2, by + 18, 12, 12, 0.35); P(bx + 4, by, 8, 14); P(bx + 3, by + 12, 10, 2, paper);      // frasco
      if (S.tapT < 0.5 && S.nails > 0) { const k = Math.min(4, S.nails) - 1, fx = k < 4 ? hx + 3 + Math.min(3, k) * 14 + 5 : hx + 76, fy = k < 4 ? hy - (k === 1 || k === 2 ? 30 : 25) : hy + 6;
        const w = Math.sin(S.tapT * 30) * 1.5; P(fx + w, fy - 22, 2, 20); P(fx + w, fy - 3, 1, 3); }                                                 // pincel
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
      const bx = 14, by = 8, bw = 92, bh = 56;
      if (S.tape < 3) {
        P(bx, by, bw, bh); Dt(bx + 1, by + 1, bw - 2, bh - 2, 0.12); P(bx + bw / 2 - 1, by, 2, bh, paper);                    // caja cerrada
        const torn = S.tape / 3; P(bx + bw / 2 - 6, by + bh * torn, 12, bh * (1 - torn), paper); F(bx + bw / 2 - 6, by + bh * torn, 12, bh * (1 - torn));   // cinta
        if (S.tape) { P(bx + bw / 2 - 6, by, 12, 2, paper); for (let k = 0; k < 3; k++) P(bx + bw / 2 - 5 + k * 4, by + bh * torn - 2, 2, 2); }
        P(bx + 8, by + 10, 26, 14, paper); F(bx + 8, by + 10, 26, 14); for (let l = 0; l < 3; l++) P(bx + 11, by + 13 + l * 3, l === 2 ? 12 : 20, 1);   // etiqueta
      } else {
        P(bx - 8, by + 4, 10, bh - 8); P(bx + bw - 2, by + 4, 10, bh - 8); F(bx, by, bw, bh); P(bx + 1, by + 1, bw - 2, bh - 2, paper);   // solapas abiertas
        if (S.vase) { const vx = 60; P(vx - 7, 20, 14, 3); P(vx - 4, 23, 8, 6); P(vx - 12, 29, 24, 26); P(vx - 9, 55, 18, 3); Dt(vx - 10, 31, 6, 22, 0.5); P(vx + 3, 33, 1, 4, paper); P(vx + 4, 37, 1, 4, paper); P(vx + 3, 41, 1, 3, paper); }
        else for (let r = 0; r < 3; r++) for (let c = 0; c < 7; c++) { const x = 24 + c * 11, y = 20 + r * 13, done = S.pops.includes(r * 7 + c);
          if (done) { P(x + 1, y + 4, 7, 1); P(x + 2, y + 3, 1, 1); P(x + 6, y + 5, 1, 1); } else { disk(x + 4, y + 4, 4.4, ink); disk(x + 4, y + 4, 3.4, paper); P(x + 2, y + 2, 1, 1); } }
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
      if (S.bud) { const n = TRACKS[S.track]; T('Suena:', 70, 12); wrap(lab(n), 46 * u).slice(0, 3).forEach((l, k) => text(g, l, X(70), Y(20) + k * 9, ink));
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
      T(PHOTOS[S.photo], 88, 10);
    } else if (id === 'mug') {
      const d = G.drinking || 0, up = d < 0.6 ? d / 0.6 : d < 1.5 ? 1 : Math.max(0, 1 - (d - 1.5) / 0.6), cy = 38 - up * 50, cx = 48;
      P(cx + 22, cy - 5, 16, 10); P(cx + 24, cy - 3, 12, 6, paper);                                                             // asa
      disk(cx, cy, 25, ink); disk(cx, cy, 23, paper); disk(cx, cy, 20, ink, 1);                                                 // taza
      if (G.sips >= 2) { disk(cx, cy, 18, ink); P(cx - 8, cy - 9, 5, 2, paper); }
      else if (G.sips === 1) { disk(cx, cy, 18, ink); for (let y = -18; y < 18; y++) for (let x = -18; x < 18; x++) if (Math.hypot(x, y) < 12 && ((x + y) & 3) === 0) P(cx + x, cy + y, 1, 1, paper); }
      else { for (let a = 0; a < 40; a++) { const r = 15 + (a % 3), an = a / 40 * Math.PI * 2; if (a % 4) P(cx + Math.cos(an) * r, cy + Math.sin(an) * r, 1, 1); } }
      const temp = 1 - Math.min(1, (G.T - G.startT) / MEETING); if (G.sips > 0 && temp > 0.2 && !d) for (let k = 0; k < 3; k++) { const p = (t * 0.4 + k / 3) % 1; P(cx - 6 + k * 6 + Math.sin(t * 2 + k) * 2, cy - 30 - p * 10, 1, 3); }
      T(G.sips > 0 ? `Quedan ${G.sips} sorbo${G.sips > 1 ? 's' : ''}` : 'Ni gota', 86, 34);
      if (G.sips > 0) T(temp > 0.6 ? 'Caliente' : temp > 0.25 ? 'Tibio' : 'Frío', 86, 44);
    }
    g.restore();

    // title + one quiet hint until you have done it once
    const title = lab(TITLE[id] || OBJECTS[id].name), tw = textW(title) + 6; g.fillStyle = ink; g.fillRect(rx + 1, ry + 1, tw, 11); text(g, title, rx + 4, ry + 3, paper);
    if (!S.used[id] && !(id === 'mug' && G.stats.sips)) { const h = lab(HINTS[id]), w = textW(h) + 6, hx = rx + rw - w - 1; g.fillStyle = paper; g.fillRect(hx, ry + 1, w, 11); g.fillStyle = ink; g.fillRect(hx, ry + 1, w, 1); g.fillRect(hx, ry + 11, w, 1); g.fillRect(hx, ry + 1, 1, 11); g.fillRect(hx + w - 1, ry + 1, 1, 11); if (Math.floor(t * 2) % 2 || t % 4 < 2) text(g, h, hx + 3, ry + 3, ink); }
    // back to the desk
    const [bx, by, bw, bh] = backRect; g.fillStyle = paper; g.fillRect(bx, by, bw, bh); g.fillStyle = ink; g.fillRect(bx + 1, by + 1, bw - 2, bh - 2);
    const bl = lab('‹ Volver a la mesa'), bs = textW(bl) > bw - 6 ? lab('‹ Volver') : bl; text(g, bs, bx + bw / 2, by + Math.round((bh - 7) / 2), paper, 'center');
  }
  return { tap, draw, state: S, fresh };
}
