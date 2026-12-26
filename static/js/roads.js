// Yol şəbəkəsinin həndəsəsi: səkilər, zolaqlar, piyada keçidləri, körpülər, işıqforlar, dirəklər.
import { Geo, FX, T } from './geo.js';
import { ERA } from './eraflag.js';

const N = 64;
const ASPH = 0x4d5257, ASPH2 = 0x454a50, WALK = 0xcfc7b8, CURB = 0xe4ddd0, WHITE = 0xf2f0e8, YEL = 0xf0c04a;
export const DIRS = [[0, 1], [1, 0], [0, -1], [-1, 0]];

const OLDST = 0xb5ad9f, OLDW = 0xd8c9ab;
export function buildRoads(roads, water, old = null) {
  const g = new Geo(), lamps = [], props = [], E = ERA.on ? ERA.i : 3;   // V36: XV əsrdə torpaq yol, neft bumunda daş döşəmə, işıqfor yalnız Sovet dövründən
  for (const [t, kind] of roads) {
    const x = t % N, z = (t / N) | 0, cx = x * T + 5, cz = z * T + 5, av = kind === 'avenue', wet = water[t] === '1';
    const c = DIRS.map(([dx, dz]) => (x === 0 && dx === -1 && roads.get(t) === 'avenue' && z === 30) || (x + dx >= 0 && x + dx < N && z + dz >= 0 && z + dz < N && roads.has((z + dz) * N + x + dx)));
    const n = c.filter(Boolean).length, hw = av ? 4.25 : 3.4, sw = 5 - hw, sh = 0.2;
    const st = !!old?.has(t) || E < 2, col = E === 0 ? 0xa08e6c : st ? OLDST : av ? ASPH2 : ASPH, RF = st ? 0 : FX.ROAD, WK = st ? OLDW : WALK;   // V29: İçərişəhərdə daş döşəmə
    g.flat(cx, 0.07, cz, hw * 2, hw * 2, col, RF);
    DIRS.forEach(([dx, dz], i) => {
      const ox = cx + dx * (hw + sw / 2), oz = cz + dz * (hw + sw / 2), w = dx ? sw : hw * 2, d = dz ? sw : hw * 2;
      if (c[i]) g.flat(ox, 0.07, oz, w, d, col, RF); else { g.box(ox, 0, oz, w, sh, d, WK); g.flat(cx + dx * (hw + 0.08), sh + 0.01, cz + dz * (hw + 0.08), dx ? 0.16 : hw * 2, dz ? 0.16 : hw * 2, CURB); }
    });
    for (const sx of [-1, 1]) for (const sz of [-1, 1]) g.box(cx + sx * (hw + sw / 2), 0, cz + sz * (hw + sw / 2), sw, sh, sw, WK);
    const straightZ = c[0] && c[2] && !c[1] && !c[3], straightX = c[1] && c[3] && !c[0] && !c[2], straight = straightX || straightZ || n === 1;
    const alongX = straightX || (n === 1 && (c[1] || c[3]));
    const bar = (u, v, lu, lv, color, y = 0.085) => (st ? g : alongX ? g.flat(cx + u, y, cz + v, lu, lv, color, FX.ROAD) : g.flat(cx + v, y, cz + u, lv, lu, color, FX.ROAD));
    if (straight && n) {
      if (av) {
        const [a, b] = [0, 1.1];
        alongX ? g.box(cx + a, 0, cz, 10, 0.26, b, CURB) : g.box(cx, 0, cz, b, 0.26, 10, CURB);
        alongX ? g.flat(cx, 0.27, cz, 10, 0.8, 0x86ad58, FX.GRASS) : g.flat(cx, 0.27, cz, 0.8, 10, 0x86ad58, FX.GRASS);
        if (!wet) {
          // Bulvarın ortasında alçaq gül zolağı və aralı ağaclar.
          const u=(x+z)%2?2.6:-2.6;
          g.tree(cx+(alongX?u:0),cz+(alongX?0:u),.64,(x+z)%3===0?1:0);
          g.box(cx,.25,cz,alongX?8.8:.55,.38,alongX?.55:8.8,0x41632c);
          for(let j=-4;j<=4;j++){
            const a=j*.94, v=j%2*.16;
            g.ball(cx+(alongX?a:v),.68,cz+(alongX?v:a),.185,.14,.185,[0xeb4861,0xffb949,0xfff3c2][(j+4+x+z)%3],0);
          }
        }
        for (const v of [-2.4, 2.4]) for (const u of [-3.3, 0, 3.3]) bar(u, v, 1.7, 0.12, WHITE);
      } else for (const u of [-3.75, -1.25, 1.25, 3.75]) bar(u, 0, 1.3, 0.14, WHITE);
      for (const v of [-hw + 0.2, hw - 0.2]) bar(0, v, 10, 0.09, av ? YEL : 0xb9b7b0);
      if (n === 1 && !wet) {   // dalan: yolun sonunda qırmızı-ağ maneə
        const i = c.findIndex(Boolean), [dx, dz] = DIRS[(i + 2) % 4], ex = cx + dx * (hw - 0.4), ez = cz + dz * (hw - 0.4);
        for (const k of [-hw + 0.5, hw - 0.5]) g.box(ex + (dx ? 0 : k), 0.07, ez + (dz ? 0 : k), 0.12, 0.95, 0.12, 0x5a5f63, FX.METAL);
        for (let j = 0; j < 8; j++) { const k = -hw + 0.5 + (j + 0.5) * (hw * 2 - 1) / 8; g.box(ex + (dx ? 0 : k), 0.72, ez + (dz ? 0 : k), dx ? 0.08 : (hw * 2 - 1) / 8, 0.22, dz ? 0.08 : (hw * 2 - 1) / 8, j % 2 ? 0xf4f4f2 : 0xc8202a); }
      }
      if (!wet && (x + z) % 3 === 2) {                 // küçə əşyası: yanğın kranı, zibil qabı, elektrik qutusu, qəhvə arabası
        const h = Math.sin(x * 12.9898 + z * 78.233) * 43758.5453, r = h - Math.floor(h), side = (x * 7 + z) % 2 ? 1 : -1, v = side * (hw + sw * 0.55), u = (x * 3 + z) % 2 ? 2.7 : -2.7;
        const k = r < 0.34 ? 'trash' : r < 0.56 ? 'hydrant' : r < 0.74 ? 'box' : r < 0.82 ? 'cart' : r < 0.92 ? 'bench' : null;
        if (k && (E >= 2 || (E === 1 && (k === 'bench' || k === 'cart')))) { const px = alongX ? cx + u : cx + v, pz = alongX ? cz + v : cz + u, rot = alongX ? (side < 0 ? 0 : Math.PI) : (side < 0 ? Math.PI / 2 : -Math.PI / 2); props.push([k, px, pz, rot]); }
      }
      if(!wet && (x+z)%3===1) {
        const bench=(u,y,v,w,h,d,c)=>alongX?g.box(cx+u,y,cz+v,w,h,d,c):g.box(cx+v,y,cz+u,d,h,w,c);
        const edge=hw+sw*.53;
        for(const a of [-.78,.78])bench(a,.21,edge,.09,.5,.4,0x30383b);
        for(const a of [-.17,0,.17])bench(0,.65,edge+a,2.12,.09,.14,0x98683f);
        for(const y of [.83,1.02])bench(0,y,edge+.23,2.12,.16,.07,0x8d6a46);
        for(const a of [-.78,.78])bench(a,.7,edge+.27,.07,.44,.1,0x30383b);
        bench(-1.83,.2,edge,.43,.78,.43,0x25554c);
        bench(-1.83,1,edge,.51,.09,.5,0x192e33);
      }
      if ((x + z) % 2 === 0 && E === 1) {        // V36: neft bumu – qaz fənəri
        const s = (x + z) % 4 === 0 ? 1 : -1, lx = alongX ? cx : cx + s * (hw + sw * 0.6), lz = alongX ? cz + s * (hw + sw * 0.6) : cz;
        g.cyl(lx, 0.2, lz, 0.16, 0.1, 0.5, 0x1f2326, 8, FX.METAL); g.cyl(lx, 0.7, lz, 0.06, 0.05, 2.9, 0x1f2326, 6, FX.METAL); g.box(lx, 3.6, lz, 0.42, 0.5, 0.42, 0xffcf7a, FX.GLOW); g.cone(lx, 4.1, lz, 0.36, 0.35, 0x1f2326, 4, FX.METAL, 0, Math.PI / 4);
        lamps.push([lx, lz]);
      }
      if ((x + z) % 2 === 0 && E >= 2) {
        const s = (x + z) % 4 === 0 ? 1 : -1, lx = alongX ? cx : cx + s * (hw + sw * 0.6), lz = alongX ? cz + s * (hw + sw * 0.6) : cz;
        g.cyl(lx, 0.2, lz, 0.09, 0.06, 5.6, 0x39434a, 6, FX.METAL);
        const ax = alongX ? lx : lx - s * 1.5, az = alongX ? lz - s * 1.5 : lz;
        g.beam(lx, 5.7, lz, ax, 5.95, az, 0.09, 0x39434a, FX.METAL); g.box(ax, 5.78, az, alongX ? 0.4 : 0.9, 0.13, alongX ? 0.9 : 0.4, 0xffd89a, FX.GLOW);
        g.cyl(lx,.2,lz,.19,.135,.81,0x1c3639,8);
        for(const y of [.92,4.41,5.68])g.cyl(lx,y,lz,.121,.121,.09,0xe8ae4d,8);
        g.beam(lx,4.83,lz,ax,5.95,az,.061,0x374448,FX.METAL);
        g.box(ax,5.91,az,alongX?.47:.96,.095,alongX?.96:.47,0x26343b);
        lamps.push([ax, az]);
      }
    } else if (n >= 3) {
      DIRS.forEach(([dx, dz], i) => {
        if (!c[i] || st) return;
        for (let k = -3; k <= 3; k++) { const s = k * (hw / 3.6), px = cx + dx * 4.25 + (dx ? 0 : s), pz = cz + dz * 4.25 + (dz ? 0 : s); g.flat(px, 0.088, pz, dx ? 1.2 : 0.5, dz ? 1.2 : 0.5, WHITE, FX.ROAD); }
      });
      if (E >= 2) [[1, 1], [-1, -1]].forEach(([sx, sz], i) => {
        const px = cx + sx * (hw + sw * 0.45), pz = cz + sz * (hw + sw * 0.45);
        g.box(px, 0.2, pz, 0.12, 3.6, 0.12, 0x2c3338, FX.METAL); g.box(px, 2.7, pz, 0.36, 1.1, 0.36, 0x1d2226);
        for (const [a, b, w, d, f] of [[0.2, 0, 0.06, 0.22, 0], [-0.2, 0, 0.06, 0.22, 0], [0, 0.2, 0.22, 0.06, 1], [0, -0.2, 0.22, 0.06, 1]]) { signal(g, px + a, 3.45, pz + b, w, d, 0.6 * f); signal(g, px + a, 2.95, pz + b, w, d, 0.2 + 0.4 * f); }
      });
      if (E >= 1) lamps.push([cx, cz]);
    }
    if (wet) {   // körpü: nazik tabliya, altında iki tir, dayaqlar və başlıqları, beton parapet; altından su görünür
      const az = alongX ? 0 : 1, L2 = (u, v) => (az ? [cx + u, cz + v] : [cx + v, cz + u]);
      g.box(cx, -0.42, cz, 10, 0.4, 10, 0xcfc9bc); g.box(cx, -0.5, cz, 10.2, 0.12, 10.2, 0x9a958c);
      for (const s2 of [-3.1, 3.1]) { const [bx, bz] = L2(s2, 0); g.box(bx, -1.25, bz, az ? 0.7 : 10, 0.8, az ? 10 : 0.7, 0xb9b3a7); }
      DIRS.forEach(([dx, dz], i) => {
        if (c[i]) return;
        const ex = cx + dx * 4.85, ez = cz + dz * 4.85;
        g.box(ex, 0.2, ez, dx ? 0.3 : 10, 0.7, dz ? 0.3 : 10, 0xe2ddd2); g.box(ex, 0.9, ez, dx ? 0.38 : 10, 0.08, dz ? 0.38 : 10, 0xf4f1e8); g.box(ex + dx * 0.16, -0.5, ez + dz * 0.16, dx ? 0.06 : 10, 0.7, dz ? 0.06 : 10, 0x8f8a80);
        for (const k of [-4.4, 4.4]) g.box(ex + (dx ? 0 : k), 0.2, ez + (dz ? 0 : k), 0.42, 0.85, 0.42, 0xf4f1e8);
      });
      if ((x + z) % 2 === 0) { const [qx, qz] = L2(0, 0); g.box(qx, -1.95, qz, az ? 9 : 1.3, 0.7, az ? 1.3 : 9, 0xc7c0b1); for (const s2 of [-3, 3]) { const [px, pz] = L2(s2, 0); g.cyl(px, -8, pz, 0.75, 0.75, 6.2, 0xbdb6a8, 12); g.cyl(px, -2.1, pz, 0.95, 0.75, 0.3, 0xc7c0b1, 12); } if (av) for (const s of [-1, 1]) { const px = cx + (alongX ? 0 : s * 4.6), pz = cz + (alongX ? s * 4.6 : 0); if ((x + z) % 8 === 0) { g.box(px, 0, pz, 0.8, 16, 0.8, 0xf4f1e8); for (const q of [-18, -11, 11, 18]) g.beam(px, 15.5, pz, px + (alongX ? q : 0), 0.4, pz + (alongX ? 0 : q), 0.12, 0xf4f1e8); } } }
    } else if (straight && n) {   // körpünün sahil başı: su tərəfə gedən yarıda parapet və yamaclı istinad divarı
      DIRS.forEach(([dx, dz], i) => {
        const nt = (z + dz) * N + x + dx; if (!c[i] || water[nt] !== '1') return;
        for (const s2 of [-1, 1]) { const ox = cx + (dx ? dx * 2.5 : s2 * 4.85), oz = cz + (dz ? dz * 2.5 : s2 * 4.85);
          g.box(ox, 0.2, oz, dx ? 5 : 0.3, 0.7, dz ? 5 : 0.3, 0xe2ddd2); g.box(ox, 0.9, oz, dx ? 5 : 0.38, 0.08, dz ? 5 : 0.38, 0xf4f1e8); g.box(ox + (dx ? dx * 1.5 : 0), -1.6, oz + (dz ? dz * 1.5 : 0), dx ? 2 : 0.8, 1.8, dz ? 2 : 0.8, 0xc7c0b1); }
      });
    }
  }
  const geo = g.build();
  return { geo, lamps, plants: g.plants, props };
}
function signal(g, x, y, z, w, d, code) { const keep = g.rnd; g.rnd = () => code + 0.05; g.box(x, y, z, w, 0.26, d, 0x222222, FX.SIGNAL); g.rnd = keep; }
