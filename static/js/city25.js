// Şəhər həyatı (V25): yaz çiçəklənməsi, matç günü, isti dalğası, daşqın, teleferik, velosiped zolaqları,
// Bakı həyətləri (paltar ipləri, nərd oynayan qocalar), kuryerlər və köç maşınları. Life sinfinin içindən çağırılır.
import * as THREE from 'three';
import { Geo, FX, T, U, instanced } from './geo.js';

const N = 64, O = new THREE.Object3D(), WHITE = new THREE.Color(1, 1, 1);
const PETAL = [new THREE.Color(0xffc6d8), new THREE.Color(0xfff2f4), new THREE.Color(0xffb3cc)];
const CLOTH = [0xe2574c, 0x3a7bd5, 0xf2b233, 0xf4f4f2, 0x5aa36a, 0xd77bd1, 0x9a9fa6].map((c) => new THREE.Color(c));
const TEAM = [new THREE.Color(0xd8343f), new THREE.Color(0xf4f4f2)];
const geom = (build) => { const g = new Geo(); build(g); return g.build(); };
const begin = (m) => { m.n = 0; }, end = (m) => { m.count = m.n; m.instanceMatrix.needsUpdate = true; m.geometry.attributes.iTint.needsUpdate = true; };
const put = (m, matrix, col) => { if (m.n >= m.instanceMatrix.count) return; m.setMatrixAt(m.n, matrix); const c = col || WHITE; m.geometry.attributes.iTint.setXYZ(m.n, c.r, c.g, c.b); m.n++; };
const toWorld = (b, x, z) => { const a = b.rot * Math.PI / 2, cs = Math.cos(a), sn = Math.sin(a); return [b.cx + x * cs + z * sn, b.cz - x * sn + z * cs]; };
const YARD = new Set(['apartment', 'oldhouse', 'townhouse', 'tower']);
const CABLE_TOP = 13.2;

export class City25 {
  constructor(life, scene) {
    this.L = life; this.scene = scene; const MAT = life.w.mat, DEPTH = life.w.depth;
    const fleet = (geo, cap, shadow = false) => { const m = instanced(geo, MAT, cap, DEPTH); m.count = 0; m.castShadow = shadow; m.instanceMatrix.setUsage(THREE.DynamicDrawUsage); m.n = 0; scene.add(m); return m; };
    // azarkeş bayrağı (dirək + iki rəngli parça), çətir, su çiləyici
    this.flag = fleet(geom((g) => { g.cyl(0.25, 1.0, 0.1, 0.02, 0.02, 1.6, 0x8f9aa2, 6, FX.METAL); g.box(0.25, 2.2, 0.36, 0.03, 0.4, 0.5, 0xffffff, FX.PAINT); }), 40);
    this.para = fleet(geom((g) => { g.cyl(0, 0, 0, 0.04, 0.04, 2.3, 0xd9d6cf, 6, FX.METAL); g.cone(0, 2.0, 0, 1.4, 0.55, 0xffffff, 10, FX.PAINT); g.box(0, 0, 0, 0.7, 0.7, 0.7, 0xf4f4f2); }), 60, true);
    this.sprink = fleet(geom((g) => { g.cyl(0, 0, 0, 0.12, 0.12, 0.35, 0x3a3f44, 8, FX.METAL); }), 20);
    // daşqın: yolun üstündə yarımşəffaf su təbəqəsi
    const wm = new THREE.MeshStandardMaterial({ color: 0x7fb2c8, roughness: 0.04, metalness: 0.55, transparent: true, opacity: 0.72, polygonOffset: true, polygonOffsetFactor: -3, polygonOffsetUnits: -3 });
    this.water = new THREE.InstancedMesh(new THREE.CircleGeometry(1, 18).rotateX(-Math.PI / 2), wm, 60); this.water.count = 0; this.water.frustumCulled = false; scene.add(this.water);
    // velosiped zolağı: yaşıl boya
    const lm = new THREE.MeshStandardMaterial({ color: 0x3f9a5a, roughness: 0.85, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 });
    this.lane = new THREE.InstancedMesh(new THREE.PlaneGeometry(0.95, 10).rotateX(-Math.PI / 2), lm, 820); this.lane.count = 0; this.lane.frustumCulled = false; this.lane.receiveShadow = true; scene.add(this.lane);
    this.icon = new THREE.InstancedMesh(new THREE.RingGeometry(0.16, 0.22, 14).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: 0xf4f4f2, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -4 }), 820); this.icon.count = 0; this.icon.frustumCulled = false; scene.add(this.icon);
    // teleferik kabinəsi (asqı ilə)
    this.cabin = fleet(geom((g) => { g.box(0, 0, 0, 0.05, 1.3, 0.05, 0x3a3f44, FX.METAL); g.box(0, -1.9, 0, 1.5, 1.6, 1.5, 0xd8343f, FX.PAINT); for (const s of [-1, 1]) { g.box(s * 0.76, -1.5, 0, 0.02, 0.7, 1.2, 0x9fc4d8, FX.GLASS); g.box(0, -1.5, s * 0.76, 1.2, 0.7, 0.02, 0x9fc4d8, FX.GLASS); } g.box(0, -0.3, 0, 1.6, 0.12, 1.6, 0x3a3f44, FX.METAL); }), 48, true);
    this.rope = null; this.ropeKey = ''; this.ropes = [];
    // paltar ipi: iki dirək + ip; paltar: kiçik parça
    this.post = fleet(geom((g) => { g.cyl(0, 0, 0, 0.05, 0.05, 2.4, 0x6f7678, 6, FX.METAL); }), 80);
    this.line = fleet(geom((g) => g.box(0, 0, 0, 0.02, 0.02, 1, 0xdcdcd7)), 40);
    this.cloth = fleet(geom((g) => { g.box(0, -0.35, 0, 0.5, 0.7, 0.03, 0xffffff, FX.PAINT); }), 240);
    // nərd stolu: stol, iki kətil, açıq taxta
    this.nard = fleet(geom((g) => { g.box(0, 0, 0, 0.9, 0.72, 0.7, 0x7a5434); for (const s of [-1, 1]) g.box(s * 0.85, 0, 0, 0.36, 0.42, 0.36, 0x5a3a24); g.box(0, 0.73, 0, 0.62, 0.04, 0.42, 0xc89a5a); g.box(0, 0.75, 0, 0.02, 0.04, 0.42, 0x3a2414); }), 20, true);
    // kuryer motosikleti: təkərlər, gövdə, arxada qutu, sürücü
    this.moto = fleet(geom((g) => { for (const z of [-0.55, 0.55]) g.add(new THREE.TorusGeometry(0.26, 0.07, 6, 14).rotateY(Math.PI / 2).translate(0, 0.28, z).toNonIndexed(), 0x1c1d1f); g.box(0, 0.35, 0, 0.32, 0.35, 1.0, 0x2a2d30, FX.METAL); g.box(0, 0.62, 0.1, 0.3, 0.22, 0.6, 0xd8d8d2, FX.METAL); g.box(0, 1.05, -0.05, 0.36, 0.55, 0.26, 0xff8a1a, FX.PAINT); g.ball(0, 1.5, 0, 0.15, 0.16, 0.15, 0xff8a1a, 1); g.box(0, 0.95, -0.55, 0.55, 0.5, 0.5, 0xff8a1a, FX.PAINT); g.beam(0, 0.62, 0.5, 0, 1.0, 0.45, 0.04, 0x55595c); }), 30);
    this.courQ = []; this.popPrev = null; this.moveT = 0; this.cheerT = 0; this.bloom = 0; this.courT = 0;
  }

  /** street22 kuryerləri buraya qoyur (onların öz sürətləri və yolları velosipedçilər kimi hesablanır) */
  cour(m) { if (this.courQ.length < 30) this.courQ.push(m.clone()); }

  _ropes(list) {
    const st = list.filter((b) => b.type === 'cablecar').sort((a, b) => a.id - b.id), key = st.map((b) => [b.id, b.cx, b.cz]).join(';');
    if (key === this.ropeKey) return; this.ropeKey = key; this.ropes = [];
    if (this.rope) { this.scene.remove(this.rope); this.rope.geometry.dispose(); this.rope = null; }
    const pts = [];
    for (let i = 0; i + 1 < st.length; i += 2) {
      const a = st[i], b = st[i + 1], dx = b.cx - a.cx, dz = b.cz - a.cz, len = Math.hypot(dx, dz); if (len < 8) continue;
      const nx = -dz / len, nz = dx / len, sag = Math.min(6, len * 0.05), R = { a, b, len, nx, nz, sag };
      R.at = (u, side) => [a.cx + dx * u + nx * side * 1.3, CABLE_TOP - sag * 4 * u * (1 - u), a.cz + dz * u + nz * side * 1.3];
      for (const side of [-1, 1]) for (let k = 0; k < 24; k++) { pts.push(...R.at(k / 24, side), ...R.at((k + 1) / 24, side)); }
      this.ropes.push(R);
    }
    if (pts.length) { const g = new THREE.BufferGeometry().setAttribute('position', new THREE.Float32BufferAttribute(pts, 3)); this.rope = new THREE.LineSegments(g, new THREE.LineBasicMaterial({ color: 0x2a2d30 })); this.scene.add(this.rope); }
  }

  update(dt, rdt, h, cam) {
    const L = this.L, W = L.w; if (!L.roads) return; const list = W.list || [], st = W.st22 || {}, v = W.v25 || {}, far = cam.dist > 420, gx = W.goal?.x ?? cam.position.x, gz = W.goal?.z ?? cam.position.z, near = (x, z, r) => Math.abs(x - gx) < r && Math.abs(z - gz) < r, t = U.uTime.value, night = U.uNight.value;
    const date = st.date || [0, 5, 1], rain = W.sky.wx.rain > 0.2, day = h > 7 && h < 20;

    // --- yaz çiçəklənməsi: mart-aprel, ağacların bir hissəsi ağ-çəhrayı çiçək açır; ləçəklər küləkdə uçur
    const want = (date[1] === 2 || date[1] === 3) && W.sky.snowAmt < 0.2 ? 1 : 0; this.bloom += (want - this.bloom) * Math.min(1, rdt * 0.4); U.uBloom.value = this.bloom;
    if (this.bloom > 0.5 && !far && rdt > 0 && !rain) { let n = 0; for (const b of list) { if (!['park', 'bigpark', 'boulevard', 'garden', 'square'].includes(b.type) || !near(b.cx, b.cz, 160) || n++ > 6) continue; if (Math.random() < 0.5) { const r = b.size * T * 0.45, x = b.cx + (Math.random() - 0.5) * 2 * r, z = b.cz + (Math.random() - 0.5) * 2 * r; L.smoke.emit(x, 4 + Math.random() * 3, z, U.uWind.value * 0.6 + (Math.random() - 0.5) * 0.4, -0.35, (Math.random() - 0.5) * 0.5, 9, 0.16, 0.16, PETAL[(Math.random() * 3) | 0], 0.9); } } }

    // --- matç günü: stadiona axışan azarkeşlər, bayraqlar və tribunadan səs
    begin(this.flag); const sta = v.match && h > 11 && h < 21 ? list.find((b) => b.type === 'stadium') : null;
    if (sta && !far && near(sta.cx, sta.cz, 320)) { const R0 = sta.size * T / 2 + 2;
      for (let i = 0; i < 110; i++) { const a = i * 2.399 + sta.id, sp = 0.6 + (i % 5) * 0.08, u = ((t * sp * 0.04 + i * 0.137) % 1), r = R0 + 30 * (1 - u), x = sta.cx + Math.cos(a) * r, z = sta.cz + Math.sin(a) * r;
        O.position.set(x, 0.2, z); O.rotation.set(0, Math.atan2(sta.cx - x, sta.cz - z), 0); O.scale.setScalar(1.15); O.updateMatrix(); L.men.put(L.men.who(91000 + i, i % 3 ? 'm' : 'f', 18 + (i * 13) % 40), false, O.matrix, t * 1.8 + i, 0.5);
        if (i % 4 === 0) put(this.flag, O.matrix, TEAM[(i / 4) % 2 | 0]); }
      const d = Math.hypot(sta.cx - gx, sta.cz - gz); if (d < 220 && (this.cheerT -= rdt) <= 0) { this.cheerT = 3 + Math.random() * 4; W.onCheer?.(d); } }
    end(this.flag);

    // --- isti dalğası / bürkü: kafelərin qarşısında çətirlər, parklarda su çiləyiciləri
    begin(this.para); begin(this.sprink); const hot = (v.heat || st.weather === 'heat') && day && !rain;
    if (hot && !far) { let n = 0;
      for (const b of list) { const cat = W.catalog?.buildings?.[b.type]?.cat; if (cat !== 'commerce' || !near(b.cx, b.cz, 220) || n++ > 14) continue; const a = L.access(b.id); if (a === null || a === undefined) continue;
        let dx = (a % N) * T + 5 - b.cx, dz = ((a / N) | 0) * T + 5 - b.cz; const l = Math.hypot(dx, dz) || 1; dx /= l; dz /= l; const e = b.size * T / 2 + 1.6;
        for (const s of [-1, 1]) { O.position.set(b.cx + dx * e - dz * s * 2.2, 0.12, b.cz + dz * e + dx * s * 2.2); O.rotation.set(0, 0, 0); O.scale.setScalar(0.9); O.updateMatrix(); put(this.para, O.matrix, CLOTH[(b.id + (s > 0)) % CLOTH.length]); } }
      n = 0; for (const b of list) { if ((b.type !== 'park' && b.type !== 'bigpark') || !near(b.cx, b.cz, 200) || n++ > 5) continue; const p = L.street?._freeAround(b, 2.2); if (!p) continue; O.position.set(p[0], 0.05, p[1]); O.rotation.set(0, 0, 0); O.scale.setScalar(1); O.updateMatrix(); put(this.sprink, O.matrix);
        if (rdt > 0) for (let k = 0; k < 4; k++) { const a = t * 2 + k * 1.57; L.fx.emit(p[0], 0.4, p[1], Math.cos(a) * 2.2, 2.6, Math.sin(a) * 2.2, 1.1, 0.25, 0.4, WHITE, 0.5, 6); }
        for (let k = 0; k < 3; k++) { const a = t * 0.8 + k * 2.1, x = p[0] + Math.cos(a) * 2.4, z = p[1] + Math.sin(a) * 2.4; O.position.set(x, 0.2, z); O.rotation.set(0, a + 1.57, 0); O.scale.setScalar(0.95); O.updateMatrix(); L.men.put(L.men.who(92000 + b.id * 3 + k, k % 2 ? 'f' : 'm', 8), false, O.matrix, t * 2.4 + k, 0.5); } } }
    end(this.para); end(this.sprink);

    // --- daşqın: su basmış yollarda gölməçələr (maşınlar orada yavaşlayır: life.js)
    const fl = v.flood || []; let wn = 0;
    if (!far) for (const q of fl) { const x = (q % N) * T + 5, z = ((q / N) | 0) * T + 5; if (!near(x, z, 300) || wn >= 60) continue; const s = 3.4 + ((q * 7) % 5) * 0.35; O.position.set(x + ((q * 13) % 3) - 1, 0.09, z + ((q * 17) % 3) - 1); O.rotation.set(0, q, 0); O.scale.set(s * (1 + 0.04 * Math.sin(t * 1.3 + q)), 1, s * 0.8); O.updateMatrix(); this.water.setMatrixAt(wn++, O.matrix); }
    this.water.count = wn; this.water.instanceMatrix.needsUpdate = true;

    // --- velosiped zolaqları: yolun iki kənarında yaşıl zolaq
    const bk = v.bikes || [], key = bk.join(','); if (key !== this.laneKey) { this.laneKey = key; let n = 0, m = 0;
      for (const q of bk) { const x = q % N, z = (q / N) | 0, hz = L.roads.has(q - 1) || L.roads.has(q + 1), vt = L.roads.has(q - N) || L.roads.has(q + N); if (hz && vt && (L.roads.has(q - 1) + L.roads.has(q + 1) + L.roads.has(q - N) + L.roads.has(q + N) > 2)) continue; const ax = vt && !hz, w = L.roads.get(q) === 'avenue' ? 3.7 : 2.85;
        for (const s of [-1, 1]) { if (n >= 820) break; O.position.set(x * T + 5 + (ax ? s * w : 0), 0.07, z * T + 5 + (ax ? 0 : s * w)); O.rotation.set(0, ax ? 0 : Math.PI / 2, 0); O.scale.setScalar(1); O.updateMatrix(); this.lane.setMatrixAt(n++, O.matrix); O.position.y = 0.08; O.updateMatrix(); this.icon.setMatrixAt(m++, O.matrix); } }
      this.lane.count = n; this.icon.count = m; this.lane.instanceMatrix.needsUpdate = true; this.icon.instanceMatrix.needsUpdate = true; }

    // --- teleferik: hər iki stansiya arasında ip və kabinlər (bir tərəfdə gedir, o biri tərəfdə qayıdır)
    this._ropes(list); begin(this.cabin);
    for (const R of this.ropes) { const k = Math.max(2, Math.round(R.len / 22)); for (const side of [-1, 1]) for (let i = 0; i < k; i++) { let u = (t * 3 / R.len + i / k) % 1; if (side < 0) u = 1 - u; if (u < 0.04 || u > 0.96) continue; const [x, y, z] = R.at(u, side); O.position.set(x, y, z); O.rotation.set(0, Math.atan2(R.b.cx - R.a.cx, R.b.cz - R.a.cz), Math.sin(t * 0.9 + i) * 0.02); O.scale.setScalar(1); O.updateMatrix(); put(this.cabin, O.matrix); } }
    end(this.cabin);

    // --- Bakı həyətləri: paltar ipləri (gündüz, yağışsız) və nərd oynayan qocalar
    begin(this.post); begin(this.line); begin(this.cloth); begin(this.nard);
    if (!far && day && !rain && W.sky.season !== 0) { let n = 0;
      for (const b of list) { if (!YARD.has(b.type) || !near(b.cx, b.cz, 180) || n++ > 12) continue; const fr = (rs) => { for (const r of rs) { const q = L.street?._freeAround(b, r); if (q) return q; } return null; };
        const p = fr([b.size * 5 - 2, b.size * 5 - 3, b.size * 4 - 2]); if (p) { const a = p[2] + Math.PI / 2, ex = Math.cos(a) * 1.6, ez = -Math.sin(a) * 1.6;
          for (const s of [-1, 1]) { O.position.set(p[0] + ex * s, 0, p[1] + ez * s); O.rotation.set(0, 0, 0); O.scale.setScalar(1); O.updateMatrix(); put(this.post, O.matrix); }
          O.position.set(p[0], 2.35, p[1]); O.rotation.set(0, a + Math.PI / 2, 0); O.scale.set(1, 1, 3.2); O.updateMatrix(); put(this.line, O.matrix);
          for (let k = 0; k < 5; k++) { const u = -1.2 + k * 0.6; O.position.set(p[0] + Math.cos(a) * u, 2.36, p[1] - Math.sin(a) * u); O.rotation.set(Math.sin(t * 1.7 + k + b.id) * 0.18 * U.uWind.value, a + Math.PI / 2, 0); O.scale.set(0.8 + (k % 2) * 0.4, 0.8 + ((k + b.id) % 3) * 0.2, 1); O.updateMatrix(); put(this.cloth, O.matrix, CLOTH[(b.id * 3 + k) % CLOTH.length]); } }
        if (h > 10 && h < 19 && b.id % 2 === 0) { const q = fr([b.size * 5 - 1.3, b.size * 5 - 3.6, 2.5]); if (q && (!p || Math.hypot(q[0] - p[0], q[1] - p[1]) > 2.5)) { O.position.set(q[0], 0.05, q[1]); O.rotation.set(0, q[2], 0); O.scale.setScalar(1); O.updateMatrix(); put(this.nard, O.matrix);
          for (const s of [-1, 1]) { O.position.set(q[0] + Math.cos(q[2]) * 0.85 * s, 0.05, q[1] - Math.sin(q[2]) * 0.85 * s); O.rotation.set(0, q[2] + (s > 0 ? -1.57 : 1.57), 0); O.scale.setScalar(0.95); O.updateMatrix(); L.men.put(L.men.who(93000 + b.id * 2 + (s > 0), 'm', 70), false, O.matrix, 0.01, 0.5); } } } } }
    end(this.post); end(this.line); end(this.cloth); end(this.nard);

    // --- kuryerlər: kommersiya obyektlərindən evlərə sifariş daşıyırlar (street22 sürür, burada çəkilir)
    const S = L.street; if (S && dt > 0 && h > 8 && h < 23.5 && !rain && (this.courT -= dt) <= 0) { this.courT = 3; const shops = list.filter((b) => W.catalog?.buildings?.[b.type]?.cat === 'commerce'), homes = list.filter((b) => W.catalog?.buildings?.[b.type]?.cat === 'housing'), have = S.bikes.filter((b) => b.k === 'cour').length;
      if (shops.length && homes.length && have < Math.min(12, 1 + shops.length / 3)) { const f = shops[(Math.random() * shops.length) | 0], to = homes[(Math.random() * homes.length) | 0], s = L.access(f.id), e = L.access(to.id), p = s !== null && e !== null && s !== e ? L.route(s, e) : null;
        if (p && p.length > 3) { const c = L.curve(p.length > 22 ? p.slice(0, 22) : p, (q) => S._lane(q, 2.4)), id = 40000 + ((Math.random() * 9000) | 0); S.bikes.push({ id, k: 'cour', path: p, c, s: 0, i: 0, v: 0, vmax: 7 + Math.random() * 2, col: WHITE, long: 1.8, hw: 0.14, name: null, why: 'Kuryer sifariş aparır' }); } } }
    begin(this.moto); for (const m of this.courQ) put(this.moto, m); this.courQ.length = 0; end(this.moto);

    // --- köç maşınları: əhali artanda yeni ailə gəlir, azalanda bir ailə köçüb gedir
    const pop = st.stats?.population; if (pop !== undefined) { if (this.popPrev === null) this.popPrev = pop; const dp = pop - this.popPrev;
      if (dt > 0 && Math.abs(dp) >= 3 && (this.moveT -= dt) <= 0 && L.cars.filter((c) => c.move).length < 2) { this.moveT = 35; this.popPrev = pop; const homes = list.filter((b) => W.catalog?.buildings?.[b.type]?.cat === 'housing'), R = [...L.roads.keys()];
        if (homes.length && R.length > 6) { const hm = homes[(Math.random() * homes.length) | 0], a = L.access(hm.id), o = R[(Math.random() * R.length) | 0], s = dp > 0 ? o : a, e = dp > 0 ? a : o, p = s !== null && e !== null && s !== e ? L.route(s, e) : null;
          if (p && p.length > 4) { const c = L.curve(p, (q) => (L.roads.get(q) === 'avenue' ? 2.5 : 1.55)); L.cars.push({ name: null, why: dp > 0 ? 'Köç maşını: yeni ailə şəhərə köçür' : 'Köç maşını: bir ailə şəhərdən köçür', kind: 'truck', move: true, path: p, c, s: 0, i: 0, v: 0, vmax: 8, col: new THREE.Color(0xe8833a), seed: 0.7, long: 8, halts: dp > 0 ? [Math.max(5, c.total - 9)] : [6] }); } } }
      else if (Math.abs(dp) < 3) this.popPrev = this.popPrev ?? pop; }
  }
}
