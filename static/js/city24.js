// Şəhər həyatı (V24): Yeni il bəzəkləri, musiqili fəvvarə şousu, göyərçin və ördəklər, piknik, açıq hava konserti,
// avtobus xətlərinin xəritədə xətləri, yük limanına gələn gəmi, yaşıl damlar. Life sinfinin içindən çağırılır.
import * as THREE from 'three';
import { Geo, FX, T, U, instanced } from './geo.js';

const N = 64, O = new THREE.Object3D(), WHITE = new THREE.Color(1, 1, 1);
const BULB = [0xff4a3a, 0xffd23a, 0x3aa8ff, 0x5af07a, 0xff6ad5].map((c) => new THREE.Color(c));
const geom = (build) => { const g = new Geo(); build(g); return g.build(); };
const begin = (m) => { m.n = 0; }, end = (m) => { m.count = m.n; m.instanceMatrix.needsUpdate = true; m.geometry.attributes.iTint.needsUpdate = true; };
const put = (m, matrix, col) => { if (m.n >= m.instanceMatrix.count) return; m.setMatrixAt(m.n, matrix); const c = col || WHITE; m.geometry.attributes.iTint.setXYZ(m.n, c.r, c.g, c.b); m.n++; };
const toWorld = (b, x, z) => { const a = b.rot * Math.PI / 2, cs = Math.cos(a), sn = Math.sin(a); return [b.cx + x * cs + z * sn, b.cz - x * sn + z * cs]; };

export class City24 {
  constructor(life, scene) {
    this.L = life; this.scene = scene; const MAT = life.w.mat, DEPTH = life.w.depth;
    const fleet = (geo, cap, shadow = false) => { const m = instanced(geo, MAT, cap, DEPTH); m.count = 0; m.castShadow = shadow; m.instanceMatrix.setUsage(THREE.DynamicDrawUsage); m.n = 0; scene.add(m); return m; };
    // Yeni il: lampa çələngi (yolun üstündən keçən ip + işıqlı lampalar), yolka
    this.bulb = fleet(geom((g) => g.ball(0, 0, 0, 0.13, 0.13, 0.13, 0xffffff, 1, FX.GLOW)), 900);
    this.wire = fleet(geom((g) => g.box(0, 0, 0, 0.03, 0.03, 1, 0x2a2b2e)), 300);
    this.tree = fleet(geom((g) => { g.cyl(0, 0, 0, 0.35, 0.35, 1.2, 0x5a3a24, 8); for (let k = 0; k < 5; k++) g.cone(0, 1.2 + k * 1.7, 0, 3.4 - k * 0.6, 2.6, 0x1f5a34, 12, FX.LEAF); g.ball(0, 10.2, 0, 0.45, 0.45, 0.45, 0xffd23a, 1, FX.GLOW); for (let i = 0; i < 28; i++) { const k = i % 5, a = i * 2.4, r = 3.0 - k * 0.6; g.ball(Math.cos(a) * r * 0.85, 1.6 + k * 1.7 + (i % 3) * 0.3, Math.sin(a) * r * 0.85, 0.2, 0.2, 0.2, [0xff4a3a, 0xffd23a, 0x3aa8ff, 0xf4f4f2][i % 4], 1, FX.GLOW); } }), 4, true);
    // göyərçin və ördək
    this.pigeon = fleet(geom((g) => { g.ball(0, 0.16, 0, 0.11, 0.1, 0.17, 0x8a8f96, 1); g.ball(0, 0.27, 0.13, 0.07, 0.07, 0.07, 0x5f6a74, 1); g.box(0, 0.27, 0.2, 0.03, 0.02, 0.05, 0xd9a64e); }), 120);
    this.duck = fleet(geom((g) => { g.ball(0, 0.12, 0, 0.18, 0.12, 0.28, 0x7a5a38, 1); g.ball(0, 0.3, 0.22, 0.09, 0.09, 0.09, 0x2f6b3a, 1); g.box(0, 0.3, 0.33, 0.06, 0.03, 0.08, 0xf2b233); }), 40);
    // piknik süfrəsi, manqal
    this.blanket = fleet(geom((g) => { g.flat(0, 0.12, 0, 2.2, 1.6, 0xffffff, FX.PAINT); for (let i = -2; i <= 2; i++) g.flat(i * 0.44, 0.125, 0, 0.18, 1.6, 0xf4f4f2); g.box(0.4, 0.12, 0.2, 0.4, 0.25, 0.3, 0x8a5a32); g.ball(-0.4, 0.2, -0.2, 0.15, 0.1, 0.15, 0xe2574c, 1); }), 30);
    this.grill = fleet(geom((g) => { g.box(0, 0.05, 0, 0.9, 0.7, 0.35, 0x2a2b2e, FX.METAL); g.box(0, 0.75, 0, 0.95, 0.06, 0.4, 0xff7a2a, FX.GLOW); }), 15);
    // konsert: səhnə işıq dirəkləri (rəngli, yanıb-sönür)
    this.spot = fleet(geom((g) => g.cone(0, 0, 0, 0.6, 5, 0xffffff, 10, FX.GLOW, 0.05)), 24);
    // yük gəmisi: göy gövdə, konteynerlər, ağ körpü
    const CC = [0xd8343f, 0x2d6f9a, 0xf2b233, 0x3fa66b, 0xf4f4f2];
    this.ship = fleet(geom((g) => { g.box(0, -1.2, 0, 7, 3.4, 30, 0x2a3f5c, FX.METAL); g.box(0, 2.2, 0, 7, 0.25, 30, 0x8a2a24); g.box(0, 2.45, -12, 6, 5, 4, 0xf4f4f2); g.box(0, 7.4, -12, 4, 1.6, 2, 0xf4f4f2); g.cyl(0, 8.9, -12.5, 0.6, 0.6, 2.2, 0xd8343f, 10); for (let i = 0; i < 18; i++) g.box(-2 + (i % 3) * 2, 2.5 + (i % 2) * 1.3, -7 + ((i / 3) | 0) * 3.2, 1.9, 1.25, 3, CC[i % 5], FX.METAL); }), 2, true);
    // yaşıl dam: ot döşəməsi və kiçik kollar
    this.roofG = fleet(geom((g) => { g.box(0, 0, 0, 1.9, 0.18, 1.9, 0x6b4f35); g.flat(0, 0.19, 0, 1.8, 1.8, 0x86ad58, FX.GRASS); for (const [a, b] of [[-0.45, -0.45], [0.45, 0.4], [-0.4, 0.45]]) g.ball(a, 0.42, b, 0.38, 0.3, 0.38, 0x4f7a3a, 1, FX.LEAF); }), 220);
    this.pigeons = []; this.lineKey = ''; this.lineObj = null; this.shipS = null; this.noteT = 0;
  }

  update(dt, rdt, h, cam) {
    const L = this.L, W = L.w; if (!L.roads) return; const list = W.list || [], st = W.st22 || {}, far = cam.dist > 420, gx = W.goal?.x ?? cam.position.x, gz = W.goal?.z ?? cam.position.z, near = (x, z, r) => Math.abs(x - gx) < r && Math.abs(z - gz) < r, t = U.uTime.value, night = U.uNight.value;
    const date = st.date || [0, 5, 1], dow = (st.day ?? 0) % 7, weekend = dow >= 5, rain = W.sky.wx.rain > 0.2;
    // --- Yeni il bəzəkləri (15 dekabr – 10 yanvar)
    const xmas = (date[1] === 11 && date[2] >= 15) || (date[1] === 0 && date[2] <= 10);
    begin(this.bulb); begin(this.wire); begin(this.tree);
    if (xmas && !far) {
      let k = 0; for (const [tile, kind] of L.roads) { if ((tile * 7) % 3 || this.L.water?.[tile] === '1') continue; const cx = (tile % N) * T + 5, cz = ((tile / N) | 0) * T + 5; if (!near(cx, cz, 220) || k++ > 40) continue; const ad = L.adj.get(tile) || []; if (ad.length !== 2) continue; const ax = Math.abs(ad[0][0] - tile) === 1 ? 1 : 0, hw = kind === 'avenue' ? 4.6 : 3.8;
        for (let i = 0; i <= 10; i++) { const u = -hw + i * hw / 5, sag = 0.9 * (1 - (u / hw) ** 2), y = 5.6 - sag, x = ax ? cx : cx + u, z = ax ? cz + u : cz; O.position.set(x, y, z); O.rotation.set(0, 0, 0); O.scale.setScalar(1 + 0.25 * Math.sin(t * 3 + i + tile)); O.updateMatrix(); put(this.bulb, O.matrix, BULB[(i + tile) % 5]); }
        O.position.set(cx, 5.2, cz); O.rotation.set(0, ax ? 0 : Math.PI / 2, 0); O.scale.set(1, 1, hw * 2); O.updateMatrix(); put(this.wire, O.matrix); }
      const ch = list.find((b) => b.type === 'cityhall'); if (ch && !this.glbTree) { const a = L.access(ch.id); if (a !== null) { let dx = (a % N) * T + 5 - ch.cx, dz = ((a / N) | 0) * T + 5 - ch.cz; const l = Math.hypot(dx, dz) || 1; O.position.set(ch.cx + dx / l * (ch.size * T / 2 - 3), 0.1, ch.cz + dz / l * (ch.size * T / 2 - 3)); O.rotation.set(0, t * 0.05, 0); O.scale.setScalar(1); O.updateMatrix(); put(this.tree, O.matrix); } }
    }
    end(this.bulb); end(this.wire); end(this.tree);
    // --- musiqili fəvvarə şousu (axşam 19:00–23:00)
    const show = h > 19 && h < 23 && !rain && !far; let fnear = 1e9;
    if (show && rdt > 0) for (const b of list) { if (!['bigpark', 'boulevard', 'cityhall', 'park'].includes(b.type) || !near(b.cx, b.cz, 260)) continue; const pools = W.models?.(b)?.occ?.pools || []; for (const [px, py, pz, ar] of pools) { if (ar > 60) continue; const [x, z] = toWorld(b, px, pz), ph = Math.floor(t / 4) % 4, c = BULB[(Math.floor(t / 2) + b.id) % 5]; fnear = Math.min(fnear, Math.hypot(x - gx, z - gz));
      const n = Math.random() < 0.8 ? 5 : 0; for (let i = 0; i < n; i++) { const a = Math.random() * 6.283, r = ph === 1 ? Math.sqrt(ar / 3.14) * 0.7 : 0.2, v = ph === 2 ? 4 + Math.sin(t * 3) * 3 : 7 + Math.random() * 2; L.fx.emit(x + Math.cos(a) * r, py + 0.3, z + Math.sin(a) * r, Math.cos(a) * (ph === 3 ? 1.5 : 0.3), v, Math.sin(a) * (ph === 3 ? 1.5 : 0.3), 1.6, 0.6, 0.3, c, 0.9, 9); } } }
    this.fountainOn = show && fnear < 160;
    if (show && fnear < 160 && (this.noteT -= rdt) <= 0) { this.noteT = 0.42; W.onMusic?.(fnear, 'fountain'); }
    // --- göyərçinlər (meydan, bulvar, park) və ördəklər (gölməçələr)
    begin(this.pigeon); begin(this.duck);
    if (!far && night < 0.5) for (const b of list) { if (!['cityhall', 'boulevard', 'park', 'bigpark', 'bazaar'].includes(b.type) || !near(b.cx, b.cz, 200)) continue; const o = W.models?.(b)?.occ; if (!o) continue;
      for (let i = 0; i < 10; i++) { const hsh = (b.id * 97 + i * 31) % 1000 / 1000, a = hsh * 6.283 + t * 0.03 * (i % 2 ? 1 : -1), r = 1.5 + (hsh * 5) % (o.h - 2), lx = Math.cos(a) * r, lz = Math.sin(a) * r, cx = Math.floor(lx + o.h), cz = Math.floor(lz + o.h); if (cx < 0 || cz < 0 || cx >= o.n || cz >= o.n || o.g[cz * o.n + cx]) continue; const [x, z] = toWorld(b, lx, lz), peck = Math.max(0, Math.sin(t * 6 + i * 2)) * 0.35;
        O.position.set(x, 0.12, z); O.rotation.set(peck, a + 1.57 * (i % 2 ? 1 : -1), 0); O.scale.setScalar(1.3); O.updateMatrix(); put(this.pigeon, O.matrix); }
      for (const [px, py, pz, ar] of o.pools) { if (ar < 12) continue; const R = Math.sqrt(ar / 3.14) * 0.6; for (let i = 0; i < 3; i++) { const a = t * 0.15 + i * 2.1 + b.id, [x, z] = toWorld(b, px + Math.cos(a) * R, pz + Math.sin(a) * R); O.position.set(x, py + 0.02 + Math.sin(t * 2 + i) * 0.02, z); O.rotation.set(0, a + Math.PI, 0); O.scale.setScalar(1.4); O.updateMatrix(); put(this.duck, O.matrix); } } }
    end(this.pigeon); end(this.duck);
    // --- həftəsonu piknik və manqal (yaz, yay, payız; 11:00–18:00)
    begin(this.blanket); begin(this.grill);
    if (!far && weekend && h > 11 && h < 18 && !rain && W.sky.season !== 0) { let n = 0; for (const b of list) { if ((b.type !== 'park' && b.type !== 'bigpark') || !near(b.cx, b.cz, 240) || n > 8) continue; n++;
      for (let k = 0; k < (b.type === 'bigpark' ? 2 : 1); k++) { const p = L.street?._freeAround(b, 4 + k * 2.5); if (!p) continue; O.position.set(p[0], 0.05, p[1]); O.rotation.set(0, p[2], 0); O.scale.setScalar(1); O.updateMatrix(); put(this.blanket, O.matrix, BULB[(b.id + k) % 5]);
        for (let j = 0; j < 3; j++) { const a = p[2] + j * 2.1; O.position.set(p[0] + Math.cos(a) * 1.4, 0.2, p[1] - Math.sin(a) * 1.4); O.rotation.set(0, Math.atan2(p[0] - O.position.x, p[1] - O.position.z), 0); O.scale.setScalar(j === 2 ? 0.95 : 1.2); O.updateMatrix(); L.men.put(L.men.who(b.id * 10 + k * 3 + j + 70000, j % 2 ? 'f' : 'm', j === 2 ? 8 : 35), false, O.matrix, 0.01, 0.5); }
        if (k === 0) { const gxp = p[0] + Math.cos(p[2]) * 2.6, gzp = p[1] - Math.sin(p[2]) * 2.6; O.position.set(gxp, 0.05, gzp); O.rotation.set(0, p[2], 0); O.scale.setScalar(1); O.updateMatrix(); put(this.grill, O.matrix); if (rdt > 0 && Math.random() < 0.25) L.smoke.emit(gxp, 1, gzp, U.uWind.value * 0.8, 1.4, 0, 3, 0.5, 2.2, new THREE.Color(0xb9b6b2), 0.4); } } } }
    end(this.blanket); end(this.grill);
    // --- açıq hava konserti: həftəsonu axşamı səhnənin qarşısında izdiham
    begin(this.spot); let cnear = 1e9;
    if (!far && (weekend || dow === 4) && h > 19 && h < 23.5 && !rain) for (const b of list) { if (b.type !== 'amphitheater' || !near(b.cx, b.cz, 260)) continue; cnear = Math.min(cnear, Math.hypot(b.cx - gx, b.cz - gz));
      for (let i = 0; i < 36; i++) { const k = i % 6, a = Math.PI * (0.15 + 0.7 * ((i / 6) | 0) / 5 + (k % 2) * 0.03), r = 4.4 + k * 1.1, lx = Math.cos(a) * r, lz = -Math.sin(a) * r + 3, [x, z] = toWorld(b, lx, lz); O.position.set(x, 0.2 + k * 0.45 + Math.max(0, Math.sin(t * 7 + i)) * 0.12, z); O.rotation.set(0, Math.atan2(...(() => { const [sx, sz] = toWorld(b, 0, 6); return [sx - x, sz - z]; })()), 0); O.scale.setScalar(1.2); O.updateMatrix(); L.men.put(L.men.who(80000 + b.id * 40 + i, i % 2 ? 'f' : 'm', 18 + (i * 7) % 30), false, O.matrix, 0.01, 0.5); }
      for (let i = 0; i < 6; i++) { const [x, z] = toWorld(b, -4 + i * 1.6, 6.5); O.position.set(x, 6.2, z); O.rotation.set(Math.PI + 0.5 * Math.sin(t * 1.5 + i), 0, 0.4 * Math.cos(t * 1.2 + i)); O.scale.setScalar(1); O.updateMatrix(); put(this.spot, O.matrix, BULB[(i + Math.floor(t * 2)) % 5]); } }
    end(this.spot); if (cnear < 180 && (this.cT = (this.cT || 0) - rdt) <= 0) { this.cT = 0.3; W.onMusic?.(cnear, 'concert'); }
    // --- avtobus xətləri xəritədə: rəngli xətlər yolun üstündə
    const lk = JSON.stringify((st.lines || []).map((l) => [l.id, l.stops, l.color])); if (lk !== this.lineKey) { this.lineKey = lk; this._lines(st.lines || []); }
    if (this.lineObj) this.lineObj.visible = cam.dist < 700;
    // --- yük limanı: gəmi dənizdən gəlir, yük boşaldır, geri gedir
    const port = list.find((b) => b.type === 'cargoport'); begin(this.ship);
    if (port && this.L.x23?.deep?.length) {
      if (!this.shipS || this.shipS.port !== port.id) { let best = null, bd = 1e9; for (const p of this.L.x23.deep) { const d = Math.hypot(p[0] - port.cx, p[1] - port.cz); if (d < bd) { bd = d; best = p; } } if (best) { const dx = best[0] - port.cx, dz = best[1] - port.cz, l = Math.hypot(dx, dz) || 1; this.shipS = { port: port.id, ax: best[0] + dx / l * 6, az: best[1] + dz / l * 6, fx: best[0] + dx / l * 420, fz: best[1] + dz / l * 420, t: 0 }; } }
      const S = this.shipS; if (S) { if (dt > 0) S.t = (S.t + dt) % 180; const k = S.t / 180, ease = (q) => q * q * (3 - 2 * q); let q = k < 0.35 ? 1 - ease(k / 0.35) : k < 0.65 ? 0 : ease((k - 0.65) / 0.35); const x = S.ax + (S.fx - S.ax) * q, z = S.az + (S.fz - S.az) * q, r = Math.atan2(S.ax - S.fx, S.az - S.fz) + (k > 0.65 ? Math.PI : 0);
        O.position.set(x, -1.2 + Math.sin(t * 0.8) * 0.1, z); O.rotation.set(0, r, Math.sin(t * 0.6) * 0.01); O.scale.setScalar(1); O.updateMatrix(); put(this.ship, O.matrix); if (q > 0.02 && q < 0.98 && dt > 0 && Math.random() < 0.3) L.smoke.emit(x - Math.sin(r) * 12.5, 11, z - Math.cos(r) * 12.5, U.uWind.value, 2, 0, 5, 2, 8, new THREE.Color(0x6a6866), 0.4); }
    }
    end(this.ship);
    // --- yaşıl damlar (Ekologiya Nazirliyinin proqramı)
    begin(this.roofG); if (st.green && !far) for (const b of list) { if (!near(b.cx, b.cz, 300)) continue; const md = W.models?.(b); if (!md?.green?.length) continue; for (const [px, py, pz] of md.green) { const [x, z] = toWorld(b, px, pz); O.position.set(x, py, z); O.rotation.set(0, b.rot * Math.PI / 2, 0); O.scale.setScalar(1); O.updateMatrix(); put(this.roofG, O.matrix); } } end(this.roofG);
  }

  _lines(lines) {
    if (this.lineObj) { this.scene.remove(this.lineObj); this.lineObj.traverse((o) => { o.geometry?.dispose(); o.material?.dispose(); }); this.lineObj = null; }
    if (!lines.length) return; const L = this.L, grp = new THREE.Group();
    lines.forEach((l, li) => { const acc = l.stops.map((id) => L.access(id)); if (acc.includes(null)) return; let full = []; for (let k = 0; k < acc.length - 1; k++) { const p = L.route(acc[k], acc[k + 1]); if (!p) return; full = full.length ? full.concat(p.slice(1)) : p; } if (full.length < 2) return;
      const off = (li - (lines.length - 1) / 2) * 0.5, c = L.curve(full, off), pts = c.pts.map((p) => new THREE.Vector3(p[0], 0.35 + li * 0.02, p[1]));
      const line = new THREE.Line(new THREE.BufferGeometry().setFromPoints(pts), new THREE.LineBasicMaterial({ color: new THREE.Color(l.color), transparent: true, opacity: 0.85, depthWrite: false })); line.renderOrder = 4; grp.add(line);
      for (const id of l.stops) { const b = L.w.byId?.get(id); if (!b) continue; const m = new THREE.Mesh(new THREE.CylinderGeometry(0.9, 0.9, 0.08, 16), new THREE.MeshBasicMaterial({ color: new THREE.Color(l.color) })); m.position.set(b.cx, 4 + li * 0.15, b.cz); grp.add(m); } });
    this.lineObj = grp; this.scene.add(grp);
  }
}
