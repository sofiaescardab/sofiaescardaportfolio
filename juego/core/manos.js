// manos.js — your two arms, seen from above, drawn every frame at pixel level.
// Left hand rests on the desk; the right one follows the stylus (the index fingertip is the pointer).
// Shapes are capsules and polygons in the hand's own frame (wrist at 0,0, fingers towards -y), rasterised
// without antialiasing into a tone buffer (0 ink … 4 paper) and then handed to the renderer's plot().
const clamp = (v, a, b) => Math.min(b, Math.max(a, v));

// right hand, palm down: thumb on the left. [x0, y0, x1, y1, r0, r1]
const FINGERS = [
  [-9.2, -27, -11.5, -50, 3.2, 2.7],   // index
  [-2.6, -29, -3.4, -55, 3.4, 2.9],    // middle
  [3.9, -28, 4.6, -52, 3.2, 2.7],      // ring
  [10, -25, 12.6, -44, 2.8, 2.3],      // little
];
const THUMB = [[-10.5, -7, -16.5, -19, 4.4, 3.7], [-16.5, -19, -19.5, -29, 3.7, 3.1]];
const PALM = [[-10, 1], [9.5, 1], [13.5, -10], [13.6, -24], [10, -28.5], [-2.6, -31], [-10.5, -29.5], [-13.4, -20], [-12.2, -8]];

export function makeHands({ W, H, k = 1 }) {
  const N = W * H, tone = new Int8Array(N).fill(-1), id = new Int16Array(N), grp = new Int8Array(N), base = new Uint8Array(N), sh = new Uint8Array(N);
  let n = 0, bb;
  const reset = () => { bb = [W, H, 0, 0]; n = 0; };
  const grow = (x0, y0, x1, y1) => { bb[0] = Math.min(bb[0], x0); bb[1] = Math.min(bb[1], y0); bb[2] = Math.max(bb[2], x1); bb[3] = Math.max(bb[3], y1); };

  // frame: wrist position, angle (0 = fingers up), mirror (1 right hand, -1 left hand)
  const frame = (ox, oy, a, m) => ({ ox, oy, c: Math.cos(a), s: Math.sin(a), m });
  const toScr = (F, lx, ly) => { const x = F.m * lx * k, y = ly * k; return [F.ox + x * F.c - y * F.s, F.oy + x * F.s + y * F.c]; };
  const toLoc = (F, X, Y) => { const dx = X - F.ox, dy = Y - F.oy; return [(F.c * dx + F.s * dy) / k * F.m, (-F.s * dx + F.c * dy) / k]; };

  // generic rasteriser: test(lx, ly) returns a tone or -1
  function shape(F, pts, pad, test, g = 1, isBase = 0) {
    n++; let x0 = W, y0 = H, x1 = 0, y1 = 0;
    pts.forEach(([lx, ly]) => { const [X, Y] = toScr(F, lx, ly); x0 = Math.min(x0, X); y0 = Math.min(y0, Y); x1 = Math.max(x1, X); y1 = Math.max(y1, Y); });
    x0 = Math.max(0, Math.floor(x0 - pad * k) - 1); y0 = Math.max(0, Math.floor(y0 - pad * k) - 1); x1 = Math.min(W - 1, Math.ceil(x1 + pad * k) + 1); y1 = Math.min(H - 1, Math.ceil(y1 + pad * k) + 1);
    if (x1 < x0 || y1 < y0) return; grow(x0, y0, x1, y1);
    for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
      const [lx, ly] = toLoc(F, x + 0.5, y + 0.5), t = test(lx, ly); if (t < 0) continue;
      const i = y * W + x; tone[i] = t; id[i] = n; grp[i] = g; base[i] = isBase;
    }
  }
  // capsule from (ax,ay) to (bx,by), radius ra → rb; shade(lat, along) picks the tone (lat −1 … 1 across)
  function cap(F, ax, ay, bx, by, ra, rb, shade, g, isBase) {
    const vx = bx - ax, vy = by - ay, L2 = vx * vx + vy * vy || 1;
    shape(F, [[ax, ay], [bx, by]], Math.max(ra, rb), (lx, ly) => {
      const t = clamp(((lx - ax) * vx + (ly - ay) * vy) / L2, 0, 1), px = ax + vx * t, py = ay + vy * t, r = ra + (rb - ra) * t;
      const dx = lx - px, dy = ly - py, d = Math.hypot(dx, dy); if (d > r) return -1;
      const lat = (dx * vy - dy * vx) / Math.sqrt(L2) / r;     // signed, across the axis
      return shade(lat * F.m, t, d / r);
    }, g, isBase);
  }
  function poly(F, P, shade, g, isBase) {
    shape(F, P, 0, (lx, ly) => { let inside = false; for (let i = 0, j = P.length - 1; i < P.length; j = i++) { const [xi, yi] = P[i], [xj, yj] = P[j]; if ((yi > ly) !== (yj > ly) && lx < (xj - xi) * (ly - yi) / (yj - yi) + xi) inside = !inside; } return inside ? shade(lx * F.m, ly) : -1; }, g, isBase);
  }

  // skin: paper, with the side away from the window (screen right) a shade darker
  const skin = (lat, t, d) => lat > 0.82 ? 3 : 4;
  function hand(F, o) {
    const curl = o.grip ? 0.5 : 1;
    // forearm skin above the sleeve, then the hand
    cap(F, 0, 2, 0, 10, 9.4, 10.2, skin, 2, 1);
    poly(F, PALM, (x, y) => x > 12.5 ? 3 : 4, 2, 1);
    FINGERS.forEach(([x0, y0, x1, y1, r0, r1], f) => {
      const lift = o.lift === f ? 0.86 : 1, ex = x0 + (x1 - x0) * curl * lift, ey = y0 + (y1 - y0) * curl * lift;
      cap(F, x0, y0 + 2, ex, ey, r0, r1, skin, 3 + f, 0);
      // knuckle creases
      for (const q of [0.5]) { const cx = x0 + (ex - x0) * q, cy = y0 + 2 + (ey - y0 - 2) * q; cap(F, cx - r0 * 0.3, cy, cx + r0 * 0.3, cy, 0.45, 0.45, () => 0, 3 + f, 0); }
      // nail at the tip
      const nl = 5.2, ux = (ex - x0), uy = (ey - y0), ul = Math.hypot(ux, uy) || 1, nx = ex - ux / ul * (r1 * 0.55), ny = ey - uy / ul * (r1 * 0.55);
      const painted = o.nails > f; if (o.tips) o.tips[f] = toScr(F, nx - ux / ul * nl * 0.5, ny - uy / ul * nl * 0.5);
      if (curl === 1) cap(F, nx, ny, nx - ux / ul * nl, ny - uy / ul * nl, r1 * 0.72, r1 * 0.78, (lat) => painted ? (lat < -0.3 ? 2 : 0) : (lat > 0.4 ? 3 : 4), 8 + f, 0);
    });
    THUMB.forEach(([x0, y0, x1, y1, r0, r1]) => cap(F, x0, y0, x1, y1, r0, r1, skin, 7, 0));
    { const [, , x1, y1, , r1] = THUMB[1], ux = x1 + 16.5, uy = y1 + 19, ul = Math.hypot(ux, uy), nx = x1 - ux / ul * 0.8, ny = y1 - uy / ul * 0.8;
      if (o.tips) o.tips[4] = toScr(F, nx - ux / ul * 2.2, ny - uy / ul * 2.2);
      cap(F, nx, ny, nx - ux / ul * 4.5, ny - uy / ul * 4.5, r1 * 0.72, r1 * 0.78, (lat) => o.nails > 4 ? (lat < -0.3 ? 2 : 0) : (lat > 0.4 ? 3 : 4), 12, 0); }
    // a fine silver ring on the ring finger
  }
  // sleeve from the wrist to a shoulder off-screen: dark knit, ribbed cuff
  function sleeve(wx, wy, sx, sy) {
    const F = frame(0, 0, 0, 1), dx = sx - wx, dy = sy - wy, L = Math.hypot(dx, dy), ux = dx / L, uy = dy / L, c0x = wx + ux * 6 * k, c0y = wy + uy * 6 * k, c1x = wx + ux * 13 * k, c1y = wy + uy * 13 * k;
    const kk = 1 / k;   // capsule works in local units of the identity frame scaled by k
    cap(F, c1x * kk, c1y * kk, sx * kk, sy * kk, 12.2, 17, (lat, t, d) => (lat > 0.55 ? 0 : 1), 1, 1);
    cap(F, c0x * kk, c0y * kk, c1x * kk, c1y * kk, 11.8, 12.4, (lat) => { const r = Math.round((lat + 1) * 6) % 2; return lat > 0.6 ? 0 : r ? 1 : 2; }, 1, 1);
  }
  function arm(wx, wy, a, m, sx, sy, o) { sleeve(wx, wy, sx, sy); hand(frame(wx, wy, a, m), o); }

  // fingertip of the index in the hand's frame: the pointer sits there
  const TIP = [FINGERS[0][2], FINGERS[0][3] + 1];

  function draw(plot, o) {
    tone.fill(-1); sh.fill(0); reset();
    // left hand: resting, tilted inwards
    const L = o.left; arm(L.x, L.y, L.a ?? 0.26, -1, L.x - 30 * k, H + 110 * k, { nails: L.nails, lift: L.lift, tips: L.tips });
    // right hand: wrist placed so the index tip lands on the pointer; the arm comes from the bottom right
    const R = o.right; if (R) {
      const sx = W * 0.8, sy = H + 110 * k, a = clamp(Math.atan2(R.x - sx, sy - R.y) * 0.85, -0.55, 0.45), F = frame(0, 0, a, 1), [tx, ty] = toScr(F, R.grip ? TIP[0] * 0.6 : TIP[0], R.grip ? TIP[1] * 0.55 : TIP[1]);
      arm(R.x - tx, R.y - ty, a, 1, sx, sy, { nails: R.nails || 0, lift: R.lift, grip: R.grip });
    }
    // cast shadow: the right hand floats a little higher than the resting left one
    const [x0, y0, x1, y1] = bb, off = Math.round(4 * k);
    for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) { const i = y * W + x; if (tone[i] >= 0 && x + off < W && y + off < H) sh[(y + off) * W + x + off] = 1; }
    for (let y = y0; y <= Math.min(H - 1, y1 + off); y++) for (let x = x0; x <= Math.min(W - 1, x1 + off); x++) {
      const i = y * W + x, t = tone[i];
      if (t < 0) { if (sh[i]) plot(x, y, -1); continue; }
      // outline: against the desk, between fingers, and where a piece sits on another group
      let edge = false;
      for (const [ddx, ddy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
        const X = x + ddx, Y = y + ddy; if (X < 0 || Y < 0 || X >= W || Y >= H) continue; const j = Y * W + X;
        if (tone[j] < 0) { edge = true; break; }
        if (id[j] > id[i] && grp[j] !== grp[i] && !(base[i] && base[j] && grp[j] === grp[i]) && !(base[i] && !base[j] && grp[j] >= 3 && grp[j] <= 7 && grp[i] === 2)) { edge = true; break; }
      }
      plot(x, y, edge ? 0 : t);
    }
  }
  return { draw };
}
