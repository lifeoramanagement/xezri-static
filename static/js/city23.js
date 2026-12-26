// Şəhər həyatı (V23): dəniz taksisi, məktəb avtobusları, təcili yardım helikopteri, yol qəzaları, marafon, hava şarı festivalı,
// küçə adlarının yazıları, qrafiti və divar rəsmləri. Life sinfinin içindən çağırılır.
import * as THREE from 'three';
import { Geo, FX, T, U, instanced } from './geo.js';

const N = 64, O = new THREE.Object3D(), V = new THREE.Vector3(), WHITE = new THREE.Color(1, 1, 1);
const BALLOON = [0xe2574c, 0xf2b233, 0x2d8fb5, 0x3fa66b, 0x9b6bd3, 0xe2578f, 0xf4f1ea, 0xff8a2a].map((c) => new THREE.Color(c));
const geom = (build) => { const g = new Geo(); build(g); return g.build(); };
const begin = (m) => { m.n = 0; }, end = (m) => { m.count = m.n; m.instanceMatrix.needsUpdate = true; m.geometry.attributes.iTint.needsUpdate = true; };
const put = (m, matrix, col) => { if (m.n >= m.instanceMatrix.count) return; m.setMatrixAt(m.n, matrix); const c = col || WHITE; m.geometry.attributes.iTint.setXYZ(m.n, c.r, c.g, c.b); m.n++; };

/** Qrafiti və divar rəsmi teksturaları: kətan üzərində çəkilir (xarici şəkil yoxdur) */
function paintTex(kind, seed) {
  const c = document.createElement('canvas'), mural = kind === 'mural'; c.width = 512; c.height = mural ? 512 : 256; const x = c.getContext('2d'); let s = seed * 9301 + 49297; const R = () => ((s = (s * 9301 + 49297) % 233280) / 233280);
  if (!mural) {
    const cols = ['#e2574c', '#2d8fb5', '#f2b233', '#3fa66b', '#9b6bd3', '#111', '#f4f1ea'];
    for (let k = 0; k < 3; k++) { x.lineCap = 'round'; x.lineJoin = 'round'; x.strokeStyle = cols[(seed + k * 2) % cols.length]; x.lineWidth = 14 + R() * 16; x.beginPath(); let px = 40 + R() * 60, py = 140 + R() * 40; x.moveTo(px, py); for (let i = 0; i < 6; i++) { const nx = px + 40 + R() * 50, ny = 60 + R() * 140; x.bezierCurveTo(px + 20, py - 90 * R(), nx - 20, ny + 90 * R(), nx, ny); px = nx; py = ny; } x.stroke(); }
    x.font = `bold ${70 + R() * 30}px sans-serif`; x.fillStyle = cols[(seed + 3) % cols.length]; x.strokeStyle = '#111'; x.lineWidth = 6; const tag = ['XZR', 'BAKU', 'YO!', 'ART', 'HEY'][seed % 5]; x.strokeText(tag, 120 + R() * 60, 170); x.fillText(tag, 120 + R() * 60, 170);
    x.strokeStyle = 'rgba(20,20,20,.6)'; x.lineWidth = 3; for (let i = 0; i < 9; i++) { const dx = 60 + R() * 380, dy = 150 + R() * 40; x.beginPath(); x.moveTo(dx, dy); x.lineTo(dx, dy + 20 + R() * 50); x.stroke(); }
  } else {   // divar rəsmi: dəniz, günəş, nar və buta naxışları
    const pal = [['#16324f', '#2d8fb5', '#f2b233', '#e2574c', '#f4f1ea'], ['#2b1d3a', '#9b6bd3', '#f2b233', '#3fa66b', '#f7d9c4'], ['#0f3b38', '#3fa66b', '#f4d35e', '#ee964b', '#f4f1ea'], ['#3a1f1d', '#c8553d', '#f28f3b', '#ffd5c2', '#588b8b']][seed % 4];
    const g = x.createLinearGradient(0, 0, 0, 512); g.addColorStop(0, pal[0]); g.addColorStop(1, pal[1]); x.fillStyle = g; x.fillRect(0, 0, 512, 512);
    x.fillStyle = pal[2]; x.beginPath(); x.arc(256, 190, 90, 0, 6.283); x.fill(); for (let i = 0; i < 16; i++) { const a = i / 16 * 6.283; x.fillRect(256 + Math.cos(a) * 110 - 6, 190 + Math.sin(a) * 110 - 6, 12, 12); }
    x.fillStyle = pal[1]; for (let w = 0; w < 5; w++) { x.beginPath(); x.moveTo(0, 360 + w * 30); for (let i = 0; i <= 16; i++) x.quadraticCurveTo(i * 32 + 16, 345 + w * 30 + (i % 2 ? -14 : 14), (i + 1) * 32, 360 + w * 30); x.lineTo(512, 512); x.lineTo(0, 512); x.globalAlpha = 0.55; x.fill(); x.globalAlpha = 1; }
    const buta = (bx, by, sc, col) => { x.save(); x.translate(bx, by); x.scale(sc, sc); x.fillStyle = col; x.beginPath(); x.moveTo(0, 40); x.bezierCurveTo(-38, 30, -40, -20, -5, -36); x.bezierCurveTo(30, -50, 34, -10, 10, -2); x.bezierCurveTo(-6, 4, -2, 22, 12, 18); x.bezierCurveTo(6, 34, 2, 40, 0, 40); x.fill(); x.restore(); };
    buta(90, 120, 1.3, pal[3]); buta(420, 110, 1.1, pal[4]); buta(80, 300, 0.9, pal[4]); buta(440, 300, 1.2, pal[3]);
    x.fillStyle = pal[3]; x.beginPath(); x.arc(256, 430, 38, 0, 6.283); x.fill(); x.fillStyle = pal[4]; for (let i = 0; i < 9; i++) { x.beginPath(); x.arc(240 + (i % 3) * 16, 418 + ((i / 3) | 0) * 13, 4, 0, 6.283); x.fill(); }
    x.strokeStyle = pal[4]; x.lineWidth = 10; x.strokeRect(12, 12, 488, 488);
  }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t;
}

export class City23 {
  constructor(life, scene) {
    this.L = life; this.scene = scene; const MAT = life.w.mat, DEPTH = life.w.depth;
    const fleet = (geo, cap, shadow = true) => { const m = instanced(geo, MAT, cap, DEPTH); m.count = 0; m.castShadow = shadow; m.instanceMatrix.setUsage(THREE.DynamicDrawUsage); m.n = 0; scene.add(m); return m; };
    this.taxis = []; this.deep = []; this.schoolT = 3; this.heli = null; this.heliT = 40; this.crashT = 120; this.runners = []; this.mDay = -1; this.labelKey = ''; this.labels = []; this.decalKey = '';
    // dəniz taksisi: ağ gövdə, göy zolaq, kabin
    this.boat = fleet(geom((g) => { g.box(0, -0.1, 0, 1.9, 0.75, 5.2, 0xf4f4f2, FX.METAL); g.box(0, -0.12, 2.9, 1.2, 0.7, 0.9, 0xf4f4f2, FX.METAL); for (const s of [-1, 1]) g.box(s * 0.96, 0.12, 0.2, 0.02, 0.18, 5.4, 0x1f6fb0); g.box(0, 0.27, -0.6, 1.5, 0.9, 2.1, 0xe8e6df); g.box(0, 0.55, 0.47, 1.45, 0.45, 0.05, 0x1a2630, FX.GLASS); for (const s of [-1, 1]) g.box(s * 0.76, 0.6, -0.6, 0.03, 0.4, 1.8, 0x1a2630, FX.GLASS); g.box(0, 1.2, -0.6, 1.7, 0.08, 2.4, 0xf2b233); }), 6);
    // hava şarı: rəngli kürə (instance rəngi), səbət, iplər
    this.balloon = fleet(geom((g) => { g.ball(0, 7.4, 0, 3.4, 4.1, 3.4, 0xffffff, 2, FX.PAINT); g.cone(0, 3.0, 0, 1.0, 1.6, 0xffffff, 12, FX.PAINT, 2.2); g.box(0, 0, 0, 1.2, 1.0, 1.2, 0x8a5a32); for (const [a, b] of [[-0.55, -0.55], [0.55, -0.55], [0.55, 0.55], [-0.55, 0.55]]) g.beam(a, 1.0, b, a * 1.6, 3.1, b * 1.6, 0.03, 0x3a3028); g.ball(0, 7.4, 0, 3.42, 0.25, 3.42, 0x2a2a2a, 1); }), 14);
    // helikopter: qırmızı-ağ gövdə, quyruq, xizəklər; pər ayrıca fırlanır
    const hb = geom((g) => { g.ball(0, 1.3, 0.3, 1.0, 0.95, 1.9, 0xf4f4f2, 1, FX.METAL); g.ball(0, 1.45, 1.25, 0.82, 0.7, 0.9, 0x1a2630, 1, FX.GLASS); g.beam(0, 1.5, -1.3, 0, 1.9, -5.2, 0.24, 0xd8282c, FX.METAL); g.box(0, 2.05, -5.1, 0.1, 1.0, 0.7, 0xd8282c, FX.METAL); for (const s of [-0.75, 0.75]) { g.box(s, 0.12, 0.2, 0.08, 0.08, 3.2, 0x2a2d30, FX.METAL); g.box(s * 0.8, 0.45, -0.4, 0.06, 0.6, 0.06, 0x2a2d30); g.box(s * 0.8, 0.45, 0.9, 0.06, 0.6, 0.06, 0x2a2d30); } g.box(0, 1.3, 0.3, 2.02, 0.35, 1.0, 0xd8282c); g.box(1.02, 1.35, 0.3, 0.02, 0.5, 0.15, 0xffffff); g.box(1.02, 1.35, 0.3, 0.02, 0.15, 0.5, 0xffffff); g.cyl(0, 2.2, 0.3, 0.12, 0.12, 0.35, 0x2a2d30, 8); });
    this.heliM = new THREE.Mesh(hb, MAT); this.heliM.castShadow = true; this.heliM.visible = false; scene.add(this.heliM);
    this.rotor = new THREE.Mesh(new THREE.BoxGeometry(8.8, 0.06, 0.32), new THREE.MeshStandardMaterial({ color: 0x1d1f22, roughness: 0.6 })); this.rotor2 = this.rotor.clone(); this.rotor2.rotation.y = Math.PI / 2; this.rotor.add(this.rotor2); this.rotor.position.set(0, 2.55, 0.3); this.heliM.add(this.rotor);
    this.tailR = new THREE.Mesh(new THREE.BoxGeometry(0.04, 1.4, 0.14), this.rotor.material); this.tailR.position.set(0.12, 2.0, -5.1); this.heliM.add(this.tailR);
    // qrafiti və divar rəsmləri
    const dm = (tex) => new THREE.MeshStandardMaterial({ map: tex, transparent: true, alphaTest: 0.05, roughness: 0.9, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 });
    this.graf = [0, 1, 2, 3].map((k) => { const m = new THREE.InstancedMesh(new THREE.PlaneGeometry(3.2, 1.6), dm(paintTex('graf', k + 1)), 12); m.count = 0; m.frustumCulled = false; scene.add(m); return m; });
    this.mural = [0, 1, 2, 3].map((k) => { const m = new THREE.InstancedMesh(new THREE.PlaneGeometry(6, 6), dm(paintTex('mural', k)), 4); m.count = 0; m.frustumCulled = false; scene.add(m); return m; });
  }

  setWater(water) {
    const d = []; for (let z = 2; z < N - 2; z++) for (let x = 2; x < N - 2; x++) { let ok = true; for (let a = -1; a <= 1 && ok; a++) for (let b = -1; b <= 1; b++) if (water[(z + b) * N + x + a] !== '1') { ok = false; break; } if (ok) d.push([x * T + 5, z * T + 5]); }
    this.deep = d; this.water = water; this.taxis.length = 0;
  }
  _wet(x, z) { const t = ((z / T) | 0) * N + ((x / T) | 0); return this.water?.[t] === '1' && !this.L.roads?.has(t); }

  update(dt, rdt, h, cam) {
    const L = this.L, W = L.w; if (!L.roads) return; const list = W.list || [], st = W.st22 || {}, far = cam.dist > 420, gx = W.goal?.x ?? cam.position.x, gz = W.goal?.z ?? cam.position.z, near = (x, z, r) => Math.abs(x - gx) < r && Math.abs(z - gz) < r, t = U.uTime.value, has = (ty) => list.some((b) => b.type === ty);
    // --- dəniz taksisi
    if ((this.forceSea || has('marina') || has('cruise')) && this.deep.length > 20) {
      while (this.taxis.length < 3 && dt > 0) { const a = this.deep[(Math.random() * this.deep.length) | 0]; this.taxis.push({ x: a[0], z: a[1], tx: a[0], tz: a[1], wait: Math.random() * 4, r: 0 }); }
      begin(this.boat);
      for (const b of this.taxis) {
        const dx = b.tx - b.x, dz = b.tz - b.z, d = Math.hypot(dx, dz);
        if (d < 2) { if ((b.wait -= dt) <= 0) { for (let k = 0; k < 20; k++) { const p = this.deep[(Math.random() * this.deep.length) | 0], l = Math.hypot(p[0] - b.x, p[1] - b.z); if (l < 90 || l > 320) continue; let ok = true; for (let s = 0.1; s < 1 && ok; s += 0.1) if (!this._wet(b.x + (p[0] - b.x) * s, b.z + (p[1] - b.z) * s)) ok = false; if (ok) { b.tx = p[0]; b.tz = p[1]; b.wait = 6; break; } } } }
        else { const v = Math.min(9, d) * dt; b.x += dx / d * v; b.z += dz / d * v; b.r = Math.atan2(dx, dz); if (Math.random() < 0.3 && L.smoke.list.length < 800) L.smoke.emit(b.x - dx / d * 2.8, -1.3, b.z - dz / d * 2.8, 0, 0.3, 0, 1.6, 0.6, 2.4, WHITE, 0.45); }
        O.position.set(b.x, -1.55 + Math.sin(t * 1.6 + b.tx) * 0.08, b.z); O.rotation.set(Math.sin(t * 1.3) * 0.02, b.r, Math.sin(t * 1.1 + b.tz) * 0.03); O.scale.setScalar(1); O.updateMatrix(); put(this.boat, O.matrix);
      }
      end(this.boat);
    } else this.boat.count = 0;
    // --- məktəb avtobusları: iş günləri səhər, yay tətili istisna
    const dow = (st.day ?? 0) % 7, schools = list.filter((b) => ['school', 'kinder', 'university'].includes(b.type));
    if (dt > 0 && schools.length && dow < 5 && W.sky.season !== 2 && h > 6.8 && h < 8.6 && (this.schoolT -= dt) <= 0) { this.schoolT = 8 + Math.random() * 8; if (L.cars.filter((c) => c.kind === 'school').length < Math.min(4, schools.length + 1)) { const homes = list.filter((b) => W.catalog.buildings[b.type]?.cat === 'housing'), sc = schools[(Math.random() * schools.length) | 0], hm = homes[(Math.random() * homes.length) | 0], s = hm && L.access(hm.id), e = L.access(sc.id); const path = s !== null && s !== undefined && e !== null && s !== e ? L.route(s, e) : null;
      if (path && path.length > 4) { const c = L.curve(path, (q) => (L.roads.get(q) === 'avenue' ? 2.5 : 1.55)); L.cars.push({ name: null, why: 'Məktəb avtobusu uşaqları aparır', kind: 'school', path, c, s: 0, i: 0, v: 0, vmax: 8.5, col: WHITE.clone(), seed: 0.3, long: 9.5, halts: [c.total * 0.35, c.total * 0.7] }); } } }
    // --- təcili yardım helikopteri
    const hosp = list.find((b) => b.type === 'hospital');
    if (!this.heli && hosp && dt > 0 && h > 6 && h < 22 && (this.heliT -= dt) <= 0) { this.heliT = 150 + Math.random() * 90; const a = Math.random() * 6.28, R = 160 + Math.random() * 120; this.heli = { b: hosp, y0: hosp.h + 0.4, t: 0, tx: Math.min(600, Math.max(40, hosp.cx + Math.cos(a) * R)), tz: Math.min(600, Math.max(40, hosp.cz + Math.sin(a) * R)) }; }
    if (this.heli) {
      const H = this.heli, k = (H.t += dt) / 60, up = 55; let x, y, z, r;   // 60 s: qalx, uç, dön, en
      const ease = (q) => q * q * (3 - 2 * q), sx = H.b.cx, sz = H.b.cz;
      if (k < 0.12) { x = sx; z = sz; y = H.y0 + (up - H.y0) * ease(k / 0.12); r = Math.atan2(H.tx - sx, H.tz - sz); }
      else if (k < 0.45) { const q = ease((k - 0.12) / 0.33); x = sx + (H.tx - sx) * q; z = sz + (H.tz - sz) * q; y = up; r = Math.atan2(H.tx - sx, H.tz - sz); }
      else if (k < 0.55) { const a = (k - 0.45) / 0.1 * 6.283; x = H.tx + Math.sin(a) * 30; z = H.tz + (Math.cos(a) - 1) * 30; y = up; r = Math.atan2(Math.cos(a), -Math.sin(a)); }
      else if (k < 0.88) { const q = ease((k - 0.55) / 0.33); x = H.tx + (sx - H.tx) * q; z = H.tz + (sz - H.tz) * q; y = up; r = Math.atan2(sx - H.tx, sz - H.tz); }
      else if (k < 1) { x = sx; z = sz; y = up + (H.y0 - up) * ease((k - 0.88) / 0.12); r = Math.atan2(sx - H.tx, sz - H.tz); }
      else { this.heli = null; this.heliM.visible = false; }
      if (this.heli) { this.heliM.visible = true; this.heliM.position.set(x, y, z); this.heliM.rotation.set(k > 0.12 && k < 0.88 ? 0.12 : 0, r, 0); this.rotor.rotation.y += rdt * 28; this.tailR.rotation.x += rdt * 40; const dd = Math.hypot(x - gx, z - gz); if ((this.chopT = (this.chopT || 0) - rdt) <= 0 && dd < 220) { this.chopT = 0.45; W.onChop?.(dd); } }
    }
    // --- yol qəzası: polis bölməsi çox olduqca nadir olur
    const police = list.filter((b) => b.type === 'police').length;
    if (dt > 0 && L.cars.length > 12 && (this.crashT -= dt) <= 0) { this.crashT = 160 + Math.random() * 200;
      if (Math.random() < 0.75 / (1 + police * 0.6)) { const cand = L.cars.filter((c) => c.v > 5 && !c.rush && !c.anim && !c.halts && c.crash === undefined && ['sedan', 'suv', 'taxi'].includes(c.kind) && !L.junc.has(c.c.pts[Math.min(c.i + 1, c.c.pts.length - 1)][2]));
        for (const a of cand) { const b = L.cars.find((o) => o !== a && o.crash === undefined && !o.rush && o.r !== undefined && Math.abs(Math.atan2(Math.sin(o.r - a.r), Math.cos(o.r - a.r))) < 0.5 && Math.hypot(o.x - a.x, o.z - a.z) < 11); if (!b) continue;
          a.crash = b.crash = 38; a.crashR = 0.28; b.crashR = -0.22; a.why = b.why = 'qəzaya düşüb'; const tile = a.c.pts[Math.min(a.i + 1, a.c.pts.length - 1)][2]; L._dispatch('police', tile); L._dispatch('amb', tile); W.onCrash?.(Math.hypot(a.x - gx, a.z - gz)); break; } } }
    for (const c of L.cars) if (c.crash > 30 && c.x !== undefined && Math.random() < 0.25) L.smoke.emit(c.x, 1.0, c.z, 0, 1.2, 0, 3, 1, 4, new THREE.Color(0x5a5856), 0.45);
    // --- marafon: bir gün uzun marşrutda yüzlərlə qaçışçı, maşınlar onlara yol verir
    if (st.marathon && h > 7 && h < 17) {
      if (this.mDay !== st.day || !this.mPath) { this.mDay = st.day; this.mPath = null; const R = [...L.roads.keys()]; let best = null; for (let k = 0; k < 30; k++) { const p = L.route(R[(Math.random() * R.length) | 0], R[(Math.random() * R.length) | 0]); if (p && (!best || p.length > best.length)) best = p; } if (best && best.length >= 8) { this.mPath = best; const c = L.curve(best, 0); this.runners = Array.from({ length: 60 }, (_, i) => ({ id: 60000 + i, c, s: (i * 7.3) % c.total, i: 0, v: 2.6 + (i % 7) * 0.25, hw: 0.4, long: 1, lane: ((i % 5) - 2) * 0.7 })); } }
      if (this.mPath) { const O2 = { x: 0, z: 0, r: 0, t: 0 };
        for (const r of this.runners) { if (dt > 0) { r.s += r.v * dt; if (r.s >= r.c.total - 1) { r.s = 0; r.i = 0; } } L.pos(r, O2); const cs = Math.cos(O2.r), sn = Math.sin(O2.r); r.x = O2.x + cs * r.lane; r.z = O2.z - sn * r.lane; r.r = O2.r;
          if (far || !near(r.x, r.z, 260)) continue; O.position.set(r.x, 0.12, r.z); O.rotation.set(0, r.r, 0); O.scale.setScalar(1.2); O.updateMatrix(); L.men.put(L.men.who(r.id, r.id % 3 ? 'm' : 'f', 22 + r.id % 30), false, O.matrix, r.s / 1.1, 0.5); } }
    } else if (this.runners.length) { this.runners = []; this.mPath = null; }
    // --- hava şarı festivalı
    begin(this.balloon);
    if (st.balloons && h > 6.5 && h < 19) { let cx = 320, cz = 320; if (list.length) { cx = list.reduce((a, b) => a + b.cx, 0) / list.length; cz = list.reduce((a, b) => a + b.cz, 0) / list.length; }
      for (let i = 0; i < 12; i++) { const a = i * 2.39, r = 40 + (i * 37) % 160, wx = t * (0.6 + (i % 4) * 0.15); O.position.set(cx + Math.cos(a) * r + Math.sin(wx * 0.05 + i) * 30 + wx % 40, 60 + (i * 19) % 70 + Math.sin(t * 0.3 + i) * 4, cz + Math.sin(a) * r + Math.cos(wx * 0.04 + i) * 25); O.rotation.set(0, i, 0); O.scale.setScalar(1.6); O.updateMatrix(); put(this.balloon, O.matrix, BALLOON[i % BALLOON.length]); } }
    end(this.balloon);
    // --- küçə adlarının yazıları
    const sk = JSON.stringify(st.streets || []); if (sk !== this.labelKey) { this.labelKey = sk; this._labels(st.streets || []); }
    for (const s of this.labels) { s.visible = cam.dist < 330; const k = Math.max(0.6, cam.dist / 90); s.scale.set(s.userData.w * k, s.userData.h * k, 1); }
    // --- qrafiti (cinayət yüksəkdirsə) və divar rəsmləri (festival proqramı)
    const crime = st.stats?.crime || 0, ng = crime > 30 ? Math.min(16, 1 + Math.floor((crime - 30) / 4)) : 0, nm = st.mural ? 6 : 0, dk = `${list.length}|${ng}|${nm}`;
    if (dk !== this.decalKey) { this.decalKey = dk; this._decals(list, ng, nm); }
  }

  _labels(streets) {
    for (const s of this.labels) { this.scene.remove(s); s.material.map.dispose(); s.material.dispose(); } this.labels = [];
    for (const [name, tiles] of streets) { if (!tiles.length) continue; const t = tiles[(tiles.length / 2) | 0], c = document.createElement('canvas'), x = c.getContext('2d'); x.font = 'bold 44px sans-serif'; const w = Math.ceil(x.measureText(name).width) + 40; c.width = w; c.height = 72; x.font = 'bold 44px sans-serif';
      x.fillStyle = 'rgba(20,48,72,.88)'; x.beginPath(); x.roundRect(2, 4, w - 4, 64, 16); x.fill(); x.strokeStyle = '#f4f1ea'; x.lineWidth = 3; x.stroke(); x.fillStyle = '#fff'; x.textBaseline = 'middle'; x.fillText(name, 20, 38);
      const tx = new THREE.CanvasTexture(c); tx.colorSpace = THREE.SRGBColorSpace; const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: tx, depthWrite: false, transparent: true })); sp.position.set((t % N) * T + 5, 4.5, ((t / N) | 0) * T + 5); sp.userData = { w: w / 72 * 2.2, h: 2.2 }; sp.renderOrder = 6; this.scene.add(sp); this.labels.push(sp); }
  }

  /** Divarda boş yer: binanın tutduğu xanalara küçə tərəfdən baxıb ilk divarı tapır */
  _wall(b) {
    const md = this.L.w.models?.(b), o = md?.occ; if (!o || md.h < 4) return null; const a = this.L.access(b.id); if (a === null) return null;
    let dx = (a % N) * T + 5 - b.cx, dz = ((a / N) | 0) * T + 5 - b.cz; const l = Math.hypot(dx, dz) || 1; dx /= l; dz /= l; const a0 = b.rot * Math.PI / 2, cs = Math.cos(a0), sn = Math.sin(a0), lx = dx * cs - dz * sn, lz = dx * sn + dz * cs;
    for (let r = o.h - 0.5; r > 1; r -= 0.5) { let ok = true; for (const w of [-1.6, 0, 1.6]) { const px = lx * r - lz * w, pz = lz * r + lx * w, gx = Math.floor(px + o.h), gz = Math.floor(pz + o.h); if (gx < 0 || gz < 0 || gx >= o.n || gz >= o.n || !o.g[gz * o.n + gx]) { ok = false; break; } } if (ok) { const R = r + 0.55; return { x: b.cx + dx * R, z: b.cz + dz * R, r: Math.atan2(dx, dz), h: md.h }; } }
    return null;
  }
  _decals(list, ng, nm) {
    const cand = list.filter((b) => ['housing', 'commerce', 'industry'].includes(this.L.w.catalog.buildings[b.type]?.cat) && b.type !== 'house' && b.type !== 'villa').sort((a, b) => ((a.id * 2654435761) % 997) - ((b.id * 2654435761) % 997));
    for (const m of [...this.graf, ...this.mural]) m.count = 0; let gi = 0, mi = 0;
    for (const b of cand) { if (gi >= ng && mi >= nm) break; const w = this._wall(b); if (!w) continue;
      if (mi < nm && w.h > 12) { const m = this.mural[mi % 4]; O.position.set(w.x, Math.min(w.h - 4, 7.5), w.z); O.rotation.set(0, w.r, 0); O.scale.setScalar(1); O.updateMatrix(); m.setMatrixAt(m.count++, O.matrix); m.instanceMatrix.needsUpdate = true; mi++; continue; }
      if (gi < ng) { const m = this.graf[gi % 4]; O.position.set(w.x, 1.35, w.z); O.rotation.set(0, w.r, 0); O.scale.setScalar(1); O.updateMatrix(); m.setMatrixAt(m.count++, O.matrix); m.instanceMatrix.needsUpdate = true; gi++; } }
  }
}
