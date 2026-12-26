// Canlı şəhər: real vətəndaşların avtomobil və piyada marşrutları, avtobuslar, quşlar, qayıqlar, tüstü, alov, atəşfəşanlıq.
import * as THREE from 'three';
import { Geo, FX, T, U, instanced } from './geo.js';
import { Crowd } from './crowd.js';
import { DIRS } from './roads.js';
import { carGeo, boatGeo } from './cars.js';
import { Autos } from './autos.js';
import { ERA } from './eraflag.js';
/** V36: köhnə dövrlərdə maşın əvəzinə at arabası (qabaqda at, arxada iki təkərli fayton) */
function cartGeo() { const g = new Geo(); g.seed = 7; const H = 0x6b4a32, D = 0x3b2a1e, W = 0x8a6a48;
  g.box(0, 1.05, 1.9, 0.55, 0.65, 1.5, H); g.box(0, 1.45, 2.75, 0.32, 0.75, 0.38, H, 0, 0); g.box(0, 1.95, 3.05, 0.26, 0.28, 0.6, H); g.box(0, 1.55, 1.15, 0.12, 0.5, 0.12, D);
  for (const [x, z] of [[-.18, 2.45], [.18, 2.45], [-.18, 1.35], [.18, 1.35]]) g.box(x, 0.05, z, 0.12, 1.02, 0.14, D);
  for (const s of [-1, 1]) g.beam(s * .45, .9, .4, s * .32, 1.1, 1.5, .06, W);
  g.box(0, 0.75, -0.9, 1.5, 0.12, 2.3, W); for (const s of [-1, 1]) { g.box(s * .72, .87, -.9, .06, .45, 2.3, D); g.ring(s * .8, .62, -1.1, .58, .06, D, 14, 0, true); g.cyl(s * .8, .62, -1.1, .07, .07, .1, D, 6); }
  g.box(0, .87, -1.9, 1.5, .45, .06, D); g.box(0, 1.1, -.35, 1.1, .5, .5, 0x8d2430, FX.PAINT); g.box(0, .87, -1.4, 1.2, .5, .9, 0xc9b28a); return g.build(); }
import { Street } from './street22.js';
import { City23 } from './city23.js';
import { City24 } from './city24.js';
import { City25 } from './city25.js';
import { City26 } from './city26.js';
import { City27 } from './city27.js';
import { City28 } from './city28.js';
import { City30 } from './city30.js';

const N = 64, O = new THREE.Object3D(), V = new THREE.Vector3();
const CAR_COL = [0xe8e9e8, 0xe8e9e8, 0x14171a, 0x14171a, 0x8b9196, 0x8b9196, 0x4a5056, 0x7d1a18, 0x1c3555, 0xb7b0a0, 0x2c3a34, 0x52341f];
const SHIRTS = [0xe2574c, 0x2d8fb5, 0xf2b233, 0x3fa66b, 0x9b6bd3, 0xf4f1ea, 0x34495e, 0xe2578f, 0x5c8f9a, 0xc97b4a];

class Fleet {
  constructor(scene, geo, mat, depth, cap) {
    this.mesh = instanced(geo, mat, cap, depth); this.mesh.castShadow = true; this.mesh.count = 0; this.n = 0; this.cap = cap;
    this.mesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage); scene.add(this.mesh);
    this.tint = this.mesh.geometry.attributes.iTint; this.data = this.mesh.geometry.attributes.iData;
  }
  begin() { this.n = 0; }
  put(m, col, seed, move) { if (this.n >= this.cap) return; this.mesh.setMatrixAt(this.n, m); this.tint.setXYZ(this.n, col.r, col.g, col.b); this.data.setXYZ(this.n, seed, move, 1); this.n++; }
  end() { this.mesh.count = this.n; this.mesh.instanceMatrix.needsUpdate = this.tint.needsUpdate = this.data.needsUpdate = true; }
}

class Dust {
  constructor(scene, cap, additive) {
    this.cap = cap; this.list = []; const g = this.g = new THREE.BufferGeometry();
    this.p = new Float32Array(cap * 3); this.c = new Float32Array(cap * 4); this.s = new Float32Array(cap);
    g.setAttribute('position', new THREE.BufferAttribute(this.p, 3).setUsage(THREE.DynamicDrawUsage)); g.setAttribute('col', new THREE.BufferAttribute(this.c, 4).setUsage(THREE.DynamicDrawUsage)); g.setAttribute('size', new THREE.BufferAttribute(this.s, 1).setUsage(THREE.DynamicDrawUsage));
    this.mat = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: additive ? THREE.AdditiveBlending : THREE.NormalBlending, uniforms: { uH: { value: 800 } }, vertexShader: 'attribute vec4 col; attribute float size; varying vec4 vC; uniform float uH; void main(){ vC=col; vec4 m=modelViewMatrix*vec4(position,1.); gl_PointSize=min(size*uH/-m.z,240.); gl_Position=projectionMatrix*m; }', fragmentShader: `varying vec4 vC; void main(){ float d=length(gl_PointCoord-.5)*2.; float a=smoothstep(1.,${additive ? '0.' : '.1'},d); if(a*vC.a<.01) discard; gl_FragColor=vec4(vC.rgb,a*vC.a);\n#include <tonemapping_fragment>\n#include <colorspace_fragment>\n}` });
    this.m = new THREE.Points(g, this.mat); this.m.frustumCulled = false; this.m.renderOrder = 5; scene.add(this.m);
  }
  emit(x, y, z, vx, vy, vz, life, s0, s1, col, a, grav = 0) { if (this.list.length < this.cap) this.list.push({ x, y, z, vx, vy, vz, t: 0, life, s0, s1, r: col.r, g: col.g, b: col.b, a, grav }); }
  update(dt) {
    const L = this.list; let n = 0;
    for (let i = 0; i < L.length; i++) {
      const q = L[i]; q.t += dt; if (q.t >= q.life) continue;
      q.vy -= q.grav * dt; q.x += q.vx * dt; q.y += q.vy * dt; q.z += q.vz * dt; const k = q.t / q.life;
      this.p[n * 3] = q.x; this.p[n * 3 + 1] = q.y; this.p[n * 3 + 2] = q.z; this.s[n] = q.s0 + (q.s1 - q.s0) * k; this.c[n * 4] = q.r; this.c[n * 4 + 1] = q.g; this.c[n * 4 + 2] = q.b; this.c[n * 4 + 3] = q.a * Math.min(1, k * 8) * (1 - k); L[n++] = q;
    }
    L.length = n; this.g.setDrawRange(0, n); for (const a of ['position', 'col', 'size']) this.g.attributes[a].needsUpdate = true;
  }
}

const LEAF = [0x6f8f3a, 0xb08a3c, 0x8a5a2a, 0x9fae4a].map((h) => new THREE.Color(h));
const COL = (h) => new THREE.Color(h), SMOKE = COL(0x9b9a98), STEAM = COL(0xf2f5f6), FIRE1 = COL(0xff8a2a), FIRE2 = COL(0xffd45c), DUST = COL(0xcbb894);

/** A maşınının öz marşrutu (əyrisi) üzrə önündən B maşınının gövdəsinə qədər məsafə; B yolunun üstündə deyilsə Infinity */
export function gapTo(A, B, look) {
  const { pts, len } = A.c, bs = Math.sin(B.r), bc = Math.cos(B.r), hl = B.long / 2 - 0.6, hw = B.hw ?? 0.95, front = A.long / 2 - 0.6; let i = A.i;
  for (let k = 0; k <= look + 0.01; k += 1) {
    const s = A.s + front + k; if (s > A.c.total) break; while (i < len.length - 2 && len[i + 1] < s) i++;
    const a = pts[i], b = pts[i + 1] || a, L = len[i + 1] - len[i] || 1, t = Math.min(1, Math.max(0, (s - len[i]) / L)), px = a[0] + (b[0] - a[0]) * t - B.x, pz = a[1] + (b[1] - a[1]) * t - B.z;
    const u = Math.abs(px * bs + pz * bc) - hl, w = Math.abs(px * bc - pz * bs) - hw; if (Math.hypot(Math.max(0, u), Math.max(0, w)) < 1.05) return k;
  }
  return Infinity;
}

export class Life {
  constructor(world) {
    const { scene, mat, depth } = world; this.w = world;
    this.fleets = { sedan: new Fleet(scene, carGeo('sedan'), mat, depth, 50), suv: new Fleet(scene, carGeo('suv'), mat, depth, 40), taxi: new Fleet(scene, carGeo('taxi'), mat, depth, 24), sedan2: new Fleet(scene, carGeo('sedan', true), mat, depth, 160), suv2: new Fleet(scene, carGeo('suv', true), mat, depth, 100), taxi2: new Fleet(scene, carGeo('taxi', true), mat, depth, 40), bus: new Fleet(scene, carGeo('bus'), mat, depth, 24), cart: new Fleet(scene, cartGeo(), mat, depth, 120), truck: new Fleet(scene, carGeo('truck'), mat, depth, 40), fire: new Fleet(scene, carGeo('fire'), mat, depth, 6), amb: new Fleet(scene, carGeo('amb'), mat, depth, 6), police: new Fleet(scene, carGeo('police'), mat, depth, 6), police2: new Fleet(scene, carGeo('police', true), mat, depth, 6), garbage: new Fleet(scene, carGeo('garbage'), mat, depth, 4), school: new Fleet(scene, carGeo('school'), mat, depth, 6) };
    this._extras(scene, mat, depth);
    this.autos = new Autos(scene);
    this.men = new Crowd(scene);
    const umbrella=new Geo();
    umbrella.cyl(.24,1.06,.13,.018,.018,1.08,0x343648,6);
    umbrella.cyl(0,1.92,.1,.64,.43,.14,0xffffff,12,FX.PAINT);
    umbrella.cyl(0,2.06,.1,.43,.04,.13,0xffffff,12,FX.PAINT);
    this.canopy=new Fleet(scene,umbrella.build(),mat,depth,100);
    const sign=new Geo(); sign.cyl(.22,1.0,.12,.025,.025,1.5,0x6b4f35,6); sign.box(.22,2.15,.12,.9,.62,.04,0xffffff,FX.PAINT); sign.box(.22,2.15,.145,.7,.12,.005,0x2a2a2a);   // etiraz plakatı
    this.placards=new Fleet(scene,sign.build(),mat,depth,40); this.signCols=[0xf4f1ea,0xf6d34a,0xe9543f,0x8fc7e8].map((c)=>new THREE.Color(c)); this.flagCols=[0x2f6bd1,0xf4f1ea,0xd8343f,0x2fa35c].map((c)=>new THREE.Color(c));
    this.fabrics=SHIRTS.map(c=>new THREE.Color(c));
    this.beams = this._beams(scene, 260);
    this.smoke = new Dust(scene, 900, false); this.fx = new Dust(scene, 900, true);
    this.cars = []; this.walkers = []; this.agents = []; this.cong = new Map(); this.time = 0; this.spawn = 0; this.shells = [];
    this._nature(scene, mat); this._signals(scene, mat); this.tl = 0;
  }

  // ---------------------------------------------------------------- canlılıq: siren işıqları, itlər, dayanacaq növbəsi, həyətə girən maşınlar
  _extras(scene, mat, depth) {
    this.inside = []; this.queue = new Map(); this.sirenT = 0; this.emT = 40;
    const sb = new THREE.BoxGeometry(0.42, 0.16, 0.3); this.sirens = new THREE.InstancedMesh(sb, new THREE.MeshBasicMaterial({ color: 0xffffff, fog: false }), 40); this.sirens.count = 0; this.sirens.frustumCulled = false; this.sirens.instanceColor = new THREE.InstancedBufferAttribute(new Float32Array(120), 3); scene.add(this.sirens);
    const d = new Geo(), W = 0xffffff, P = FX.PAINT;   // it: gövdə, baş, qulaqlar, ayaqlar, quyruq
    d.box(0, 0.3, 0, 0.26, 0.26, 0.62, W, P); d.box(0, 0.42, 0.38, 0.22, 0.22, 0.24, W, P); d.box(0, 0.38, 0.53, 0.12, 0.1, 0.12, 0x2a2420); for (const x of [-0.08, 0.08]) d.box(x, 0.53, 0.33, 0.06, 0.1, 0.05, W, P);
    for (const x of [-0.09, 0.09]) for (const z of [-0.22, 0.22]) d.box(x, 0, z, 0.07, 0.31, 0.07, W, P); d.box(0, 0.42, -0.36, 0.05, 0.05, 0.22, W, P);
    this.dogs = new Fleet(scene, d.build(), mat, depth, 60); this.street = new Street(this, scene); this.x23 = new City23(this, scene); this.x24 = new City24(this, scene); this.x25 = new City25(this, scene); this.x26 = new City26(this, scene); this.x27 = new City27(this, scene); this.x28 = new City28(this, scene); this.x30 = new City30(this, scene); this.dogCols = [0x8a5a32, 0x2b2622, 0xe8e2d6, 0xc8964f, 0x6d6862].map((c) => new THREE.Color(c));
  }
  /** Həyətdən çıxan maşın: dayanmış maşın yenidən yola qoşulur */
  _leave(p) {
    const to = this.fun.length && Math.random() < 0.6 ? this.fun[(Math.random() * this.fun.length) | 0] : this.agents.length ? { id: this.agents[(Math.random() * this.agents.length) | 0][2] } : null, e = to && this.access(to.id); if (e === null || e === undefined || !this.roads.has(p.tile)) return;
    const path = this.route(p.tile, e); if (!path || path.length < 3) return; const c = this.curve(path, (q) => (this.roads.get(q) === 'avenue' ? 2.5 : 1.55)), [sx, sz] = c.pts[0];
    if (this.cars.some((q) => q.x !== undefined && Math.abs(q.x - sx) < 9 && Math.abs(q.z - sz) < 9)) { p.until = this.tl + 5; return 'wait'; }
    this.cars.push({ name: p.name, why: 'həyətdən çıxıb yola düşür', kind: p.kind, path, c, s: 0, i: 0, v: 0, vmax: 11.5 * (0.85 + Math.random() * 0.3), col: p.col, seed: p.seed, long: 6, anim: { t: 0, out: true, x0: p.x, z0: p.z, r0: p.r } });
  }

  /** Mənzilə çatan maşın sağdakı həyətə dönüb dayanır */
  _park(c) {
    if (this.inside.length >= 80 || Math.random() > 0.75) return false;
    const P = c.c.pts, n = P.length; if (n < 2) return false; const a = P[n - 2], b = P[n - 1]; let fx = b[0] - a[0], fz = b[1] - a[1]; const L = Math.hypot(fx, fz) || 1; fx /= L; fz /= L; const rx = -fz, rz = fx, r = Math.atan2(fx, fz);
    for (let side = 4.6; side <= 11; side += 0.5) for (const along of [3, 5, 1, 7, -1, 9, -3, 11]) {
      const p3 = [b[0] + fx * along + rx * side, b[1] + fz * along + rz * side];
      if (!this._spotFree(p3[0], p3[1], r) || this.inside.some((q) => Math.abs(q.x - p3[0]) < 5.5 && Math.abs(q.z - p3[1]) < 5.5)) continue;
      c.anim = { t: 0, q: [[b[0], b[1]], [b[0] + fx * along * 0.4, b[1] + fz * along * 0.4], [b[0] + fx * (along - 2.5) + rx * side, b[1] + fz * (along - 2.5) + rz * side], p3], tile: c.path[c.path.length - 1] }; c.why = 'həyətdə park edir'; return true;
    }
    return false;
  }
  /** Maşın bu yerdə dayana bilərmi: bina həyətidir və binanın divarı, ağacı, yolu yoxdur */
  _spotFree(x, z, r) {
    const W = this.w, s = Math.sin(r), c = Math.cos(r); let bd = null;
    for (const [u, v] of [[0, 0], [-2.1, -0.8], [-2.1, 0.8], [2.1, -0.8], [2.1, 0.8], [0, -0.8], [0, 0.8], [-1, 0], [1, 0]]) {
      const px = x + s * u + c * v, pz = z + c * u - s * v, tile = ((pz / T) | 0) * N + ((px / T) | 0); if (this.roads?.has(tile) || this.water?.[tile] === '1') return false;
      const bid = W.occ?.get(tile), b = bid && W.byId?.get(bid); if (!b || (bd && b !== bd)) return false; bd = b;
      if (!['housing', 'commerce', 'industry', 'gov', 'health', 'education', 'safety'].includes(W.catalog.buildings[b.type]?.cat)) return false;
      const md = W.models?.(b), o = md?.occ; if (!o) return false; const a = b.rot * Math.PI / 2, cs = Math.cos(a), sn = Math.sin(a), dx = px - b.cx, dz = pz - b.cz, lx = dx * cs - dz * sn, lz = dx * sn + dz * cs, gx = Math.floor(lx + o.h), gz = Math.floor(lz + o.h);
      if (gx < 0 || gz < 0 || gx >= o.n || gz >= o.n || o.g[gz * o.n + gx]) return false;
    }
    return true;
  }
  /** Həyətə giriş və həyətdən çıxış: kubik əyri üzrə hərəkət */
  _anim(c, dt, O2) {
    const A = c.anim;
    if (A.out && !A.q) { const S = c.c.pts[0], S1 = c.c.pts[1] || S; let fx = S1[0] - S[0], fz = S1[1] - S[1]; const L = Math.hypot(fx, fz) || 1; fx /= L; fz /= L; A.q = [[A.x0, A.z0], [A.x0 + Math.sin(A.r0) * 2.5, A.z0 + Math.cos(A.r0) * 2.5], [S[0] - fx * 2.5, S[1] - fz * 2.5], [S[0], S[1]]]; }
    A.t = Math.min(1, A.t + dt / 2.6); const t = A.t, u = 1 - t, q = A.q, B = (k) => u * u * u * q[0][k] + 3 * u * u * t * q[1][k] + 3 * u * t * t * q[2][k] + t * t * t * q[3][k], D = (k) => 3 * u * u * (q[1][k] - q[0][k]) + 6 * u * t * (q[2][k] - q[1][k]) + 3 * t * t * (q[3][k] - q[2][k]);
    c.x = B(0); c.z = B(1); const dx = D(0), dz = D(1); if (dx * dx + dz * dz > 1e-6) c.r = Math.atan2(dx, dz); c.v = 3;
    if (t < 1) return false;
    if (A.out) { c.anim = null; c.s = 0; c.i = 0; return false; }
    this.inside.push({ x: c.x, z: c.z, r: c.r, kind: c.kind, col: c.col, seed: c.seed, name: c.name, tile: A.tile, until: this.tl + 25 + Math.random() * 90, parked: true }); return true;
  }
  /** Xəstəxanadan təcili yardım, polis bölməsindən patrul maşını çağırışa gedir */
  _emergency() {
    const L = this.w.list || [], H = L.filter((b) => b.type === 'hospital' || b.type === 'clinic'), Pl = L.filter((b) => b.type === 'police'), opts = [];
    if (H.length) opts.push('amb'); if (Pl.length) opts.push('police'); if (!opts.length) return;
    const kind = opts[(Math.random() * opts.length) | 0], from = (kind === 'amb' ? H : Pl)[(Math.random() * (kind === 'amb' ? H : Pl).length) | 0];
    const T2 = L.filter((b) => (kind === 'amb' ? ['house', 'apartment', 'tower', 'villa', 'townhouse', 'oldhouse'] : ['shop', 'market', 'mall', 'bankhall', 'cafe', 'restaurant', 'boutique', 'dealer', 'bakery', 'pharmacy']).includes(b.type)); if (!T2.length) return;
    const to = T2[(Math.random() * T2.length) | 0], s = this.access(from.id), e = this.access(to.id); if (s === null || e === null || s === e) return; const path = this.route(s, e); if (!path || path.length < 4) return;
    this.cars.push({ name: null, why: kind === 'amb' ? 'Təcili yardım xəstəyə tələsir' : 'Polis çağırışa gedir', kind, path, c: this.curve(path, (q) => (this.roads.get(q) === 'avenue' ? 2.5 : 1.55)), s: 0, i: 0, v: 0, vmax: 16, col: COL(0xf4f4f4), seed: 0.5, long: kind === 'amb' ? 7 : 6, rush: true });
  }
  /** Hadisə yerinə xüsusi maşın göndərir (qəza): polis və ya təcili yardım */
  _dispatch(kind, tile) {
    const L = this.w.list || [], from = L.filter((b) => (kind === 'amb' ? b.type === 'hospital' || b.type === 'clinic' : b.type === 'police'))[0]; if (!from) return; const s = this.access(from.id); if (s === null || s === tile) return; const path = this.route(s, tile); if (!path || path.length < 3) return;
    this.cars.push({ name: null, why: kind === 'amb' ? 'Təcili yardım qəza yerinə gedir' : 'Polis qəza yerinə gedir', kind, path, c: this.curve(path, (q) => (this.roads.get(q) === 'avenue' ? 2.5 : 1.55)), s: 0, i: 0, v: 0, vmax: 16, col: COL(0xf4f4f4), seed: 0.5, long: kind === 'amb' ? 7 : 6, rush: true });
  }
  /** Piyada kəsişməyə çatanda öz istiqaməti üçün yaşıl işığı gözləyir (0 = gözlə, 1 = get) */
  _cross(w) {
    if (!this.junc.size) return 1; const P = w.c.pts, cur = P[Math.min(w.i + 1, P.length - 1)][2]; if (this.junc.has(cur)) return 1;
    for (let k = w.i + 1; k < Math.min(P.length, w.i + 6); k++) if (P[k][2] !== cur) { if (!this.junc.has(P[k][2])) return 1; const d = w.c.len[k - 1] - w.s, dx = P[k][0] - P[k - 1][0], dz = P[k][1] - P[k - 1][1]; return d < 1.4 && d > -0.3 && this.phase(Math.abs(dz) >= Math.abs(dx) ? 0 : 1) !== 'g' ? 0 : 1; }
    return 1;
  }
  /** Parkda uşaqların qaçacağı boş dairə (ağac, fəvvarə, skamya olmayan): radius və ya 0 */
  _ring(b) {
    const C = (this.rings ||= new Map()); if (C.has(b.key)) return C.get(b.key); const o = this.w.models?.(b)?.occ; let best = 0;
    if (o) for (let r = 1.8; r < o.h - 1; r += 0.4) { let ok = true; for (let k = 0; k < 24 && ok; k++) { const a = k / 24 * 6.2832; for (const dr of [-0.5, 0, 0.5]) { const x = Math.floor(Math.cos(a) * (r + dr) + o.h), z = Math.floor(Math.sin(a) * (r + dr) + o.h); if (x < 0 || z < 0 || x >= o.n || z >= o.n || o.g[z * o.n + x]) { ok = false; break; } } } if (ok) { best = r; break; } }
    C.set(b.key, best); return best;
  }
  /** Parkda oynayan uşaqlar və dayanacaqda avtobus gözləyənlər */
  _play(h, cam) {
    const gx = this.w.goal?.x ?? cam.position.x, gz = this.w.goal?.z ?? cam.position.z, t = U.uTime.value, near = (b, r) => Math.abs(b.cx - gx) < r && Math.abs(b.cz - gz) < r;
    if (h > 7 && h < 20.5 && this.w.sky.wx.rain < 0.2) { let n = 0; for (const b of this.w.list || []) { if ((b.type !== 'park' && b.type !== 'bigpark') || !near(b, 230)) continue; if (n++ > 8) break; const big = b.type === 'bigpark', k0 = big ? 6 : 4, R0 = this._ring(b); if (!R0) continue;
      for (let k = 0; k < k0; k++) { const dir = k % 2 ? 1 : -1, a = t * (0.55 + (k % 3) * 0.12) * dir + k * 1.7 + b.id, r = R0 + ((k % 3) - 1) * 0.35, x = b.cx + Math.cos(a) * r, z = b.cz + Math.sin(a) * r; O.position.set(x, 0.2 + Math.abs(Math.sin(t * 5 + k)) * 0.06, z); O.rotation.set(0, Math.atan2(-Math.sin(a) * dir, Math.cos(a) * dir), 0); O.scale.setScalar(1.1); O.updateMatrix(); this.men.put(this.men.who(5000 + b.id * 8 + k, k % 2 ? 'f' : 'm', 8), false, O.matrix, t * 1.9 + k, 0.5); } } }
    for (const b of this.stops || []) { if (!near(b, 260)) continue; if (!this.queue.has(b.id)) this.queue.set(b.id, 2 + (b.id % 3)); const n = Math.floor(this.queue.get(b.id)), a = this.access(b.id); if (!n || a === null) continue;
      let dx = (a % N) * T + 5 - b.cx, dz = ((a / N) | 0) * T + 5 - b.cz; const L = Math.hypot(dx, dz) || 1; dx /= L; dz /= L;
      for (let i = 0; i < n; i++) { const o = (i - (n - 1) / 2) * 0.8; O.position.set(b.cx + dx * 3.3 - dz * o, 0.2, b.cz + dz * 3.3 + dx * o); O.rotation.set(0, Math.atan2(dx, dz) + Math.sin(i * 2.3) * 0.4, 0); O.scale.setScalar(1.2); O.updateMatrix(); this.men.put(this.men.who(7000 + b.id * 10 + i, i % 2 ? 'f' : 'm', 22 + (i * 17) % 50), false, O.matrix, 0.01, 0.5); } }
  }

  // ---------------------------------------------------------------- svetoforlar: 3 və 4 tərəfli kəsişmələrdə
  _signals(scene, mat) {
    const pole = new Geo(); pole.cyl(0, 0, 0, 0.09, 0.09, 4.2, 0x3a3f44, 6); pole.box(0, 3.3, 0, 0.42, 1.05, 0.32, 0x1d2124);
    this.poles = new THREE.InstancedMesh(pole.build(), mat, 160); this.poles.count = 0; scene.add(this.poles);
    const head = new THREE.SphereGeometry(0.17, 8, 6); this.heads = new THREE.InstancedMesh(head, new THREE.MeshBasicMaterial({ color: 0xffffff, fog: false }), 160); this.heads.count = 0; this.heads.instanceColor = new THREE.InstancedBufferAttribute(new Float32Array(480), 3); scene.add(this.heads); this.junc = new Set(); this.sig = -1;
  }
  _junctions() {
    this.junc = new Set([...this.adj].filter(([, l]) => l.length >= 3).map(([t]) => t).slice(0, 80)); let i = 0;
    for (const t of this.junc) { const cx = (t % N) * T + 5, cz = ((t / N) | 0) * T + 5; for (const [sx, sz, a] of [[-4.3, -4.3, 0], [4.3, 4.3, 1]]) { O.position.set(cx + sx, 0, cz + sz); O.rotation.set(0, a ? 0 : Math.PI / 2, 0); O.scale.setScalar(1); O.updateMatrix(); this.poles.setMatrixAt(i, O.matrix); O.position.y = 3.3; O.translateZ(0.17); O.updateMatrix(); this.heads.setMatrixAt(i, O.matrix); i++; } }
    this.poles.count = this.heads.count = i; this.poles.instanceMatrix.needsUpdate = this.heads.instanceMatrix.needsUpdate = true; this.sig = -1;
  }
  phase(axis) { const p = this.tl % 20, a = axis ? (p + 10) % 20 : p; return a < 8 ? 'g' : a < 10 ? 'y' : 'r'; }  // 8 s yaşıl, 2 s sarı, 10 s qırmızı
  /** Ağıllı işıqforlar: hər kəsişmə öz növbəsini gözləyən maşınlara görə dəyişir (proqram aktiv olanda) */
  phaseJ(axis, jt) { if (!this.smart) return this.phase(axis); const s = this.js.get(jt); if (!s) return this.phase(axis); if (s.y > 0) return axis === s.g ? 'y' : 'r'; return axis === s.g ? 'g' : 'r'; }
  _smart(dt) { const w = this.jwN; this.jwN = new Map(); let i = 0;
    for (const t of this.junc) { let s = this.js.get(t); if (!s) this.js.set(t, (s = { g: 0, t: 0, y: 0 })); const q = w.get(t) || [0, 0, 0, 0]; s.t += dt;
      if (s.y > 0) { s.y -= dt; if (s.y <= 0) { s.g = 1 - s.g; s.t = 0; } } else if (s.t > 2 && q[3 - s.g] > 0 && (q[s.g] === 0 || s.t > 10)) s.y = 1.5;
      const C = { g: [0.18, 0.95, 0.42], y: [1, 0.76, 0.1], r: [1, 0.17, 0.12] }, a = this.heads.instanceColor.array; for (const ax of [0, 1]) if (i + ax < this.heads.count) a.set(C[this.phaseJ(ax, t)], (i + ax) * 3); i += 2; }
    this.heads.instanceColor.needsUpdate = true; this.sig = -1; }
  _paint() { const k = (this.tl % 20 / 2) | 0; if (k === this.sig) return; this.sig = k; const C = { g: [0.18, 0.95, 0.42], y: [1, 0.76, 0.1], r: [1, 0.17, 0.12] }, s = [C[this.phase(0)], C[this.phase(1)]], a = this.heads.instanceColor.array; for (let i = 0; i < this.heads.count; i++) a.set(s[i % 2], i * 3); this.heads.instanceColor.needsUpdate = true; }

  _beams(scene, n) {
    const c = document.createElement('canvas'); c.width = 64; c.height = 128; const x = c.getContext('2d'), g = x.createRadialGradient(32, 12, 2, 32, 30, 90); g.addColorStop(0, 'rgba(255,236,190,.9)'); g.addColorStop(0.35, 'rgba(255,230,170,.28)'); g.addColorStop(1, 'rgba(255,230,170,0)'); x.fillStyle = g; x.beginPath(); x.moveTo(20, 0); x.lineTo(44, 0); x.lineTo(64, 128); x.lineTo(0, 128); x.fill();
    const q = new THREE.PlaneGeometry(5, 12); q.rotateX(-Math.PI / 2); q.rotateY(Math.PI); q.translate(0, 0.16, 8);
    const m = new THREE.InstancedMesh(q, new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(c), transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, opacity: 0, fog: false }), n); m.frustumCulled = false; m.count = 0; m.renderOrder = 3; scene.add(m); return m;
  }

  _nature(scene, mat) {
    const b = new Geo(); b.quad([0, 0, 0.35], [1.1, 0.25, 0.1], [1.2, 0.25, -0.25], [0, 0, -0.3], 0xf7f7f4).quad([-1.1, 0.25, 0.1], [0, 0, 0.35], [0, 0, -0.3], [-1.2, 0.25, -0.25], 0xf7f7f4);
    const bm = new THREE.MeshBasicMaterial({ color: 0xf2f4f4, side: THREE.DoubleSide }); this.birds = new THREE.InstancedMesh(b.build(), bm, 36); this.birds.frustumCulled = false; scene.add(this.birds);
    const s = boatGeo(); this.boats = new Fleet(scene, s, mat, null, 14); this.boatL = [];
    this.flocks = [0, 1, 2].map((i) => ({ x: 150 + i * 170, z: 180 + i * 120, a: i * 2, r: 60 + i * 25, y: 55 + i * 14 }));
  }

  reset() { if (this.street) this.street.bikes.length = 0; this.simAt = null; this.cars.length = this.walkers.length = 0; this.inside = []; this.queue = new Map(); this.sirenT = 0; this.emT = 40; this.spawn = 0; this.smoke.list.length = this.fx.list.length = 0; this.boatL.length = 0; }

  setNetwork(roads, water) {
    this.roads = roads; this.adj = new Map();
    for (const t of roads.keys()) { const x = t % N, z = (t / N) | 0, l = []; DIRS.forEach(([dx, dz], d) => { const nx = x + dx, nz = z + dz; if (nx >= 0 && nz >= 0 && nx < N && nz < N && roads.has(nz * N + nx)) l.push([nz * N + nx, d]); }); this.adj.set(t, l); }
    for (const l of [this.cars, this.walkers]) for (let i = l.length - 1; i >= 0; i--) if (l[i].path.some((t) => !roads.has(t))) l.splice(i, 1);
    this.water = water; this._junctions(); this.inside = (this.inside || []).filter((p) => roads.has(p.tile)); this.street?.setCoast(water, roads); this.x23?.setWater(water);
    if (!this.boatL.length) { const deep = []; for (let z = 2; z < N - 2; z++) for (let x = 2; x < N - 2; x++) { let ok = true; for (let a = -1; a <= 1; a++) for (let b = -1; b <= 1; b++) if (water[(z + b) * N + x + a] !== '1') ok = false; if (ok) deep.push([x, z]); } for (let i = 0; i < Math.min(9, deep.length / 12); i++) { const d = deep[(Math.random() * deep.length) | 0]; this.boatL.push({ x: d[0] * T + 5, z: d[1] * T + 5, a: Math.random() * 6.28, v: 2 + Math.random() * 3, s: Math.random() }); } }
  }

  access(bid) {
    const b = this.w.byId.get(bid); if (!b || !this.roads) return null;
    const s = b.size, o = [];
    for (let i = 0; i < s; i++) for (const [x, z] of [[b.x + i, b.z + s], [b.x + s, b.z + i], [b.x + i, b.z - 1], [b.x - 1, b.z + i]]) if (x >= 0 && z >= 0 && x < N && z < N && this.roads.has(z * N + x)) o.push(z * N + x);
    return o.length ? o[(bid * 13) % o.length] : null;
  }

  route(a, b) {
    if (a === b) return null; const prev = new Map([[a, -1]]), dist = new Map([[a, 0]]), q = [[0, a]];
    while (q.length) {
      let m = 0; for (let i = 1; i < q.length; i++) if (q[i][0] < q[m][0]) m = i; const [d, t] = q.splice(m, 1)[0]; if (t === b) break; if (d > dist.get(t)) continue;
      for (const [n] of this.adj.get(t) || []) { const c = d + (this.roads.get(n) === 'avenue' ? 0.65 : 1) * (1 + Math.min(4, (this.cong.get(n) || 0) ** 2)); if (c < (dist.get(n) ?? 1e9)) { dist.set(n, c); prev.set(n, t); q.push([c, n]); } }
    }
    if (!prev.has(b)) return null; const p = []; for (let t = b; t !== -1; t = prev.get(t)) p.push(t); return p.reverse();
  }

  /** Zolaq üzrə hamar əyri: hər kafeldə giriş və çıxış nöqtələri */
  curve(path, lane) {
    const pts = [], dir = (a, b) => { const d = b - a; return d === 1 ? [1, 0] : d === -1 ? [-1, 0] : d > 0 ? [0, 1] : [0, -1]; };
    for (let i = 0; i < path.length; i++) {
      const t = path[i], cx = (t % N) * T + 5, cz = ((t / N) | 0) * T + 5, din = i ? dir(path[i - 1], t) : dir(t, path[i + 1]), dout = i < path.length - 1 ? dir(t, path[i + 1]) : din, l = typeof lane === 'function' ? lane(t) : lane;
      const off = (d) => [-d[1] * l, d[0] * l], A = off(din), B = off(dout), p0 = [cx - din[0] * 5 + A[0], cz - din[1] * 5 + A[1]], p2 = [cx + dout[0] * 5 + B[0], cz + dout[1] * 5 + B[1]];
      if (i === 0) { pts.push([cx + A[0], cz + A[1], t]); pts.push([p2[0], p2[1], t]); continue; } if (i === path.length - 1) { pts.push([cx + A[0], cz + A[1], t]); continue; }
      if (din[0] === dout[0] && din[1] === dout[1]) { pts.push([p2[0], p2[1], t]); continue; }
      const c = [cx + A[0] * Math.abs(din[1]) + B[0] * Math.abs(dout[1]), cz + A[1] * Math.abs(din[0]) + B[1] * Math.abs(dout[0])];
      for (let k = 1; k <= 5; k++) { const u = k / 5, v = 1 - u; pts.push([v * v * p0[0] + 2 * u * v * c[0] + u * u * p2[0], v * v * p0[1] + 2 * u * v * c[1] + u * u * p2[1], t]); }
    }
    const len = [0]; for (let i = 1; i < pts.length; i++) len.push(len[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1])); return { pts, len, total: len[len.length - 1] };
  }

  trip(h) {
    const a = this.agents[(Math.random() * this.agents.length) | 0]; if (!a || a[8]) return null; const [id, name, home, work, sex, age, hap] = a;
    const fun = this.fun.length ? this.fun[(Math.random() * this.fun.length) | 0] : null; let from = home, to = work, why = age < 18 ? 'dərsə gedir' : 'işə gedir';
    if (h > 15.5 && h < 20 && work && Math.random() < 0.75) { from = work; to = home; why = 'evə qayıdır'; } else if ((h >= 19 || (h > 10 && h < 16 && Math.random() < 0.6) || !work) && fun) { const back = Math.random() < 0.4; from = back ? fun.id : home; to = back ? home : fun.id; why = back ? 'evə qayıdır' : `gedir: ${this.w.catalog.buildings[fun.type].name}`; }
    if (!from || !to || from === to) return null; const s = this.access(from), e = this.access(to); if (s === null || e === null) return null; return { id, name, sex, age, hap, why, s, e };
  }

  target(h) { const c = h < 5 ? 0.07 : h < 6.5 ? 0.3 : h < 9.5 ? 1 : h < 16 ? 0.62 : h < 19.5 ? 1 : h < 22 ? 0.6 : 0.25; return c; }

  tryCar(h) {
    if (this.jam > 0.3 && this.cars.length > 25) return;   // tıxac varsa yeni maşın çıxmır
    const r = Math.random(); let kind = r < 0.5 ? 'sedan' : r < 0.78 ? 'suv' : r < 0.88 ? 'taxi' : 'truck', t = null, path = null;
    const stops = this.stops;
    const lines = (this.w.st22?.lines || []).filter((l) => l.stops.length > 1);
    if (lines.length && this.cars.filter((c) => c.kind === 'bus').length < Math.min(18, lines.length * 3)) {   // avtobuslar ancaq çəkilmiş xətlərlə gedir
      const l = lines[(Math.random() * lines.length) | 0], acc = l.stops.map((id) => this.access(id)); let full = [], ok = !acc.includes(null);
      for (let k = 0; ok && k < acc.length - 1; k++) { const p = this.route(acc[k], acc[k + 1]); if (!p) { ok = false; break; } full = full.length ? full.concat(p.slice(1)) : p; }
      if (ok && full.length > 3) { const cv = this.curve(full, (q) => (this.roads.get(q) === 'avenue' ? 2.5 : 1.55)), halts = [], hs = []; let j = 0; for (let k = 1; k < acc.length; k++) { while (j < cv.pts.length && cv.pts[j][2] !== acc[k]) j++; if (j < cv.pts.length) { halts.push(Math.max(1, cv.len[j] - 3)); hs.push(l.stops[k]); } }
        const [sx, sz] = cv.pts[0]; if (!this.cars.some((q) => Math.abs((q.x ?? sx) - sx) < 13 && Math.abs((q.z ?? sz) - sz) < 13 && q.s < 40)) { this.queue.set(l.stops[0], 0); this.cars.push({ why: `Avtobus: ${l.name}`, name: null, kind: 'bus', path: full, c: cv, s: 0, i: 0, v: 0, vmax: 9 * (0.9 + Math.random() * 0.2), col: COL(0xffffff), seed: Math.random(), long: 11, halts, haltStops: hs, line: l.id, dwell: 5 }); } }
      return;
    }
    if (stops.length > 1 && this.cars.filter((c) => c.kind === 'bus').length < Math.min(16, stops.length * 1.5)) { const a = stops[(Math.random() * stops.length) | 0], b = stops[(Math.random() * stops.length) | 0]; const s = this.access(a.id), e = this.access(b.id); if (s !== null && e !== null && s !== e) { path = this.route(s, e); kind = 'bus'; t = { why: 'Şəhər avtobusu', name: null, stops: [a.id, b.id], dwell: 5 }; this.queue.set(a.id, 0); } }
    if (!path && kind === 'truck') { const f = this.ind.length ? this.ind[(Math.random() * this.ind.length) | 0] : null, e = f && this.access(f.id); if (e !== null && e !== undefined && e !== false && f) { const out = Math.random() < 0.5; path = this.route(out ? e : 30 * N, out ? 30 * N : e); t = { why: out ? 'Yük şəhərdən çıxır' : 'Zavoda xammal gətirir', name: null }; } else kind = 'sedan'; }
    if (!path) { t = this.trip(h); if (!t || t.age < 18) return; path = this.route(t.s, t.e); if (!path || path.length < 5) return; }
    if (!path || path.length < 3) return;
    const lane = (q) => (this.roads.get(q) === 'avenue' ? 2.5 : 1.55), c = this.curve(path, lane), [sx, sz] = c.pts[0]; if (this.cars.some((q) => Math.abs((q.x ?? sx) - sx) < 13 && Math.abs((q.z ?? sz) - sz) < 13 && q.s < 40)) return; if (kind === 'truck' && this.cars.filter((q) => q.kind === 'truck').length > 3 + this.cars.length * 0.08) return;
    this.cars.push({ ...t, kind, path, c, s: 0, i: 0, v: 0, vmax: (kind === 'bus' || kind === 'truck' ? 9 : 11.5) * (0.85 + Math.random() * 0.3), col: COL(CAR_COL[(Math.random() * CAR_COL.length) | 0]), seed: Math.random(), long: kind === 'bus' ? 11 : kind === 'truck' ? 8.5 : 6 });
  }

  fireTruck(bid) { const st = this.w.list.filter((b) => b.type === 'fire')[0], e = this.access(bid); if (!st || e === null) return; const s = this.access(st.id); if (s === null) return; const path = this.route(s, e); if (path && path.length > 2) this.cars.push({ name: null, why: 'Yanğınsöndürənlər yoldadır', kind: 'fire', path, c: this.curve(path, 0.4), s: 0, i: 0, v: 0, vmax: 18, col: COL(0xffffff), seed: 0.3, long: 2, rush: true }); }

  /** Yaradılmış personaj seçdiyi yerə piyada gedir və qayıdır */
  sendSim(id) {
    const a = this.agents.find((q) => q[0] === id); if (!a || this.walkers.some((w) => w.id === id)) return null; const [, name, home, work, sex, age, hap, spot, why] = a, st = (this.simAt ||= new Map()).get(id) || home, to = st === home ? (spot && spot !== home ? spot : work && work !== home ? work : this.fun.length ? this.fun[id % this.fun.length].id : 0) : home; if (!to) return null; const s = this.access(st), e = this.access(to); if (s === null || e === null || s === e) return null;
    this.simAt.set(id, to); return this.tryWalker(0, { id, name, sex, age, hap, why: to === home ? 'evə qayıdır' : to === spot ? why.toLowerCase() : to === work ? (age < 18 ? 'dərsə gedir' : 'işə gedir') : 'gəzir', s, e, sim: 1 });
  }

  tryWalker(h, t = this.trip(h)) {
    if (!t) return; let p = this.route(t.s, t.e); if (!p || p.length < 2) return; if (p.length > 16 && !t.sim) p = Math.random() < 0.5 ? p.slice(0, 10) : p.slice(-10);
    const side = Math.random() < 0.5 ? 1 : -1, lane = (q) => side * (this.roads.get(q) === 'avenue' ? 4.6 : 4.15 + (t.id % 5) * 0.1); const W = { ...t, path: p, c: this.curve(p, lane), s: 0, i: 0, v: (t.age > 64 ? 1.1 : t.age < 12 ? 2.1 : 1.6) * (0.9 + Math.random() * 0.25), col: COL(SHIRTS[t.id % SHIRTS.length]), seed: (t.id % 97) / 97, size: t.age < 12 ? 0.72 : t.age < 18 ? 0.9 : 1 }; this.walkers.push(W); return W;
  }

  pos(q, out) { const { pts, len } = q.c; while (q.i < len.length - 2 && len[q.i + 1] < q.s) q.i++; const a = pts[q.i], b = pts[q.i + 1], L = len[q.i + 1] - len[q.i] || 1, k = Math.min(1, (q.s - len[q.i]) / L); out.x = a[0] + (b[0] - a[0]) * k; out.z = a[1] + (b[1] - a[1]) * k; out.r = Math.atan2(b[0] - a[0], b[1] - a[1]); out.t = b[2]; return out; }

  setData(agents, traffic) { if (agents) this.agents = agents; this.cong = new Map(traffic.map(([t, , r]) => [t, r])); this.load = traffic.reduce((s, q) => s + q[1], 0); const L = this.w.list; this.stops = L.filter((b) => b.type === 'bus'); this.ind = L.filter((b) => ['factory', 'workshop', 'market', 'mall', 'recycling'].includes(b.type)); this.fun = L.filter((b) => ['park', 'bigpark', 'cafe', 'shop', 'mall', 'market', 'funpark', 'museum', 'sport', 'stadium', 'cityhall'].includes(b.type)); }

  update(dt, rdt, h, cam, scale) {
    // dt = oyun vaxtı (pauzada 0), rdt = real vaxt
    this.time += rdt; this.tl += dt; this.smart = !!this.w.v26?.smart; if (!this.js) { this.js = new Map(); this.jwN = new Map(); } if (this.heads.count) { if (this.smart) this._smart(dt); else this._paint(); } const night = U.uNight.value, O2 = { x: 0, z: 0, r: 0, t: 0 };
    if (this.roads && this.agents.length && dt > 0) {
      const k = this.target(h) * scale, wantC = Math.min(230, (6 + Math.sqrt(this.load || 0) * 3.2) * k), wantW = Math.min(300, (12 + this.agents.length * 1.5) * k); this.spawn += dt;
      if (this.spawn > 0.05) { this.spawn = 0; for (let i = 0; i < 3; i++) { if (this.cars.length < wantC) this.tryCar(h); if (this.walkers.length < wantW) this.tryWalker(h); } this.simT = (this.simT || 0) + 1; if (this.simT % 40 === 0) for (const a of this.agents) if (a[8] && Math.random() < (h > 6.5 && h < 23 ? 0.5 : 0.04)) this.sendSim(a[0]); }
    }
    if (this.roads && dt > 0 && this.agents.length > 25 && (this.emT -= dt) <= 0) { this.emT = 45 + Math.random() * 70; this._emergency(); }
    if (this.roads && dt > 0) for (const [id, q] of this.queue) this.queue.set(id, Math.min(9, q + dt * (0.04 + this.agents.length / 6000)));   // dayanacaqda gözləyənlər artır
    // piyadalar torda: maşınlar onlara yol verir
    const wgrid = new Map(); for (const w of this.street ? [...this.walkers, ...this.street.bikes, ...(this.x23?.runners || [])] : this.walkers) if (w.x !== undefined) { const k = ((w.x / 12) | 0) * 4096 + ((w.z / 12) | 0); (wgrid.get(k) || wgrid.set(k, []).get(k)).push(w); }
    // avtomobillər: önündəki maşına görə sürət
    // toqquşmasın deyə: 12 m-lik torda qonşu maşınlar (keçən kadrın mövqeyi)
    const grid = new Map(), cell = (x, z) => ((x / 12) | 0) * 4096 + ((z / 12) | 0); const box = new Map(); for (const c of this.cars) { if (c.x === undefined) continue; c.id ||= ++this.carId || (this.carId = 1); const k = cell(c.x, c.z); (grid.get(k) || grid.set(k, []).get(k)).push(c); const jt = c.c.pts[Math.min(c.i + 1, c.c.pts.length - 1)][2]; if (this.junc.has(jt)) (box.get(jt) || box.set(jt, []).get(jt)).push(c); }
    for (const f of Object.values(this.fleets)) f.begin(); this.autos.begin(); let nb = 0, jams = 0, ns = 0; const flash = (this.time * 5) % 2 < 1, RED = [1, 0.08, 0.06], BLUE = [0.1, 0.35, 1], sv = new THREE.Vector3();
    const draw = (c, x, z, r, sc) => {
      O.position.set(x, 0.08, z); O.rotation.set(0, r, 0); O.scale.setScalar(sc); O.updateMatrix(); const f2 = this.fleets[c.kind + '2'], f1 = this.fleets[c.kind], far = (x - cam.position.x) ** 2 + cam.position.y ** 2 + (z - cam.position.z) ** 2 > 8100, E = ERA.on ? ERA.i : 3, md0 = Autos.model(c.kind, c.seed), md = E === 2 && md0 ? 'retro' : md0; if (E < 2) { this.fleets.cart.put(O.matrix, c.col, c.seed, 0); return; } if (far || !md || !this.autos.put(md, O.matrix, c.col)) (f2 && (far || f1.n >= f1.cap) ? f2 : f1).put(O.matrix, c.col, c.seed, 0);
      if ((c.kind === 'amb' || c.kind === 'police') && ns < 38) { const top = c.kind === 'amb' ? 2.56 : md && !far ? (this.autos.top('sedan') || 1.45) + 0.06 : 1.56; for (const k of [-1, 1]) { sv.set(k * 0.3, top, c.kind === 'amb' ? 1.6 : -0.25).applyMatrix4(O.matrix); O.position.copy(sv); O.updateMatrix(); this.sirens.setMatrixAt(ns, O.matrix); this.sirens.instanceColor.array.set((k > 0) === flash ? RED : BLUE, ns * 3); ns++; O.position.set(x, 0.08, z); O.updateMatrix(); } }
      if (night > 0.15 && nb < 260 && !c.parked) { this.beams.setMatrixAt(nb++, O.matrix); }
    };
    for (let i = this.cars.length - 1; i >= 0; i--) {
      const c = this.cars[i];
      if (c.anim) { if (this._anim(c, dt, O2)) { this.cars.splice(i, 1); if (this.follow === c) this.follow = null; continue; } if (c.anim) { draw(c, c.x, c.z, c.r, 1.08); continue; } }
      this.pos(c, O2); c.x = O2.x; c.z = O2.z; c.dir = ((Math.round(O2.r / 1.5708) % 4) + 4) % 4; let vt = c.vmax * (c.rush ? 1 : 1 / (1 + Math.max(0, (this.cong.get(O2.t) || 0) - 0.5) * 1.3));
      let cross = false; c.id ||= ++this.carId || (this.carId = 1); const gx = (c.x / 12) | 0, gz = (c.z / 12) | 0, sr = Math.sin(O2.r), cr = Math.cos(O2.r);
      const look = 3 + c.v * 0.7;
      for (let a = -1; a <= 1; a++) for (let b = -1; b <= 1; b++) for (const o of grid.get((gx + a) * 4096 + gz + b) || []) {
        if (o === c || o.r === undefined) continue; if ((o.x - c.x) * sr + (o.z - c.z) * cr < -1) continue; const d = gapTo(c, o, look); if (d > look) continue;
        let h = Math.abs(o.r - O2.r) % 6.2832; if (h > 3.1416) h = 6.2832 - h;
        if (h < 0.8) { if (c.rush && (o.po || 0) > 0.5 && d > 0.8) continue; vt = Math.min(vt, Math.max(0, (d - 1.2) * 2)); continue; }             // eyni istiqamət: arxasınca məsafə saxla (kənara çəkilmişə siren maşını toxunmur)
        const e = gapTo(o, { x: c.x, z: c.z, r: O2.r, long: c.long }, 3 + (o.v || 0) * 0.7), sees = e < Infinity;
        if (c.rush && !o.rush ? d < 1.2 : (o.rush && !c.rush) || !sees || d > e + 0.3 || (Math.abs(d - e) <= 0.3 && c.id > o.id)) { vt = Math.min(vt, Math.max(0, (d - 0.6) * 2)); cross = true; }   // kəsişən maşın: toqquşmaya daha uzaq olan yol verir
      }
      if (!c.rush) {
        for (let a = -1; a <= 1; a++) for (let b = -1; b <= 1; b++) for (const o of grid.get((gx + a) * 4096 + gz + b) || []) if (o.rush && o !== c && o.r !== undefined) { const f = (c.x - o.x) * Math.sin(o.r) + (c.z - o.z) * Math.cos(o.r), g = Math.abs((c.x - o.x) * Math.cos(o.r) - (c.z - o.z) * Math.sin(o.r)); if (f > 0 && f < 30 && g < 2.2) c.pull = 1.6; }   // arxadan siren gəlir: kənara çəkil
        for (let a = -1; a <= 1; a++) for (let b = -1; b <= 1; b++) for (const w of wgrid.get((gx + a) * 4096 + gz + b) || []) { const d = gapTo(c, { x: w.x, z: w.z, r: w.r || 0, long: 1.4, hw: 0.3 }, look); if (d <= look) vt = Math.min(vt, Math.max(0, (d - 1) * 2)); }   // piyadaya yol ver
      }
      if (c.pull > 0) { c.pull -= dt; vt = Math.min(vt, 3); } c.po = Math.max(0, Math.min(1, (c.po || 0) + (c.pull > 0 ? dt * 1.5 : -dt))); 
      if (c.crash !== undefined) { vt = 0; c.wait = 0; c.crash -= dt; if (c.crash <= 0) { this.cars.splice(i, 1); if (this.follow === c) this.follow = null; continue; } }   // qəzaya düşən maşın
      if (c.halts) { if (c.dwell > 0) { c.dwell -= dt; vt = 0; c.wait = 0; } else if (c.halts.length && c.s >= c.halts[0]) { c.halts.shift(); c.dwell = c.haltStops ? 6 : 3.5; if (c.haltStops) this.queue.set(c.haltStops.shift(), 0); } }   // zibil maşını binaların qarşısında dayanır
      const rt = this.w.roads22; if (rt && !c.rush) { if (rt.fixS?.has(O2.t)) vt = Math.min(vt, 3.5); else if (rt.wornS?.has(O2.t)) vt = Math.min(vt, 7); } if (!c.rush && this.w.floodS?.has(O2.t)) vt = Math.min(vt, 4);   // təmirdə və çuxurlu yolda yavaş
      if (c.kind === 'bus') { if (c.dwell > 0) { c.dwell -= dt; vt = 0; c.wait = 0; } else if (!c.dwelt && c.stops && c.c.total - c.s < 3) { c.dwell = 6; c.dwelt = 1; this.queue.set(c.stops[1], 0); } }   // dayanacaqda sərnişin mindir/düşür
      c.stuck = cross && c.v < 0.3 ? (c.stuck || 0) + dt : 0;
      if (!c.rush && this.junc.size) {
        const P = c.c.pts, cur = P[Math.min(c.i + 1, P.length - 1)][2];
        if (!this.junc.has(cur)) for (let k = c.i + 1; k < Math.min(P.length, c.i + 8); k++) if (P[k][2] !== cur) {
          const jt = P[k][2]; if (!this.junc.has(jt)) break; const d = c.c.len[k - 1] - c.s - c.long / 2; if (d > 26 || d < -1.5) break;
          // kəsişmənin içində başqa istiqamətdə gedən maşın var
          const busy = (box.get(jt) || []).some((o) => o !== c && o.r !== undefined && Math.abs(Math.atan2(Math.sin(o.r - O2.r), Math.cos(o.r - O2.r))) > 0.8);
          // kəsişmədən sonra yerim yoxdursa, girmirəm (kəsişməni bağlamamaq üçün)
          let m = k; while (m < P.length && P[m][2] === jt) m++; let full = false;
          if (m < P.length) { const A = P[m - 1], ex = P[m][0] - A[0], ez = P[m][1] - A[1], el = Math.hypot(ex, ez) || 1, ux = ex / el, uz = ez / el, hr = Math.atan2(ux, uz);
            for (let a = -1; a <= 1 && !full; a++) for (let b = -1; b <= 1 && !full; b++) for (const o of grid.get((((A[0] / 12) | 0) + a) * 4096 + ((A[1] / 12) | 0) + b) || []) { if (o === c || o.r === undefined || o.v > 2.5) continue; const dx = o.x - A[0], dz = o.z - A[1], f = dx * ux + dz * uz, g = Math.abs(dx * uz - dz * ux); if (g < 1.4 && f > -o.long / 2 && f < c.long + 1 + o.long / 2 && Math.abs(Math.atan2(Math.sin(o.r - hr), Math.cos(o.r - hr))) < 0.8) { full = true; break; } } }
          if (this.smart) { const q = this.jwN.get(jt) || [0, 0, 0, 0]; q[c.dir % 2]++; if (c.v < 2) q[2 + c.dir % 2]++; this.jwN.set(jt, q); } if (busy || full || this.phaseJ(c.dir % 2, jt) !== 'g') { vt = Math.min(vt, Math.max(0, (d + 0.2) * 1.7)); if (busy && d < 3) cross = true; }
          break;
        }
      }
      const nx = c.c.pts[Math.min(c.i + 2, c.c.pts.length - 1)], turn = Math.hypot(nx[0] - c.x, nx[1] - c.z) < 6 && c.c.pts[c.i + 1] && c.c.len[c.i + 1] - c.c.len[c.i] < 4; if (turn) vt = Math.min(vt, 6); c.v += (vt - c.v) * Math.min(1, dt * 3); c.s += c.v * dt; c.age2 = (c.age2 || 0) + dt; c.wait = c.v < 0.3 ? (c.wait || 0) + dt : 0; if (c.wait > 3) jams++; if (c.s >= c.c.total - 0.5 && c.name && (c.kind === 'sedan' || c.kind === 'suv') && this._park(c)) { draw(c, c.x, c.z, c.r ?? O2.r, 1.08); continue; } if (c.s >= c.c.total - 0.5 || c.age2 > 240 || c.stuck > 14 || c.wait > (this.junc.has(c.c.pts[Math.min(c.i + 1, c.c.pts.length - 1)][2]) ? 20 : 45)) { this.cars.splice(i, 1); if (this.follow === c) this.follow = null; continue; }
      const fade = Math.min(1, c.s / 4, (c.c.total - c.s) / 4) * 0.15 + 0.85; let d = O2.r - (c.r ?? O2.r); d = Math.atan2(Math.sin(d), Math.cos(d)); c.r = (c.r ?? O2.r) + d * Math.min(1, rdt * 10); const po = c.po || 0; draw(c, c.x + Math.cos(c.r) * 1.35 * po, c.z - Math.sin(c.r) * 1.35 * po, c.r + (c.crashR || 0), 1.08 * fade);
    }
    for (let i = this.inside.length - 1; i >= 0; i--) { const p = this.inside[i]; if (dt > 0 && this.tl > p.until) { const r = this._leave(p); if (r !== 'wait') { this.inside.splice(i, 1); continue; } } draw(p, p.x, p.z, p.r, 1.08); }   // həyətdə dayanan maşınlar
    this.sirens.count = ns; this.sirens.instanceMatrix.needsUpdate = true; this.sirens.instanceColor.needsUpdate = true;
    if (dt > 0 && (this.sirenT -= rdt) <= 0) { this.sirenT = 0.95; let best = 1e9; const gx0 = this.w.goal?.x ?? cam.position.x, gz0 = this.w.goal?.z ?? cam.position.z; for (const c of this.cars) if (c.rush && c.x !== undefined) best = Math.min(best, Math.hypot(c.x - gx0, c.z - gz0)); if (best < 170) this.w.onSiren?.(best); }
    for (const f of Object.values(this.fleets)) f.end(); this.autos.end(night); if (dt > 0) this.jam = this.cars.length ? jams / this.cars.length : 0; this.beams.count = nb; this.beams.instanceMatrix.needsUpdate = true; this.beams.material.opacity = night * 0.55;
    this.canopy.begin();this.men.begin(); this.dogs.begin(); const far = cam.dist > 420, cp = cam.position;
    for (let i = this.walkers.length - 1; i >= 0; i--) { const w = this.walkers[i]; w.s += w.v * dt * this._cross(w); this.pos(w, O2); w.x = O2.x; w.z = O2.z; if (w.s >= w.c.total - 0.2) { this.walkers.splice(i, 1); if (this.follow === w) this.follow = null; continue; } let d = O2.r - (w.r ?? O2.r); d = Math.atan2(Math.sin(d), Math.cos(d)); w.r = (w.r ?? O2.r) + d * Math.min(1, rdt * 8); if (far || this.skip?.has(w.id)) continue; O.position.set(w.x, 0.2, w.z); O.rotation.set(0, w.r, 0); w.k ??= this.men.who(w.id, w.sex, w.age); O.scale.setScalar(1.22 * (0.97 + w.seed * 0.06) * (w.age < 9 ? 0.85 : 1)); O.updateMatrix(); if(this.w.sky.wx.rain>.2 && w.age>11)this.canopy.put(O.matrix,this.fabrics[w.id%10]||this.fabrics[0],w.seed,0); this.men.put(w.k, (w.x - cp.x) ** 2 + cp.y * cp.y + (w.z - cp.z) ** 2 > 8100, O.matrix, w.seed + w.s / 1.75, w.seed); if (w.id % 7 === 3 && w.age >= 16 && w.age < 72 && !w.sim) { const sr = Math.sin(w.r), cr = Math.cos(w.r), b = Math.abs(Math.sin(w.s * 4.2)) * 0.05; O.position.set(w.x + sr * 0.9 - cr * 0.45, 0.2 + b, w.z + cr * 0.9 + sr * 0.45); O.rotation.set(0, w.r, 0); O.scale.setScalar(1.05 + (w.id % 3) * 0.15); O.updateMatrix(); this.dogs.put(O.matrix, this.dogCols[w.id % 5], w.seed, 0); } }
    for(const p of this.visitors||[]){
      O.position.set(p.x,.2,p.z);O.rotation.set(0,p.r,0);O.scale.setScalar(1.12);O.updateMatrix();
      this.men.put(this.men.who(p.id,p.id%2?'f':'m',26),false,O.matrix,p.s/1.7,.5);
    }
    if (!far) this._play(h, cam);
    const E = ERA.on ? ERA.i : 3;   // V36: köhnə dövrlərdə avtobus, dron, helikopter, monorels və s. yoxdur
    this.street.update(dt, rdt, h, cam);
    if (E >= 2) this.x23.update(dt, rdt, h, cam);
    this.x24.update(dt, rdt, h, cam);
    if (E >= 2) this.x25.update(dt, rdt, h, cam);
    if (E >= 2) this.x26.update(dt, rdt, h, cam);
    this.x27.update(dt, rdt, h, cam);
    if (E >= 2) this.x28.update(dt, rdt, h, cam);
    this.x30.update(dt, rdt, h, cam);
    this.placards.begin();
    const ch = (this.w.protest || this.w.campaign) && !far && this.w.list?.find((b) => b.type === 'cityhall'), cols = this.w.protest ? this.signCols : this.flagCols;   // etiraz və ya seçki mitinqi
    if (ch) {                                   // bələdiyyənin qarşısında etiraz edən sakinlər
      const a = ch.rot * Math.PI / 2, R = ch.size * T * 0.5 + 7, t = U.uTime.value;
      for (let i = 0; i < 34; i++) { const row = i % 3, k = (i - row) / 3, ang = (k / 11 - 0.5) * 1.5, r = R + row * 1.6 + ((i * 37) % 7) * 0.12;
        const x = ch.cx + Math.sin(a + ang) * r, z = ch.cz + Math.cos(a + ang) * r; O.position.set(x, 0.2, z); O.rotation.set(0, Math.atan2(ch.cx - x, ch.cz - z), 0); O.scale.setScalar(1.2); O.updateMatrix();
        this.men.put(this.men.who(9000 + i, i % 2 ? 'f' : 'm', 20 + (i * 13) % 50), false, O.matrix, 0.02 + Math.sin(t * 2 + i) * 0.015, .5);
        if (i % 3 !== 2) { O.position.y = 0.2 + Math.max(0, Math.sin(t * 3 + i * 1.7)) * 0.35; O.updateMatrix(); this.placards.put(O.matrix, cols[i % 4], i, 0); } }
    }
    this.placards.end();
    this.canopy.end();this.men.end(); this.dogs.end();
    this._ambient(rdt, night, cam);
  }

  _ambient(dt, night, cam) {
    let i = 0; const show = night < 0.6; this.birds.visible = show; if (show) for (const f of this.flocks) { f.a += dt * 0.16; for (let k = 0; k < 12; k++) { const a = f.a - k * 0.035 * (k % 2 ? 1 : -1) - k * 0.02, r = f.r + (k % 2 ? k : -k) * 1.3; O.position.set(f.x + Math.cos(a) * r, f.y + Math.sin(this.time + k) * 1.5, f.z + Math.sin(a) * r); O.rotation.set(0, -a, Math.sin(this.time * 7 + k) * 0.3); O.scale.set(1.2, 1.2 + Math.sin(this.time * 9 + k) * 1.6, 1.2); O.updateMatrix(); this.birds.setMatrixAt(i++, O.matrix); } } this.birds.instanceMatrix.needsUpdate = true;
    this.boats.begin(); for (const b of this.boatL) { const nx = b.x + Math.sin(b.a) * 16, nz = b.z + Math.cos(b.a) * 16, t = ((nz / T) | 0) * N + ((nx / T) | 0); const ok = nx > 8 && nz > 8 && nx < 632 && nz < 632 && this.water[t] === '1' && !this.roads?.has(t); if (ok) { b.x += Math.sin(b.a) * b.v * dt; b.z += Math.cos(b.a) * b.v * dt; b.a += Math.sin(this.time * 0.1 + b.s * 9) * dt * 0.06; } else b.a += dt * 0.8; O.position.set(b.x, -1.5 + Math.sin(this.time * 1.3 + b.s * 9) * 0.12, b.z); O.rotation.set(Math.sin(this.time + b.s * 7) * 0.03, b.a, Math.sin(this.time * 1.1 + b.s * 5) * 0.06); O.scale.setScalar(1.5); O.updateMatrix(); this.boats.put(O.matrix, COL(0xffffff), b.s, 0); } this.boats.end();
    if (this.w.sky.storm && dt > 0 && this.smoke.list.length < 700) { const gx = this.w.goal?.x ?? cam.position.x, gz = this.w.goal?.z ?? cam.position.z, R = Math.min(260, cam.dist ?? 150); for (let k = 0; k < 4; k++) this.smoke.emit(gx + (Math.random() - 0.6) * R * 1.4, 1 + Math.random() * 14, gz + (Math.random() - 0.5) * R, 14 + Math.random() * 10, (Math.random() - 0.3) * 3, 4 + Math.random() * 4, 2.5, 0.35, 0.3, LEAF[(Math.random() * 4) | 0], 0.95, 1.5); }   // Xəzri: uçuşan yarpaqlar
    const wind = U.uWind.value; this.sm = (this.sm || 0) + dt; if (this.sm > 0.16) { this.sm = 0; for (const e of this.w.emitters) { if (this.smoke.list.length > 820) break; if (e.fire) { for (let k = 0; k < 7; k++) { const a = (Math.random() - 0.5) * e.r, b = (Math.random() - 0.5) * e.r; this.fx.emit(e.x + a, e.y * Math.random() * 0.9 + 0.5, e.z + b, wind * 0.6, 4 + Math.random() * 4, 0, 1.1, 8, 2, Math.random() < 0.6 ? FIRE1 : FIRE2, 0.8); } this.smoke.emit(e.x, e.y, e.z, wind * 1.6, 6, 0.4, 4, 4, 16, COL(0x35322f), 0.55); } else if (Math.random() < (e.s > 2 ? 0.55 : 0.4)) this.smoke.emit(e.x, e.y, e.z, wind * 1.5, 2.2 + e.s, 0.5, 5 + e.s, e.s * 2.2, e.s * 7, e.steam ? STEAM : SMOKE, e.steam ? 0.34 : 0.3); } }
    for (let k = this.shells.length - 1; k >= 0; k--) { const s = this.shells[k]; s.t -= dt; if (s.t <= 0) { this.shells.splice(k, 1); const c = COL(SHIRTS[(Math.random() * 5) | 0]); for (let j = 0; j < 46; j++) { const a = Math.random() * 6.28, b = Math.acos(2 * Math.random() - 1), v = 16 + Math.random() * 5; this.fx.emit(s.x, s.y, s.z, Math.sin(b) * Math.cos(a) * v, Math.cos(b) * v, Math.sin(b) * Math.sin(a) * v, 1.7, 2.6, 0.8, c, 1, 8); } this.w.onBoom?.(); } }
    this.smoke.mat.uniforms.uH.value = this.fx.mat.uniforms.uH.value = this.w.h * 1.4; this.smoke.update(dt); this.fx.update(dt);
  }

  dust(x, z, s) { for (let i = 0; i < 22 * s; i++) { const a = Math.random() * 6.28; this.smoke.emit(x + Math.cos(a) * s * 4, 0.6, z + Math.sin(a) * s * 4, Math.cos(a) * 5, 1.5 + Math.random() * 2, Math.sin(a) * 5, 1.3, 2.5, 7, DUST, 0.5); } }
  fireworks(x, z, n = 16) { for (let i = 0; i < n; i++) this.shells.push({ x: x + (Math.random() - 0.5) * 120, y: 70 + Math.random() * 50, z: z + (Math.random() - 0.5) * 120, t: i * 0.33 + Math.random() * 0.2 }); }
}
