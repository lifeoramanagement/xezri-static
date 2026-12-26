// Küçə həyatı (V22): velosipedçilər, toy karvanı, zibil maşını, küçə satıcıları, turist qrupları, balıqçılar, cütlüklər,
// çərpələng uçuran uşaqlar, çuxurlu yollar və təmir briqadaları. Life sinfinin içindən çağırılır.
import * as THREE from 'three';
import { Geo, FX, T, U, instanced } from './geo.js';
import { gapTo } from './life.js';

const N = 64, O = new THREE.Object3D(), V = new THREE.Vector3();
const SHIRT = [0xe2574c, 0x2d8fb5, 0xf2b233, 0x3fa66b, 0x9b6bd3, 0xf4f1ea, 0x34495e, 0xe2578f].map((c) => new THREE.Color(c));
const LANDMARK = new Set(['fortress', 'museum', 'opera', 'landmark', 'cityhall', 'oceanarium', 'observatory', 'wheel', 'lighthouse', 'novruz', 'bazaar']);

// Dünya materialı ilə (qar, yağış, gecə eyni görünsün); rəng yalnız FX.PAINT hissələrə tətbiq olunur (iTint)
let MAT = null, DEPTH = null;
function fleet(scene, geo, _mat, cap, shadow = true) {
  const m = instanced(geo, MAT, cap, DEPTH); m.count = 0; m.castShadow = shadow; m.instanceMatrix.setUsage(THREE.DynamicDrawUsage); m.n = 0; scene.add(m); return m;
}
const WHITE = new THREE.Color(1, 1, 1);
const put = (m, matrix, col) => { if (m.n >= m.count0) return; m.setMatrixAt(m.n, matrix); const c = col || WHITE; m.geometry.attributes.iTint.setXYZ(m.n, c.r, c.g, c.b); m.n++; };
const begin = (m) => { m.n = 0; m.count0 = m.instanceMatrix.count; };
const end = (m) => { m.count = m.n; m.instanceMatrix.needsUpdate = true; m.geometry.attributes.iTint.needsUpdate = true; };
const geom = (build) => { const g = new Geo(); build(g); return g.build(); };

export class Street {
  constructor(life, scene) {
    MAT = life.w.mat; DEPTH = life.w.depth; this.L = life; this.bikes = []; this.spawn = 0; this.convoy = null; this.wedT = 30; this.garT = 5; this.honkT = 0; this.coast = [];
    const std = (o = {}) => new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.7, metalness: 0.1, ...o });
    const W = 0xffffff;
    // velosipedçi: təkərlər, çərçivə, sükan, sürücünün gövdəsi (köynək rəngi instanceColor ilə)
    const wheel = (g, z) => { g.ring(0, 0.34, z, 0.32, 0.025, 0x1c1d1f, 16, 0, true); };
    this.bike = fleet(scene, geom((g) => { g.axis = 0; for (const z of [-0.52, 0.52]) g.add(new THREE.TorusGeometry(0.32, 0.03, 6, 18).rotateY(Math.PI / 2).translate(0, 0.34, z).toNonIndexed(), 0x1c1d1f); g.beam(0, 0.34, -0.52, 0, 0.62, 0.05, 0.03, 0x8f9aa2, FX.METAL); g.beam(0, 0.62, 0.05, 0, 0.34, 0.52, 0.03, 0x8f9aa2, FX.METAL); g.beam(0, 0.62, 0.05, 0, 0.92, 0.42, 0.025, 0x8f9aa2, FX.METAL); g.box(0, 0.92, 0.42, 0.5, 0.03, 0.04, 0x222326); g.box(0, 0.66, -0.12, 0.16, 0.05, 0.24, 0x222326);
      g.box(0, 0.72, -0.08, 0.3, 0.55, 0.22, W, FX.PAINT); g.ball(0, 1.42, 0.02, 0.12, 0.14, 0.12, 0xe0b48c, 1); g.box(0, 1.08, 0.02, 0.32, 0.5, 0.22, W, FX.PAINT); for (const x of [-0.1, 0.1]) g.beam(x, 0.72, -0.05, x, 0.42, 0.12, 0.06, 0x2c3440); for (const x of [-0.17, 0.17]) g.beam(x, 1.25, 0.06, x * 1.4, 0.95, 0.4, 0.045, W, FX.PAINT); }), std(), 30);
    // toy lentləri: kapotda çəhrayı, damda ağ
    this.ribbon = fleet(scene, new THREE.BoxGeometry(0.9, 0.05, 1.3), new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.6 }), 24, false);
    // satıcı arabaları: dondurma (yay) və isti çay / şabalıd (qış)
    this.cart = fleet(scene, geom((g) => { g.box(0, 0.35, 0, 1.4, 0.75, 0.8, W, FX.PAINT); g.box(0, 1.1, 0, 1.45, 0.06, 0.85, 0xe8e6df); for (const x of [-0.5, 0.5]) g.add(new THREE.TorusGeometry(0.2, 0.04, 6, 12).rotateY(Math.PI / 2).translate(x, 0.2, 0.42).toNonIndexed(), 0x2a2b2e); g.cyl(0, 1.1, 0, 0.03, 0.03, 1.2, 0x8f9aa2, 6, FX.METAL); g.cone(0, 2.3, 0, 1.05, 0.35, W, 10, FX.PAINT, 0.05); }), std(), 14);
    this.rod = fleet(scene, geom((g) => { g.beam(0.18, 1.0, 0.2, 0.18, 2.9, 2.7, 0.025, 0x6b4f35); g.box(0.4, 0.12, -0.2, 0.36, 0.22, 0.26, 0x3c5f7a); }), std(), 12);
    this.flag = fleet(scene, geom((g) => { g.cyl(0.25, 1.0, 0.1, 0.02, 0.02, 1.8, 0x8f9aa2, 6, FX.METAL); g.box(0.25, 2.55, 0.32, 0.03, 0.34, 0.45, W, FX.PAINT); }), std(), 10);
    this.kite = fleet(scene, geom((g) => { g._tri([0, 0.75, 0], [0.45, 0, 0], [0, -0.85, 0], W)._tri([0, 0.75, 0], [0, -0.85, 0], [0.45, 0, 0], W)._tri([0, 0.75, 0], [0, -0.85, 0], [-0.45, 0, 0], W)._tri([0, 0.75, 0], [-0.45, 0, 0], [0, -0.85, 0], W); g.beam(0, -0.85, 0, 0, -2.1, 0, 0.02, 0xe9543f); }), new THREE.MeshStandardMaterial({ vertexColors: true, side: THREE.DoubleSide, roughness: 0.8 }), 16, false);
    this.str = new THREE.LineSegments(new THREE.BufferGeometry().setAttribute('position', new THREE.BufferAttribute(new Float32Array(16 * 6), 3).setUsage(THREE.DynamicDrawUsage)), new THREE.LineBasicMaterial({ color: 0xf2f2ee, transparent: true, opacity: 0.7 })); this.str.frustumCulled = false; scene.add(this.str);
    this.bag = fleet(scene, geom((g) => { g.ball(0, 0.3, 0, 0.32, 0.3, 0.3, 0x1d1f22, 1); g.ball(0.45, 0.25, 0.15, 0.27, 0.25, 0.25, 0x2a2c30, 1); g.ball(0.2, 0.22, 0.45, 0.24, 0.22, 0.24, 0x3a3326, 1); }), std({ roughness: 0.45 }), 60);
    const hole = new THREE.CircleGeometry(0.55, 10).rotateX(-Math.PI / 2); this.hole = new THREE.InstancedMesh(hole, new THREE.MeshStandardMaterial({ color: 0x232426, roughness: 0.95, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 }), 360); this.hole.count = 0; this.hole.frustumCulled = false; this.hole.receiveShadow = true; scene.add(this.hole);
    this.cone = fleet(scene, geom((g) => { g.box(0, 0, 0, 0.42, 0.04, 0.42, 0x222326); g.cone(0, 0.04, 0, 0.17, 0.62, 0xff6a1a, 8, 0, 0.03); g.cyl(0, 0.3, 0, 0.115, 0.1, 0.1, 0xf4f4f2, 8); }), std(), 160, false);
  }

  /** Su kənarındakı quru kafellər: balıqçılar üçün (şəbəkə dəyişəndə) */
  setCoast(water, roads) {
    const out = [], D = [[1, 0], [-1, 0], [0, 1], [0, -1]];
    for (let z = 1; z < N - 1; z++) for (let x = 1; x < N - 1; x++) { const t = z * N + x; if (water[t] === '1' || roads.has(t)) continue; for (const [dx, dz] of D) if (water[(z + dz) * N + x + dx] === '1') { out.push({ t, x: x * T + 5 + dx * 3.9, z: z * T + 5 + dz * 3.9, r: Math.atan2(dx, dz) }); break; } }
    for (let i = out.length - 1; i > 0; i--) { const j = (i * 7919 + 13) % (i + 1); [out[i], out[j]] = [out[j], out[i]]; }
    this.coast = out.slice(0, 60);
  }

  _lane(q, w) { return this.L.roads.get(q) === 'avenue' ? w + 0.85 : w; }

  _spawnBike() {
    const L = this.L, R = [...L.roads.keys()]; if (R.length < 6) return; const a = R[(Math.random() * R.length) | 0], b = R[(Math.random() * R.length) | 0], p = L.route(a, b); if (!p || p.length < 5) return;
    const c = L.curve(p.length > 18 ? p.slice(0, 18) : p, (q) => this._lane(q, 2.85)); const id = 30000 + ((Math.random() * 9000) | 0);
    this.bikes.push({ id, path: p, c, s: 0, i: 0, v: 0, vmax: 4.6 + Math.random() * 1.6, col: SHIRT[id % SHIRT.length], long: 1.6, hw: 0.12, name: null, why: 'velosiped sürür' });
  }

  update(dt, rdt, h, cam) {
    const L = this.L, W = L.w; if (!L.roads) return; const list = W.list || [], night = U.uNight.value, far = cam.dist > 420, gx = W.goal?.x ?? cam.position.x, gz = W.goal?.z ?? cam.position.z, near = (x, z, r) => Math.abs(x - gx) < r && Math.abs(z - gz) < r, t = U.uTime.value, day = h > 7.5 && h < 19.5 && W.sky.wx.rain < 0.2;
    const cnt = (ty) => list.reduce((n, b) => n + (b.type === ty ? 1 : 0), 0), O2 = { x: 0, z: 0, r: 0, t: 0 };
    // --- velosipedçilər
    const bs = cnt('bikeshare'), lanes = (W.v25?.bikes || []).length, want = (bs ? Math.min(24, (4 + bs * 4) * (L.target(h) || 0.3)) : 0) + (lanes ? Math.min(14, 3 + lanes / 4) * (L.target(h) || 0.3) : 0), riders = this.bikes.filter((b) => !b.k).length;
    if (dt > 0 && (this.spawn += dt) > 1.2) { this.spawn = 0; if (riders < want && W.sky.wx.rain < 0.3) this._spawnBike(); }
    begin(this.bike);
    for (let i = this.bikes.length - 1; i >= 0; i--) {
      const b = this.bikes[i]; L.pos(b, O2); b.x = O2.x; b.z = O2.z; let vt = b.vmax;
      for (const c of L.cars) { if (c.x === undefined || c.r === undefined || Math.abs(c.x - b.x) > 14 || Math.abs(c.z - b.z) > 14) continue; let hd = Math.abs(c.r - O2.r) % 6.2832; if (hd > 3.1416) hd = 6.2832 - hd; if (hd < 0.6) continue; const d = gapTo(b, c, 3 + b.v * 0.8); if (d < 6) vt = Math.min(vt, Math.max(0, (d - 0.6) * 2)); }   // maşının qabağına çıxmır
      vt *= L._cross(b);
      b.v += (vt - b.v) * Math.min(1, dt * 3); b.s += b.v * dt; if (b.s >= b.c.total - 0.3 || (b.age = (b.age || 0) + dt) > 200) { this.bikes.splice(i, 1); continue; }
      let d = O2.r - (b.r ?? O2.r); d = Math.atan2(Math.sin(d), Math.cos(d)); b.r = (b.r ?? O2.r) + d * Math.min(1, rdt * 8);
      if (far || !near(b.x, b.z, 300)) continue; O.position.set(b.x, 0.08, b.z); O.rotation.set(0, b.r, Math.sin(b.s * 2.2) * 0.03); O.scale.setScalar(1.1); O.updateMatrix(); if (b.k === 'cour') L.x25?.cour(O.matrix); else put(this.bike, O.matrix, b.col);
    }
    end(this.bike);
    // --- toy karvanı: şadlıq sarayından həftəsonu
    const wed = list.find((b) => b.type === 'wedding'), dow = (W.st22?.day ?? 0) % 7;
    if (dt > 0 && wed && dow >= 5 && h > 11 && h < 21 && !this.convoy && (this.wedT -= dt) <= 0) { this.wedT = 140 + Math.random() * 80; const s = L.access(wed.id), pool = list.filter((b) => b !== wed && ['park', 'bigpark', 'boulevard', 'cityhall', 'restaurant', 'hotel', 'apartment', 'house', 'villa'].includes(b.type)); for (let k = 0; k < 8 && s !== null && pool.length; k++) { const e = L.access(pool[(Math.random() * pool.length) | 0].id); const path = e !== null && e !== s ? L.route(s, e) : null; if (path && path.length > 5) { this.convoy = { path, left: 4, t: 0 }; break; } } }
    if (this.convoy && dt > 0 && (this.convoy.t -= dt) <= 0) {   // karvan maşınları yolda boş yer tapıb bir-bir çıxır
      const C = this.convoy, c = L.curve(C.path, (q) => (L.roads.get(q) === 'avenue' ? 2.5 : 1.55)), tmp = { c, s: 0, i: 0 }; let s0 = -1;
      for (let s = 0; s < Math.min(60, c.total - 20); s += 2) { tmp.s = s; L.pos(tmp, O2); if (!L.cars.some((q) => q.x !== undefined && Math.abs(q.x - O2.x) < 5.5 && Math.abs(q.z - O2.z) < 5.5)) { s0 = s; break; } }
      if (s0 >= 0) { const k = 4 - C.left; L.cars.push({ name: null, why: 'Toy karvanı', kind: k === 0 ? 'suv' : 'sedan', path: C.path, c, s: s0, i: 0, v: 0, vmax: 8.5, col: new THREE.Color(k % 2 ? 0x15171a : 0xf4f4f2), seed: 0.5, long: 6, wed: true }); C.left--; C.t = 2.4; if (!C.left) this.convoy = null; } else { C.t = 0.5; if ((C.tries = (C.tries || 0) + 1) > 140) this.convoy = null; }
    }
    begin(this.ribbon); let wn = 1e9;
    for (const c of L.cars) { if (!c.wed || c.x === undefined || far || !near(c.x, c.z, 260)) continue; wn = Math.min(wn, Math.hypot(c.x - gx, c.z - gz)); const sr = Math.sin(c.r), cr = Math.cos(c.r);
      O.position.set(c.x + sr * 1.45, 0.98, c.z + cr * 1.45); O.rotation.set(-0.12, c.r, 0); O.scale.set(1, 1, 1); O.updateMatrix(); put(this.ribbon, O.matrix, new THREE.Color(0xf7a8c4));
      O.position.set(c.x - sr * 0.3, 1.55, c.z - cr * 0.3); O.rotation.set(0, c.r + 0.6, 0); O.scale.set(0.6, 1, 0.5); O.updateMatrix(); put(this.ribbon, O.matrix, new THREE.Color(0xffffff)); }
    end(this.ribbon); if (dt > 0 && wn < 160 && (this.honkT -= rdt) <= 0) { this.honkT = 2.5 + Math.random() * 3; W.onHonk?.(wn); }
    // --- zibil maşını: səhərlər, poliqon və ya təkrar emal zavodundan
    const dump = list.filter((b) => b.type === 'landfill' || b.type === 'recycling');
    if (dt > 0 && dump.length && h > 6 && h < 11 && (this.garT -= dt) <= 0) { this.garT = 25 + Math.random() * 25; if (L.cars.filter((c) => c.kind === 'garbage').length < Math.min(3, 1 + dump.length)) { const homes = list.filter((b) => W.catalog.buildings[b.type]?.cat === 'housing'); const f = dump[(Math.random() * dump.length) | 0], to = homes[(Math.random() * homes.length) | 0], s = L.access(f.id), e = to && L.access(to.id); const path = s !== null && e !== null && e !== undefined && s !== e ? L.route(s, e) : null;
      if (path && path.length > 4) { const c = L.curve(path, (q) => (L.roads.get(q) === 'avenue' ? 2.5 : 1.55)), halts = []; for (let x = 30; x < c.total - 10; x += 32 + Math.random() * 12) halts.push(x); L.cars.push({ name: null, why: 'Zibil maşını məhəllələri gəzir', kind: 'garbage', path, c, s: 0, i: 0, v: 0, vmax: 7, col: new THREE.Color(0xffffff), seed: 0.4, long: 8.5, halts }); } } }
    // --- dolub-daşan zibil qutuları
    begin(this.bag); if (W.trash && !far) for (const p of W.props?.list || []) { if (p[0] !== 'trash' || !near(p[1], p[2], 240)) continue; O.position.set(p[1] + Math.cos(p[3]) * 0.6, 0.2, p[2] - Math.sin(p[3]) * 0.6); O.rotation.set(0, p[3], 0); O.scale.setScalar(0.9 + ((p[1] * 7 + p[2]) % 3) * 0.15); O.updateMatrix(); put(this.bag, O.matrix); } end(this.bag);
    // --- satıcı arabaları, çərpələng, turistlər, balıqçılar
    begin(this.cart); begin(this.kite); begin(this.flag); begin(this.rod); const sp = this.str.geometry.attributes.position.array; let ns = 0;
    const season = W.sky.season, warm = season === 1 || season === 2, windy = U.uWind.value > 1.7 && W.sky.wx.rain < 0.2, wa = t * 0.12;
    if (!far) for (const b of list) {
      if ((b.type === 'park' || b.type === 'bigpark' || b.type === 'boulevard') && near(b.cx, b.cz, 260)) {
        const r0 = L._ring(b), spot = (rs) => { for (const r of rs) if (r > 1.5) { const p = this._freeAround(b, r); if (p) return p; } return null; };
        if (day || (h > 7 && h < 22)) { const p = spot(r0 ? [r0 + 1.6, r0 + 2.6, r0 - 1.7] : [3, 4.5, 6, 2.2, 7.5]); if (p) { O.position.set(p[0], 0.2, p[1]); O.rotation.set(0, p[2], 0); O.scale.setScalar(1); O.updateMatrix(); put(this.cart, O.matrix, new THREE.Color(warm ? 0xf6c7d8 : 0xb5523a));
          if (!warm && Math.random() < 0.06) L.smoke.emit(p[0], 1.4, p[1], U.uWind.value * 0.6, 1.2, 0, 2.5, 0.4, 1.6, new THREE.Color(0xf2f2f0), 0.35);   // isti çay buxarı
          V.set(Math.cos(p[2]) * 1.1, 0, -Math.sin(p[2]) * 1.1); O.position.set(p[0] + V.x, 0.2, p[1] + V.z); O.rotation.set(0, p[2] + Math.PI, 0); O.scale.setScalar(1.2); O.updateMatrix(); L.men.put(L.men.who(8000 + b.id, b.id % 2 ? 'f' : 'm', 40), false, O.matrix, 0.01, 0.5); } }
        if (windy && day && ns < 15) for (let k = 0; k < (b.type === 'bigpark' ? 2 : 1); k++) { const q = spot([5.5 + k * 2, 4 + k * 2, 7 + k, 3]); if (!q) break; const x = q[0], z = q[1];
          O.position.set(x, 0.2, z); O.rotation.set(0, 1.5708 + Math.sin(t * 0.7 + k) * 0.2, 0); O.scale.setScalar(1.1); O.updateMatrix(); L.men.put(L.men.who(8500 + b.id * 3 + k, k % 2 ? 'f' : 'm', 9), false, O.matrix, 0.01, 0.5);
          const kx = x + 11 + Math.sin(t * 0.9 + k) * 2.2, ky = 13 + Math.sin(t * 1.3 + k * 2) * 2.5, kz = z + Math.cos(t * 0.7 + k) * 3; O.position.set(kx, ky, kz); O.rotation.set(Math.sin(t * 2 + k) * 0.25, -1.2, Math.sin(t * 1.7 + k) * 0.3); O.scale.setScalar(1.4); O.updateMatrix(); put(this.kite, O.matrix, SHIRT[(b.id + k) % SHIRT.length]);
          sp.set([x + 0.3, 1.3, z, kx, ky - 0.9, kz], ns * 6); ns++; }
      }
      if (LANDMARK.has(b.type) && day && near(b.cx, b.cz, 260)) {   // turist qrupu: bələdçi bayraqla qabaqda, qrup binaya baxır
        const n = Math.min(12, 4 + Math.floor((W.st22?.stats?.tourists || 0) / 40)), a = L.access(b.id); if (a === null) continue; let dx = (a % N) * T + 5 - b.cx, dz = ((a / N) | 0) * T + 5 - b.cz; const l = Math.hypot(dx, dz) || 1; dx /= l; dz /= l;
        const R = b.size * T / 2 - 1.6, cx = b.cx + dx * R, cz = b.cz + dz * R, face = Math.atan2(-dx, -dz);
        for (let i = 0; i < n; i++) { const o = (i - (n - 1) / 2) * 0.75, back = 0.6 + (i % 2) * 0.7; O.position.set(cx - dz * o + dx * back, 0.2, cz + dx * o + dz * back); O.rotation.set(0, face + Math.sin(t * 0.3 + i) * 0.25, 0); O.scale.setScalar(1.18); O.updateMatrix(); L.men.put(L.men.who(9100 + b.id * 13 + i, i % 2 ? 'f' : 'm', 24 + (i * 11) % 45), false, O.matrix, 0.01, 0.5); }
        O.position.set(cx - dx * 1.1, 0.2, cz - dz * 1.1); O.rotation.set(0, face + Math.PI, 0); O.scale.setScalar(1.2); O.updateMatrix(); L.men.put(L.men.who(9000 + b.id, 'f', 32), false, O.matrix, 0.01, 0.5); put(this.flag, O.matrix, new THREE.Color(0xf2b233));
      }
    }
    // balıqçılar sahildə
    if (!far && h > 5.5 && h < 20 && W.sky.wx.rain < 0.3) { let k = 0; for (const p of this.coast) { if (k >= 10 || !near(p.x, p.z, 260) || W.occ?.get(p.t)) continue; k++; O.position.set(p.x, 0.2, p.z); O.rotation.set(0, p.r, 0); O.scale.setScalar(1.2); O.updateMatrix(); L.men.put(L.men.who(9500 + p.t, p.t % 5 ? 'm' : 'f', 35 + p.t % 30), false, O.matrix, 0.01, 0.5); O.scale.setScalar(1); O.updateMatrix(); put(this.rod, O.matrix); } }
    end(this.cart); end(this.kite); end(this.flag); end(this.rod); this.str.geometry.setDrawRange(0, ns * 2); this.str.geometry.attributes.position.needsUpdate = true;
    // axşam cütlükləri: bəzi piyadaların yanında ikinci adam gəzir
    if (!far && h > 17.5 && h < 22.5) for (const w of L.walkers) { if (w.id % 5 !== 1 || w.age < 18 || w.x === undefined || !near(w.x, w.z, 200)) continue; const sr = Math.sin(w.r), cr = Math.cos(w.r); O.position.set(w.x - cr * 0.62, 0.2, w.z + sr * 0.62); O.rotation.set(0, w.r, 0); O.scale.setScalar(1.2); O.updateMatrix(); L.men.put(L.men.who(w.id + 40000, w.sex === 'f' ? 'm' : 'f', w.age), false, O.matrix, w.seed + 0.5 + w.s / 1.75, w.seed); }
    // --- çuxurlar və təmir briqadaları
    const rr = W.roads22; let nh = 0; begin(this.cone);
    if (rr && !far) {
      for (const tile of rr.worn) { const cx = (tile % N) * T + 5, cz = ((tile / N) | 0) * T + 5; if (!near(cx, cz, 300)) continue; for (let k = 0; k < 3 && nh < 360; k++) { const hsh = (tile * 31 + k * 17) % 97 / 97, u = (hsh - 0.5) * 7, v = (k - 1) * 1.6 + ((tile * 7 + k) % 5 - 2) * 0.2, ax = L.adj.get(tile)?.[0]?.[1] ?? 0; O.position.set(cx + (ax % 2 ? u : v), 0.092, cz + (ax % 2 ? v : u)); O.rotation.set(0, hsh * 6, 0); O.scale.set(0.7 + hsh * 0.8, 1, 0.5 + (1 - hsh) * 0.6); O.updateMatrix(); this.hole.setMatrixAt(nh++, O.matrix); } }
      for (const tile of rr.fix) { const cx = (tile % N) * T + 5, cz = ((tile / N) | 0) * T + 5; if (!near(cx, cz, 300)) continue; const ax = (L.adj.get(tile)?.[0]?.[1] ?? 0) % 2;
        for (let k = -3; k <= 3; k++) { O.position.set(cx + (ax ? k * 1.3 : 2.9), 0.08, cz + (ax ? 2.9 : k * 1.3)); O.rotation.set(0, 0, 0); O.scale.setScalar(1); O.updateMatrix(); put(this.cone, O.matrix); }
        for (let k = 0; k < 2; k++) { O.position.set(cx + (ax ? (k ? 1.2 : -1.6) : 1.6), 0.15, cz + (ax ? 1.6 : (k ? 1.2 : -1.6))); O.rotation.set(0, t * 0.4 + k * 2, 0); O.scale.setScalar(1.2); O.updateMatrix(); L.men.put(L.men.who(9800 + tile * 2 + k, 'm', 38), false, O.matrix, Math.sin(t * 3 + k) * 0.05, 0.5); } }
    }
    this.hole.count = nh; this.hole.instanceMatrix.needsUpdate = true; end(this.cone);
  }

  /** Parkın içində kiçik araba üçün boş yer (modelin tutduğu xanalara toxunmadan) */
  _freeAround(b, r) {
    const md = this.L.w.models?.(b), o = md?.occ; if (!o) return null; const a0 = b.rot * Math.PI / 2, cs = Math.cos(a0), sn = Math.sin(a0);
    for (let k = 0; k < 16; k++) { const a = b.id * 0.7 + k * 0.39, lx = Math.cos(a) * r, lz = Math.sin(a) * r; let ok = true;
      for (const [u, v] of [[0, 0], [0.8, 0.5], [-0.8, 0.5], [0.8, -0.5], [-0.8, -0.5], [1.4, 0]]) { const x = Math.floor(lx + u + o.h), z = Math.floor(lz + v + o.h); if (x < 0 || z < 0 || x >= o.n || z >= o.n || o.g[z * o.n + x]) { ok = false; break; } }
      if (ok) return [b.cx + lx * cs + lz * sn, b.cz - lx * sn + lz * cs, a]; }
    return null;
  }
}
