// Avtomobillər: uzununa kəsiklərdən (loft) qurulan real nisbətli kuzovlar, şüşə, təkər, fara, nömrə nişanı.
import * as THREE from 'three';
import { Geo, FX } from './geo.js';

const BLACK = 0x15171a, RUB = 0x1b1c1e, CHROME = 0xb9c0c6, GLASS = 0x10171c;
const ss = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
/** Nöqtələr üzrə hamar profil: [[z, y], ...] */
const prof = (P) => (z) => { if (z <= P[0][0]) return P[0][1]; for (let i = 1; i < P.length; i++) if (z <= P[i][0]) { const [a, b] = P[i - 1], [c, d] = P[i], t = (z - a) / (c - a); return b + (d - b) * (t * t * (3 - 2 * t) * 0.5 + t * 0.5); } return P[P.length - 1][1]; };

const CAR = {
  sedan: { L: 4.65, W: 0.91, sill: 0.2, r: 0.335, zw: [-1.36, 1.42], belt: [[-2.32, 0.72], [-2.2, 0.98], [-1.5, 1.03], [0.9, 0.96], [1.25, 0.92], [1.95, 0.8], [2.22, 0.66], [2.32, 0.5]], roof: [[-1.72, 1.0], [-0.85, 1.4], [-0.3, 1.46], [0.2, 1.43], [1.12, 0.93]], rw: 0.62, pil: [[-1.75, -0.98], [-0.2, -0.1]] },
  suv: { L: 4.6, W: 0.95, sill: 0.28, r: 0.375, zw: [-1.36, 1.38], belt: [[-2.3, 0.7], [-2.2, 1.08], [-1.5, 1.14], [0.8, 1.08], [1.2, 1.04], [1.95, 0.95], [2.2, 0.78], [2.3, 0.56]], roof: [[-2.14, 1.1], [-1.78, 1.64], [-0.6, 1.72], [0.25, 1.67], [1.1, 1.05]], rw: 0.7, pil: [[-2.2, -1.98], [-1.12, -1.0], [-0.1, 0.0]] },
};

function body(g, c, paint, fx, n) {
  const { L, W, sill, r, zw } = c, belt = prof(c.belt), roof = prof(c.roof), zs = []; for (let i = 0; i <= n; i++) zs.push(-L / 2 + (L * i) / n);
  for (const w of zw) for (const k of n > 24 ? [-1, -0.8, -0.45, 0, 0.45, 0.8, 1] : [-1, -0.6, 0, 0.6, 1]) zs.push(w + k * (r + 0.07)); for (const [a, b] of c.pil) zs.push(a, b); zs.push(c.roof[0][0], c.roof[c.roof.length - 1][0]); zs.sort((a, b) => a - b); const Z = zs.filter((z, i) => !i || z - zs[i - 1] > 0.012);
  const half = (z) => W * (1 - 0.16 * ss(L / 2 - 0.75, L / 2, Math.abs(z)) ** 1.5 - 0.02);
  const arch = (z) => { let y = sill + 0.1 * ss(L / 2 - 0.5, L / 2, Math.abs(z)); for (const w of zw) { const d = r + 0.065, q = d * d - (z - w) ** 2; if (q > 0) y = Math.max(y, r + Math.sqrt(q)); } return y; };
  const low = Z.map((z) => { const t = belt(z), w = half(z), b = Math.min(arch(z), t - 0.08), h = t - b; return [[w * 0.95, b], [w * 0.99, b + h * 0.18], [w, b + h * 0.5], [w * 0.985, b + h * 0.72], [w * 0.95, b + h * 0.9], [w * 0.86, t], [w * 0.45, t + 0.025], [0, t + 0.035]].map(([x, y]) => [x, y, z]); });
  strip(g, low, () => [paint, fx]);
  // salon
  const z0 = c.roof[0][0], z1 = c.roof[c.roof.length - 1][0], up = Z.filter((z) => z >= z0 - 1e-6 && z <= z1 + 1e-6), top = up.map((z) => { const b = belt(z) - 0.01, t = Math.max(b + 0.012, roof(z)), h = t - b, w0 = half(z) * 0.9, k = Math.min(1, h / 0.45), w1 = w0 + (c.rw - w0) * k; return [[w0, b], [w0 + (w1 - w0) * 0.12, b + h * 0.09], [w0 + (w1 - w0) * 0.86, b + h * 0.84], [w1 * 0.97, b + h * 0.94], [w1 * 0.6, t + 0.018 * k], [0, t + 0.03 * k]].map(([x, y]) => [x, y, z]); });
  const slope = up.map((z) => Math.abs(roof(z + 0.04) - roof(z - 0.04)) / 0.08); strip(g, top, (i, j) => { const z = (up[i] + up[i + 1]) / 2, s = (slope[i] + slope[i + 1]) / 2; if (j >= 3) return s > 0.33 && (z > 0 || z < c.roof[1][0] + 0.05) ? [GLASS, FX.GLASS] : [paint, fx]; if (j === 0 || j === 2 && s < 0.33) return j ? [paint, fx] : [BLACK, 0]; if (c.pil.some(([a, b]) => z > a && z < b)) return [j === 1 && c.pil.length ? BLACK : paint, j === 1 ? FX.GLASS : fx]; if (s > 0.33 && j === 2) return [paint, fx]; return [GLASS, FX.GLASS]; });
  // alt hissə və təkər yuvaları
  g.box(0, sill - 0.04, 0, W * 1.5, 0.5, L * 0.92, 0x0c0d0e); for (const z of zw) for (const x of [-1, 1]) wheel(g, x * (W - 0.115), z, r, n > 24 ? 16 : 9, x);
}
function strip(g, rows, look) {
  const N = rows.map((r, i) => r.map((p, j) => { const a = rows[Math.min(rows.length - 1, i + 1)][j], b = rows[Math.max(0, i - 1)][j], c = r[Math.min(r.length - 1, j + 1)], d = r[Math.max(0, j - 1)]; const u = [a[0] - b[0], a[1] - b[1], a[2] - b[2]], v = [c[0] - d[0], c[1] - d[1], c[2] - d[2]]; let x = v[1] * u[2] - v[2] * u[1], y = v[2] * u[0] - v[0] * u[2], z = v[0] * u[1] - v[1] * u[0]; if (j === r.length - 1) x = 0; const l = Math.hypot(x, y, z) || 1; return [x / l, y / l, z / l]; }));
  const C = new THREE.Color(); g.cls = 0; const put = (i, j, s) => { const p = rows[i][j], n = N[i][j]; g.vert(p[0] * s, p[1], p[2], n[0] * s, n[1], n[2], C.r, C.g, C.b, put.f, 0.5); };
  for (let i = 0; i < rows.length - 1; i++) for (let j = 0; j < rows[i].length - 1; j++) { const [c, f] = look(i, j); C.set(c); put.f = f; for (const s of [1, -1]) { const o = [[i, j], [i, j + 1], [i + 1, j + 1], [i, j], [i + 1, j + 1], [i + 1, j]]; (s > 0 ? o : o.slice().reverse()).forEach(([a, b]) => put(a, b, s)); } }
  // ön və arxa qapaq
  for (const [i, d] of [[0, -1], [rows.length - 1, 1]]) { const r = rows[i], [c, f] = look(Math.min(i, rows.length - 2), 0); if (r[r.length - 1][1] - r[0][1] < 0.05) continue; C.set(c); for (let j = 0; j < r.length - 1; j++) { const a = r[j], b = r[j + 1], q = [[a[0], a[1]], [b[0], b[1]], [-b[0], b[1]], [a[0], a[1]], [-b[0], b[1]], [-a[0], a[1]]]; (d > 0 ? q : q.reverse()).forEach(([x, y]) => g.vert(x, y, a[2], 0, 0, d, C.r, C.g, C.b, f, 0.5)); } }
}
function wheel(g, x, z, r, seg, s, w = 0.22) {
  const cyl = (rad, h, off, col, fx, k = seg) => { const q = new THREE.CylinderGeometry(rad, rad, h, k).toNonIndexed(); q.rotateZ(Math.PI / 2); q.translate(x + off * s, r, z); g.add(q, col, fx); }; cyl(r, w, 0, RUB, 0); cyl(r * 0.68, 0.02, w / 2, 0x6f767c, FX.METAL); cyl(r * 0.2, 0.03, w / 2 + 0.012, 0x2a2d30, FX.METAL, 6);
  if (seg > 10) for (let i = 0; i < 5; i++) { const a = (i / 5) * 6.2832 + 0.3, q = new THREE.BoxGeometry(0.02, r * 0.42, r * 0.2).toNonIndexed(); q.translate(0, r * 0.4, 0); q.rotateX(a); q.translate(x + (w / 2 + 0.018) * s, r, z); g.add(q, CHROME, FX.METAL); const d = new THREE.BoxGeometry(0.01, r * 0.34, r * 0.14).toNonIndexed(); d.translate(0, r * 0.45, 0); d.rotateX(a + 0.628); d.translate(x + (w / 2 + 0.012) * s, r, z); g.add(d, 0x17191b); }
}
function trim(g, c, paint, taxi) {
  const L = c.L / 2, b = c.belt, yh = c === CAR.suv ? 0.86 : 0.68, w = c.W;
  for (const s of [-1, 1]) {
    g.box(s * w * 0.66, yh - 0.07, L - 0.2, w * 0.3, 0.13, 0.22, 0xf3f1e8, FX.GLOW, s * 0.3); g.box(s * w * 0.62, yh - 0.1, L - 0.215, w * 0.4, 0.19, 0.2, 0x14171a, FX.GLASS, s * 0.3);
    g.box(s * w * 0.68, yh + 0.07, -L + 0.06, w * 0.3, 0.15, 0.1, 0xa3160f, FX.GLOW, -s * 0.12); g.box(s * (w + 0.05), b[3][1] + 0.0, 0.72, 0.2, 0.13, 0.13, paint < 0 ? BLACK : paint, 0);
    g.box(s * (w * 0.975), b[3][1] - 0.2, -0.3, 0.035, 0.03, 0.16, CHROME, FX.METAL); g.box(s * (w * 0.975), b[3][1] - 0.2, -1.15, 0.035, 0.03, 0.16, CHROME, FX.METAL);
  }
  g.box(0, 0.36, L - 0.075, w * 1.05, 0.2, 0.1, 0x101214); g.box(0, yh - 0.1, L - 0.09, w * 0.8, 0.13, 0.1, 0x0e1012, FX.METAL); g.box(0, 0.3, -L + 0.04, w * 1.1, 0.14, 0.08, 0x101214);
  g.box(0, 0.45, L - 0.02, 0.46, 0.1, 0.03, 0xe9e9e4); g.box(0, yh - 0.02, -L - 0.005, 0.46, 0.1, 0.03, 0xe9e9e4);
  if (taxi) g.box(0, c.roof[2][1] + 0.02, -0.25, 0.5, 0.14, 0.2, 0xffe9a8, FX.GLOW);
}
function boxy(g, w, h, y, z0, z1, col, fx, r = 0.16, nose = 0.12) { // yuvarlaq künclü furqon və avtobus
  const Z = [z0, z0 + nose * 0.3, z0 + nose, z1 - nose, z1 - nose * 0.3, z1], rows = Z.map((z, i) => { const k = [0.9, 0.97, 1, 1, 0.97, 0.9][i], a = w * k, t = y + h - (1 - k) * 0.5; return [[a, y], [a, y + h * 0.4], [a, t - r], [a - r * 0.3, t - r * 0.3], [a - r, t], [0, t + 0.03]].map(([x, q]) => [x, q, z]); }); strip(g, rows, () => [col, fx]);
}
export function carGeo(kind, parked = false) {
  const g = new Geo(); g.seed = 11; const n = parked ? 12 : 30;
  if (kind === 'sedan' || kind === 'suv' || kind === 'taxi') { const c = kind === 'suv' ? CAR.suv : CAR.sedan, p = kind === 'taxi' ? 0x3f2a5c : 0xffffff, f = FX.PAINT; if (kind === 'taxi') { body(g, c, 0x4a2f6b, FX.METAL, n); trim(g, c, 0x4a2f6b, true); } else { body(g, c, p, f, n); trim(g, c, -1); } }
  else if (kind === 'bus') {
    const W = 1.24; boxy(g, W, 1.02, 0.34, -5.2, 5.2, 0xa8202a, FX.METAL, 0.02, 0.35); boxy(g, W - 0.015, 1.1, 1.34, -5.17, 5.17, GLASS, FX.GLASS, 0.05, 0.35); boxy(g, W, 0.52, 2.4, -5.2, 5.2, 0xe6e6e2, 0, 0.2, 0.35); for (let z = -4.6; z <= 4.6; z += 1.53) for (const s of [-1, 1]) g.box(s * (W - 0.005), 1.34, z, 0.04, 1.08, 0.08, 0x15171a); for (const z of [1.9, 4.2]) { g.box(W + 0.005, 0.45, z, 0.03, 1.95, 1.15, 0x11181d, FX.GLASS); g.box(W + 0.015, 0.45, z, 0.03, 1.95, 0.05, CHROME, FX.METAL); }
    g.box(0, 2.48, 5.15, 1.7, 0.26, 0.08, 0xffb04a, FX.GLOW); g.box(0, 2.92, -1.6, 1.7, 0.24, 3.2, 0xd2d2cc); g.box(0, 2.92, 2.4, 1.5, 0.18, 1.6, 0xd2d2cc); for (const s of [-1, 1]) { g.box(s * 0.86, 0.62, 5.12, 0.4, 0.18, 0.12, 0xf3f1e8, FX.GLOW); g.box(s * 0.98, 0.8, -5.18, 0.16, 0.5, 0.06, 0xa3160f, FX.GLOW); g.box(s * (W + 0.14), 1.7, 5.2, 0.12, 0.42, 0.16, 0x15171a); for (const z of [-2.9, 3.1]) { g.box(s * (W - 0.02), 0.32, z, 0.07, 0.72, 1.2, 0x0c0d0e); wheel(g, s * (W - 0.14), z, 0.48, 16, s, 0.28); } } g.box(0, 0.4, 5.2, 0.5, 0.11, 0.05, 0xe9e9e4);
  } else if (kind === 'police') {
    body(g, CAR.sedan, 0xffffff, FX.PAINT, n); trim(g, CAR.sedan, -1); for (const sd of [-1, 1]) { g.box(sd * 0.915, 0.62, 0, 0.02, 0.2, 3.6, 0x1f4fa8); g.box(sd * 0.915, 0.82, -0.3, 0.02, 0.06, 2.6, 0xf2f2f2); }
    g.box(0, CAR.sedan.roof[2][1] + 0.02, -0.25, 1.1, 0.12, 0.3, 0x1b1d20, FX.METAL);
  } else if (kind === 'amb') {     // təcili yardım: ağ furqon, qırmızı zolaq, xaç
    boxy(g, 1.0, 0.9, 0.5, 1.4, 3.1, 0xf4f4f2, FX.METAL, 0.03, 0.3); boxy(g, 0.98, 0.7, 1.4, 1.45, 3.0, GLASS, FX.GLASS, 0.04, 0.3); boxy(g, 0.99, 0.3, 2.1, 1.4, 2.9, 0xf4f4f2, FX.METAL, 0.1, 0.3);
    g.box(0, 0.5, -0.9, 2.0, 2.0, 4.6, 0xf4f4f2, FX.METAL); for (const sd of [-1, 1]) { g.box(sd * 1.005, 0.95, -0.4, 0.02, 0.28, 6.4, 0xc8202a); g.box(sd * 1.01, 1.75, -1.2, 0.02, 0.8, 0.24, 0xc8202a); g.box(sd * 1.01, 1.75, -1.2, 0.02, 0.24, 0.8, 0xc8202a); g.box(sd * 0.8, 0.75, 3.12, 0.3, 0.16, 0.08, 0xf3f1e8, FX.GLOW); for (const z of [-2.3, 2.2]) wheel(g, sd * 0.88, z, 0.4, 14, sd, 0.26); }
    g.box(0, 0.9, -3.2, 1.3, 1.2, 0.03, 0xe2e2df); g.box(0, 0.45, 3.15, 1.6, 0.2, 0.08, 0x2a2d30);
  } else if (kind === 'school') {   // məktəb avtobusu: sarı, qara zolaq
    const W2 = 1.18; boxy(g, W2, 0.95, 0.34, -4.4, 4.4, 0xf2b81c, FX.METAL, 0.03, 0.45); boxy(g, W2 - 0.015, 0.9, 1.3, -4.37, 4.37, GLASS, FX.GLASS, 0.05, 0.45); boxy(g, W2, 0.45, 2.2, -4.4, 4.4, 0xf2b81c, FX.METAL, 0.2, 0.45);
    for (const sd of [-1, 1]) { g.box(sd * (W2 + 0.005), 1.18, 0, 0.02, 0.1, 8.6, 0x1b1d20); for (let z = -3.6; z <= 3.6; z += 1.2) g.box(sd * (W2 - 0.003), 1.3, z, 0.04, 0.92, 0.07, 0x1b1d20); g.box(sd * 0.8, 0.62, 4.42, 0.34, 0.18, 0.08, 0xf3f1e8, FX.GLOW); g.box(sd * 0.9, 0.8, -4.43, 0.16, 0.4, 0.05, 0xa3160f, FX.GLOW); for (const z of [-2.7, 2.8]) wheel(g, sd * (W2 - 0.12), z, 0.45, 16, sd, 0.28); }
    g.box(0, 2.62, 4.2, 1.2, 0.2, 0.1, 0x1b1d20); g.box(0, 2.62, 4.25, 1.0, 0.12, 0.02, 0xfff2b8, FX.GLOW);
  } else if (kind === 'garbage') {   // zibil maşını: yaşıl kabin, arxada sıxışdırıcı bunker
    boxy(g, 1.05, 0.85, 0.6, 2.0, 3.7, 0x2f7d4a, FX.METAL, 0.03, 0.2); boxy(g, 1.03, 0.7, 1.44, 2.05, 3.62, GLASS, FX.GLASS, 0.04, 0.22); boxy(g, 1.04, 0.32, 2.12, 2.0, 3.58, 0x2f7d4a, FX.METAL, 0.12, 0.3);
    g.box(0, 0.75, -0.9, 2.2, 2.1, 5.2, 0x3a8a55, FX.METAL); g.box(0, 0.8, -3.55, 2.1, 1.9, 0.5, 0x9aa1a5, FX.METAL); for (const sd of [-1, 1]) { g.box(sd * 1.105, 1.2, -0.9, 0.02, 0.2, 5.0, 0xf0d24a); g.box(sd * 0.8, 0.72, 3.72, 0.32, 0.16, 0.08, 0xf3f1e8, FX.GLOW); for (const z of [-2.5, -1.3, 2.7]) wheel(g, sd * 0.95, z, 0.46, 14, sd, 0.28); }
    g.box(0, 2.95, 1.9, 0.5, 0.12, 0.3, 0xff9a1a, FX.GLOW);
  } else if (kind === 'truck') {
    boxy(g, 1.05, 0.85, 0.6, 1.75, 3.72, 0xffffff, FX.PAINT, 0.03, 0.2); boxy(g, 1.03, 0.72, 1.44, 1.8, 3.64, GLASS, FX.GLASS, 0.04, 0.22); boxy(g, 1.04, 0.36, 2.12, 1.75, 3.6, 0xffffff, FX.PAINT, 0.12, 0.3); g.box(0, 1.44, 1.95, 2.085, 0.7, 0.42, 0xffffff, FX.PAINT); for (const s of [-1, 1]) { g.box(s * 1.2, 1.5, 3.55, 0.12, 0.46, 0.18, 0x15171a); g.box(s * 0.78, 0.7, 3.68, 0.34, 0.18, 0.1, 0xf3f1e8, FX.GLOW); g.box(s * 0.9, 0.62, -3.82, 0.2, 0.16, 0.06, 0xa3160f, FX.GLOW); for (const z of [-2.4, 2.7]) wheel(g, s * 0.94, z, 0.46, 16, s, 0.28); }
    g.box(0, 0.9, -1.1, 2.28, 2.42, 5.4, 0xdcdcd7, FX.METAL); for (let z = -3.6; z < 1.6; z += 0.45) for (const s of [-1, 1]) g.box(s * 1.145, 0.95, z, 0.02, 2.3, 0.04, 0xc2c3bf); g.box(0, 0.72, -1.1, 2.3, 0.2, 5.42, 0x2c2f32); g.box(0, 0.5, 0, 0.9, 0.3, 7, 0x17191b); g.box(0, 0.72, 3.72, 1.2, 0.34, 0.06, 0x15171a); g.box(0, 0.5, 3.74, 0.5, 0.11, 0.04, 0xe9e9e4); g.box(0, 0.92, -3.815, 0.05, 2.3, 0.03, 0x8d9398); for (const x of [-0.4, 0.4]) g.box(x, 1.1, -3.82, 0.04, 2, 0.05, 0x8d9398, FX.METAL);
  } else {
    boxy(g, 1.15, 0.95, 0.55, 1.5, 3.9, 0xb3191a, FX.METAL, 0.03, 0.25); boxy(g, 1.13, 0.75, 1.48, 1.55, 3.84, GLASS, FX.GLASS, 0.04, 0.25); boxy(g, 1.14, 0.35, 2.2, 1.5, 3.8, 0xb3191a, FX.METAL, 0.12, 0.3); g.box(0, 0.6, -1.15, 2.3, 1.9, 5.2, 0xb3191a, FX.METAL); for (const s of [-1, 1]) { for (let z = -3.1; z < 1; z += 0.98) { g.box(s * 1.15, 0.9, z, 0.03, 1.1, 0.88, 0xa9aeb2, FX.METAL); for (let q = 0; q < 5; q++) g.box(s * 1.165, 1 + q * 0.2, z, 0.015, 0.02, 0.86, 0x7d8387); } g.box(s * 1.16, 0.62, -1.1, 0.02, 0.14, 5.2, 0xf1efe4); g.box(s * 0.84, 0.72, 3.86, 0.36, 0.18, 0.1, 0xf3f1e8, FX.GLOW); for (const z of [-2.4, 2.75]) wheel(g, s * 1.02, z, 0.5, 16, s, 0.3); }
    g.box(0, 2.56, 2.9, 1.7, 0.18, 0.34, 0x2f6dff, FX.SIGNAL); for (const x of [-0.34, 0.34]) g.box(x, 2.7, -0.6, 0.09, 0.16, 6, 0xc5cace, FX.METAL); for (let z = -3.4; z < 2.4; z += 0.42) g.box(0, 2.76, z, 0.64, 0.05, 0.06, 0xc5cace, FX.METAL); g.box(0, 0.5, 3.92, 2.2, 0.2, 0.1, 0xd5d8da, FX.METAL);
  }
  return g.build();
}
/** Yelkənli yaxta: hamar gövdə, göyərtə, kayuta, qabarıq yelkənlər */
export function boatGeo() {
  const g = new Geo(), Z = []; for (let i = 0; i <= 22; i++) Z.push(-3.4 + (i / 22) * 7.2); const bw = (z) => { const t = (z + 3.4) / 7.2; return 1.22 * Math.pow(Math.max(0.0005, 1 - Math.pow(t, 2.6)), 0.75) * (0.82 + 0.18 * ss(0, 0.35, t)) + 0.01; }, sh = (z) => 0.95 + 0.22 * ss(0, 3.8, z) ** 2;
  strip(g, Z.map((z) => { const w = bw(z), t = sh(z); return [[w * 0.35, -0.45], [w * 0.8, 0], [w * 0.96, t * 0.55], [w, t * 0.82], [w, t], [w * 0.93, t + 0.03], [w * 0.5, t + 0.05], [0, t + 0.07]].map(([x, y]) => [x, y, z]); }), (i, j) => (j === 1 ? [0x7c2320, FX.METAL] : j === 3 ? [0x1c2f45, FX.METAL] : j >= 5 ? [0x98683f, 0] : [0xf1f1ee, FX.METAL]));
  const C = Z.filter((z) => z > -1.7 && z < 1.9); strip(g, C.map((z) => { const k = ss(-1.75, -1.5, z) * (1 - 0.75 * ss(0.7, 1.9, z)), y = sh(z) + 0.04, h = 0.5 * k + 0.02; return [[0.74, y], [0.72, y + h * 0.3], [0.66, y + h * 0.8], [0.56, y + h], [0, y + h + 0.04]].map(([x, q]) => [x * (1 - 0.35 * ss(0.4, 1.9, z)), q, z]); }), (i, j) => (j === 1 ? [GLASS, FX.GLASS] : [0xf1f1ee, 0]));
  g.cyl(0, 1, 0.7, 0.07, 0.05, 9.2, 0xcdd2d5, 8, FX.METAL); g.beam(0, 1.95, 0.6, 0, 1.95, -2.9, 0.08, 0xcdd2d5, FX.METAL); for (const x of [-1.1, 1.1]) g.beam(x, 1, 0.5, 0, 9.4, 0.7, 0.02, 0x9aa1a5, FX.METAL); g.beam(0, 1.1, 3.7, 0, 9.6, 0.75, 0.02, 0x9aa1a5, FX.METAL);
  const sail = (A, B, T0, bel) => { const n = 8, p = (i, j) => { const v = i / n, u = (j / n) * (1 - v), q = [A[0] + (B[0] - A[0]) * u + (T0[0] - A[0]) * v, A[1] + (B[1] - A[1]) * u + (T0[1] - A[1]) * v, A[2] + (B[2] - A[2]) * u + (T0[2] - A[2]) * v]; q[0] += bel * Math.sin(Math.PI * Math.min(1, j / n)) * (1 - v) * Math.sin(Math.PI * (0.15 + v * 0.8)); return q; }; for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) { const a = p(i, j), b = p(i, j + 1), c = p(i + 1, j + 1), d = p(i + 1, j); g._tri(a, b, c, 0xf4f3ee)._tri(a, c, b, 0xf4f3ee); g._tri(a, c, d, 0xf4f3ee)._tri(a, d, c, 0xf4f3ee); } };
  sail([0, 2.05, 0.6], [0, 2.05, -2.8], [0, 9.7, 0.65], 0.5); sail([0, 1.4, 3.55], [0.35, 1.7, 0.5], [0, 8.6, 0.95], 0.45); g.ball(0, 10.3, 0.7, 0.09, 0.09, 0.09, 0xffe3a1, 0, FX.GLOW); return g.build();
}
// Həyətlərdə duran maşınlar: yüngül variant, rəngi doğrudan həndəsəyə yazılır
const park = new Map(), PAL = [0xd9dbdc, 0x1c1f22, 0x6f767c, 0x7c1f1d, 0x1f3a5c, 0x9aa0a4, 0x2d3a33, 0xb5aa97];
Geo.prototype.carFn = (g, x, z, ry, color, y) => {
  const k = (g.parked = (g.parked || 0) + 1) % 3 === 0 ? 'suv' : 'sedan'; if (!park.has(k)) park.set(k, carGeo(k, true)); const s = park.get(k), P = s.attributes.position, N = s.attributes.normal, C = s.attributes.color, F = s.attributes.aFx, cs = Math.cos(ry), sn = Math.sin(ry), c = new THREE.Color(color > 255 ? color : PAL[(color * 7 + g.parked * 3) % PAL.length]);
  g.cls = 0; for (let i = 0; i < P.count; i++) { const a = P.getX(i), b = P.getZ(i), n = N.getX(i), m = N.getZ(i), p = F.getX(i) === FX.PAINT; g.vert(x + a * cs + b * sn, y + P.getY(i), z - a * sn + b * cs, n * cs + m * sn, N.getY(i), -n * sn + m * cs, p ? c.r : C.getX(i), p ? c.g : C.getY(i), p ? c.b : C.getZ(i), p ? FX.METAL : F.getX(i), 0.5); } return g;
};
