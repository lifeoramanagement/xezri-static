// Şəhər həyatı (V26): qış oyunları, dolu, şəhərin ad günü paradı, çatdırılma dronları, küçə musiqiçiləri və rəssamlar,
// küçə pişikləri, həftəsonu gecə həyatı. Ağıllı işıqforlar life.js-dədir. Life sinfinin içindən çağırılır.
import * as THREE from 'three';
import { Geo, FX, T, U, instanced } from './geo.js';

const N = 64, O = new THREE.Object3D(), WHITE = new THREE.Color(1, 1, 1);
const FLAG = [0x2f8fd8, 0xd8343f, 0x3aa35a].map((c) => new THREE.Color(c));
const NEON = [0xff3fa4, 0x34e0ff, 0xb46bff, 0xffd23f].map((c) => new THREE.Color(c));
const CAT = [0xd9822b, 0x5c5f63, 0x1e1f22, 0xf1ede4, 0xa8794f].map((c) => new THREE.Color(c));
const FLOAT = [0xd8343f, 0x2f8fd8, 0x3aa35a, 0xf2b233].map((c) => new THREE.Color(c));
const geom = (build) => { const g = new Geo(); build(g); return g.build(); };
const begin = (m) => { m.n = 0; }, end = (m) => { m.count = m.n; m.instanceMatrix.needsUpdate = true; m.geometry.attributes.iTint.needsUpdate = true; };
const put = (m, matrix, col) => { if (m.n >= m.instanceMatrix.count) return; m.setMatrixAt(m.n, matrix); const c = col || WHITE; m.geometry.attributes.iTint.setXYZ(m.n, c.r, c.g, c.b); m.n++; };
const set = (x, y, z, ry = 0, s = 1) => { O.position.set(x, y, z); O.rotation.set(0, ry, 0); O.scale.setScalar(s); O.updateMatrix(); return O.matrix; };
/** əyri yol üzrə s məsafəsindəki nöqtə və istiqamət */
const along = (c, s) => { const P = c.pts, L = c.len; s = Math.max(0, Math.min(s, c.total - 0.01)); let k = 1; while (k < P.length - 1 && L[k - 1] < s) k++; const a = k > 1 ? L[k - 2] : 0, f = Math.min(1, Math.max(0, (s - a) / ((L[k - 1] - a) || 1))), A = P[k - 1], B = P[k]; return [A[0] + (B[0] - A[0]) * f, A[1] + (B[1] - A[1]) * f, Math.atan2(B[0] - A[0], B[1] - A[1])]; };

export class City26 {
  constructor(life, scene) {
    this.L = life; const MAT = life.w.mat, DEPTH = life.w.depth;
    const fleet = (geo, cap, shadow = true) => { const m = instanced(geo, MAT, cap, DEPTH); m.count = 0; m.castShadow = shadow; m.instanceMatrix.setUsage(THREE.DynamicDrawUsage); m.n = 0; scene.add(m); return m; };
    // qar adamı: üç kürə, kömür düymələr, yerkökü burun, şlyapa
    this.snowman = fleet(geom((g) => { g.ball(0, 0.45, 0, 0.5, 0.48, 0.5, 0xf6f8fa); g.ball(0, 1.12, 0, 0.36, 0.34, 0.36, 0xf6f8fa); g.ball(0, 1.62, 0, 0.25, 0.25, 0.25, 0xf6f8fa); for (const y of [0.95, 1.15, 1.32]) g.ball(0, y, 0.34, 0.04, 0.04, 0.04, 0x1d1f22); g.cone(0, 1.62, 0.22, 0.05, 0.28, 0xff7a1a, 6, 0, 0, 0); g.cyl(0, 1.84, 0, 0.22, 0.22, 0.04, 0x1d1f22, 10); g.cyl(0, 1.86, 0, 0.14, 0.14, 0.26, 0x1d1f22, 10); g.box(0, 1.36, 0, 0.5, 0.08, 0.5, 0xd8343f, FX.PAINT); g.beam(0.3, 1.1, 0, 0.75, 1.45, 0, 0.04, 0x5a3a24); g.beam(-0.3, 1.1, 0, -0.75, 1.4, 0.1, 0.04, 0x5a3a24); }), 30);
    this.sled = fleet(geom((g) => { g.box(0, 0.12, 0, 0.5, 0.08, 1.1, 0xd8343f, FX.PAINT); for (const s of [-1, 1]) g.box(s * 0.22, 0, 0, 0.04, 0.12, 1.2, 0x3a3f44, FX.METAL); g.beam(0, 0.2, 0.55, 0, 0.75, 1.5, 0.02, 0x8f9aa2); }), 12);
    // bayraq (binaların damında və paradda)
    this.flag = fleet(geom((g) => { g.cyl(0, 0, 0, 0.04, 0.04, 3.2, 0xcfd3d6, 6, FX.METAL); g.box(0.45, 2.55, 0, 0.9, 0.2, 0.03, 0xffffff, FX.PAINT); g.box(0.45, 2.75, 0, 0.9, 0.2, 0.03, 0xffffff, FX.PAINT); g.box(0.45, 2.95, 0, 0.9, 0.2, 0.03, 0xffffff, FX.PAINT); }), 60, false);
    // parad platforması: yük maşını, üstündə bəzəkli səhnə və şarlar
    this.float = fleet(geom((g) => { g.box(0, 0.35, 1.6, 2.2, 1.3, 1.4, 0xf2f2ee, FX.PAINT); g.box(0, 0.35, -0.8, 2.4, 0.5, 3.6, 0xffffff, FX.PAINT); g.box(0, 0.85, -0.8, 2.0, 0.9, 3.0, 0xffffff, FX.PAINT); for (const z of [-2.1, 0.5]) for (const x of [-1, 1]) g.cyl(x * 1.1, 0.4, z + 0.4, 0.38, 0.38, 0.3, 0x1c1d1f, 10); for (let i = 0; i < 5; i++) { g.beam(-0.8 + i * 0.4, 1.75, -1.6 + i * 0.4, -0.8 + i * 0.4, 3.2, -1.6 + i * 0.4, 0.015, 0xdddddd); g.ball(-0.8 + i * 0.4, 3.45, -1.6 + i * 0.4, 0.28, 0.34, 0.28, [0xff4a5a, 0xffd23f, 0x4ab3ff, 0x6ad16a, 0xff8ad8][i], 1, FX.PAINT); } g.box(0, 1.8, -2.35, 2.0, 0.6, 0.06, 0xffd23f, FX.GLOW); }), 6);
    // dron: gövdə, dörd qol, pərlər, altında bağlama
    this.drone = fleet(geom((g) => { g.box(0, 0, 0, 0.5, 0.18, 0.5, 0x2a2d30, FX.METAL); for (const [a, b] of [[1, 1], [1, -1], [-1, 1], [-1, -1]]) { g.beam(0, 0.05, 0, a * 0.5, 0.08, b * 0.5, 0.05, 0x3a3f44); g.cyl(a * 0.5, 0.1, b * 0.5, 0.26, 0.26, 0.02, 0x9aa0a6, 12, FX.METAL); } g.box(0, -0.35, 0, 0.36, 0.3, 0.36, 0xc8a06a); g.box(0, 0.1, 0.26, 0.08, 0.04, 0.02, 0x40ff7a, FX.GLOW); }), 30, false);
    // küçə musiqiçisi alətləri və rəssam molberti
    this.violin = fleet(geom((g) => { g.ball(0, 1.35, 0.28, 0.12, 0.05, 0.2, 0x8a4a1c); g.beam(0, 1.38, 0.1, 0, 1.45, -0.2, 0.03, 0x2a1a0c); g.box(0, 0.05, 0.6, 0.5, 0.12, 0.3, 0x2a2d30); }), 12, false);
    this.tar = fleet(geom((g) => { g.ball(0, 1.05, 0.3, 0.16, 0.13, 0.12, 0x6b3a1a); g.ball(0.05, 1.05, 0.5, 0.11, 0.1, 0.09, 0x6b3a1a); g.beam(-0.05, 1.05, 0.25, -0.55, 1.4, 0.25, 0.035, 0x2a1a0c); g.box(0, 0, 0, 0.42, 0.45, 0.4, 0x5a3a24); }), 12, false);
    this.easel = fleet(geom((g) => { g.beam(-0.3, 0, 0.6, -0.1, 1.6, 0.6, 0.03, 0x8a5a2c); g.beam(0.3, 0, 0.6, 0.1, 1.6, 0.6, 0.03, 0x8a5a2c); g.beam(0, 0, 1.0, 0, 1.5, 0.62, 0.03, 0x8a5a2c); g.box(0, 0.9, 0.57, 0.62, 0.5, 0.03, 0xf4efe4); g.box(0, 0.92, 0.555, 0.5, 0.36, 0.01, 0x5aa0c8, FX.PAINT); g.box(0, 0.82, 0.55, 0.5, 0.14, 0.012, 0x6ab06a, FX.PAINT); }), 12, false);
    // pişik: oturur, quyruğu yuxarı
    this.cat = fleet(geom((g) => { g.ball(0, 0.16, 0, 0.11, 0.14, 0.2, 0xffffff, 1, FX.PAINT); g.ball(0, 0.32, 0.16, 0.09, 0.08, 0.08, 0xffffff, 1, FX.PAINT); g.cone(-0.05, 0.38, 0.16, 0.03, 0.07, 0xffffff, 4, FX.PAINT); g.cone(0.05, 0.38, 0.16, 0.03, 0.07, 0xffffff, 4, FX.PAINT); g.beam(0, 0.16, -0.18, 0.02, 0.42, -0.26, 0.025, 0xffffff, FX.PAINT); }), 30, false);
    // gecə həyatı: neon zolaq və gözləyən taksi
    this.neon = fleet(geom((g) => { g.box(0, 0, 0, 3.4, 0.14, 0.08, 0xffffff, FX.GLOW); g.box(0, 0.5, 0, 3.4, 0.08, 0.08, 0xffffff, FX.GLOW); }), 30, false);
    this.taxi = fleet(geom((g) => { g.box(0, 0.3, 0, 1.75, 0.7, 4.1, 0xffcc1a, FX.PAINT); g.box(0, 0.95, -0.2, 1.55, 0.55, 2.2, 0x2a3a48, FX.GLASS); g.box(0, 1.52, -0.2, 0.6, 0.18, 0.3, 0xfff4c4, FX.GLOW); for (const z of [-1.3, 1.3]) for (const x of [-0.85, 0.85]) g.cyl(x, 0.32, z, 0.33, 0.33, 0.24, 0x1c1d1f, 10); }), 12);
    this.drones = []; this.cheer = 0; this.paradeKey = ''; this.parade = null; this.musicT = 0;
  }

  update(dt, rdt, h, cam) {
    const L = this.L, W = L.w; if (!L.roads) return; const list = W.list || [], st = W.st22 || {}, v = W.v26 || {}, far = cam.dist > 420, gx = W.goal?.x ?? cam.position.x, gz = W.goal?.z ?? cam.position.z, near = (x, z, r) => Math.abs(x - gx) < r && Math.abs(z - gz) < r, t = U.uTime.value;
    const rain = W.sky.wx.rain > 0.2, day = h > 7.5 && h < 19.5, cat = (b) => W.catalog?.buildings?.[b.type]?.cat, dow = (st.day ?? 0) % 7;
    const free = (b, rs) => { for (const r of rs) { const q = L.street?._freeAround(b, r); if (q) return q; } return null; };
    const front = (b, e, side = 0) => { const a = L.access(b.id); if (a === null || a === undefined) return null; let dx = (a % N) * T + 5 - b.cx, dz = ((a / N) | 0) * T + 5 - b.cz; const l = Math.hypot(dx, dz) || 1; dx /= l; dz /= l; return [b.cx + dx * e - dz * side, b.cz + dz * e + dx * side, Math.atan2(dx, dz), dx, dz]; };

    // --- qış oyunları: qar örtüyü olanda parklarda və həyətlərdə qar adamları, qartopu, xizək
    begin(this.snowman); begin(this.sled);
    if (W.sky.snowAmt > 0.4 && day && !far) { let n = 0;
      for (const b of list) { const park = b.type === 'park' || b.type === 'bigpark', yard = cat(b) === 'housing'; if ((!park && !yard) || !near(b.cx, b.cz, 200) || n++ > 14) continue; const r = b.size * 5;
        const p = free(b, [r - 2, r - 3, r - 1.5]); if (p) put(this.snowman, set(p[0], 0.05, p[1], p[2] + Math.PI, 1.25 + (b.id % 3) * 0.15));
        if (park || b.id % 3 === 0) { const q = free(b, [r - 3.6, r - 1.3, 2.4]); if (q) { const a = q[2] + 1.57, ex = Math.cos(a) * 2.2, ez = -Math.sin(a) * 2.2;
          for (const s of [-1, 1]) { const x = q[0] + ex * s, z = q[1] + ez * s; L.men.put(L.men.who(95000 + b.id * 2 + (s > 0), s > 0 ? 'm' : 'f', 9), false, set(x, 0.2, z, Math.atan2(-ex * s, -ez * s), 0.9), 0.01, 0.5);
            if (rdt > 0 && Math.random() < 0.04) L.fx.emit(x, 1.1, z, -ex * s * 1.6, 3.5, -ez * s * 1.6, 1.3, 0.22, 0.22, WHITE, 0.95, 9); } } }
        if (park) { const a = t * 0.25 + b.id, R = Math.min(r - 2, 7), x = b.cx + Math.cos(a) * R, z = b.cz + Math.sin(a) * R, ry = Math.atan2(-Math.sin(a), Math.cos(a));
          L.men.put(L.men.who(96000 + b.id, 'm', 38), false, set(x, 0.2, z, ry, 1), t * 1.6, 0.5); const bx = x - Math.sin(ry) * 1.7, bz = z - Math.cos(ry) * 1.7; put(this.sled, set(bx, 0.05, bz, ry)); L.men.put(L.men.who(96500 + b.id, 'f', 6), false, set(bx, -0.25, bz, ry, 0.8), 0.01, 0.5); } } }
    end(this.snowman); end(this.sled);

    // --- dolu: buz dənələri yerə çırpılıb sıçrayır
    if ((W.sky.weather === 'hail' || st.weather === 'hail') && rdt > 0 && !far) for (let i = 0; i < 26; i++) { const x = gx + (Math.random() - 0.5) * 120, z = gz + (Math.random() - 0.5) * 120; L.fx.emit(x, 0.15, z, (Math.random() - 0.5) * 1.5, 2 + Math.random() * 2.5, (Math.random() - 0.5) * 1.5, 0.5, 0.14, 0.12, WHITE, 0.9, 12); if (i < 10) L.fx.emit(x + 3, 16, z + 2, 0, -22, 0, 0.7, 0.13, 0.13, WHITE, 0.75, 0); }

    // --- şəhərin ad günü: damlarda bayraqlar, bələdiyyənin yanından parad keçir
    begin(this.flag); begin(this.float);
    if (v.bday && !far) { let n = 0;
      for (const b of list) { if (!near(b.cx, b.cz, 220) || n >= 40 || !b.size) continue; const md = W.models?.(b); if (!md || md.h < 4 || md.h > 70) continue; n++; put(this.flag, set(b.cx + 1.2, md.h - 0.1, b.cz - 1.2, 0.4), FLAG[b.id % 3]); }
      const ch = list.find((b) => b.type === 'cityhall') || list[0], key = ch ? `${ch.id}|${L.roads.size}` : '';
      if (key !== this.paradeKey) { this.paradeKey = key; this.parade = null; const s = ch && L.access(ch.id);
        if (s !== null && s !== undefined) { let best = null, bd = 0; for (const r of L.roads.keys()) { const d = Math.abs((r % N) - (s % N)) + Math.abs(((r / N) | 0) - ((s / N) | 0)); if (d > bd && d < 14) { bd = d; best = r; } } const p = best !== null ? L.route(s, best) : null; if (p && p.length > 4) this.parade = L.curve(p, (q) => (L.roads.get(q) === 'avenue' ? 2.5 : 1.55)); } }
      const c = this.parade; if (c && h > 10 && h < 19) { const len = c.total + 60, head = (t * 2.2) % len;
        for (let k = 0; k < 4; k++) { const s = head - k * 14; if (s < 0 || s > c.total) continue; const [x, z, r] = along(c, s); put(this.float, set(x, 0.05, z, r), FLOAT[k]); }
        for (let k = 0; k < 24; k++) { const s = head - 60 + k * 1.6; if (s < 0 || s > c.total) continue; const [x, z, r] = along(c, s), side = (k % 3 - 1) * 1.3; const px = x + Math.cos(r) * side, pz = z - Math.sin(r) * side; L.men.put(L.men.who(97000 + k, k % 2 ? 'f' : 'm', 20 + k), false, set(px, 0.2, pz, r), t * 2 + k, 0.5); if (k % 4 === 0) put(this.flag, set(px + 0.3, 0.2, pz, r, 0.6), FLAG[(k / 4) % 3 | 0]); }
        const [x, z] = along(c, Math.min(c.total, head)), d = Math.hypot(x - gx, z - gz); if (d < 180 && (this.cheer -= rdt) <= 0) { this.cheer = 5; W.onMusic?.(d, 'concert'); } } }
    end(this.flag); end(this.float);

    // --- çatdırılma dronları (proqram aktivdirsə): mağazadan evə uçur, qayıdır
    begin(this.drone);
    if (v.drone && h > 7 && h < 22 && !rain) { const shops = list.filter((b) => cat(b) === 'commerce' || b.type === 'datacenter'), homes = list.filter((b) => cat(b) === 'housing'), want = Math.min(24, Math.ceil(homes.length / 3));
      while (this.drones.length < want && shops.length && homes.length) { const a = shops[(Math.random() * shops.length) | 0], b = homes[(Math.random() * homes.length) | 0]; this.drones.push({ a, b, u: Math.random(), sp: 0.04 + Math.random() * 0.03, y: 22 + Math.random() * 10 }); }
      if (this.drones.length > want) this.drones.length = want;
      for (const d of this.drones) { d.u += rdt * d.sp * 40 / Math.max(40, Math.hypot(d.b.cx - d.a.cx, d.b.cz - d.a.cz)); if (d.u >= 2) { d.u = 0; d.b = homes[(Math.random() * homes.length) | 0] || d.b; } const f = d.u < 1 ? d.u : 2 - d.u, e = f * f * (3 - 2 * f), x = d.a.cx + (d.b.cx - d.a.cx) * e, z = d.a.cz + (d.b.cz - d.a.cz) * e, lift = Math.min(1, Math.min(f, 1 - f) * 8), y = 6 + (d.y - 6) * lift + Math.sin(t * 3 + d.y) * 0.2;
        if (!near(x, z, 380)) continue; put(this.drone, set(x, y, z, Math.atan2(d.b.cx - d.a.cx, d.b.cz - d.a.cz) + (d.u >= 1 ? Math.PI : 0), 1.2)); } }
    else this.drones.length = 0;
    end(this.drone);

    // --- küçə musiqiçiləri və rəssamlar: bulvar, meydan, parklar (gündüz, quru havada)
    begin(this.violin); begin(this.tar); begin(this.easel);
    if (day && h > 10 && !rain && W.sky.snowAmt < 0.4 && !far) { let n = 0, best = 1e9;
      for (const b of list) { if (!['boulevard', 'square', 'park', 'bigpark', 'cityhall', 'bazaar'].includes(b.type) || !near(b.cx, b.cz, 200) || n++ > 8) continue; const r = b.size * 5;
        const p = free(b, [r - 2.4, r - 3.4, r - 1.4]); if (p) { const ry = p[2] + Math.PI; const m = set(p[0], 0.05, p[1], ry); if (b.id % 2) { put(this.violin, m); L.men.put(L.men.who(98000 + b.id, 'f', 27), false, set(p[0], 0.2, p[1], ry), 0.01, 0.5); } else { put(this.tar, m); L.men.put(L.men.who(98000 + b.id, 'm', 52), false, set(p[0], -0.15, p[1], ry), 0.01, 0.5); }
          for (let k = 0; k < 3; k++) { const a = ry + (k - 1) * 0.6, x = p[0] + Math.sin(a) * 2.6, z = p[1] + Math.cos(a) * 2.6; L.men.put(L.men.who(98200 + b.id * 3 + k, k % 2 ? 'm' : 'f', 15 + k * 17), false, set(x, 0.2, z, a + Math.PI), 0.01, 0.5); }
          best = Math.min(best, Math.hypot(p[0] - gx, p[1] - gz)); }
        const q = free(b, [r - 1.2, r - 4.2, 2.6]); if (q && (!p || Math.hypot(q[0] - p[0], q[1] - p[1]) > 3)) { put(this.easel, set(q[0], 0.05, q[1], q[2])); L.men.put(L.men.who(98600 + b.id, b.id % 2 ? 'm' : 'f', 34), false, set(q[0], 0.2, q[1], q[2]), 0.01, 0.5); } }
      if (best < 120 && (this.musicT -= rdt) <= 0) { this.musicT = 0.55; W.onMusic?.(best, 'street'); } }
    end(this.violin); end(this.tar); end(this.easel);

    // --- küçə pişikləri: həyətlərdə, alçaq damlarda, balıqçıların yanında; sığınacaq onları azaldır
    begin(this.cat);
    if (!far && !rain && W.sky.snowAmt < 0.6) { const cap = Math.max(3, 22 - (v.shelter || 0) * 7); let n = 0;
      for (const b of list) { if (n >= cap) break; const c = cat(b); if (!(c === 'housing' || c === 'commerce' || b.type === 'fishport' || b.type === 'bazaar') || !near(b.cx, b.cz, 150) || b.id % 3 === 1) continue; const md = W.models?.(b);
        if (md && md.h < 8 && b.id % 4 === 0) { put(this.cat, set(b.cx + 0.8, md.h, b.cz + 0.6, b.id, 1.3), CAT[b.id % 5]); n++; continue; }
        const p = free(b, [b.size * 5 - 0.7, b.size * 5 - 1.9]); if (!p) continue; const walk = (b.id % 5) === 2, a = walk ? t * 0.3 + b.id : 0, x = p[0] + (walk ? Math.cos(a) * 1.2 : 0), z = p[1] + (walk ? Math.sin(a) * 1.2 : 0);
        put(this.cat, set(x, 0.05, z, walk ? a + Math.PI : p[2] + b.id, 1.3), CAT[(b.id * 7) % 5]); n++; } }
    end(this.cat);

    // --- gecə həyatı: cümə və şənbə gecəsi kinoteatr, restoran və mərkəzlərin qarşısında növbə, neon, taksilər
    begin(this.neon); begin(this.taxi);
    const party = (dow === 4 || dow === 5) && (h > 20.5 || h < 1.5);
    if (party && !far) { let n = 0;
      for (const b of list) { if (!['cinema', 'restaurant', 'cafe', 'mall', 'hotel', 'pierfood', 'theater'].includes(b.type) || !near(b.cx, b.cz, 220) || n++ > 10) continue; const e = b.size * T / 2, f = front(b, e - 0.3); if (!f) continue;
        put(this.neon, set(f[0], 3.6, f[1], f[2]), NEON[b.id % 4]);
        for (let k = 0; k < 7; k++) { const p = front(b, e + 1.0, 1.5 + k * 0.85); if (!p) break; L.men.put(L.men.who(99000 + b.id * 8 + k, k % 2 ? 'f' : 'm', 19 + (k * 7 + b.id) % 20), false, set(p[0], 0.2, p[1], p[2] + Math.PI / 2 * (k % 2 ? 1 : -1) * 0.2 + Math.PI), 0.01, 0.5); }
        if (b.type === 'cinema' || b.type === 'mall' || b.type === 'hotel') { const tx = front(b, e + 2.9, -3.4); if (tx) put(this.taxi, set(tx[0], 0.05, tx[1], tx[2] + Math.PI / 2)); } } }
    end(this.neon); end(this.taxi);
  }
}
