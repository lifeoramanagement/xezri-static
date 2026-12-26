// Şəhər həyatı (V30): GLB modellər. Kameranın yanında real 3D insanlar (balıqçılar, musiqiçilər, fəhlələr, bağbanlar,
// idmançılar, söhbət edənlər, rəqs edənlər), animasiyalı heyvanlar (pişik, it, qağayı, at arabası, panda, tülkü, maral),
// küçə əşyaları (konus, fənər, telefon köşkü, quyu, palma, liman əşyaları), yeni binalar (Dəniz qalası, Kosmik rabitə antenası),
// yeni il yolkası və hədiyyələr, akvariumda köpəkbalığı və balıqlar, salonların qarşısında konsept avtomobil.
import * as THREE from 'three';
import { T, U } from './geo.js';
import { Props, human, animal, shark, SEX, LITE } from './glb30.js';
import { ERA } from './eraflag.js';

const N = 64, TAU = Math.PI * 2;
const toWorld = (b, x, z) => { const a = b.rot * Math.PI / 2, cs = Math.cos(a), sn = Math.sin(a); return [b.cx + x * cs + z * sn, b.cz - x * sn + z * cs]; };
const along = (c, s) => { const P = c.pts, L = c.len; s = Math.max(0, Math.min(s, c.total - 0.01)); let k = 1; while (k < P.length - 1 && L[k - 1] < s) k++; const a = k > 1 ? L[k - 2] : 0, f = Math.min(1, Math.max(0, (s - a) / ((L[k - 1] - a) || 1))), A = P[k - 1], B = P[k]; return [A[0] + (B[0] - A[0]) * f, A[1] + (B[1] - A[1]) * f, Math.atan2(B[0] - A[0], B[1] - A[1])]; };
const hash = (n) => { const x = Math.sin(n * 127.1) * 43758.5453; return x - Math.floor(x); };

export class City30 {
  constructor(life, scene) {
    LITE.on = life.w?.quality === 'low' || matchMedia('(hover: none)').matches;
    this.L = life; this.scene = scene; this.pool = new Map(); this.loading = 0; this.want = new Set(); this.t = 0; this.plan = []; this.planT = 0;
    const P = (f, cap, fit) => new Props(scene, f, cap, fit);
    this.cone = P('p/cone.glb', 40, (s) => ({ s: 0.75 / s.y }));
    this.lantern = P('p/lantern.glb', 40, (s, b) => ({ s: 4.2 / s.y, cx: 0, cz: 1, y0: 0 }));
    this.phone = P('p/phone.glb', 12, (s) => ({ s: 2.4 / s.y }));
    this.well = P('p/well.glb', 10, (s) => ({ s: 3.2 / s.y }));
    this.palm = P('p/palm.glb', 40, (s) => ({ s: 8.5 / s.y }));
    this.barrel = P('p/barrel.glb', 30, (s) => ({ s: 0.9 / s.y }));
    this.buoy = P('p/buoy.glb', 16, (s) => ({ s: 1.4 / s.x, y0: 0 }));
    this.cannon = P('p/cannon.glb', 12, (s) => ({ s: 1.6 / s.z }));
    this.car = P('p/carconcept.glb', 6, (s) => ({ s: 4.5 / Math.max(s.x, s.z) }));
    this.xtree = P('p/xtree.glb', 2, (s) => ({ s: 9 / s.y }));
    this.gifts = [P('p/gift1.glb', 6, (s) => ({ s: 0.7 / s.y })), P('p/gift2.glb', 6, (s) => ({ s: 0.55 / s.y })), P('p/gift3.glb', 6, (s) => ({ s: 0.85 / s.y }))];
    this.wagon = P('p/wagon.glb', 3, (s) => ({ s: 3.6 / s.x, ry: Math.PI / 2 }));
    this.fish = P('p/fish.glb', 40, (s) => ({ s: 0.55 / s.z, cx: 1, y0: (s.y / 2) }));
    this.fort = P('p/fort.glb', 2, (s, b) => ({ s: 30 / Math.max(s.x, s.z), y0: 0 }));
    this.dish = P('p/dish.glb', 2, (s) => ({ s: 24 / s.y, y0: 0 }));
    this.radome = P('p/radome.glb', 2, (s) => ({ s: 10 / s.y, y0: 0 }));
    this.props = [this.cone, this.lantern, this.phone, this.well, this.palm, this.barrel, this.buoy, this.cannon, this.car, this.xtree, ...this.gifts, this.wagon, this.fish, this.fort, this.dish, this.radome];
    this.carriage = null; this.carriageKey = '';
  }

  /** Aktyor hovuzu: açarla saxlanılır, lazım olanda yüklənir, uzaqlaşanda gizlənir */
  _get(key, make) { let e = this.pool.get(key); if (e) { e.seen = this.t; return e.actor; } const lo = LITE.on; if (this.loading >= (lo ? 1 : 2) || this.pool.size >= (lo ? 10 : 34)) return null; e = { actor: null, seen: this.t }; this.pool.set(key, e); this.loading++; make().then((a) => { this.loading--; if (!a) { this.pool.delete(key); return; } e.actor = a; this.scene.add(a.obj); a.obj.visible = false; }).catch(() => { this.loading--; this.pool.delete(key); }); return null; }
  _place(a, x, z, ry, anim, s = 1) { if (!a) return; a.obj.visible = true; a.obj.position.set(x, 0.02, z); a.obj.rotation.set(0, ry, 0); a.obj.scale.setScalar(s); if (anim) a.play(anim); a.used = this.t; }

  _humans(list, h, rain, W, near, gx, gz) {
    const L = this.L, out = [], day = h > 7.5 && h < 20, free = (b, rs) => { for (const r of rs) { const q = L.street?._freeAround(b, r); if (q) return q; } return null; };
    const pick = (b, k) => Math.floor(hash(b.id * 13 + k) * 10);
    for (const b of list) {
      if (!near(b.cx, b.cz, 120)) continue; const R = b.size * 5;
      if (day && !rain && ['fishport', 'pierfood', 'marina', 'beach', 'regatta'].includes(b.type)) { for (let k = 0; k < 2; k++) { const p = free(b, [R - 0.8 - k * 1.6, R - 2.5]); if (p) out.push({ key: `fish${b.id}_${k}`, av: pick(b, k), anims: ['fishing-cast', 'fishing-reel'], x: p[0], z: p[1], ry: p[2] + Math.PI, anim: (Math.floor(this.t / 9 + k) % 2) ? 'fishing-reel' : 'fishing-cast' }); } }
      if (day && h > 10 && !rain && ['boulevard', 'park', 'bigpark', 'bazaar', 'square'].includes(b.type) && b.id % 2 === 1) { const p = free(b, [R - 2.0, R - 3.0]); if (p) { out.push({ key: `mus${b.id}`, av: pick(b, 3), anims: ['guitar-playing', 'drumming'], x: p[0], z: p[1], ry: p[2] + Math.PI, anim: b.id % 4 === 1 ? 'guitar-playing' : 'drumming' }); for (let k = 0; k < 2; k++) { const a = p[2] + Math.PI + (k ? 0.5 : -0.5); out.push({ key: `mus${b.id}_${k}`, av: pick(b, 4 + k), anims: ['clapping'], x: p[0] + Math.sin(a) * 2.4, z: p[1] + Math.cos(a) * 2.4, ry: a + Math.PI, anim: 'clapping' }); } } }
      if (day && !rain && ['park', 'bigpark'].includes(b.type)) { const p = free(b, [R - 3.4, 2.2]); if (p && b.id % 3 !== 1) out.push({ key: `zen${b.id}`, av: pick(b, 6), anims: ['meditate', 'sit-ground-idle'], x: p[0], z: p[1], ry: p[2] + b.id, anim: b.id % 2 ? 'meditate' : 'sit-ground-idle' });
        const rr = Math.min(R - 1.5, 9), a = this.t * 0.16 + b.id; out.push({ key: `jog${b.id}`, av: pick(b, 7), anims: ['jog'], x: b.cx + Math.cos(a) * rr, z: b.cz + Math.sin(a) * rr, ry: Math.atan2(-Math.sin(a), Math.cos(a)), anim: 'jog' });
        const a2 = -this.t * 0.06 + b.id * 2, r2 = Math.min(R - 2.5, 7), wx = b.cx + Math.cos(a2) * r2, wz = b.cz + Math.sin(a2) * r2, wr = Math.atan2(Math.sin(a2), -Math.cos(a2)); out.push({ key: `dogw${b.id}`, av: pick(b, 8), anims: ['walk'], x: wx, z: wz, ry: wr, anim: 'walk', dog: { x: wx + Math.sin(wr) * 1.4 - Math.cos(wr) * 0.6, z: wz + Math.cos(wr) * 1.4 + Math.sin(wr) * 0.6, ry: wr } }); }
      if (day && !rain && ['orchard', 'vineyard', 'greenhouse'].includes(b.type)) { for (let k = 0; k < 2; k++) { const p = free(b, [R - 2 - k * 2, R - 4]); if (p) out.push({ key: `farm${b.id}_${k}`, av: pick(b, 9 + k), anims: ['farm-watering', 'farm-harvest'], x: p[0], z: p[1], ry: p[2] + k * 2, anim: k ? 'farm-harvest' : 'farm-watering' }); } }
      if (day && !rain && ['shop', 'cafe', 'restaurant', 'bakery', 'market', 'teahouse'].includes(b.type) && b.id % 2 === 0) { const a = L.access(b.id); if (a !== null && a !== undefined) { let dx = (a % N) * T + 5 - b.cx, dz = ((a / N) | 0) * T + 5 - b.cz; const l = Math.hypot(dx, dz) || 1; dx /= l; dz /= l; const e = b.size * T / 2 + 1.2, x = b.cx + dx * e, z = b.cz + dz * e;
        out.push({ key: `talk${b.id}_0`, av: pick(b, 11), anims: ['idle-talking'], x: x - dz * 0.6, z: z + dx * 0.6, ry: Math.atan2(dz, -dx), anim: 'idle-talking' }); out.push({ key: `talk${b.id}_1`, av: pick(b, 12), anims: ['idle-talkingphone', 'idle-talking'], x: x + dz * 0.6, z: z - dx * 0.6, ry: Math.atan2(-dz, dx), anim: b.id % 4 ? 'idle-talking' : 'idle-talkingphone' }); } }
      const born = W.birth?.get(b.id); if (born !== undefined && U.uTime.value - born < 50 && day && b.size) { for (let k = 0; k < 2; k++) { const p = free(b, [R - 1, R - 2.2]); if (p) out.push({ key: `bld${b.id}_${k}`, av: 5, anims: ['hammering', 'shovel-dig'], x: p[0] + k * 1.4, z: p[1], ry: p[2] + Math.PI, anim: k ? 'shovel-dig' : 'hammering' }); } }
      if (b.type === 'amphitheater' && W.life.x24?.spot?.count) { for (let k = 0; k < 6; k++) { const [x, z] = toWorld(b, (k % 3 - 1) * 2.4, 1 + Math.floor(k / 3) * 2); out.push({ key: `dance${b.id}_${k}`, av: pick(b, 14 + k), anims: ['dance-simple', 'dance-charleston'], x, z, ry: b.rot * Math.PI / 2, anim: k % 2 ? 'dance-charleston' : 'dance-simple' }); } }
      if (b.type === 'stadium' && W.v25?.match && day) { for (let k = 0; k < 4; k++) { const a = k * 1.4 + b.id, r = b.size * 5 + 3; out.push({ key: `fan${b.id}_${k}`, av: pick(b, 20 + k), anims: ['cheer-two-arms'], x: b.cx + Math.cos(a) * r, z: b.cz + Math.sin(a) * r, ry: Math.atan2(b.cx - (b.cx + Math.cos(a) * r), b.cz - (b.cz + Math.sin(a) * r)), anim: 'cheer-two-arms' }); } }
    }
    // ən yaxın 14 nəfər
    for (const o of out) o.d = Math.hypot(o.x - gx, o.z - gz); out.sort((a, b) => a.d - b.d); return out.slice(0, ERA.on && ERA.i < 2 ? 0 : LITE.on ? 3 : (({ low: 5, medium: 10, high: 14 })[W.quality] ?? 10));
  }

  update(dt, rdt, h, cam) {
    const L = this.L, W = L.w; if (!L.roads) return; this.t += rdt; const list = W.list || [], st = W.st22 || {}, far = cam.dist > 260, gx = W.goal?.x ?? cam.position.x, gz = W.goal?.z ?? cam.position.z, near = (x, z, r) => Math.abs(x - gx) < r && Math.abs(z - gz) < r, night = U.uNight.value, rain = W.sky.wx.rain > 0.2, day = h > 7 && h < 20, deep = L.x23?.deep || [];
    const free = (b, rs) => { for (const r of rs) { const q = L.street?._freeAround(b, r); if (q) return q; } return null; };
    for (const p of this.props) p.begin();

    // --- yeni binalar: GLB modeli binanın yerinə qoyulur
    for (const b of list) { if (b.type === 'seafort') { this.fort.put(b.cx, 0, b.cz, b.rot * Math.PI / 2 + Math.PI); for (let k = 0; k < 4; k++) { const [x, z] = toWorld(b, -9 + k * 6, 13); this.cannon.put(x, 0.05, z, b.rot * Math.PI / 2); } }
      else if (b.type === 'spacedish') { const [x, z] = toWorld(b, -3, -3); this.dish.put(x, 0, z, b.rot * Math.PI / 2 + 0.6); const [x2, z2] = toWorld(b, 9, 9); this.radome.put(x2, 0, z2, 0); } }

    // --- küçə əşyaları (yaxında)
    if (!far) {
      const fx = W.roads22?.fix || []; let nc = 0; for (const q of fx) { if (nc > 9) break; const x = (q % N) * T + 5, z = ((q / N) | 0) * T + 5; if (!near(x, z, 200)) continue; for (const [a, c] of [[-2.2, -2.2], [2.2, 2.2], [-2.2, 2.2]]) this.cone.put(x + a, 0.06, z + c, a); nc++; }
      for (const b of list) { if (!near(b.cx, b.cz, 200)) continue; const R = b.size * 5;
        if (['oldhouse', 'caravan', 'bazaar', 'boulevard', 'fortress'].includes(b.type)) { for (const [cx, cz] of [[-1, 1], [1, 1]]) { const [x, z] = toWorld(b, cx * (R - 0.6), R - 0.6); this.lantern.put(x, 0.05, z, b.rot * Math.PI / 2 + (cx > 0 ? Math.PI : 0), 1); } if (b.type !== 'boulevard' && b.id % 2 === 0) { const p = free(b, [R - 1.8, R - 3]); if (p) this.well.put(p[0], 0.02, p[1], b.id); } }
        if ((b.type === 'cityhall' || b.type === 'shop' || b.type === 'market') && b.id % 3 === 0 && !(ERA.on && ERA.i < 2)) { const [x, z] = toWorld(b, R - 0.7, R - 0.5); this.phone.put(x, 0.05, z, b.rot * Math.PI / 2 + Math.PI); }
        if (['beach', 'boulevard', 'pierfood', 'marina', 'hotel'].includes(b.type)) { for (const [cx, cz] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) { const [x, z] = toWorld(b, cx * (R - 1.2), cz * (R - 1.2)); this.palm.put(x, 0.02, z, b.id + cx * 2 + cz, 0.8 + hash(b.id + cx) * 0.3); } }
        if (['fishport', 'marina', 'regatta'].includes(b.type)) { for (let k = 0; k < 4; k++) { const p = free(b, [R - 0.6 - (k % 2), R - 2.5]); if (p) this.barrel.put(p[0] + (k > 1 ? 0.9 : 0), 0.02, p[1], k); }
          let best = null, bd = 1e9; for (const p of deep) { const d = Math.hypot(p[0] - b.cx, p[1] - b.cz); if (d < bd) { bd = d; best = p; } } if (best && bd < 80) { const a = Math.atan2(best[0] - b.cx, best[1] - b.cz); for (let k = 0; k < 3; k++) this.buoy.put(best[0] + Math.cos(a + k * 2) * 6, -0.3 + Math.sin(this.t * 1.3 + k) * 0.08, best[1] + Math.sin(a + k * 2) * 6, this.t * 0.2 + k); } }
        if (['dealer', 'hotel', 'pearl'].includes(b.type)) { const a = L.access(b.id); if (a !== null && a !== undefined) { let dx = (a % N) * T + 5 - b.cx, dz = ((a / N) | 0) * T + 5 - b.cz; const l = Math.hypot(dx, dz) || 1; dx /= l; dz /= l; const e = b.size * T / 2 - 2.2; this.car.put(b.cx + dx * e - dz * 3, 0.03, b.cz + dz * e + dx * 3, Math.atan2(dz, -dx)); } }
      }
      // yeni il: bələdiyyənin yanında böyük yolka və hədiyyələr (15 dekabr – 10 yanvar)
      const dt0 = st.date || [0, 5, 1], xmas = (dt0[1] === 11 && dt0[2] >= 15) || (dt0[1] === 0 && dt0[2] <= 10), hall = list.find((b) => b.type === 'cityhall');
      if (L.x24) L.x24.glbTree = xmas && this.xtree.ready;
      if (xmas && hall) { const a = L.access(hall.id); let px = hall.cx + hall.size * 5 + 3, pz = hall.cz; if (a !== null && a !== undefined) { px = ((a % N) * T + 5 + hall.cx) / 2; pz = ((((a / N) | 0) * T + 5) + hall.cz) / 2; } this.xtree.put(px, 0.02, pz, 0); for (let k = 0; k < 6; k++) { const an = k / 6 * TAU, g = this.gifts[k % 3]; g.put(px + Math.cos(an) * 2.6, 0.02, pz + Math.sin(an) * 2.6, an * 2); } }
      // akvarium balıqları
      for (const b of list) { if ((b.type !== 'aquarium' && b.type !== 'oceanarium') || !near(b.cx, b.cz, 120)) continue; for (let i = 0; i < (LITE.on ? 4 : 12); i++) { const p = this.t * (0.2 + (i % 4) * 0.05) + i * 0.9, [x, z] = toWorld(b, Math.sin(p) * 6, 3.5 + Math.cos(p * 1.6 + i) * 1.5); this.fish.put(x, 1 + (i % 5) * 0.55 + Math.sin(this.t + i) * 0.1, z, b.rot * Math.PI / 2 + (Math.cos(p) > 0 ? Math.PI / 2 : -Math.PI / 2)); } }
    }

    // --- at arabası: köhnə şəhər/bulvar varsa, gündüz bələdiyyənin ətrafında gəzir
    const anchor = list.find((b) => ['oldhouse', 'caravan', 'boulevard', 'bazaar'].includes(b.type)), hall = list.find((b) => b.type === 'cityhall');
    let horse = null;
    if (anchor && hall && day && !rain) { const key = `${anchor.id}|${L.roads.size}`; if (key !== this.carriageKey) { this.carriageKey = key; this.carriage = null; const s = L.access(anchor.id), e = L.access(hall.id); const p = s !== null && e !== null && s !== e ? L.route(s, e) : null; if (p && p.length > 2) this.carriage = L.curve(p, (q) => (L.roads.get(q) === 'avenue' ? 3.6 : 2.6)); }
      const c = this.carriage; if (c && near(c.pts[0][0], c.pts[0][1], 260)) { const per = c.total * 2, u = (this.t * 2.2) % per, s = u < c.total ? u : per - u, [x, z, r0] = along(c, s), r = r0 + (u < c.total ? 0 : Math.PI), [wx, wz] = along(c, Math.max(0, Math.min(c.total, s + (u < c.total ? -3.6 : 3.6)))); this.wagon.put(wx, 0.02, wz, r); horse = { x, z, r }; } }

    // --- animasiyalı aktyorlar: planı 1 saniyədə bir yenilə
    if ((this.planT -= rdt) <= 0 || !this.plan) { this.planT = 1; this.plan = far ? [] : this._plan(list, h, rain, W, near, gx, gz, deep, free, horse); }
    else if (horse) { const hp = this.plan.find((o) => o.key === 'carriage'); if (hp) { hp.x = horse.x; hp.z = horse.z; hp.ry = horse.r; } }
    const used = new Set();
    for (const o of this.plan) { const a = this._get(o.key, o.make); if (!a) continue; used.add(o.key);
      let x = o.x, z = o.z, ry = o.ry; if (o.move) [x, z, ry] = o.move(this.t); this._place(a, x, z, ry, o.anim); if (o.y) a.obj.position.y = o.y(this.t); if (o.dog) { const d = this._get(o.key + 'd', () => animal('dog', ['walk'])); if (d) { used.add(o.key + 'd'); this._place(d, o.dog.x, o.dog.z, o.dog.ry, 'walk'); } } }
    for (const [k, e] of this.pool) { if (!e.actor) continue; if (!used.has(k)) e.actor.obj.visible = false; else e.actor.mix.update(rdt); if (this.t - e.seen > (LITE.on ? 8 : 30) && !used.has(k)) { this.scene.remove(e.actor.obj); this.pool.delete(k); } }
    for (const p of this.props) p.end();
  }

  _plan(list, h, rain, W, near, gx, gz, deep, free, horse) {
    const out = [], day = h > 7 && h < 20, night = h > 21 || h < 5;
    // insanlar
    for (const o of this._humans(list, h, rain, W, near, gx, gz)) { const av = o.av % 10, anims = o.anims; out.push({ key: o.key + '|' + av, make: () => human(av, anims), x: o.x, z: o.z, ry: o.ry, anim: o.anim, dog: o.dog }); if (o.dog) out[out.length - 1].dogKey = true; }
    // pişiklər: həyətlərdə
    let nc = 0; for (const b of list) { if (nc >= 4) break; const c = W.catalog?.buildings?.[b.type]?.cat; if (c !== 'housing' || !near(b.cx, b.cz, 90) || b.id % 3 !== 0 || rain) continue; const p = free(b, [b.size * 5 - 0.8, b.size * 5 - 2]); if (!p) continue; const mode = ['sit', 'sleep', 'scratch-ear', 'idle', 'walk'][b.id % 5]; const k = `cat${b.id}`;
      out.push({ key: k, make: () => animal('cat', ['sit', 'sleep', 'scratch-ear', 'idle', 'walk']), x: p[0], z: p[1], ry: p[2] + b.id, anim: mode, move: mode === 'walk' ? ((t) => { const a = t * 0.25 + b.id; return [p[0] + Math.cos(a) * 1.4, p[1] + Math.sin(a) * 1.4, a + Math.PI]; }) : null }); nc++; }
    // parkda it oyunu
    for (const b of list) { if (!['park', 'bigpark'].includes(b.type) || !near(b.cx, b.cz, 100) || !day || rain || b.id % 2) continue; const p = free(b, [b.size * 5 - 2.6, 2.5]); if (!p) continue; out.push({ key: `dogp${b.id}`, make: () => animal('dog', ['fetch', 'play-bow', 'run', 'idle']), x: p[0], z: p[1], ry: p[2], anim: ['fetch', 'play-bow'][Math.floor(this.t / 6) % 2] }); break; }
    // qağayılar: suyun üstündə uçur, sahil binalarında dayanır
    if (deep.length && day) { let best = null, bd = 1e9; for (const p of deep) { const d = Math.hypot(p[0] - gx, p[1] - gz); if (d < bd) { bd = d; best = p; } } if (best && bd < 160) for (let k = 0; k < 5; k++) { const r = 10 + k * 3, sp = 0.18 + k * 0.03, ph = k * 1.3; out.push({ key: `gull${k}`, make: () => animal('gull', ['glide', 'flap']), anim: k % 2 ? 'glide' : 'flap', move: (t) => { const a = t * sp + ph; return [best[0] + Math.cos(a) * r, best[1] + Math.sin(a) * r, Math.atan2(-Math.sin(a), Math.cos(a))]; }, y: (t) => 7 + k * 1.5 + Math.sin(t * 0.7 + k) }); } }
    for (const b of list) { if (!['beach', 'fishport', 'pierfood', 'marina'].includes(b.type) || !near(b.cx, b.cz, 100) || !day) continue; for (let k = 0; k < 2; k++) { const p = free(b, [b.size * 5 - 0.5 - k, b.size * 5 - 2]); if (p) out.push({ key: `gulls${b.id}_${k}`, make: () => animal('gull', ['idle', 'walk']), x: p[0] + k, z: p[1], ry: p[2] + k * 2, anim: 'idle' }); } break; }
    // zoopark: atlar və panda
    for (const b of list) { if (b.type !== 'zoo' || !near(b.cx, b.cz, 140)) continue; for (let k = 0; k < 2; k++) { const [x, z] = toWorld(b, -6 + k * 3, -5); out.push({ key: `zh${b.id}_${k}`, make: () => animal('horse', ['eating', 'idle', 'walk']), x, z, ry: k * 2.5, anim: k ? 'eating' : 'idle' }); } const [x, z] = toWorld(b, 5, 4); out.push({ key: `zp${b.id}`, make: () => animal('panda', ['idle', 'sit', 'walk']), x, z, ry: 1, anim: ['idle', 'sit'][Math.floor(this.t / 8) % 2] }); }
    // at arabası
    if (horse) out.push({ key: 'carriage', make: () => animal('horse', ['walk', 'trot']), x: horse.x, z: horse.z, ry: horse.r, anim: 'walk' });
    // tülkü gecə parkda, maral şəhər parkında
    for (const b of list) { if (!['park', 'bigpark'].includes(b.type) || !near(b.cx, b.cz, 100)) continue; if (night) out.push({ key: `fox${b.id}`, make: () => animal('fox'), anim: 'walk', move: (t) => { const a = t * 0.12 + b.id, r = b.size * 5 - 2; return [b.cx + Math.cos(a) * r, b.cz + Math.sin(a) * r, Math.atan2(-Math.sin(a), Math.cos(a))]; } }); if (b.type === 'bigpark' && day) { const p = free(b, [b.size * 5 - 3, 6]); if (p) out.push({ key: `deer${b.id}`, make: () => animal('deer'), x: p[0], z: p[1], ry: p[2] }); } break; }
    // akvarium köpəkbalığı
    for (const b of list) { if ((b.type !== 'aquarium' && b.type !== 'oceanarium') || !near(b.cx, b.cz, 120)) continue; out.push({ key: `shark${b.id}`, make: () => shark(), anim: 'swim', move: (t) => { const p = t * 0.15 + b.id, [x, z] = toWorld(b, Math.sin(p) * 5, 3.6 + Math.cos(p * 2) * 0.6); return [x, z, b.rot * Math.PI / 2 + (Math.cos(p) > 0 ? Math.PI / 2 : -Math.PI / 2)]; }, y: () => 2.2 }); if (this.L.x27) this.L.x27.glbShark = true; }
    return out;
  }
}
