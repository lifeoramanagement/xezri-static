// Şəhər həyatı (V27): planetarinin ulduz şousu, akvariumda balıqlar, abidələrin fiqurları, yaxta regatası, sığırçın sürüləri.
// Böyümə filmi və sürücü kamerası main.js / world.js-dədir. Life sinfinin içindən çağırılır.
import * as THREE from 'three';
import { Geo, FX, T, U, instanced } from './geo.js';

const O = new THREE.Object3D(), WHITE = new THREE.Color(1, 1, 1), BRONZE = 0x6f5a3a;
const FISH = [0xff8a1a, 0xffd23f, 0x3ab0ff, 0xff4a7a, 0xf4f4f2, 0x6ad16a].map((c) => new THREE.Color(c));
const SAIL = [0xd8343f, 0x2f8fd8, 0xffd23f, 0x3aa35a, 0xf4f4f2, 0xff8ad8, 0x8a5ad8, 0xff8a1a, 0x1e1f22, 0x34e0ff].map((c) => new THREE.Color(c));
const geom = (build) => { const g = new Geo(); build(g); return g.build(); };
const begin = (m) => { m.n = 0; }, end = (m) => { m.count = m.n; m.instanceMatrix.needsUpdate = true; m.geometry.attributes.iTint.needsUpdate = true; };
const put = (m, matrix, col) => { if (m.n >= m.instanceMatrix.count) return; m.setMatrixAt(m.n, matrix); const c = col || WHITE; m.geometry.attributes.iTint.setXYZ(m.n, c.r, c.g, c.b); m.n++; };
const toWorld = (b, x, z) => { const a = b.rot * Math.PI / 2, cs = Math.cos(a), sn = Math.sin(a); return [b.cx + x * cs + z * sn, b.cz - x * sn + z * cs]; };
const set = (x, y, z, ry = 0, s = 1) => { O.position.set(x, y, z); O.rotation.set(0, ry, 0); O.scale.setScalar(s); O.updateMatrix(); return O.matrix; };

export class City27 {
  constructor(life, scene) {
    this.L = life; const MAT = life.w.mat, DEPTH = life.w.depth;
    const fleet = (geo, cap = 16, shadow = true) => { const m = instanced(geo, MAT, cap, DEPTH); m.count = 0; m.castShadow = shadow; m.instanceMatrix.setUsage(THREE.DynamicDrawUsage); m.n = 0; scene.add(m); return m; };
    // planetari gümbəzinə düşən ulduzlar (gecə)
    this.stars = fleet(geom((g) => { let s = 7; const rnd = () => ((s = (s * 16807) % 2147483647) / 2147483647); for (let i = 0; i < 140; i++) { const a = rnd() * 6.283, e = Math.acos(rnd() * 0.85 + 0.1), r = 7.06, x = Math.cos(a) * Math.sin(e) * r, y = Math.cos(e) * r, z = Math.sin(a) * Math.sin(e) * r, k = 0.05 + rnd() * 0.07; g.box(x, y, z, k, k, k, [0xffffff, 0xcfe3ff, 0xfff0c8][i % 3], FX.GLOW); } }), 8, false);
    // akvarium balıqları və köpəkbalığı
    this.fish = fleet(geom((g) => { g.ball(0, 0, 0, 0.12, 0.16, 0.3, 0xffffff, 1, FX.PAINT); g.cone(0, 0, -0.32, 0.13, 0.2, 0xffffff, 4, FX.PAINT, 0, 0); }), 120, false);
    this.shark = fleet(geom((g) => { g.ball(0, 0, 0, 0.32, 0.36, 1.1, 0x7d8a94, 1, FX.METAL); g.cone(0, 0.35, 0.1, 0.05, 0.45, 0x6d7a84, 4, FX.METAL); g.cone(0, 0, -1.15, 0.3, 0.45, 0x6d7a84, 4, FX.METAL); }), 8, false);
    // abidələr: üç postament və beş fiqur (hamısı bürünc)
    this.peds = [
      fleet(geom((g) => { g.box(0, 0.2, 0, 1.6, 1.6, 1.6, 0x8f8a82); g.box(0, 1.8, 0, 1.8, 0.2, 1.8, 0x7f7a72); })),
      fleet(geom((g) => { g.box(0, 0.2, 0, 2.4, 0.3, 2.4, 0xe8e4dc); g.box(0, 0.5, 0, 2.0, 0.3, 2.0, 0xf2efe8); g.box(0, 0.8, 0, 1.5, 1.2, 1.5, 0xf6f3ee); g.box(0, 2.0, 0, 1.7, 0.15, 1.7, 0xe8e4dc); })),
      fleet(geom((g) => { g.box(0, 0.2, 0, 1.7, 1.8, 1.7, 0x3a3f44, FX.METAL); g.box(0, 0.9, 0.86, 1.1, 0.6, 0.03, 0xd8b04a, FX.METAL); g.box(0, 2.0, 0, 1.9, 0.12, 1.9, 0x2a2d30, FX.METAL); })),
      fleet(geom((g) => { g.box(0, 0.2, 0, 1.8, 1.8, 1.8, 0xf2efe8); g.box(0, 0.9, 0.91, 1.2, 0.7, 0.03, 0xf0c040, FX.METAL); g.box(0, 2.0, 0, 2.0, 0.15, 2.0, 0xd8b04a, FX.METAL); g.box(0, 0.1, 0, 2.2, 0.15, 2.2, 0xd8b04a, FX.METAL); })),
    ];
    this.pedH = [2.0, 2.15, 2.12, 2.15];
    this.figs = [
      fleet(geom((g) => { g.ball(0, 1.25, 0, 0.32, 0.38, 0.85, BRONZE, 1, FX.METAL); for (const [x, z] of [[-0.18, 0.55], [0.18, 0.5], [-0.18, -0.55], [0.18, -0.5]]) g.beam(x, 1.1, z, x, 0, z + (z > 0 ? 0.15 : 0), 0.1, BRONZE, FX.METAL); g.beam(0, 1.4, 0.7, 0, 2.05, 1.05, 0.2, BRONZE, FX.METAL); g.ball(0, 2.1, 1.2, 0.14, 0.16, 0.3, BRONZE, 1, FX.METAL); g.beam(0, 1.2, -0.8, 0, 0.6, -1.05, 0.06, BRONZE, FX.METAL); g.box(0, 1.55, 0, 0.4, 0.75, 0.3, BRONZE, FX.METAL); g.ball(0, 2.15, 0, 0.14, 0.16, 0.14, BRONZE, 1, FX.METAL); g.beam(0.2, 1.8, 0, 0.45, 2.5, 0.25, 0.05, BRONZE, FX.METAL); })),
      fleet(geom((g) => { g.box(0, 0, 0, 0.9, 0.45, 0.6, BRONZE, FX.METAL); g.box(0, 0.45, -0.1, 0.38, 0.6, 0.28, BRONZE, FX.METAL); g.ball(0, 1.22, -0.08, 0.14, 0.17, 0.15, BRONZE, 1, FX.METAL); g.box(0, 0.46, 0.25, 0.36, 0.14, 0.4, BRONZE, FX.METAL); g.box(0, 0.9, 0.2, 0.36, 0.04, 0.26, BRONZE, FX.METAL); for (const s of [-1, 1]) g.beam(s * 0.2, 1.0, -0.05, s * 0.14, 0.92, 0.2, 0.06, BRONZE, FX.METAL); })),
      fleet(geom((g) => { g.beam(0, 0, 0, 0, 1.4, 0, 0.12, BRONZE, FX.METAL); for (const [x, y, z, r] of [[0.1, 1.5, 0, 0], [-0.5, 2.2, 0.3, 0.6], [0.4, 2.8, -0.2, -0.4]]) { g.beam(0, Math.min(y - 0.2, 1.4), 0, x, y, z, 0.04, BRONZE, FX.METAL); g.ball(x, y, z, 0.12, 0.1, 0.22, BRONZE, 1, FX.METAL); g.box(x, y + 0.04, z, 0.9, 0.03, 0.2, BRONZE, FX.METAL); } })),
      fleet(geom((g) => { g.ring(0, 1.5, 0, 1.3, 0.16, BRONZE, 30, FX.METAL, true); g.ring(0, 1.5, 0, 0.85, 0.1, 0xd8b04a, 26, FX.METAL, true); g.box(0, 0, 0, 0.5, 0.25, 0.5, BRONZE, FX.METAL); })),
      fleet(geom((g) => { for (const [a, b] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) g.beam(a * 0.55, 0, b * 0.55, a * 0.12, 3.0, b * 0.12, 0.06, BRONZE, FX.METAL); for (let y = 0.6; y < 2.8; y += 0.6) { const w = 0.55 - (y / 3) * 0.43; g.box(0, y, 0, w * 2, 0.05, w * 2, BRONZE, FX.METAL); } g.box(0, 3.0, 0, 0.3, 0.2, 0.3, BRONZE, FX.METAL); g.beam(0.9, 0.2, 0, 0.9, 0.7, 0, 0.18, BRONZE, FX.METAL); g.beam(0.9, 0.75, 0, 0.3, 1.0, 0, 0.06, BRONZE, FX.METAL); })),
      fleet(geom((g) => { const G = 0xe0b040; g.ball(0, 0.75, 0, 0.35, 0.38, 0.85, G, 1, FX.METAL); for (const [x, z] of [[-0.2, 0.55], [0.2, 0.55], [-0.2, -0.55], [0.2, -0.55]]) g.beam(x, 0.6, z, x, 0, z, 0.12, G, FX.METAL); g.ball(0, 1.15, 0.75, 0.42, 0.42, 0.36, G, 1, FX.METAL); g.ball(0, 1.12, 1.02, 0.2, 0.2, 0.22, G, 1, FX.METAL); g.beam(0, 0.8, -0.8, 0, 1.4, -1.2, 0.06, G, FX.METAL); g.ball(0, 1.45, -1.25, 0.1, 0.1, 0.1, G, 1, FX.METAL); })),
    ];
    // yelkənli qayıq: gövdə, dirək, iki üzlü üçbucaq yelkən
    this.boat = fleet(geom((g) => { g.box(0, 0, 0, 1.1, 0.5, 4.2, 0xf4f4f2); g.cone(0, 0.25, 2.1, 0.55, 0.9, 0xf4f4f2, 4, 0, 0, 0); g.cyl(0, 0.5, 0.3, 0.06, 0.06, 6, 0xcfd3d6, 6, FX.METAL); const A = [0, 0.9, 0.35], B = [0, 6.4, 0.35], C2 = [0, 0.9, -1.7]; g._tri(A, B, C2, 0xffffff, FX.PAINT)._tri(C2, B, A, 0xffffff, FX.PAINT); const D = [0, 0.9, 0.45], E = [0, 5.2, 0.45], F = [0, 0.9, 2.0]; g._tri(D, F, E, 0xf4f4f2)._tri(E, F, D, 0xf4f4f2); }), 12);
    // sığırçınlar: kiçik qanad üçbucağı, özü işıqlanmır
    const bg = new THREE.BufferGeometry().setAttribute('position', new THREE.Float32BufferAttribute([-0.35, 0, 0, 0.35, 0, 0, 0, 0, 0.25, -0.35, 0, 0, 0, 0, 0.25, 0.35, 0, 0], 3));
    this.birds = new THREE.InstancedMesh(bg, new THREE.MeshBasicMaterial({ color: 0x1c1d22, side: THREE.DoubleSide, fog: true }), 420); this.birds.count = 0; this.birds.frustumCulled = false; scene.add(this.birds);
    this.bird = []; let s = 11; const rnd = () => ((s = (s * 16807) % 2147483647) / 2147483647);
    for (let i = 0; i < 420; i++) { const u = rnd() * 2 - 1, a = rnd() * 6.283, r = Math.cbrt(rnd()); this.bird.push([Math.sqrt(1 - u * u) * Math.cos(a) * r, u * r, Math.sqrt(1 - u * u) * Math.sin(a) * r, rnd() * 6.283, 0.6 + rnd() * 0.8]); }
    this.course = null; this.courseKey = '';
  }

  _course(port) {
    const x23 = this.L.x23; if (!port || !x23?.deep?.length) return null; const wet = (x, z) => (x23._wet ? x23._wet(x, z) : true);
    const cand = x23.deep.map((p) => [p[0], p[1], Math.hypot(p[0] - port.cx, p[1] - port.cz)]).filter((p) => p[2] > 25 && p[2] < 420).sort((a, b) => a[2] - b[2]).filter((p, i) => i % 3 === 0).slice(0, 60);
    for (const R of [60, 45, 32, 22]) for (const [cx, cz] of cand) { let ok = true; for (let k = 0; k < 20 && ok; k++) { const a = k / 20 * 6.283; ok = wet(cx + Math.cos(a) * R * 1.12, cz + Math.sin(a) * R * 0.56); } if (ok) return { cx, cz, R }; }
    return null;
  }

  update(dt, rdt, h, cam) {
    const L = this.L, W = L.w; if (!L.roads) return; const list = W.list || [], v = W.v27 || {}, far = cam.dist > 420, gx = W.goal?.x ?? cam.position.x, gz = W.goal?.z ?? cam.position.z, near = (x, z, r) => Math.abs(x - gx) < r && Math.abs(z - gz) < r, t = U.uTime.value, night = U.uNight.value;

    // --- planetari: gecə gümbəzdə fırlanan ulduzlar
    begin(this.stars); if (night > 0.45) for (const b of list) { if (b.type !== 'planetarium' || !near(b.cx, b.cz, 400)) continue; const [x, z] = toWorld(b, 0, -1); put(this.stars, set(x, 4.3, z, t * 0.03)); } end(this.stars);

    // --- akvarium: şüşə hovuzda balıq sürüləri və köpəkbalığı
    begin(this.fish); begin(this.shark);
    if (!far) for (const b of list) { if (b.type !== 'aquarium' || !near(b.cx, b.cz, 160)) continue; const a = b.rot * Math.PI / 2;
      for (let i = 0; i < 26; i++) { const p = t * (0.25 + (i % 5) * 0.04) + i * 0.77, lx = Math.sin(p) * 6.2, lz = 3.5 + Math.sin(p * 1.7 + i) * 1.6, y = 0.9 + ((i * 37) % 10) / 10 * 2.6 + Math.sin(t + i) * 0.15, [x, z] = toWorld(b, lx, lz), dir = Math.cos(p) > 0 ? Math.PI / 2 : -Math.PI / 2; put(this.fish, set(x, y, z, a + dir, 1.2), FISH[i % FISH.length]); }
      if (!this.glbShark) { const p = t * 0.18 + b.id, lx = Math.sin(p) * 5.4, [x, z] = toWorld(b, lx, 3.6 + Math.cos(p * 2) * 0.6); put(this.shark, set(x, 2.2, z, a + (Math.cos(p) > 0 ? Math.PI / 2 : -Math.PI / 2))); } }
    end(this.fish); end(this.shark);

    // --- abidələr: seçilmiş postament və fiqur
    for (const m of this.peds) begin(m); for (const m of this.figs) begin(m);
    for (const b of list) { if (b.type !== 'monument' || !near(b.cx, b.cz, 300)) continue; const c = v.mon?.[b.id] || { fig: 0, ped: 0 }, pi = Math.min(3, c.ped | 0), fi = Math.min(5, c.fig | 0), ry = b.rot * Math.PI / 2; put(this.peds[pi], set(b.cx, 0.05, b.cz, ry)); put(this.figs[fi], set(b.cx, 0.05 + this.pedH[pi], b.cz, ry, 1.15)); }
    for (const m of this.peds) end(m); for (const m of this.figs) end(m);

    // --- yaxta regatası: dənizdə yelkənlilər yarışır, sahildə tamaşaçılar
    begin(this.boat);
    if (v.regatta && h > 9 && h < 19) { const port = list.find((b) => b.type === 'marina') || list.find((b) => ['regatta', 'cruise', 'pier', 'fishport'].includes(b.type)), key = port ? `${port.id}|${L.x23?.deep?.length}` : '';
      if (key !== this.courseKey) { this.courseKey = key; this.course = this._course(port); }
      const c = this.course; if (c) { for (let i = 0; i < 10; i++) { const sp = 0.05 + ((i * 7) % 10) * 0.0016, a = t * sp + i * 0.06, lane = 1 + (i % 3) * 0.05, x = c.cx + Math.cos(a) * c.R * lane, z = c.cz + Math.sin(a) * c.R * 0.5 * lane, ry = Math.atan2(-Math.sin(a) * c.R, Math.cos(a) * c.R * 0.5); O.position.set(x, 0.05, z); O.rotation.set(0, ry, 0.12); O.scale.setScalar(1); O.updateMatrix(); put(this.boat, O.matrix, SAIL[i]); }
        if (!far && near(port.cx, port.cz, 260)) for (let k = 0; k < 18; k++) { const p = L.street?._freeAround(port, 1.5 + (k % 6) * 0.7); const q = p || [port.cx, port.cz, 0]; const x = q[0] + ((k * 13) % 7 - 3) * 0.7, z = q[1] + ((k * 7) % 5 - 2) * 0.7; O.position.set(x, 0.2, z); O.rotation.set(0, Math.atan2(c.cx - x, c.cz - z), 0); O.scale.setScalar(1); O.updateMatrix(); L.men.put(L.men.who(99500 + k, k % 2 ? 'f' : 'm', 10 + (k * 9) % 60), false, O.matrix, 0.01, 0.5); } } }
    end(this.boat);

    // --- sığırçın sürüsü: gün batanda dənizin və ya parkların üstündə dalğalanır
    let bn = 0; const dusk = h > 17.3 && h < 19.6 && W.sky.wx.rain < 0.3 && !far;
    if (dusk) { const k = Math.min(1, (h - 17.3) / 0.4, (19.6 - h) / 0.4), n = Math.round(420 * k);
      if (!this.flockAt || Math.hypot(this.flockAt[0] - gx, this.flockAt[1] - gz) > 260) { let best = [gx + 50, gz - 70], bd = 1e9; for (const p of L.x23?.deep || []) { const d = Math.hypot(p[0] - gx, p[1] - gz); if (d > 60 && d < bd) { bd = d; best = p; } } if (bd > 300) best = [gx + 50, gz - 70]; this.flockAt = best; }
      const cx = this.flockAt[0] + Math.sin(t * 0.07) * 40, cz = this.flockAt[1] + Math.cos(t * 0.05) * 30, cy = 42 + Math.sin(t * 0.11) * 8, sx = 34 + 22 * Math.sin(t * 0.31), sy = 7 + 6 * Math.sin(t * 0.47 + 1), sz = 22 + 14 * Math.cos(t * 0.37), yaw = t * 0.12, cs = Math.cos(yaw), sn = Math.sin(yaw), tw = Math.sin(t * 0.23) * 0.6;
      for (let i = 0; i < n; i++) { const [u, w, q, ph, s] = this.bird[i], pul = 1 + 0.18 * Math.sin(t * s + ph), lx = u * sx * pul, ly = w * sy * pul + Math.sin(u * 3 + t * 0.9) * 4 * tw, lz = q * sz * pul + Math.sin(w * 4 + t * 0.6) * 5;
        O.position.set(cx + lx * cs - lz * sn, cy + ly, cz + lx * sn + lz * cs); O.rotation.set(Math.sin(t * 14 * s + ph) * 0.6, yaw + 1.57, 0); O.scale.setScalar(1.1); O.updateMatrix(); this.birds.setMatrixAt(bn++, O.matrix); } }
    this.birds.count = bn; this.birds.instanceMatrix.needsUpdate = true;
  }
}
