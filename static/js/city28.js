// Şəhər həyatı (V28): palçıq vulkanları, monorels, dənizdə neft platforması və sızma, raket buraxılışı, karnaval,
// kino çəkilişi, delfinlər və suitilər, turist avtobusu, gizli xəzinələr. Life sinfinin içindən çağırılır.
import * as THREE from 'three';
import { Geo, FX, T, U, instanced } from './geo.js';

const N = 64, O = new THREE.Object3D(), WHITE = new THREE.Color(1, 1, 1);
const MUD = new THREE.Color(0x6f655a), FIRE = new THREE.Color(0xff8a2a), DARK = new THREE.Color(0x2a2622);
const MASK = [0xff3fa4, 0x34e0ff, 0xffd23f, 0x8a5ad8, 0x3aa35a, 0xff4a4a].map((c) => new THREE.Color(c));
const geom = (build) => { const g = new Geo(); build(g); return g.build(); };
const begin = (m) => { m.n = 0; }, end = (m) => { m.count = m.n; m.instanceMatrix.needsUpdate = true; m.geometry.attributes.iTint.needsUpdate = true; };
const put = (m, matrix, col) => { if (m.n >= m.instanceMatrix.count) return; m.setMatrixAt(m.n, matrix); const c = col || WHITE; m.geometry.attributes.iTint.setXYZ(m.n, c.r, c.g, c.b); m.n++; };
const toWorld = (b, x, z) => { const a = b.rot * Math.PI / 2, cs = Math.cos(a), sn = Math.sin(a); return [b.cx + x * cs + z * sn, b.cz - x * sn + z * cs]; };
const set = (x, y, z, ry = 0, s = 1) => { O.position.set(x, y, z); O.rotation.set(0, ry, 0); O.scale.setScalar(s); O.updateMatrix(); return O.matrix; };
const along = (c, s) => { const P = c.pts, L = c.len; s = Math.max(0, Math.min(s, c.total - 0.01)); let k = 1; while (k < P.length - 1 && L[k - 1] < s) k++; const a = k > 1 ? L[k - 2] : 0, f = Math.min(1, Math.max(0, (s - a) / ((L[k - 1] - a) || 1))), A = P[k - 1], B = P[k]; return [A[0] + (B[0] - A[0]) * f, A[1] + (B[1] - A[1]) * f, Math.atan2(B[0] - A[0], B[1] - A[1])]; };
export const TREASURE_KINDS = 7;

export class City28 {
  constructor(life, scene) {
    this.L = life; this.scene = scene; const MAT = life.w.mat, DEPTH = life.w.depth;
    const fleet = (geo, cap = 16, shadow = true) => { const m = instanced(geo, MAT, cap, DEPTH); m.count = 0; m.castShadow = shadow; m.instanceMatrix.setUsage(THREE.DynamicDrawUsage); m.n = 0; scene.add(m); return m; };
    // monorels qatarı (bir vaqon) və neft platforması
    this.mono = fleet(geom((g) => { g.box(0, 0, 0, 2.4, 2.4, 7.4, 0xf4f4f2, FX.PAINT); g.box(0, 0.9, 0, 2.42, 0.9, 6.8, 0x2a3a48, FX.GLASS); g.box(0, -0.25, 0, 2.44, 0.3, 7.5, 0xd8343f, FX.PAINT); g.box(0, -0.9, 0, 1.0, 0.8, 6, 0x3a3f44, FX.METAL); }), 24);
    this.rig = fleet(geom((g) => { for (const [x, z] of [[-6, -6], [6, -6], [-6, 6], [6, 6]]) { g.cyl(x, -6, z, 1, 1, 14, 0xd0c8b8, 10, FX.METAL); } g.box(0, 8, 0, 18, 1.2, 18, 0x6f7678, FX.METAL); g.box(-3, 9.2, -3, 8, 5, 8, 0xe8e4dc); g.box(-3, 14.2, -3, 8.6, 0.3, 8.6, 0xd8343f, FX.PAINT);
      for (const [a, b] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) g.beam(4 + a * 2.2, 9.2, 4 + b * 2.2, 4 + a * 0.4, 30, 4 + b * 0.4, 0.25, 0xf2b233, FX.PAINT); for (let y = 12; y < 30; y += 3) { const w = 2.2 - (y - 9) / 21 * 1.8; g.box(4, y, 4, w * 2, 0.15, w * 2, 0xf2b233, FX.PAINT); }
      g.cyl(4, 9.2, 4, 0.9, 0.9, 1.6, 0x3a3f44, 10, FX.METAL); g.beam(-8, 9, 8, -14, 18, 14, 0.4, 0x8f9aa2, FX.METAL); g.cyl(7, 9.2, -6, 2.6, 2.6, 0.2, 0xe8e4dc, 20); g.box(7, 9.4, -6, 3, 0.05, 0.4, 0xf2f2f2); g.box(7, 9.4, -6, 0.4, 0.05, 3, 0xf2f2f2); }), 2);
    // raket (buraxılış günü meydançadan qalxır)
    this.rocket = fleet(geom((g) => { g.cyl(0, 0, 0, 1.5, 1.5, 22, 0xf4f4f2, 24); g.cone(0, 22, 0, 1.5, 4.5, 0xf4f4f2, 24); for (const s of [-1, 1]) { g.cyl(s * 2.1, 0, 0, 0.8, 0.8, 13, 0xf4f4f2, 16); g.cone(s * 2.1, 13, 0, 0.8, 2, 0xf4f4f2, 16); } g.cyl(0, 6.7, 0, 1.52, 1.52, 0.6, 0x2a3036, 24); g.ring(0, 14.7, 0, 1.53, 0.08, 0xc4283a, 24, 0, false); }), 2);
    // karnaval fənəri, kino çəkilişinin avadanlığı
    this.lantern = fleet(geom((g) => { g.beam(0, 0, 0, 0, 1.0, 0, 0.03, 0x6a4a34); g.ball(0, 1.15, 0, 0.2, 0.26, 0.2, 0xffffff, 1, FX.GLOW); }), 60, false);
    this.mask = fleet(geom((g) => { g.box(0, 0, 0, 0.36, 0.14, 0.05, 0xffffff, FX.PAINT); g.cone(0.2, 0.05, 0, 0.05, 0.4, 0xffffff, 4, FX.PAINT, 0, 0); }), 60, false);
    this.barrier = fleet(geom((g) => { for (const x of [-1.4, 1.4]) g.box(x, 0, 0, 0.12, 1.0, 0.5, 0x2a2d30, FX.METAL); g.box(0, 0.75, 0, 3, 0.25, 0.08, 0xf2f2f2, FX.PAINT); for (let i = 0; i < 3; i++) g.box(-1 + i, 0.75, 0.05, 0.4, 0.25, 0.01, 0xd8343f, FX.PAINT); }), 8);
    this.camera = fleet(geom((g) => { for (const [a, b] of [[0.4, 0], [-0.2, 0.35], [-0.2, -0.35]]) g.beam(0, 1.3, 0, a, 0, b, 0.03, 0x2a2d30); g.box(0, 1.5, 0, 0.35, 0.4, 0.7, 0x1c1d1f, FX.METAL); g.cyl(0, 1.5, 0.45, 0.14, 0.14, 0.3, 0x2a2d30, 10, FX.METAL); }), 8);
    this.light = fleet(geom((g) => { for (const [a, b] of [[0.5, 0], [-0.25, 0.43], [-0.25, -0.43]]) g.beam(0, 2.2, 0, a, 0, b, 0.03, 0x8f9aa2); g.beam(0, 2.2, 0, 0, 3.4, 0, 0.04, 0x8f9aa2); g.box(0, 3.5, 0.2, 0.8, 0.8, 0.3, 0x2a2d30, FX.METAL); g.box(0, 3.5, 0.36, 0.7, 0.7, 0.02, 0xfff4d6, FX.GLOW); }), 8);
    // delfin, suiti, neft ləkəsi
    this.dolphin = fleet(geom((g) => { g.ball(0, 0, 0, 0.35, 0.4, 1.2, 0x6d7f90, 1, FX.METAL); g.cone(0, 0.32, -0.1, 0.06, 0.45, 0x5d6f80, 4, FX.METAL, 0, 0); g.ball(0, -0.1, 1.15, 0.12, 0.1, 0.3, 0x6d7f90, 1); g.box(0, 0, -1.3, 0.9, 0.08, 0.3, 0x5d6f80, FX.METAL); }), 12, false);
    this.seal = fleet(geom((g) => { g.ball(0, 0.22, 0, 0.32, 0.26, 0.75, 0x5c5a56, 1, FX.METAL); g.ball(0, 0.45, 0.6, 0.18, 0.18, 0.2, 0x5c5a56, 1, FX.METAL); g.box(0, 0.1, -0.75, 0.5, 0.06, 0.2, 0x4c4a46); }), 12);
    const sm = new THREE.MeshStandardMaterial({ color: 0x15130f, roughness: 0.15, metalness: 0.6, transparent: true, opacity: 0.8, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 });
    this.slick = new THREE.InstancedMesh(new THREE.CircleGeometry(1, 16).rotateX(-Math.PI / 2), sm, 24); this.slick.count = 0; this.slick.frustumCulled = false; scene.add(this.slick);
    // gizli xəzinələr: sikkə, pişik, çamadan, küp, üzük, məktub, sandıq
    this.tre = [
      fleet(geom((g) => { for (let i = 0; i < 5; i++) g.cyl((i % 2) * 0.1, i * 0.05, 0, 0.2, 0.2, 0.05, 0xe0b040, 14, FX.METAL); }), 3, false),
      fleet(geom((g) => { g.ball(0, 0.16, 0, 0.12, 0.15, 0.22, 0xd9822b, 1); g.ball(0, 0.32, 0.17, 0.1, 0.09, 0.09, 0xd9822b, 1); g.cone(-0.05, 0.38, 0.17, 0.03, 0.08, 0xd9822b, 4); g.cone(0.05, 0.38, 0.17, 0.03, 0.08, 0xd9822b, 4); g.beam(0, 0.16, -0.2, 0, 0.45, -0.3, 0.03, 0xd9822b); }), 3, false),
      fleet(geom((g) => { g.box(0, 0, 0, 0.7, 0.5, 0.25, 0x7a4a2a); g.box(0, 0.5, 0, 0.3, 0.08, 0.05, 0x2a1a0c); g.box(0, 0.24, 0.13, 0.7, 0.04, 0.01, 0xc8a050, FX.METAL); }), 3, false),
      fleet(geom((g) => { g.ball(0, 0.3, 0, 0.26, 0.3, 0.26, 0xb86a3a, 1); g.cyl(0, 0.55, 0, 0.1, 0.12, 0.18, 0xb86a3a, 10); }), 3, false),
      fleet(geom((g) => { g.ring(0, 0.15, 0, 0.12, 0.03, 0xf0c040, 16, FX.METAL, true); g.ball(0, 0.28, 0, 0.05, 0.05, 0.05, 0x9fe0ff, 1, FX.GLOW); g.box(0, 0, 0, 0.3, 0.04, 0.3, 0x5a2a4a); }), 3, false),
      fleet(geom((g) => { g.box(0, 0.02, 0, 0.42, 0.03, 0.3, 0xf2e6c8); g.box(0, 0.05, 0, 0.1, 0.02, 0.1, 0xc4283a); }), 3, false),
      fleet(geom((g) => { g.box(0, 0, 0, 0.7, 0.45, 0.45, 0x6a4a2a); g.cyl(0, 0.45, 0, 0.23, 0.23, 0.7, 0x7a5a34, 12); g.box(0, 0.25, 0.23, 0.12, 0.16, 0.02, 0xe0b040, FX.METAL); }), 3, false),
    ];
    this.gflag = fleet(geom((g) => { g.cyl(0, 0, 0, 0.06, 0.06, 6, 0xe0b040, 8, FX.METAL); g.box(0.9, 4.6, 0, 1.8, 1.1, 0.04, 0xe0b040, FX.METAL); g.ball(0, 6.1, 0, 0.15, 0.15, 0.15, 0xf0c040, 1, FX.METAL); }), 1, false);
    this.beam = fleet(geom((g) => g.cone(0, 0, 0, 0.8, 90, 0xffffff, 10, FX.GLOW)), 8, false);
    this.monoKey = ''; this.monoMesh = null; this.monoPts = null; this.rigKey = ''; this.rigAt = null; this.launchT = 0; this.flying = false; this.eruptT = 40 + Math.random() * 60; this.erupting = 0; this.carn = null; this.carnKey = ''; this.tourT = 0; this.treasurePts = [];
  }

  _monorail(list) {
    const st = list.filter((b) => b.type === 'monostation').sort((a, b) => a.id - b.id), key = st.map((b) => [b.id, b.cx, b.cz]).join(';'); if (key === this.monoKey) return; this.monoKey = key;
    if (this.monoMesh) { this.scene.remove(this.monoMesh); this.monoMesh.geometry.dispose(); this.monoMesh = null; } this.monoPts = null; if (st.length < 2) return;
    const g = new Geo(), P = st.map((b) => [b.cx, b.cz]);
    for (let i = 0; i + 1 < P.length; i++) { const [ax, az] = P[i], [bx, bz] = P[i + 1], l = Math.hypot(bx - ax, bz - az); g.beam(ax, 11, az, bx, 11, bz, 1.0, 0xd9dcde, FX.METAL); for (let s = 14; s < l - 8; s += 14) { const x = ax + (bx - ax) * s / l, z = az + (bz - az) * s / l; g.box(x, 0.05, z, 0.9, 10.5, 0.9, 0xcfd3d6, FX.METAL); g.box(x, 10.3, z, 2.2, 0.4, 1.2, 0xbfc3c6, FX.METAL); } }
    this.monoMesh = instanced(g.build(), this.L.w.mat, 1, this.L.w.depth); this.monoMesh.count = 1; this.monoMesh.setMatrixAt(0, new THREE.Matrix4()); this.monoMesh.castShadow = true; this.monoMesh.geometry.attributes.iTint.setXYZ(0, 1, 1, 1); this.scene.add(this.monoMesh);
    const len = [0]; for (let i = 1; i < P.length; i++) len.push(len[i - 1] + Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1])); this.monoPts = { P, len, total: len.at(-1) };
  }

  update(dt, rdt, h, cam) {
    const L = this.L, W = L.w; if (!L.roads) return; const list = W.list || [], v = W.v28 || {}, far = cam.dist > 420, gx = W.goal?.x ?? cam.position.x, gz = W.goal?.z ?? cam.position.z, near = (x, z, r) => Math.abs(x - gx) < r && Math.abs(z - gz) < r, t = U.uTime.value, night = U.uNight.value;
    const deep = L.x23?.deep || [];

    // --- palçıq vulkanları: qaynayan qabarcıqlar, arabir püskürmə
    const mv = list.find((b) => b.type === 'mudvolcano'); this.erupting = Math.max(0, this.erupting - rdt);
    if (mv && !far && near(mv.cx, mv.cz, 260) && rdt > 0) { const cones = [[-3, -2, 2.6], [3.5, 1, 2.0], [-1, 5, 1.4], [5, -5, 1.2]];
      for (const [x, z, hh] of cones) if (Math.random() < 0.12) { const [wx, wz] = toWorld(mv, x, z); L.smoke.emit(wx, hh + 0.1, wz, 0, 0.4, 0, 2, 0.3, 0.8, MUD, 0.6); }
      if ((this.eruptT -= rdt) <= 0) { this.eruptT = 90 + Math.random() * 90; this.erupting = 7; }
      if (this.erupting > 0) { const [wx, wz] = toWorld(mv, -3, -2); for (let k = 0; k < 6; k++) { const a = Math.random() * 6.283, s = 1 + Math.random() * 2.5; L.smoke.emit(wx, 2.8, wz, Math.cos(a) * s, 5 + Math.random() * 4, Math.sin(a) * s, 2.4, 0.35, 0.5, DARK, 0.9, 9); } } }

    // --- monorels: hündür tir, dirəklər və gedib-gələn üç vaqonluq qatar
    this._monorail(list); begin(this.mono);
    const M = this.monoPts; if (M) { const per = M.total / 9 + 8, u = (t % (per * 2)) / per, s0 = (u < 1 ? u : 2 - u) * M.total;
      for (let k = 0; k < 3; k++) { const s = Math.max(0, Math.min(M.total - 0.01, s0 - k * 7.8 * (u < 1 ? 1 : -1))); let i = 1; while (i < M.P.length - 1 && M.len[i] < s) i++; const A = M.P[i - 1], B = M.P[i], f = (s - M.len[i - 1]) / ((M.len[i] - M.len[i - 1]) || 1); put(this.mono, set(A[0] + (B[0] - A[0]) * f, 12.9, A[1] + (B[1] - A[1]) * f, Math.atan2(B[0] - A[0], B[1] - A[1]))); } }
    end(this.mono);

    // --- neft platforması dənizdə, alovlu məşəl; sızmada qara ləkə
    begin(this.rig); const oil = list.find((b) => b.type === 'oilrig'); let sn = 0;
    if (oil && deep.length) { const key = `${oil.id}|${deep.length}`; if (key !== this.rigKey) { this.rigKey = key; let best = null, bd = 1e9; for (const p of deep) { const d = Math.hypot(p[0] - oil.cx, p[1] - oil.cz); if (d > 90 && d < bd) { bd = d; best = p; } } this.rigAt = best; }
      const R = this.rigAt; if (R) { put(this.rig, set(R[0], 0, R[1], oil.id)); if (rdt > 0 && near(R[0], R[1], 500)) { const ry = oil.id, cs = Math.cos(ry), sn2 = Math.sin(ry), fx = R[0] - 14 * cs + 14 * sn2, fz = R[1] + 14 * sn2 + 14 * cs; for (let k = 0; k < 2; k++) L.fx.emit(fx + Math.random() - 0.5, 18.5, fz + Math.random() - 0.5, U.uWind.value * 0.5, 2.2, 0, 0.6, 0.9, 0.3, FIRE, 0.9); }
        if (v.spill) for (let k = 0; k < 14; k++) { const f = k / 14, x = R[0] + (oil.cx - R[0]) * f * 0.8 + Math.sin(k * 2.3) * 12, z = R[1] + (oil.cz - R[1]) * f * 0.8 + Math.cos(k * 1.7) * 12, s = 9 - f * 5 + Math.sin(t * 0.3 + k); O.position.set(x, 0.12, z); O.rotation.set(0, k, 0); O.scale.set(s, 1, s * 0.6); O.updateMatrix(); this.slick.setMatrixAt(sn++, O.matrix); } } }
    end(this.rig); this.slick.count = sn; this.slick.instanceMatrix.needsUpdate = true;

    // --- raket: meydançada dayanır, buraxılış günü günorta tüstü izi ilə qalxır
    begin(this.rocket); const sp = list.find((b) => b.type === 'spaceport'); this.flying = false;
    if (sp) { const [px, pz] = toWorld(sp, 4, -4); let y = 1.3;
      if (v.launch && h >= 12) { this.launchT += rdt; const tt = Math.max(0, this.launchT - 3); y = 1.3 + 1.6 * tt * tt; this.flying = y < 900; if (rdt > 0 && near(px, pz, 900)) { const n = this.launchT < 3 ? 2 : 6; for (let k = 0; k < n; k++) L.smoke.emit(px + (Math.random() - 0.5) * 2, Math.max(0.5, y - 1), pz + (Math.random() - 0.5) * 2, (Math.random() - 0.5) * 3, this.launchT < 3 ? 1 : -2, (Math.random() - 0.5) * 3, 6, 1.5, 6, WHITE, 0.7); if (tt > 0) L.fx.emit(px, y - 1.5, pz, 0, -6, 0, 0.4, 1.4, 0.4, FIRE, 1); }
        if (this.launchT > 2 && this.launchT < 2.1 + rdt) W.onCheer?.(Math.hypot(px - gx, pz - gz)); }
      else this.launchT = 0;
      if (y < 900) put(this.rocket, set(px, y, pz, 0)); }
    end(this.rocket);

    // --- karnaval gecəsi: maskalı insanlar fənərlərlə küçələrdən keçir, konfetti
    begin(this.lantern); begin(this.mask);
    if (v.carnival && (h > 19.5 || h < 1) && !far) { const ch = list.find((b) => b.type === 'cityhall') || list[0], key = ch ? `${ch.id}|${L.roads.size}` : '';
      if (key !== this.carnKey) { this.carnKey = key; this.carn = null; const s = ch && L.access(ch.id); if (s !== null && s !== undefined) { let best = null, bd = 0; for (const r of L.roads.keys()) { const d = Math.abs((r % N) - (s % N)) + Math.abs(((r / N) | 0) - ((s / N) | 0)); if (d > bd && d < 12) { bd = d; best = r; } } const p = best !== null ? L.route(s, best) : null; if (p && p.length > 4) this.carn = L.curve(p, 0); } }
      const c = this.carn; if (c) { const head = (t * 1.6) % (c.total + 50);
        for (let k = 0; k < 40; k++) { const s = head - k * 1.2; if (s < 0 || s > c.total) continue; const [x, z, r] = along(c, s), side = (k % 4 - 1.5) * 1.1, px = x + Math.cos(r) * side, pz = z - Math.sin(r) * side; O.position.set(px, 0.2, pz); O.rotation.set(0, r, 0); O.scale.setScalar(1); O.updateMatrix(); L.men.put(L.men.who(99700 + k, k % 2 ? 'f' : 'm', 18 + (k * 7) % 30), false, O.matrix, t * 2 + k, 0.5);
          put(this.mask, set(px + Math.sin(r) * 0.16, 1.62, pz + Math.cos(r) * 0.16, r), MASK[k % MASK.length]); if (k % 2 === 0) put(this.lantern, set(px + Math.cos(r) * 0.35, 1.3, pz - Math.sin(r) * 0.35, r), MASK[(k / 2 | 0) % MASK.length]);
          if (rdt > 0 && k % 8 === 0 && Math.random() < 0.3) L.fx.emit(px, 3, pz, (Math.random() - 0.5) * 2, 2, (Math.random() - 0.5) * 2, 1.5, 0.18, 0.18, MASK[(Math.random() * 6) | 0], 0.9, 3); }
        const [x, z] = along(c, Math.min(head, c.total)), d = Math.hypot(x - gx, z - gz); if (d < 160 && (this.carnMus = (this.carnMus || 0) - rdt) <= 0) { this.carnMus = 0.5; W.onMusic?.(d, 'concert'); } } }
    end(this.lantern); end(this.mask);

    // --- kino çəkilişi: bağlı küçə, kameralar, işıqlar, pərəstişkarlar
    begin(this.barrier); begin(this.camera); begin(this.light);
    if (v.filming && !far) { const site = list.find((b) => b.type === 'cinema') || list.find((b) => b.type === 'cityhall'); const a = site && L.access(site.id);
      if (a !== null && a !== undefined) { const cx = (a % N) * T + 5, cz = ((a / N) | 0) * T + 5, hz = L.roads.has(a - 1) || L.roads.has(a + 1), ax = hz ? 0 : Math.PI / 2, dx = hz ? 1 : 0, dz = hz ? 0 : 1;
        if (near(cx, cz, 260)) { for (const s of [-1, 1]) { put(this.barrier, set(cx + dx * 4.6 * s, 0.05, cz + dz * 4.6 * s, ax + Math.PI / 2)); put(this.barrier, set(cx + dx * 4.6 * s + dz * 3, 0.05, cz + dz * 4.6 * s + dx * 3, ax + Math.PI / 2)); }
          put(this.camera, set(cx - dz * 1.5, 0.05, cz - dx * 1.5, ax)); put(this.camera, set(cx + dx * 2 + dz * 2, 0.05, cz + dz * 2 + dx * 2, ax + 2.4)); put(this.light, set(cx - dx * 3 + dz * 2.5, 0.05, cz - dz * 3 + dx * 2.5, ax + 0.8)); put(this.light, set(cx + dx * 3 - dz * 2.5, 0.05, cz + dz * 3 - dx * 2.5, ax - 2.3));
          for (let k = 0; k < 6; k++) { const x = cx + (k - 2.5) * 0.9 * dz + dx * (k % 2 ? 1 : -1), z = cz + (k - 2.5) * 0.9 * dx + dz * (k % 2 ? 1 : -1); O.position.set(x, 0.2, z); O.rotation.set(0, ax + k, 0); O.scale.setScalar(1); O.updateMatrix(); L.men.put(L.men.who(99800 + k, k % 3 ? 'm' : 'f', 25 + k * 5), false, O.matrix, 0.01, 0.5); }
          for (let k = 0; k < 16; k++) { const s = k < 8 ? -1 : 1, j = k % 8, x = cx + dx * (5.6 * s) + dz * (j - 3.5) * 0.8, z = cz + dz * (5.6 * s) + dx * (j - 3.5) * 0.8; O.position.set(x, 0.2, z); O.rotation.set(0, Math.atan2(cx - x, cz - z), 0); O.scale.setScalar(1); O.updateMatrix(); L.men.put(L.men.who(99850 + k, k % 2 ? 'f' : 'm', 15 + (k * 5) % 30), false, O.matrix, 0.01, 0.5); } } } }
    end(this.barrier); end(this.camera); end(this.light);

    // --- delfinlər və suitilər: dəniz təmiz olanda görünür
    begin(this.dolphin); begin(this.seal); const clean = !v.spill && (v.pol ?? 0) < 45;
    if (clean && deep.length && !far) { let n = 0; for (let i = 0; i < deep.length && n < 4; i += 7) { const p = deep[i]; if (!near(p[0], p[1], 260)) continue; const ph = (t * 0.6 + i * 1.7) % 6.283; if (ph < Math.PI) { const k = ph / Math.PI, y = Math.sin(ph) * 1.6 - 0.3, x = p[0] + (k - 0.5) * 6, r = Math.PI / 2; O.position.set(x, y, p[1]); O.rotation.set(-Math.cos(ph) * 0.8, r, 0); O.scale.setScalar(1.3); O.updateMatrix(); put(this.dolphin, O.matrix); if (rdt > 0 && (ph < 0.15 || ph > 3.0)) L.fx.emit(x, 0.2, p[1], 0, 1.5, 0, 0.6, 0.3, 0.5, WHITE, 0.7, 6); } n++; }
      let m = 0; for (const b of list) { if (!['beach', 'fishport', 'marina', 'pierfood'].includes(b.type) || !near(b.cx, b.cz, 200) || m > 6) continue; for (let k = 0; k < 2; k++) { const p = L.street?._freeAround(b, b.size * 5 - 1 - k * 1.5); if (!p) continue; put(this.seal, set(p[0], 0.05, p[1], p[2] + b.id + k)); m++; } } }
    end(this.dolphin); end(this.seal);

    // --- turist avtobusu: seçilmiş marşrutla gəzir, hər dayanacaqda dayanır
    const tour = (v.tour || []).map((i) => W.byId?.get(i)).filter(Boolean);
    if (tour.length >= 2 && dt > 0 && h > 8 && h < 21 && (this.tourT -= dt) <= 0 && !L.cars.some((c) => c.tour)) { this.tourT = 25; const acc = tour.map((b) => L.access(b.id)).filter((a) => a !== null && a !== undefined); let path = [], halts = [];
      for (let i = 0; i + 1 < acc.length; i++) { const p = acc[i] !== acc[i + 1] ? L.route(acc[i], acc[i + 1]) : null; if (!p) continue; if (path.length) p.shift(); path = path.concat(p); halts.push(path.length - 1); }
      if (path.length > 3) { const c = L.curve(path, (q) => (L.roads.get(q) === 'avenue' ? 2.5 : 1.55)); const hs = halts.map((i) => c.len[Math.max(0, i - 1)] - 4).filter((s) => s > 5); L.cars.push({ name: null, why: 'Turist avtobusu: şəhər turu', kind: 'bus', tour: true, path, c, s: 0, i: 0, v: 0, vmax: 7, col: new THREE.Color(0xd8343f), seed: 0.4, long: 11, halts: hs }); } }

    // --- mer rütbəsinin mükafatları: bələdiyyədə qızıl bayraq (4), axşam işıq şousu (5)
    begin(this.gflag); begin(this.beam); const rk = v.rank?.[0] || 0, hall = list.find((b) => b.type === 'cityhall');
    if (hall && rk >= 4) { const md = W.models?.(hall); put(this.gflag, set(hall.cx, (md?.h || 12) - 0.2, hall.cz, 0.6)); }
    if (hall && rk >= 5 && h > 20 && h < 23.5 && !far) for (let k = 0; k < 6; k++) { const a = k / 6 * 6.283 + t * 0.2; O.position.set(hall.cx + Math.cos(a) * 9, 1, hall.cz + Math.sin(a) * 9); O.rotation.set(Math.sin(t * 0.7 + k) * 0.35, 0, Math.cos(t * 0.5 + k) * 0.35); O.scale.setScalar(1); O.updateMatrix(); put(this.beam, O.matrix, MASK[k % MASK.length]); }
    end(this.gflag); end(this.beam);

    // --- gizli xəzinələr: hər gün üç əşya, toxunanda tapılır (main.js)
    for (const m of this.tre) begin(m); this.treasurePts = [];
    const tr = v.tre; if (tr && !far) tr.items.forEach(([kind, bid], k) => { if (tr.found.includes(k)) return; const b = W.byId?.get(bid); if (!b) return; const p = L.street?._freeAround(b, b.size * 5 - 0.8) || [b.cx + b.size * 4, b.cz + b.size * 4, 0]; const y = 0.06 + Math.max(0, Math.sin(t * 3 + k)) * 0.08;
      put(this.tre[kind % this.tre.length], set(p[0], y, p[1], t * 0.5 + k, 1.6)); this.treasurePts.push({ k, x: p[0], z: p[1], name: tr.names?.[k] }); if (rdt > 0 && Math.random() < 0.08) L.fx.emit(p[0] + (Math.random() - 0.5) * 0.8, 0.6, p[1] + (Math.random() - 0.5) * 0.8, 0, 0.8, 0, 0.8, 0.15, 0.05, new THREE.Color(1, 0.9, 0.4), 0.9); });
    for (const m of this.tre) end(m);
  }
}
