// gente.js — the people in the call.
// Base: one scanned head with real eyelids, mouth and 52 expression shapes (facecap.glb, Bannaflak, CC BY 4.0).
// Every character re-sculpts it (skull, jaw, nose, lips, cheeks, brow, eyes), gets their own painted skin,
// hair built on their own skull, clothes, accessories and light. Rendered with a soft toon ramp: matte, illustrated.
import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { KTX2Loader } from 'three/addons/loaders/KTX2Loader.js';
import { MeshoptDecoder } from 'three/addons/libs/meshopt_decoder.module.js';

const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
const sstep = (a, b, x) => { const t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
const mix = (a, b, t) => a + (b - a) * t;
const g3 = (x, y, z, c, r) => Math.exp(-(((x - c[0]) / r[0]) ** 2) - (((y - c[1]) / r[1]) ** 2) - (((z - c[2]) / r[2]) ** 2));
const hex = c => new THREE.Color(c);
function hash(x, y) { const s = Math.sin(x * 127.1 + y * 311.7) * 43758.5453; return s - Math.floor(s); }
function vnoise(x, y) { const ix = Math.floor(x), iy = Math.floor(y), fx = x - ix, fy = y - iy; const a = hash(ix, iy), b = hash(ix + 1, iy), c = hash(ix, iy + 1), d = hash(ix + 1, iy + 1); const ux = fx * fx * (3 - 2 * fx), uy = fy * fy * (3 - 2 * fy); return mix(mix(a, b, ux), mix(c, d, ux), uy); }

/* ---------- look: a soft four-step light ramp, everything matte ---------- */
let RAMP = null;
function ramp() { if (RAMP) return RAMP; const v = [92, 150, 205, 236, 255], d = new Uint8Array(v.length * 4); v.forEach((k, i) => d.set([k, k, k, 255], i * 4)); RAMP = new THREE.DataTexture(d, v.length, 1); RAMP.minFilter = RAMP.magFilter = THREE.LinearFilter; RAMP.needsUpdate = true; return RAMP; }
export const M = o => new THREE.MeshToonMaterial({ gradientMap: ramp(), toneMapped: false, ...o });

/* ---------- the base head ---------- */
// landmarks of the baked scan (metres, head space)
const LM = { eyeL: [-0.0318, 0.0277, 0.0233], eyeR: [0.0318, 0.0277, 0.0233], nose: [0, -0.0026, 0.0843], mouth: [0, -0.037, 0.062], chin: [0, -0.094, 0.041] };
let BASE = null;
export async function loadBase(renderer) {
  if (BASE) return BASE;
  const ktx = new KTX2Loader().setTranscoderPath('./vendor/three/examples/jsm/libs/basis/').detectSupport(renderer);
  const gl = await new GLTFLoader().setKTX2Loader(ktx).setMeshoptDecoder(MeshoptDecoder).loadAsync('./vendor/models/facecap.glb');
  const root = gl.scene; root.updateMatrixWorld(true);
  const head = root.getObjectByName('mesh_2'), eye = root.getObjectByName('mesh_0'), teeth = root.getObjectByName('mesh_3');
  BASE = { head: bake(head, 0.1, true), dict: head.morphTargetDictionary, eye: bake(eye), eyeMat: eye.material, teeth: bake(teeth) };
  return BASE;
}
function bake(mesh, S = 0.1, normUV = false) {
  const m = mesh.matrixWorld.clone(), g = mesh.geometry, ng = new THREE.BufferGeometry(), v = new THREE.Vector3();
  const pa = g.attributes.position, arr = new Float32Array(pa.count * 3);
  for (let i = 0; i < pa.count; i++) { v.fromBufferAttribute(pa, i).applyMatrix4(m).multiplyScalar(S); arr.set([v.x, v.y, v.z], i * 3); }
  ng.setAttribute('position', new THREE.BufferAttribute(arr, 3));
  if (g.attributes.uv) { const u = g.attributes.uv, ua = new Float32Array(u.count * 2), map = mesh.material.map, tm = new THREE.Vector2(); if (map) map.updateMatrix(); for (let i = 0; i < u.count; i++) { tm.set(u.getX(i), u.getY(i)); if (normUV && map) tm.applyMatrix3(map.matrix); ua[i * 2] = tm.x; ua[i * 2 + 1] = tm.y; } ng.setAttribute('uv', new THREE.BufferAttribute(ua, 2)); }
  ng.setIndex(g.index.clone());
  if (g.morphAttributes.position) { const n3 = new THREE.Matrix3().setFromMatrix4(m); ng.morphAttributes.position = g.morphAttributes.position.map(a => { const o = new Float32Array(a.count * 3); for (let i = 0; i < a.count; i++) { v.fromBufferAttribute(a, i).applyMatrix3(n3).multiplyScalar(S); o.set([v.x, v.y, v.z], i * 3); } return new THREE.BufferAttribute(o, 3); }); ng.morphTargetsRelative = true; }
  ng.computeVertexNormals(); return ng;
}

function irisTexture(col) {
  const W = 512, H = 256, cv = document.createElement('canvas'); cv.width = W; cv.height = H; const g = cv.getContext('2d');
  g.fillStyle = '#e6ded4'; g.fillRect(0, 0, W, H);
  const cx = W * 0.25, cy = H * 0.5, a = 0.36, rx = a / (Math.PI * 2) * W, ry = a / Math.PI * H, c = hex(col);
  const gr = g.createRadialGradient(cx, cy, 0, cx, cy, rx);
  gr.addColorStop(0, '#0d0a09'); gr.addColorStop(0.38, '#0d0a09'); gr.addColorStop(0.43, '#' + c.clone().multiplyScalar(0.75).getHexString()); gr.addColorStop(0.8, '#' + c.getHexString()); gr.addColorStop(0.93, '#' + c.clone().multiplyScalar(0.5).getHexString()); gr.addColorStop(1, '#2a1c16');
  g.save(); g.translate(cx, cy); g.scale(1, ry / rx); g.beginPath(); g.arc(0, 0, rx, 0, 7); g.fillStyle = gr; g.fill();
  for (let i = 0; i < 46; i++) { const an = i / 46 * Math.PI * 2; g.strokeStyle = 'rgba(255,255,255,.08)'; g.beginPath(); g.moveTo(Math.cos(an) * rx * 0.45, Math.sin(an) * rx * 0.45); g.lineTo(Math.cos(an) * rx * 0.92, Math.sin(an) * rx * 0.92); g.stroke(); }
  g.fillStyle = 'rgba(255,255,255,.85)'; g.beginPath(); g.arc(-rx * 0.32, -rx * 0.3, rx * 0.13, 0, 7); g.fill(); g.restore();
  const sh = g.createRadialGradient(cx, cy, rx * 1.4, cx, cy, W * 0.2); sh.addColorStop(0, 'rgba(0,0,0,0)'); sh.addColorStop(1, 'rgba(120,85,75,.35)'); g.fillStyle = sh; g.fillRect(0, 0, W, H);
  const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; return t;
}

/* ---------- re-sculpting ---------- */
function deformer(S) {
  const D = S.face || {};
  return (x, y, z) => {
    let px = x, py = y, pz = z; const ax = Math.abs(x), sg = Math.sign(x) || 1, front = sstep(-0.02, 0.03, z);
    px *= D.width ?? 1;                                                                             // skull width
    if (y > 0.04) py = 0.04 + (y - 0.04) * (D.crown ?? 1);                                          // crown height
    const low = sstep(-0.015, -0.08, y);                                                            // lower face
    px *= 1 + (D.jaw ?? 0) * low * (0.6 + 0.4 * front);
    py += (D.long ?? 0) * sstep(0.0, -0.09, y) * front;                                             // longer lower face
    // nose: length, projection, width, bump
    const n = g3(x, y, z, [0, -0.002, 0.075], [0.018, 0.03, 0.025]);
    pz += (D.nose ?? 0) * n * 0.008; px *= 1 + (D.noseW ?? 0) * n; py += (D.noseDrop ?? 0) * g3(x, y, z, [0, -0.012, 0.08], [0.012, 0.012, 0.015]) * 0.004;
    pz += (D.bump ?? 0) * g3(x, y, z, [0, 0.016, 0.07], [0.008, 0.012, 0.02]) * 0.003;
    // lips
    const l = g3(x, y, z, [0, -0.038, 0.062], [0.024, 0.012, 0.012]); pz += (D.lips ?? 0) * l * 0.004; px *= 1 + (D.mouthW ?? 0) * g3(x, y, z, [0, -0.038, 0.06], [0.03, 0.014, 0.02]);
    // cheekbones, cheeks, chin, brow
    const cb = g3(ax, y, z, [0.048, 0.006, 0.04], [0.02, 0.016, 0.03]); px += sg * (D.cheek ?? 0) * cb * 0.004; pz += (D.cheek ?? 0) * cb * 0.002;
    px += sg * (D.full ?? 0) * g3(ax, y, z, [0.05, -0.035, 0.03], [0.025, 0.03, 0.04]) * 0.005;
    const ch = g3(x, y, z, [0, -0.09, 0.045], [0.02, 0.016, 0.02]); pz += (D.chin ?? 0) * ch * 0.006; py -= (D.chinLen ?? 0) * ch * 0.006;
    pz += (D.brow ?? 0) * g3(ax, y, z, [0.03, 0.05, 0.06], [0.025, 0.01, 0.02]) * 0.003;
    // eye size (scales around each eye)
    const es = (D.eyes ?? 1) - 1; if (es) { const ec = [sg * 0.0318, 0.0277, 0.0233], e = g3(x, y, z, ec, [0.02, 0.016, 0.03]); px += (x - ec[0]) * es * e; py += (y - ec[1]) * es * e; }
    return [px, py, pz];
  };
}

/* ---------- painted skin (rasterised in the scan's UV space, painted with 3D functions) ---------- */
function paintSkin(geo, S, dict) {
  const N = 1024, cv = document.createElement('canvas'); cv.width = cv.height = N; const g = cv.getContext('2d');
  const img = g.createImageData(N, N), d = img.data; const sk = hex(S.skin);
  { const s0 = sk.clone().convertLinearToSRGB(); for (let i = 0; i < N * N; i++) { d[i * 4] = s0.r * 255; d[i * 4 + 1] = s0.g * 255; d[i * 4 + 2] = s0.b * 255; d[i * 4 + 3] = 255; } }
  const pos = geo.attributes.position, uv = geo.attributes.uv, idx = geo.index.array;
  const pucker = geo.morphAttributes.position[dict.mouthPucker], blink = geo.morphAttributes.position[dict.eyeBlink_L], blinkR = geo.morphAttributes.position[dict.eyeBlink_R];
  const lipC = hex(S.lip), browC = hex(S.browCol || S.hair), blush = hex(S.blush || '#d98a72'), stub = S.stubble ? hex(S.stubble) : null;
  const paint = (x, y, z, lipK, lidK, px, py) => {
    const ax = Math.abs(x); let c = sk.clone();
    const n = vnoise(px * 0.05, py * 0.05) * 0.6 + vnoise(px * 0.3, py * 0.3) * 0.4; c.multiplyScalar(1 + (n - 0.5) * 0.05);
    const put = (col, a) => c.lerp(col, clamp(a, 0, 1));
    const front = sstep(0.0, 0.04, z);
    put(blush, (S.blushK ?? 1) * 0.28 * front * (g3(ax, y, z, [0.045, -0.012, 0.05], [0.018, 0.014, 0.03]) + 0.5 * g3(x, y, z, [0, -0.005, 0.08], [0.008, 0.01, 0.02])));
    put(hex('#8a5f55'), 0.22 * front * g3(ax, y, z, [0.032, 0.022, 0.03], [0.018, 0.012, 0.03]));                      // socket shade
    if (S.bags) put(hex('#7d5c56'), S.bags * front * g3(ax, y, z, [0.032, 0.012, 0.035], [0.014, 0.004, 0.02]));
    { const e = (ax / 0.027) ** 2 + ((y + 0.0375) / 0.0115) ** 2; put(lipC, (S.lipK ?? 0.85) * sstep(0.62, 0.85, lipK) * sstep(1.05, 0.7, e)); }
    put(hex('#5a3530'), 0.55 * front * sstep(0.0016, 0.0004, Math.abs(y + 0.0372)) * sstep(0.025, 0.016, ax));                       // mouth line
    const shade = hex('#9a6a5c');
    put(shade, 0.22 * front * g3(ax, y, z, [0.022, -0.026, 0.06], [0.006, 0.014, 0.02]));                                             // nasolabial
    put(shade, 0.3 * front * g3(ax, y, z, [0.008, -0.018, 0.07], [0.008, 0.004, 0.02]));                                              // under the nose
    put(shade, 0.25 * front * g3(x, y, z, [0, -0.052, 0.058], [0.016, 0.005, 0.02]));                                                // under the lower lip
    put(shade, 0.18 * g3(ax, y, z, [0.012, 0.02, 0.04], [0.006, 0.012, 0.02]));                                                       // inner eye corner
    put(hex('#7e5548'), 0.3 * sstep(-0.075, -0.1, y) * sstep(0.02, -0.02, z));                                                       // under the jaw                                                               // lips (from the pucker shape)
    put(hex('#6b4038'), 0.25 * sstep(0.5, 0.9, lidK));
    if (S.liner) put(hex('#1e1614'), S.liner * sstep(0.82, 0.97, lidK) * sstep(0.02, 0.03, y));                                                                                   // lid crease
    // brows
    const bx = ax - 0.012, t = clamp(bx / 0.038, 0, 1), yc = 0.0465 + (S.browY || 0) + (S.arch ?? 0.004) * Math.sin(Math.min(1, t * 1.2) * Math.PI * 0.85) - 0.004 * t * t;
    const th = mix(S.browT ?? 0.0042, 0.0016, t ** 1.3), dist = Math.abs(y - yc);
    if (bx > 0 && bx < 0.04 && z > 0.035) put(browC, (S.browK ?? 0.9) * sstep(th, th * 0.45, dist) * (0.6 + 0.4 * vnoise(px * 1.1, py * 0.3)));
    if (stub) { const reg = Math.max(sstep(-0.04, -0.055, y), sstep(-0.024, -0.028, y) * sstep(-0.034, -0.03, y)) * sstep(0.06, 0.04, ax) * front * (1 - sstep(0.3, 0.6, lipK)); put(stub, (S.stubK ?? 0.3) * reg * (vnoise(px * 1.8, py * 1.8) > 0.45 ? 1 : 0.45)); }
    if (S.freckles) { const reg = front * g3(x, y, z, [0, 0.0, 0.07], [0.045, 0.014, 0.04]); const cx = Math.floor(px / 5), cy = Math.floor(py / 5); if (hash(cx, cy) > 0.88 && reg > 0.2) { const dd = Math.hypot(px - (cx * 5 + 2.5), py - (cy * 5 + 2.5)); put(hex('#a3694a'), 0.35 * reg * sstep(2, 0.8, dd)); } }
    if (S.tattooFace) S.tattooFace(x, y, z, put);
    return c;
  };
  const P = [0, 0, 0].map(() => new THREE.Vector3()), U = [0, 0, 0].map(() => new THREE.Vector2()), L = [0, 0, 0], K = [0, 0, 0];
  const mag = (a, i) => a ? Math.hypot(a.getX(i), a.getY(i), a.getZ(i)) : 0;
  let pMax = 1e-6, bMax = 1e-6; for (let i = 0; i < pos.count; i++) { pMax = Math.max(pMax, mag(pucker, i)); bMax = Math.max(bMax, mag(blink, i), mag(blinkR, i)); }
  for (let f = 0; f < idx.length; f += 3) {
    for (let k = 0; k < 3; k++) { const i = idx[f + k]; P[k].fromBufferAttribute(pos, i); U[k].set(uv.getX(i) * N, uv.getY(i) * N); L[k] = mag(pucker, i) / pMax; K[k] = Math.max(mag(blink, i), mag(blinkR, i)) / bMax; }
    const minX = Math.max(0, Math.floor(Math.min(U[0].x, U[1].x, U[2].x)) - 1), maxX = Math.min(N - 1, Math.ceil(Math.max(U[0].x, U[1].x, U[2].x)) + 1);
    const minY = Math.max(0, Math.floor(Math.min(U[0].y, U[1].y, U[2].y)) - 1), maxY = Math.min(N - 1, Math.ceil(Math.max(U[0].y, U[1].y, U[2].y)) + 1);
    const den = (U[1].y - U[2].y) * (U[0].x - U[2].x) + (U[2].x - U[1].x) * (U[0].y - U[2].y); if (Math.abs(den) < 1e-9) continue;
    for (let py = minY; py <= maxY; py++) for (let px = minX; px <= maxX; px++) {
      const a = ((U[1].y - U[2].y) * (px + 0.5 - U[2].x) + (U[2].x - U[1].x) * (py + 0.5 - U[2].y)) / den, b = ((U[2].y - U[0].y) * (px + 0.5 - U[2].x) + (U[0].x - U[2].x) * (py + 0.5 - U[2].y)) / den, c = 1 - a - b;
      if (a < -0.02 || b < -0.02 || c < -0.02) continue;
      const x = a * P[0].x + b * P[1].x + c * P[2].x, y = a * P[0].y + b * P[1].y + c * P[2].y, z = a * P[0].z + b * P[1].z + c * P[2].z;
      const col = paint(x, y, z, a * L[0] + b * L[1] + c * L[2], a * K[0] + b * K[1] + c * K[2], px, py).convertLinearToSRGB(), o = (py * N + px) * 4;
      d[o] = clamp(col.r, 0, 1) * 255; d[o + 1] = clamp(col.g, 0, 1) * 255; d[o + 2] = clamp(col.b, 0, 1) * 255;
    }
  }
  g.putImageData(img, 0, 0); const t = new THREE.CanvasTexture(cv); t.flipY = false; t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t;
}

/* ---------- hair: a shell that hugs this person's skull ---------- */
function radialMap(geo, C) {
  // head radius as a function of direction, sampled from the head mesh and smoothed
  const W = 72, H = 54, R = new Float32Array((W + 1) * (H + 1)), cnt = new Float32Array(R.length), p = geo.attributes.position, v = new THREE.Vector3();
  for (let i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i).sub(C); const r = v.length(); v.divideScalar(r); const th = Math.acos(clamp(v.y, -1, 1)), ph = Math.atan2(v.z, -v.x); const u = ((ph / (Math.PI * 2)) + 1) % 1; const j = Math.round(th / Math.PI * H), k = Math.round(u * W); const o = j * (W + 1) + k; R[o] = Math.max(R[o], r); cnt[o] = 1; }
  for (let it = 0; it < 40; it++) for (let j = 0; j <= H; j++) for (let k = 0; k <= W; k++) { const o = j * (W + 1) + k; if (cnt[o]) continue; let s = 0, n = 0; for (const [dj, dk] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const jj = j + dj, kk = (k + dk + W + 1) % (W + 1); if (jj < 0 || jj > H || !cnt[jj * (W + 1) + kk]) continue; s += R[jj * (W + 1) + kk]; n++; } if (n) { R[o] = s / n; cnt[o] = 0.5; } }
  const S2 = new Float32Array(R.length); for (let j = 0; j <= H; j++) for (let k = 0; k <= W; k++) { let s = 0, n = 0; for (let dj = -1; dj <= 1; dj++) for (let dk = -1; dk <= 1; dk++) { const jj = clamp(j + dj, 0, H), kk = (k + dk + W + 1) % (W + 1); s += R[jj * (W + 1) + kk]; n++; } S2[j * (W + 1) + k] = s / n; }
  return (dx, dy, dz) => { const th = Math.acos(clamp(dy, -1, 1)), ph = Math.atan2(dz, -dx), u = ((ph / (Math.PI * 2)) + 1) % 1; const fj = th / Math.PI * H, fk = u * W, j0 = Math.floor(fj), k0 = Math.floor(fk), tj = fj - j0, tk = fk - k0; const at = (j, k) => S2[clamp(j, 0, H) * (W + 1) + ((k + W + 1) % (W + 1))]; return mix(mix(at(j0, k0), at(j0, k0 + 1), tk), mix(at(j0 + 1, k0), at(j0 + 1, k0 + 1), tk), tj); };
}
function hairShell(rad, C, cover, thick, fall) {
  const W = 200, H = 150, pos = [], uv = [], idx = [];
  for (let j = 0; j <= H; j++) for (let i = 0; i <= W; i++) {
    const u = i / W, v = j / H, ph = u * Math.PI * 2, th = v * Math.PI, dx = -Math.cos(ph) * Math.sin(th), dy = Math.cos(th), dz = Math.sin(ph) * Math.sin(th);
    const c = clamp(cover(dx, dy, dz), 0, 1), r = rad(dx, dy, dz) + mix(-0.02, thick(dx, dy, dz), c);
    let p = [C.x + dx * r, C.y + dy * r, C.z + dz * r]; if (fall) { const f = fall(dx, dy, dz); p = [p[0] + f[0] * c, p[1] + f[1] * c, p[2] + f[2] * c]; }
    pos.push(...p); uv.push(u * 3, 1 - v);
  }
  for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) { const a = j * (W + 1) + i, b = a + 1, c = a + W + 1, d = c + 1; if (j) idx.push(a, c, b); if (j !== H - 1) idx.push(b, c, d); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx); g.computeVertexNormals(); return g;
}
function strandTexture(col, opts = {}) {
  const W = 512, H = 512, cv = document.createElement('canvas'); cv.width = W; cv.height = H; const g = cv.getContext('2d'), c = hex(col);
  g.fillStyle = `#${c.getHexString()}`; g.fillRect(0, 0, W, H);
  for (let i = 0; i < 2200; i++) {
    const x = Math.random() * W, y = Math.random() * H, len = 30 + Math.random() * 120, k = Math.random();
    const cc = c.clone().multiplyScalar(k < 0.5 ? 0.7 + k * 0.4 : 1.05 + (k - 0.5) * 0.6); if (opts.grey && Math.random() < opts.grey) cc.setRGB(0.74, 0.73, 0.71);
    g.strokeStyle = `rgba(${cc.r * 255 | 0},${cc.g * 255 | 0},${cc.b * 255 | 0},${0.2 + Math.random() * 0.3})`; g.lineWidth = 0.8 + Math.random() * 1.6;
    g.beginPath(); g.moveTo(x, y); g.bezierCurveTo(x + (Math.random() - 0.5) * 8, y + len * 0.33, x + (Math.random() - 0.5) * 10, y + len * 0.66, x + (Math.random() - 0.5) * 8, y + len); g.stroke();
  }
  const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 8; return t;
}

// hair cards: ribbons of strands that grow over the scalp, for a soft, broken silhouette
function cardTexture() {
  const W = 128, H = 512, cv = document.createElement('canvas'); cv.width = W; cv.height = H; const g = cv.getContext('2d'); g.clearRect(0, 0, W, H);
  for (let i = 0; i < 160; i++) { const x = 6 + Math.random() * (W - 12), w = 1 + Math.random() * 2.5, len = H * (0.55 + Math.random() * 0.45), sh = 0.55 + Math.random() * 0.45;
    const gr = g.createLinearGradient(0, 0, 0, len); gr.addColorStop(0, `rgba(${255 * sh | 0},${255 * sh | 0},${255 * sh | 0},1)`); gr.addColorStop(0.85, `rgba(${255 * sh | 0},${255 * sh | 0},${255 * sh | 0},.9)`); gr.addColorStop(1, 'rgba(255,255,255,0)');
    g.strokeStyle = gr; g.lineWidth = w; g.beginPath(); g.moveTo(x, 0); g.bezierCurveTo(x + (Math.random() - 0.5) * 10, len * 0.4, x + (Math.random() - 0.5) * 14, len * 0.75, x + (Math.random() - 0.5) * 16, len); g.stroke(); }
  const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t;
}
let CARD_TEX = null;
function hairCards(rad, C, o) {
  // o: { n, cover(d), grow(p, d) -> THREE.Vector3 tangent, len:[a,b], width, lift(t), gravity, seed }
  const pos = [], uv = [], idx = []; const N = 10; let made = 0, tries = 0; const d = new THREE.Vector3(), p = new THREE.Vector3(), t = new THREE.Vector3(), nrm = new THREE.Vector3(), side = new THREE.Vector3();
  while (made < o.n && tries < o.n * 40) {
    tries++; d.set(Math.random() * 2 - 1, Math.random() * 2 - 1, Math.random() * 2 - 1); if (d.lengthSq() > 1 || d.lengthSq() < 0.01) continue; d.normalize();
    if (Math.random() > o.cover(d.x, d.y, d.z)) continue;
    const L = mix(o.len[0], o.len[1], Math.random()), w = o.width * mix(0.7, 1.2, Math.random()), base = pos.length / 3;
    p.copy(d).multiplyScalar(rad(d.x, d.y, d.z) + 0.001).add(C);
    for (let k = 0; k <= N; k++) {
      const f = k / N; nrm.copy(p).sub(C).normalize();
      t.copy(o.grow(p, nrm)).normalize(); t.addScaledVector(new THREE.Vector3(0, -1, 0), (o.gravity || 0) * f).normalize();
      t.addScaledVector(nrm, -t.dot(nrm)).normalize();                       // keep it tangent to the head
      side.crossVectors(t, nrm).normalize();
      const lift = o.lift ? o.lift(f, nrm) : 0.002 + 0.004 * f, q = p.clone().addScaledVector(nrm, lift), ww = w * (1 - 0.55 * f);
      pos.push(q.x - side.x * ww / 2, q.y - side.y * ww / 2, q.z - side.z * ww / 2, q.x + side.x * ww / 2, q.y + side.y * ww / 2, q.z + side.z * ww / 2);
      uv.push(0, 1 - f, 1, 1 - f);
      if (k < N) { p.addScaledVector(t, L / N); const dd = p.clone().sub(C); const dn = dd.clone().normalize(); const rr2 = rad(dn.x, dn.y, dn.z); if (dd.length() < rr2) p.copy(dn.multiplyScalar(rr2).add(C)); }
    }
    for (let k = 0; k < N; k++) { const a = base + k * 2; idx.push(a, a + 2, a + 1, a + 1, a + 2, a + 3); }
    made++;
  }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx); g.computeVertexNormals(); return g;
}
function cardMaterial(col) { if (!CARD_TEX) CARD_TEX = cardTexture(); return M({ map: CARD_TEX, color: col, alphaTest: 0.45, side: THREE.DoubleSide }); }

function beardTex() { const W = 256, cv = document.createElement('canvas'); cv.width = cv.height = W; const g = cv.getContext('2d'); g.fillStyle = '#2b211b'; g.fillRect(0, 0, W, W); for (let i = 0; i < 3000; i++) { const x = Math.random() * W, y = Math.random() * W; g.strokeStyle = `rgba(${Math.random() < .5 ? '90,70,55' : '15,10,8'},.5)`; g.lineWidth = 1; g.beginPath(); g.moveTo(x, y); g.lineTo(x + (Math.random() - .5) * 3, y + 4 + Math.random() * 5); g.stroke(); } const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(6, 3); return t; }
function knit(col) { const W = 256, cv = document.createElement('canvas'); cv.width = cv.height = W; const g = cv.getContext('2d'); g.fillStyle = col; g.fillRect(0, 0, W, W);
  for (let y = 0; y < W; y += 8) for (let x = 0; x < W; x += 6) { g.fillStyle = 'rgba(255,255,255,.08)'; g.beginPath(); g.ellipse(x + 1.5, y + 4, 2, 4, 0.4, 0, 7); g.fill(); g.fillStyle = 'rgba(0,0,0,.12)'; g.beginPath(); g.ellipse(x + 4.5, y + 4, 2, 4, -0.4, 0, 7); g.fill(); }
  const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(4, 2); return t; }

/* ---------- clothes ---------- */
function fabricTexture(col, kind) {
  const W = 256, H = 256, cv = document.createElement('canvas'); cv.width = W; cv.height = H; const g = cv.getContext('2d'); const c = hex(col);
  g.fillStyle = `#${c.getHexString()}`; g.fillRect(0, 0, W, H);
  if (kind === 'knit') { for (let y = 0; y < H; y += 6) for (let x = 0; x < W; x += 5) { g.fillStyle = `rgba(255,255,255,${0.05 + Math.random() * 0.05})`; g.beginPath(); g.ellipse(x + 1.5, y + 3, 1.6, 3, 0.5, 0, 7); g.fill(); g.fillStyle = `rgba(0,0,0,${0.06 + Math.random() * 0.06})`; g.beginPath(); g.ellipse(x + 3.5, y + 3, 1.6, 3, -0.5, 0, 7); g.fill(); } }
  else if (kind === 'canvas') { for (let i = 0; i < 9000; i++) { g.fillStyle = `rgba(${Math.random() < 0.5 ? '255,255,255' : '0,0,0'},${Math.random() * 0.05})`; g.fillRect(Math.random() * W, Math.random() * H, 1 + Math.random() * 3, 1); } }
  else { for (let i = 0; i < 5000; i++) { g.fillStyle = `rgba(${Math.random() < 0.5 ? '255,255,255' : '0,0,0'},${Math.random() * 0.04})`; g.fillRect(Math.random() * W, Math.random() * H, 2, 2); } }
  const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(3, 3); return t;
}
function torsoGeometry(w = 1, slope = 1) {
  const g = new THREE.SphereGeometry(1, 64, 40), p = g.attributes.position;
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i), y = p.getY(i), z = p.getZ(i), top = Math.max(0, y);
    let px = x * 0.2 * w * (1 + 0.08 * Math.max(0, -y)), py = y * 0.15 - 0.07 * slope * Math.pow(Math.abs(x), 2.2) * top - 0.02 * top, pz = z * 0.105 * (1 - 0.25 * top * top);
    if (y > 0.55) { const n = sstep(0.55, 1, y); px *= 1 - 0.58 * n; pz *= 1 - 0.32 * n; }
    p.setXYZ(i, px, py, pz);
  }
  g.computeVertexNormals(); return g;
}
function rr(s, x, y, w, h, r) { s.moveTo(x + r, y); s.lineTo(x + w - r, y); s.quadraticCurveTo(x + w, y, x + w, y + r); s.lineTo(x + w, y + h - r); s.quadraticCurveTo(x + w, y + h, x + w - r, y + h); s.lineTo(x + r, y + h); s.quadraticCurveTo(x, y + h, x, y + h - r); s.lineTo(x, y + r); s.quadraticCurveTo(x, y, x + r, y); }
function tortoise(base) {
  const W = 128, cv = document.createElement('canvas'); cv.width = cv.height = W; const g = cv.getContext('2d'); g.fillStyle = base || '#5a3218'; g.fillRect(0, 0, W, W);
  for (let i = 0; i < 70; i++) { g.fillStyle = Math.random() < 0.5 ? 'rgba(20,10,5,.55)' : 'rgba(190,120,50,.45)'; g.beginPath(); g.ellipse(Math.random() * W, Math.random() * W, 3 + Math.random() * 9, 2 + Math.random() * 5, Math.random() * 3, 0, 7); g.fill(); }
  const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; return t;
}

/* ---------- a person ---------- */
export function makePerson(S) {
  const B = BASE, dict = B.dict, def = deformer(S);
  const G = new THREE.Group(), head = new THREE.Group(); G.add(head); head.position.set(0, 0.012, 0.0);
  // head geometry, re-sculpted
  const geo = B.head.clone(); { const p = geo.attributes.position; for (let i = 0; i < p.count; i++) { const r = def(p.getX(i), p.getY(i), p.getZ(i)); p.setXYZ(i, r[0], r[1], r[2]); } geo.computeVertexNormals(); }
  const skinTex = paintSkin(geo, S, dict);
  const skin = M({ map: skinTex });
  const face = new THREE.Mesh(geo, skin); head.add(face);
  const set = (n, v) => { const i = dict[n]; if (i === undefined) return; if (n === 'jawOpen') { v *= 0.55; teethShow(v); } face.morphTargetInfluences[i] = v; };
  let teethShow = () => {};
  // eyes
  const eyeMat = new THREE.MeshStandardMaterial({ map: irisTexture(S.eye || '#4a3324'), roughness: 0.2 });
  const eyes = [-1, 1].map(s => {
    const c0 = new THREE.Vector3(s * 0.0318, 0.0277, 0.0233), c = new THREE.Vector3(...def(c0.x, c0.y, c0.z));
    const m = new THREE.Mesh(new THREE.SphereGeometry(0.0182, 32, 20), eyeMat); m.position.copy(c); m.scale.setScalar(S.face?.eyes ?? 1); head.add(m); return m;
  });
  const cav = new THREE.Mesh(new THREE.SphereGeometry(0.02, 16, 10), new THREE.MeshBasicMaterial({ color: '#3b1d1b' })); cav.scale.set(1.25, 0.55, 0.9); cav.position.set(...def(0, -0.037, 0.046)); head.add(cav);
  const teeth = new THREE.Mesh(B.teeth.clone(), M({ color: '#f2ece2' })); { const p = teeth.geometry.attributes.position; for (let i = 0; i < p.count; i++) { const r = def(p.getX(i), p.getY(i), p.getZ(i)); p.setXYZ(i, r[0], r[1], r[2]); } } head.add(teeth); teethShow = v => { teeth.visible = v > 0.03; };
  // hair
  const C = new THREE.Vector3(0, 0.02, -0.025), rad = radialMap(geo, C);
  const hairMat = M({ map: strandTexture(S.hair, { grey: S.grey }), side: THREE.DoubleSide });
  if (S.hairStyle) S.hairStyle({ head, rad, C, hairMat, hairShell, hairCards, cardMaterial, M, THREE });
  // neck + torso
  const neckMat = M({ color: hex(S.skin).multiplyScalar(0.82) });
  const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.054, 0.12, 24, 1, true), neckMat); neck.position.set(0, -0.06, -0.012); G.add(neck);
  const cloth = M({ map: fabricTexture(S.top, S.fabric) });
  const torso = new THREE.Mesh(torsoGeometry(S.shoulders || 1, S.slope || 1), cloth); torso.position.set(0, -0.215, -0.015); G.add(torso);
  if (S.collar === 'crew') { const c = new THREE.Mesh(new THREE.TorusGeometry(0.052, 0.008, 10, 32), cloth); c.rotation.x = Math.PI / 2 - 0.2; c.position.set(0, -0.098, -0.008); c.scale.set(1, 0.85, 1); G.add(c); }
  if (S.collar === 'overshirt') {
    const ut = M({ color: S.under || '#1c1c1c' });
    const tee = new THREE.Mesh(new THREE.TorusGeometry(0.049, 0.004, 8, 28), ut); tee.rotation.x = Math.PI / 2 - 0.25; tee.position.set(0, -0.1, -0.006); G.add(tee);
    const under = new THREE.Mesh(new THREE.PlaneGeometry(0.1, 0.12), ut); under.position.set(0, -0.165, 0.072); under.rotation.x = -0.25; G.add(under);
    [-1, 1].forEach(s => { const sh = new THREE.Shape(); sh.moveTo(0, 0); sh.lineTo(s * 0.058, -0.008); sh.lineTo(s * 0.052, -0.05); sh.lineTo(s * 0.012, -0.11); sh.lineTo(0, -0.03); sh.closePath();
      const lap = new THREE.Mesh(new THREE.ExtrudeGeometry(sh, { depth: 0.004, bevelEnabled: true, bevelThickness: 0.0015, bevelSize: 0.0015, bevelSegments: 2 }), cloth); lap.position.set(s * 0.024, -0.1, 0.058); lap.rotation.set(-0.35, s * 0.25, 0); G.add(lap); });
    if (S.pin) { const pin = new THREE.Mesh(new THREE.CylinderGeometry(0.0055, 0.0055, 0.002, 18), M({ color: S.pin })); pin.rotation.x = Math.PI / 2 - 0.3; pin.position.set(-0.075, -0.185, 0.082); G.add(pin); }
  }
  if (S.chain) { const ch = new THREE.Mesh(new THREE.TorusGeometry(0.048, 0.0011, 6, 48, Math.PI), new THREE.MeshStandardMaterial({ color: '#dadad8', roughness: 0.28, metalness: 1 })); ch.rotation.set(Math.PI / 2 + 0.45, 0, Math.PI); ch.position.set(0, -0.088, -0.004); ch.scale.set(1.05, 1.3, 1); G.add(ch); }
  // glasses
  if (S.glasses) {
    const fr = new THREE.MeshStandardMaterial({ map: S.glasses.tex ? tortoise(S.glasses.col) : null, color: S.glasses.tex ? '#ffffff' : S.glasses.col, roughness: 0.35 });
    const gw = S.glasses.w || 0.036, gh = S.glasses.h || 0.029, gy = 0.03, gz = 0.068;
    [-1, 1].forEach(s => {
      const o = new THREE.Shape(), r = S.glasses.r ?? 0.011; rr(o, -gw / 2, -gh / 2, gw, gh, r); const h = new THREE.Path(); rr(h, -gw / 2 + 0.0036, -gh / 2 + 0.0036, gw - 0.0072, gh - 0.0072, Math.max(0.001, r - 0.003)); o.holes.push(h);
      const m = new THREE.Mesh(new THREE.ExtrudeGeometry(o, { depth: 0.003, bevelEnabled: true, bevelThickness: 0.0012, bevelSize: 0.0009, bevelSegments: 2, curveSegments: 10 }), fr); m.position.set(s * (gw / 2 + 0.0055), gy, gz - Math.abs(s) * 0.004); m.rotation.y = -s * 0.16; head.add(m);
      const lens = new THREE.Mesh(new THREE.PlaneGeometry(gw - 0.006, gh - 0.006), new THREE.MeshPhysicalMaterial({ color: '#ffffff', transparent: true, opacity: 0.07, roughness: 0.05 })); lens.position.copy(m.position).add(new THREE.Vector3(0, 0, 0.0015)); lens.rotation.y = m.rotation.y; head.add(lens);
      const arm = new THREE.Mesh(new THREE.BoxGeometry(0.003, 0.0038, 0.1), fr); arm.position.set(s * (gw + 0.008), gy + 0.003, gz - 0.055); arm.rotation.y = s * 0.08; head.add(arm);
    });
    const br = new THREE.Mesh(new THREE.TorusGeometry(0.0062, 0.0017, 6, 12, Math.PI), fr); br.position.set(0, gy + 0.004, gz + 0.004); head.add(br);
  }
  // earrings (positions in head space)
  if (S.earrings) { const silver = new THREE.MeshStandardMaterial({ color: '#dddddb', roughness: 0.22, metalness: 1 });
    S.earrings.forEach(([x, y, z, kind, r]) => { const m = kind === 'hoop' ? new THREE.Mesh(new THREE.TorusGeometry(r || 0.0065, 0.0009, 8, 24), silver) : new THREE.Mesh(new THREE.SphereGeometry(r || 0.0015, 10, 8), silver); m.position.set(x, y, z); if (kind === 'hoop') m.rotation.y = Math.PI / 2; head.add(m); }); }
  if (S.extra) S.extra({ G, head, M, THREE });

  /* ---------- posing ---------- */
  const rest = S.rest || {};
  function pose(o = {}) {
    const g = o.gaze || [0, 0];
    set('jawOpen', Math.max(o.talk || 0, o.yawn || 0) * 0.9);
    set('mouthFunnel', o.funnel || 0); set('mouthClose', 0);
    const sm = (rest.smile || 0) + (o.smile || 0); set('mouthSmile_L', sm); set('mouthSmile_R', sm);
    const bu = (rest.browUp || 0) + (o.browUp || 0); set('browInnerUp', bu); set('browOuterUp_L', bu * 0.6); set('browOuterUp_R', bu * 0.6);
    const fr = (rest.frown || 0) + (o.frown || 0); set('browDown_L', fr); set('browDown_R', fr);
    set('mouthPress_L', (rest.press || 0) + (o.press || 0)); set('mouthPress_R', (rest.press || 0) + (o.press || 0));
    const bl = clamp(Math.max(o.blink || 0, rest.lid || 0), 0, 1); set('eyeBlink_L', bl); set('eyeBlink_R', bl);
    set('eyeSquint_L', (rest.squint || 0) + (o.squint || 0)); set('eyeSquint_R', (rest.squint || 0) + (o.squint || 0));
    set('eyeLookDown_L', Math.max(0, g[1])); set('eyeLookDown_R', Math.max(0, g[1])); set('eyeLookUp_L', Math.max(0, -g[1])); set('eyeLookUp_R', Math.max(0, -g[1]));
    set('eyeLookOut_L', Math.max(0, -g[0])); set('eyeLookIn_R', Math.max(0, -g[0])); set('eyeLookIn_L', Math.max(0, g[0])); set('eyeLookOut_R', Math.max(0, g[0]));
    set('cheekSquint_L', sm * 0.5); set('cheekSquint_R', sm * 0.5);
    eyes.forEach(e => e.rotation.set(-g[1] * 0.5, g[0] * 0.6, 0));
    teeth.visible = (o.talk || o.yawn || 0) > 0.04;
    const h = o.head || [0, 0, 0]; head.rotation.set(h[0], h[1], h[2]);
  }
  pose();
  return { G, head, pose, set, S, eyes };
}

/* ================= the cast ================= */
const S_TU_HAIR = '#3a2c25';
export const STYLES = {
  ramon: {
    skin: '#d8ad94', lip: '#94605a', lipK: 0.7, eye: '#4d4033', hair: '#5b5651', grey: 0.55, browCol: '#3f3a36', stubble: '#77716b', stubK: 0.3, bags: 0.25, blushK: 0.6,
    face: { width: 1.04, jaw: 0.08, nose: 0.6, noseW: 0.12, bump: 0.6, lips: -0.3, cheek: -0.2, chin: 0.4, brow: 0.8, eyes: 0.96, long: -0.002 },
    browT: 0.0056, arch: 0.002, browY: -0.001, browK: 1,
    rest: { lid: 0.18, frown: 0.12, press: 0.15 },
    glasses: { col: '#6b3a1c', tex: true, w: 0.037, h: 0.03, r: 0.011 },
    top: '#4f5641', fabric: 'canvas', collar: 'overshirt', under: '#1a1a1a', pin: '#c94f2a', shoulders: 1.08,
    hairStyle({ head, rad, C, hairMat, hairShell }) {
      const cover = (x, y, z) => { const ax = Math.abs(x), hl = 0.66 + 0.1 * Math.exp(-(((ax - 0.36) / 0.13) ** 2)); const front = sstep(hl - 0.05, hl + 0.03, y + (1 - z) * 0.5); const sideBack = sstep(-0.3, -0.12, y) * sstep(0.45, 0.1, z); const ear = 1 - sstep(0.72, 0.88, ax) * sstep(0.25, 0.08, y) * sstep(-0.5, -0.2, z); return Math.max(front, sideBack * ear); };
      const thick = (x, y, z) => 0.003 + 0.008 * sstep(0.2, 0.95, y) * sstep(-0.4, 0.5, z) + 0.002 * sstep(0.4, 0.9, z);
      head.add(new THREE.Mesh(hairShell(rad, C, (x, y, z) => cover(x, y, z), (x, y, z) => 0.0015 + 0.003 * sstep(0.3, 0.9, y)), hairMat));
      const grow = (p, n) => new THREE.Vector3(n.x * 0.15, 0.25, -1).addScaledVector(n, -0.2);
      head.add(new THREE.Mesh(hairCards(rad, C, { n: 700, cover: (x, y, z) => sstep(0.3, 0.7, cover(x, y, z)), grow, len: [0.022, 0.04], width: 0.012, gravity: 0.25, lift: f => 0.0015 + 0.005 * Math.sin(f * Math.PI) }), cardMaterial(new THREE.Color('#8a857f'))));
    },
  },
  tu: {
    skin: '#e9c7ae', lip: '#a85a57', lipK: 0.9, eye: '#3b2a20', liner: 0.85, hair: '#2a201b', browCol: '#2a201b', freckles: true, blushK: 1.1,
    face: { width: 0.95, jaw: -0.13, nose: -0.35, noseW: -0.12, lips: 0.8, mouthW: -0.04, cheek: 0.5, full: 0.15, chin: -0.25, chinLen: -0.3, brow: -0.6, eyes: 1.04, crown: 1.03 },
    browT: 0.0036, arch: 0.006, browK: 0.95, browY: 0.001,
    rest: { smile: 0.05 },
    top: '#8c8a86', fabric: 'knit', collar: 'crew', chain: true, shoulders: 0.95, slope: 1.15,
    earrings: [[0.081, 0.0, -0.01, 'hoop', 0.006], [0.083, 0.012, -0.012, 'stud'], [0.08, 0.026, -0.02, 'stud', 0.0013], [-0.081, 0.0, -0.01, 'hoop', 0.0068]],
    hairStyle({ head, rad, C, hairMat, hairShell, THREE }) {
      const cover = (x, y, z) => { const ax = Math.abs(x), hl = 0.74 - 0.6 * sstep(0, 0.5, ax) ** 0.7; const face = sstep(0.0, 0.25, z) * sstep(hl + 0.03, hl - 0.05, y); const ear = sstep(0.74, 0.88, ax) * sstep(0.22, 0.06, y) * sstep(-0.25, -0.1, y + 0.15) * sstep(-0.4, -0.15, z); return sstep(-0.45, -0.3, y) * (1 - face) * (1 - ear); };
      const thick = (x, y, z) => 0.004 + 0.005 * sstep(0, 0.9, y) + 0.004 * sstep(0.15, 0.5, Math.abs(x)) * sstep(0.1, 0.6, z) - 0.002 * Math.exp(-((x / 0.03) ** 2)) * sstep(0.3, 0.6, z);
      const fall = (x, y, z) => { if (z < 0.05) return [0, 0, 0]; const ax = Math.abs(x), k = sstep(0.1, 0.5, ax) * sstep(0.6, 0.15, y) * sstep(0.05, 0.4, z); return [Math.sign(x) * 0.003 * k, -0.005 * k, 0.006 * k]; };
      head.add(new THREE.Mesh(hairShell(rad, C, cover, (x, y, z) => 0.0025 + 0.002 * sstep(0, 0.9, y)), hairMat));
      const growBack = (p, n) => { const s = Math.sign(p.x - C.x) || 1; return new THREE.Vector3(s * 0.55, -0.35, -1); };
      head.add(new THREE.Mesh(hairCards(rad, C, { n: 900, cover: (x, y, z) => sstep(0.4, 0.8, cover(x, y, z)) * sstep(-0.2, 0.1, y), grow: growBack, len: [0.05, 0.09], width: 0.016, gravity: 0.15, lift: f => 0.002 + 0.004 * Math.sin(f * Math.PI) }), cardMaterial(new THREE.Color(S_TU_HAIR))));
      const growCurtain = (p, n) => { const s = Math.sign(p.x - C.x) || 1; return new THREE.Vector3(s * 0.9, -1, 0.25); };
      head.add(new THREE.Mesh(hairCards(rad, C, { n: 220, cover: (x, y, z) => sstep(0.55, 0.7, y) * sstep(0.2, 0.5, z) * sstep(0.2, 0.05, Math.abs(x)), grow: growCurtain, len: [0.07, 0.1], width: 0.014, gravity: 0.35, lift: f => 0.004 + 0.012 * Math.sin(Math.min(1, f * 1.4) * Math.PI * 0.6) }), cardMaterial(new THREE.Color(S_TU_HAIR))));
      const bun = new THREE.Mesh(new THREE.SphereGeometry(0.032, 24, 16), hairMat); bun.scale.set(1.15, 0.85, 0.95); bun.position.set(0.004, -0.04, -0.125); head.add(bun);
    },
  },
  // Javi: young creative, a bit elsewhere. Bleached crop, thin moustache, one silver hoop, mustard oversized tee.
  javi: {
    skin: '#d7a684', lip: '#a26c5e', lipK: 0.6, eye: '#3a2a1f', hair: '#d9c9a3', browCol: '#6b5640', blushK: 0.8, stubble: '#5a4636', stubK: 0.12,
    face: { width: 0.98, jaw: 0.04, nose: 0.2, noseW: 0.05, bump: 0.3, lips: 0.1, cheek: -0.1, chin: 0.1, long: -0.004, eyes: 0.98 },
    browT: 0.0036, arch: 0.003, browK: 0.7, rest: { lid: 0.12 },
    top: '#c79a2e', fabric: 'cotton', collar: 'crew', shoulders: 1.02, slope: 0.95,
    earrings: [[-0.081, 0.0, -0.01, 'hoop', 0.007]],
    hairStyle({ head, rad, C, hairMat, hairShell, hairCards, cardMaterial, THREE }) {
      const cover = (x, y, z) => { const ax = Math.abs(x); const front = sstep(0.62, 0.7, y + (1 - z) * 0.45); const sb = sstep(-0.35, -0.2, y) * sstep(0.4, 0.1, z); const ear = 1 - sstep(0.72, 0.86, ax) * sstep(0.25, 0.06, y) * sstep(-0.5, -0.2, z); return Math.max(front, sb * ear); };
      head.add(new THREE.Mesh(hairShell(rad, C, cover, () => 0.0018), hairMat));
      head.add(new THREE.Mesh(hairCards(rad, C, { n: 520, cover: (x, y, z) => sstep(0.4, 0.8, cover(x, y, z)), grow: (p, n) => new THREE.Vector3(n.x * 0.3, 0.6, 0.4), len: [0.012, 0.02], width: 0.01, gravity: 0, lift: f => 0.001 + 0.004 * f }), cardMaterial(new THREE.Color('#e2d3ad'))));
    },
    extra({ head, M, THREE }) { // thin moustache
      const g = new THREE.TorusGeometry(0.017, 0.0016, 6, 20, Math.PI * 0.75); const m = new THREE.Mesh(g, M({ color: '#7a6248' })); m.rotation.z = Math.PI * 1.125; m.scale.set(1, 0.35, 1); m.position.set(0, -0.026, 0.074); head.add(m);
    },
  },
  // Marta: on her phone, in the car. Long wavy dark-blonde hair, small gold studs, denim jacket.
  marta: {
    skin: '#ecc4a5', lip: '#b56a62', lipK: 0.85, eye: '#5a6a3a', hair: '#8a6340', browCol: '#6b4c32', blushK: 1, liner: 0.5,
    face: { width: 0.95, jaw: -0.1, nose: -0.15, noseW: -0.05, lips: 0.6, cheek: 0.6, full: 0.25, chin: -0.15, eyes: 1.05, crown: 1.02 },
    browT: 0.0034, arch: 0.007, browK: 0.85,
    top: '#4d6c8f', fabric: 'canvas', collar: 'overshirt', under: '#ece6da', shoulders: 0.94, slope: 1.1,
    earrings: [[0.081, 0.0, -0.01, 'stud', 0.0018], [-0.081, 0.0, -0.01, 'stud', 0.0018]],
    hairStyle({ head, rad, C, hairMat, hairShell, hairCards, cardMaterial, THREE }) {
      const cover = (x, y, z) => { const ax = Math.abs(x), hl = 0.7 - 0.25 * sstep(0, 0.5, ax); const face = sstep(0.05, 0.3, z) * sstep(hl + 0.03, hl - 0.05, y); return sstep(-0.6, -0.4, y) * (1 - face); };
      head.add(new THREE.Mesh(hairShell(rad, C, cover, () => 0.003), hairMat));
      const col = new THREE.Color('#9a7048');
      head.add(new THREE.Mesh(hairCards(rad, C, { n: 950, cover: (x, y, z) => sstep(0.3, 0.6, cover(x, y, z)) * sstep(-0.1, 0.3, y), grow: (p, n) => { const s = Math.sign(p.x - C.x) || 1; return new THREE.Vector3(s * 0.35, -1, -0.35); }, len: [0.12, 0.19], width: 0.018, gravity: 0.6, lift: f => 0.003 + 0.01 * Math.sin(Math.min(1, f * 1.2) * Math.PI * 0.5) }), cardMaterial(col)));
    },
    extra({ G, M, THREE }) { // seatbelt
      const b = new THREE.Mesh(new THREE.BoxGeometry(0.045, 0.34, 0.006), M({ color: '#2a2a2d' })); b.position.set(-0.05, -0.22, 0.095); b.rotation.z = -0.7; G.add(b);
    },
  },
  // Pau: freelance. Beanie, full but tidy beard, round wire glasses, terracotta overshirt, small chain.
  pau: {
    skin: '#b07a5a', lip: '#8a5348', lipK: 0.6, eye: '#2e2018', hair: '#1f1814', browCol: '#1f1814', stubble: '#2a201a', stubK: 0.55, blushK: 0.5,
    face: { width: 1.02, jaw: 0.1, nose: 0.4, noseW: 0.15, lips: 0.3, cheek: 0.1, chin: 0.2, brow: 0.4, eyes: 0.97 },
    browT: 0.005, arch: 0.003, browK: 1,
    glasses: { col: '#b8b2a6', tex: false, w: 0.033, h: 0.031, r: 0.015 },
    top: '#a4513a', fabric: 'canvas', collar: 'overshirt', under: '#e9e2d4', chain: true, shoulders: 1.04,
    hairStyle({ head, rad, C, hairMat, hairShell, hairCards, cardMaterial, M, THREE }) {
      // beanie
      const capCover = (x, y, z) => sstep(0.32, 0.42, y + 0.15 * (1 - z));
      head.add(new THREE.Mesh(hairShell(rad, C, capCover, (x, y, z) => 0.009 + 0.004 * sstep(0.6, 1, y)), M({ map: knit('#2f4a3f'), side: THREE.DoubleSide })));
      // beard: short cards along the jaw and chin, under painted stubble
      const beard = (x, y, z) => sstep(-0.28, -0.45, y) * sstep(-0.25, 0.15, z) * (1 - sstep(0.085, 0.045, Math.hypot(x * 1.5, y + 0.43)) * sstep(0.75, 0.9, z));
      head.add(new THREE.Mesh(hairShell(rad, C, beard, (x, y, z) => 0.0035 + 0.004 * sstep(-0.5, -0.85, y)), M({ map: beardTex(), side: THREE.DoubleSide })));
      head.add(new THREE.Mesh(hairCards(rad, C, { n: 1400, cover: (x, y, z) => sstep(0.5, 0.9, beard(x, y, z)), grow: () => new THREE.Vector3(0, -1, 0.3), len: [0.006, 0.011], width: 0.009, gravity: 0.2, lift: f => 0.003 + 0.002 * f }), cardMaterial(new THREE.Color('#4a3a2e'))));
    },
  },
};
