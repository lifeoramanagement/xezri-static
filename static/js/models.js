// Bütün tikililərin prosedur 3D modelləri. Mərkəz (0,0,0), fasad +z tərəfə baxır.
import './cars.js';
import { Geo, FX, T } from './geo.js';
import { BINA, OLD29, pick28, ERA36 } from './bina29.js';
import { ERA, LEAN } from './eraflag.js';

const C = {
  stone: 0xe3d3b4, cream: 0xf2e8d5, white: 0xf4f2ec, pave: 0xc9c1b2, pave2: 0xb5ad9f, asphalt: 0x565b60, lawn: 0x86ad58, dark: 0x3a4147, terra: 0xb9583a,
  terra2: 0xa34a33, slate: 0x56636d, teal: 0x2d7f86, wood: 0x98683f, brick: 0xa75f46, concrete: 0xb8b7b0, metal: 0x9aa4a9, gold: 0xe0aa3e, water: 0x3fa7bd, sand: 0xdcc69a,
};
const ROOFS = [C.terra, C.terra2, 0x8c4a3a, 0x5c6b70, 0x3f7f7c, 0xc47a45];

function lot(g, s, color = C.lawn, fx = FX.GRASS) {
  g.flat(0, 0.05, 0, s * T, s * T, color, fx);
}
function path(g, x, z, w, d, c = C.pave) { g.flat(x, 0.09, z, w, d, c); }
function fence(g, s, c = 0xf1ece0) {
  const h = s * T / 2 - 0.45;
  for (const [x, z, w, d] of [[-h, 0, 0.12, h * 2], [h, 0, 0.12, h * 2], [0, -h, h * 2, 0.12]]) g.box(x, 0.05, z, w, 0.8, d, c);
}
function door(g, x, z, w = 1.2, h = 2.2, c = 0x6b4630) {
  g.box(x, 0.1, z, w + 0.4, h + 0.25, 0.14, 0xf5f1e8); g.box(x, 0.1, z + 0.06, w, h, 0.12, c);
}
function glassDoor(g, x, z, w = 3, h = 2.8) { g.box(x, 0.1, z, w + 0.3, h + 0.2, 0.2, C.dark, FX.METAL); g.win(x, z, 0, 0, 0.15, 0.12, w, h, null, 0x86b7c4); }
function awning(g, x, y, z, w, d, a, b) {
  const n = Math.max(3, Math.round(w / 0.8)), k = w / n;
  for (let i = 0; i < n; i++) { const u = x - w / 2 + (i + 0.5) * k; g.quad([u - k / 2, y - 0.55, z + d], [u + k / 2, y - 0.55, z + d], [u + k / 2, y, z], [u - k / 2, y, z], i % 2 ? a : b); g.box(u, y - 0.85, z + d, k, 0.3, 0.05, i % 2 ? a : b); }
}
function umbrella(g, x, z, c) {
  g.box(x, 0.1, z, 0.08, 2.3, 0.08, 0xdddddd); g.cone(x, 2.1, z, 1.35, 0.6, c, 8); g.cyl(x, 0.75, z, 0.6, 0.6, 0.06, 0xffffff, 10);
  for (const a of [0, 2.1, 4.2]) g.box(x + Math.cos(a) * 0.95, 0.08, z + Math.sin(a) * 0.95, 0.4, 0.5, 0.4, 0x8d6a46);
}
function roofClutter(g, y, w, n = 3) {
  for (let i = 0; i < n; i++) g.ac((g.rnd() - 0.5) * w, y, (g.rnd() - 0.5) * w);
  g.box(-w * 0.28, y, -w * 0.22, 3, 2.4, 2.6, 0xcfc8ba); g.box(-w * 0.28, y + 2.4, -w * 0.22, 3.3, 0.18, 2.9, 0x8d8a82);
}
// Sərnişin təyyarəsi: gövdə ellipsoid, qanadlar, quyruq, mühərriklər. ry: fırlanma, s: miqyas
function plane(g, ox, oz, s, ry = 0) {
  const cs = Math.cos(ry), sn = Math.sin(ry), P = (x, z) => [ox + x * cs + z * sn, oz - x * sn + z * cs], y = 2.2 * s;
  let [x, z] = P(0, 0); g.ball(x, y, z, 1.35 * s, 1.35 * s, 7.6 * s, 0xf4f6f7, 1, FX.METAL); g.box(x, y - 0.35 * s, z, 17 * s, 0.3 * s, 3 * s, 0xe6e9eb, FX.METAL, ry);
  [x, z] = P(0, -6.3); g.box(x, y + 0.3 * s, z, 6 * s, 0.25 * s, 1.5 * s, 0xe6e9eb, FX.METAL, ry); g.box(x, y + 0.5 * s, z, 0.25 * s, 3.1 * s, 2 * s, 0x2d6f9a, FX.METAL, ry);
  for (const sx of [-3.4, 3.4]) { [x, z] = P(sx, 0.8); g.ball(x, y - 1 * s, z, 0.55 * s, 0.55 * s, 1.3 * s, 0x9aa3a8, 1, FX.METAL); }
  [x, z] = P(0, 0); g.box(x, y + 0.2 * s, z, 2.72 * s, 0.32 * s, 9 * s, 0x2b3a44, FX.WIN, ry); [x, z] = P(0, 6.6); g.box(x, y + 0.45 * s, z, 1.4 * s, 0.45 * s, 0.9 * s, 0x2b3a44, FX.WIN, ry);
  for (const sx of [-1, 1]) { [x, z] = P(sx * 1.6, 1); g.box(x, 0, z, 0.2 * s, y - 1 * s, 0.2 * s, 0x3b3f42, FX.METAL); } [x, z] = P(0, 5); g.box(x, 0, z, 0.2 * s, y - 1 * s, 0.2 * s, 0x3b3f42, FX.METAL);
}
function parapet(g, x, y, z, w, d, c = 0xe9e3d6, h = 0.7) {
  for (const s of [1, -1]) { g.box(x, y, z + s * (d / 2 - 0.15), w, h, 0.3, c); g.box(x + s * (w / 2 - 0.15), y, z, 0.3, h, d, c); }
  if (w * d > 36 && !g.bare) roof(g, x, y, z, w - 1.2, d - 1.2);
}
// Düz damın real həyatı: kondisioner blokları, su çəni, ventilyasiya, peyk antenası, qapı köşkü
function roof(g, x, y, z, w, d) {
  const R = () => g.rnd(), n = Math.min(7, 2 + ((w * d) / 40) | 0);
  g.box(x - w / 2 + 1.4, y, z - d / 2 + 1.3, 2.2, 2.3, 2, 0xd9d3c6); g.box(x - w / 2 + 1.4, y + 2.3, z - d / 2 + 1.3, 2.5, 0.18, 2.3, 0x8d8a83);   // pilləkən köşkü
  for (let i = 0; i < n; i++) { const ax = x + (R() - 0.3) * (w - 3), az = z + (R() - 0.5) * (d - 3); g.box(ax, y, az, 1.1, 0.75, 0.8, 0xc9ccc9, FX.METAL); g.cyl(ax, y + 0.76, az, 0.28, 0.28, 0.04, 0x3b3f42, 10); }
  if (R() < 0.6) { const tx = x + w / 2 - 1.6, tz = z + d / 2 - 1.6; for (const [i, j] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) g.box(tx + i * 0.6, y, tz + j * 0.6, 0.12, 1.2, 0.12, 0x6f7478, FX.METAL); g.cyl(tx, y + 1.2, tz, 0.95, 0.95, 1.6, R() < 0.5 ? 0xe6e6e1 : 0x4c7fa8, 14); }
  for (let i = 0; i < 3; i++) g.cyl(x + (R() - 0.5) * (w - 2), y, z + (R() - 0.5) * (d - 2), 0.16, 0.16, 0.9, 0x9fa3a5, 8, FX.METAL);
  if (R() < 0.45) { const sx = x + (R() - 0.5) * (w - 3), sz = z + (R() - 0.5) * (d - 3); g.box(sx, y, sz, 0.08, 1, 0.08, 0x7b7f82, FX.METAL); g.dome?.(sx, y + 1.15, sz, 0.5, 0.25, 0xeef0ef); }
}
function plus(g, x, y, z, s, c = 0xe2504a) { g.box(x, y - s / 2, z, s * 0.32, s, 0.16, c, FX.GLOW); g.box(x, y - s * 0.16, z, s, s * 0.32, 0.16, c, FX.GLOW); }
function flag(g, x, z, h, c = 0x2d8fb5) { g.box(x, 0, z, 0.12, h, 0.12, 0xd8dcdd, FX.METAL); g.box(x + 1.05, h - 1.5, z, 1.9, 1.2, 0.05, c); }
function solarPanel(g, x, y, z, w, d, tilt = 0.5) {
  g.quad([x - w / 2, y, z + d / 2], [x + w / 2, y, z + d / 2], [x + w / 2, y + d * tilt, z - d / 2], [x - w / 2, y + d * tilt, z - d / 2], 0x1f4e80, FX.METAL);
  g.quad([x + w / 2, y - 0.06, z + d / 2], [x - w / 2, y - 0.06, z + d / 2], [x - w / 2, y + d * tilt - 0.06, z - d / 2], [x + w / 2, y + d * tilt - 0.06, z - d / 2], 0x8f979b);
  for (let i = 1; i < 4; i++) { const u = x - w / 2 + (w * i) / 4; g.quad([u - 0.03, y + 0.02, z + d / 2], [u + 0.03, y + 0.02, z + d / 2], [u + 0.03, y + d * tilt + 0.02, z - d / 2], [u - 0.03, y + d * tilt + 0.02, z - d / 2], 0xd5e2ea); }
}
function fountain(g, x, z, r) {
  g.cyl(x, 0.05, z, r, r, 0.55, 0xe6dfd0, 20); g.cyl(x, 0.5, z, r * 0.86, r * 0.86, 0.12, C.water, 20, FX.POOL);
  g.cyl(x, 0.5, z, 0.22 * r, 0.14 * r, 0.5 * r, 0xe6dfd0, 10); g.cyl(x, 0.5 + r * 0.5, z, 0.3 * r, 0.48 * r, 0.14 * r, 0xe6dfd0, 14);
  g.cyl(x, 0.5 + r * 0.62, z, 0.42 * r, 0.42 * r, 0.06, C.water, 14, FX.POOL); g.cone(x, 0.5 + r * 0.62, z, 0.13 * r, r * 0.6, 0xd9f2f7, 6, FX.POOL);
}

// Açıq vitrinlər. Fasad +z, küçə lövhələrinin mərkəzi y=3.94.

/** Dövlət binası: daş blok, sütunlu giriş, pilləkən, bayraq, adlı lövhə */
function civic(g, w, d, floors, wall, o = {}) {
  const { fh = 3.6, col = 0xefe9dc, roofC = 0xcfc8b8, sign = 0xf4e6c2, z0 = -1, cols = 6, dome = 0 } = o, h = floors * fh + 0.6, front = z0 + d / 2;
  g.box(0, 0.05, z0, w, h, d, wall, FX.TINT); g.box(0, 0.05, z0, w + 0.5, 0.9, d + 0.5, 0xbdb5a5);
  g.facade(0, 0.6, z0, w, d, floors, fh, { ww: 1.2, wh: 2.1, gap: 2.4, frame: 0xf1ece2, glass: 0x5a7f92, sides: [1, 2, 3], skip: 0 });
  g.facade(0, 0.6, z0, w, d, floors, fh, { ww: 1.2, wh: 2.1, gap: 2.4, frame: 0xf1ece2, glass: 0x5a7f92, sides: [0], skip: 1 });
  parapet(g, 0, h, z0, w + 0.3, d + 0.3, roofC, 0.8); roofClutter(g, h, Math.min(w, d) * 0.6, 2);
  const pw = Math.min(w - 2, cols * 1.7); g.box(0, h - 0.1, front + 1.4, pw + 1.2, 0.9, 3.2, col); g.gable(0, h + 0.8, front + 1.4, pw + 1.2, 1.3, 3.2, roofC, col, 'x', 0.15);
  for (let i = 0; i < cols; i++) { const x = -pw / 2 + 0.4 + i * (pw - 0.8) / Math.max(1, cols - 1); g.cyl(x, 0.95, front + 2.6, 0.32, 0.36, h - 1.05, col, 12); g.box(x, h - 0.4, front + 2.6, 0.9, 0.3, 0.9, col); }
  for (let k = 0; k < 3; k++) g.box(0, 0.05 + k * 0.3, front + 3.4 + (2 - k) * 0.5, pw + 1.6 - k * 0.4, 0.3, 1.2 + k * 0.0, 0xd9d2c3);
  door(g, 0, front + 0.06, 2, 3, 0x4a3524); g.box(0, h - 2.0, front + 0.08, Math.min(7, w - 3), 0.9, 0.12, sign, FX.GLOW);
  if (dome) { g.cyl(0, h + 0.8, z0, dome * 0.8, dome * 0.8, 1.6, col, 24); g.dome(0, h + 2.4, z0, dome * 0.8, dome * 0.75, 0x8fa9a4, FX.METAL); }
  flag(g, w / 2 - 0.6, front + 4.6, h + 2.5, 0x2d8fb5); flag(g, -w / 2 + 0.6, front + 4.6, h + 2.5, 0xd2463a);
  return h;
}

function storefront(g,L,v,k) {
  const bake=k==='bakery', med=k==='pharmacy', post=k==='postoffice', cut=k==='barber';
  const dark=med?0x07574e:bake?0x722d20:post?0x163969:cut?0x222938:0x1b5044;
  const light=med?0xb9ece4:bake?0xffe1ad:post?0xf5cd69:0xe8b976;
  const wall=post?C.stone:bake?0xc98a62:cut?0x414657:med?C.white:[C.cream,0xe6dfd0,0xc98a62,0xd9c7a3,0xf1e7d0][v];
  const h=4.65+3*(L-1), trim=0xffefd1;
  lot(g,1,C.pave,0);
  g.box(0,.05,-1,8.64,.18,6.3,0xe3d3b4);
  g.box(0,.2,-3.94,8.62,4.35,.28,wall);
  g.box(0,.2,-.9,8.3,3.1,.18,cut?0x604534:0xe2cba0);
  for(const s of [-1,1]){
    g.box(s*4.16,.2,-1,.36,4.3,6.2,wall);
    g.box(s*3.92,.2,2.03,.68,3.3,.5,wall);
    for(const y of [.2,3.1])g.box(s*3.92,y,2.03,.78,.22,.64,trim);
    for(let i=0;i<3;i++)g.win(0,-1,s===1?1:3,i*1.65-1.8,.95,4.36,1.12,1.72,C.dark,0x92b6c4);
    g.cyl(s*3.98,.1,3.12,.32,.42,.63,post?C.stone:dark,12);
    g.bush(s*3.98,3.12,.83);
    for(let i=0;i<5;i++)g.ball(s*3.98+.25*Math.sin(i*2),.97+.09*(i%2),3.12+.26*Math.cos(i*2),.11,.12,.11,i%2?0xf38362:0xffdf91,0);
  }
  g.box(0,3.2,-1,8.65,1.36,6.25,wall);
  g.box(0,3.38,2.16,8.4,1.1,.27,dark);
  for(const y of [3.37,4.44])g.box(0,y,2.2,8.56,.055,.34,light);
  g.box(0,4.54,-1,8.94,.18,6.56,trim);
  for(const x of [-3.55,-1.18,1.18,3.55]){
    g.box(x,.2,2.07,.115,3.08,.16,dark);
    if(Math.abs(x)>2){
      g.box(x,2.42,2.35,.09,.46,.4,dark);
      g.ball(x,2.58,2.58,.13,.2,.13,0xffdd99,1,FX.GLOW);
    }
  }
  for (const x of [-2.34,2.34]){
    g.box(x,.21,2.06,2.28,.42,.2,dark);
    g.box(x,.6,2.1,2.4,.08,.32,light);
    if(cut){
      g.box(x,.85,-.71,1.68,2.02,.17,light);
      g.box(x,.94,-.59,1.53,1.84,.1,0x9ab8c3,FX.GLASS);
      g.cyl(x,.2,.74,.45,.18,.6,0x75716e,10);
      g.box(x,.76,.74,.94,.25,.87,0x983d32);
      g.box(x,.89,.23,.92,.9,.17,0x983d32);
      for(const a of [-.51,.51])g.box(x+a,1,.75,.11,.18,.79,C.dark);
    }else{
      for(let i=0;i<3;i++){
        const y=.69+i*.69;
        g.box(x,y,.76,2.22,.09,1.04,post?C.wood:trim);
        for(let j=0;j<5;j++){
          const a=x-.86+j*.43;
          if(bake)g.ball(a,y+.2,1.07,.2,.135,.28,j%2?0xc68136:0xf5bf64,1);
          else if(post){g.box(a,y+.09,.92,.38,.42,.55,0xc59a63);g.box(a,y+.09,1.202,.084,.42,.012,trim);}
          else{
            g.box(a,y+.09,1,.33,.41+.075*(j%2),.39,med?0xf9f8f3:[0xeea451,0xd65a40,0x5c9e54][i]);
            g.box(a,y+.2,1.21,.32,.12,.03,[0x2b9888,0x2770af,0xd76845][(i+j)%3]);
          }
        }
      }
    }
    g.box(x,2.91,.8,1.95,.09,.14,0xffd898,FX.GLOW);
  }
  g.box(0,.2,1.87,2.16,2.92,.1,0x486365,FX.GLASS);
  for(const s of [-1,1]){
    g.box(.56*s,.2,2,1.1,.43,.16,dark);
    g.box(.07*s,.2,2,.08,2.96,.16,dark);
    g.box(.24*s,1,2.09,.055,.75,.08,light);
  }
  g.box(0,.085,2.64,2.48,.1,.97,0xb9b1a2);
  if(L>1){
    g.box(0,4.7,-1,8.35,h-4.7,6.1,wall);
    g.facade(0,4.7,-1,8.35,6.1,L-1,3,{gap:2});
    for(let i=1;i<L;i++){
      const y=4.72+(i-1)*3;
      g.box(0,y,2.48,6.9,.15,.96,trim);
      g.box(0,y+1,2.93,6.9,.08,.08,C.dark);
      for(let j=-10;j<=10;j++)g.box(j*.33,y,2.93,.04,1,.04,C.dark);
    }
  }
  if(bake){
    g.gable(0,h+.26,-1,8.62,2.22,6.24,0xa34a33,0xf6d6a6,'z',.28);
    g.box(-2.73,h+.72,-2,.83,2.2,.8,C.brick);g.box(-2.73,h+2.87,-2,1,.22,1,C.cream);
    g.smoke.push([-2.73,h+3.1,-2,.26]);
    for(const x of [-2.34,2.34])awning(g,x,3.28,2.14,2.42,1.22,dark,0xffedc7);
    for(const x of [-2.74,-1.93]){g.box(x,.08,3.73,.74,.72,.84,C.wood);for(const a of [-.19,.18])g.ball(x+a,.9,3.73,.16,.14,.39,0xe19a47,1);}
  }else if(med){
    g.box(0,h,-1,8.95,.31,6.58,dark);
    g.box(0,h+.31,-1,8.75,.14,6.41,light,FX.GLOW);
    for(const [w,a] of [[1.47,.46],[.46,1.47]])g.box(0,h+1.02-a/2,1.87,w,a,.36,0x16be88,FX.GLOW);
    g.box(0,3.18,2.75,8.39,.12,1.29,dark);
    g.box(0,3.16,3.4,8.4,.07,.05,light,FX.GLOW);
  }else if(post){
    g.hip(0,h+.23,-1,8.76,1.78,6.38,0x3f7f7c,.26);
    for(const x of [-3.82,-1.32,1.32,3.82]){
      g.cyl(x,.15,3,.145,.145,3.17,trim,10);
      for(const y of [.15,3.02])g.box(x,y,3,.49,.26,.5,C.stone);
    }
    g.box(0,3.27,2.89,8.55,.19,1.67,C.stone);
    g.box(-2.58,.08,3.97,1.01,1.42,.76,dark);g.box(-2.58,1.52,3.97,1.09,.13,.87,light);
    g.box(-2.58,1.15,4.36,.74,.14,.035,0x152337);
  }else if(cut){
    for(let i=0;i<3;i++)g.box(0,h+.24*i,-1,8.64-.45*i,.24,6.3-.45*i,i===1?light:dark);
    for(const s of [-1,1])for(let i=0;i<4;i++)g.box(s*(3.63+.17*i),.25,2.36,.075,2.91,.12,light);
    for(let i=0;i<12;i++)g.cyl(1.35,1.11+i*.14,2.54,.17,.17,.14,[0xdc484a,0xffffff,0x2564ae,0xffffff][i%4],12);
    for(const y of [.98,2.8])g.ball(1.35,y,2.54,.22,.18,.22,light);
  }else{
    awning(g,0,3.31,2.19,7.2,1.35,dark,0xf6e6c7);
    if(v%2)g.hip(0,h+.21,-1,8.67,1.5,6.27,ROOFS[v]);else parapet(g,0,h,-1,8.8,6.5);
  }
}

// Fasad lövhəsi: rəng, mərkəz, en və hündürlük. Ölçülər metr ilədir.
export const fronts = {
 bankhall:['#112d4b',0,5.48,3.59,7.46,.91],
 wedding:['#793144',0,4.11,3.38,5.92,.78],
 dealer:['#16232f',.72,4.14,3.15,6.84,.85],
 restaurant:['#701b24',0,3.55,1.55,5.32,.72],
 boutique:['#201b22',0,3.74,2.89,7.44,.91],
 salon:['#963c60',-.64,3.66,2.58,5.33,.72]
};
const ivory=0xffefd1, brass=0xe9ae53, ink=0x182432, warm=0xffcb79;
function plaza(g,key){
  lot(g,1,0xcfc8ba,0);
  const [,x,y,z,w,h]=fronts[key];
  g.box(x,y-h/2-.08,z-.14,w+.16,h+.16,.24,brass,FX.METAL);
  for(const s of [-1,1])g.flat(s*4.68,.065,0,.12,10,0x7a6857);
}
function planter(g,x,z,size=1,c=0xb73351){
  g.box(x,.08,z,size,.46,.63,0xb9b1a2);
  g.box(x,.51,z,size+.07,.1,.69,ivory);
  for(let i=-2;i<=2;i++){
    const u=x+i*size*.19;
    g.ball(u,.69,z,size*.15,.22,.28,0x366c39,0);
    g.ball(u,.88-(i%2)*.08,z+.13,.13,.12,.12,i%2?c:0xffdf98,0);
  }
}
function column(g,x,z,y,h,r){
  g.cyl(x,y,z,r,r*.82,h,ivory,14);
  for(const t of [y,y+h-.29]){
    g.box(x,t,z,r*2.85,.15,r*2.85,C.stone);
    g.cyl(x,t+.15,z,r*1.28,r*1.28,.14,brass,14,FX.METAL);
  }
}
function arch(g,x,z,y,r,c){
  g.ring(x,y,z,r,.105,c,24,0,true,Math.PI);
  for(const s of [-1,1])g.box(x+s*r,.16,z,.2,y-.16,.21,c);
  g.box(x,y+r-.13,z,.28,.34,.3,brass);
}
function upper(g,L,y,z,w,d,c){
  if(L>1){
    g.box(0,y,z,w,(L-1)*2.95,d,c);
    g.facade(0,y,z,w,d,L-1,2.95,{gap:2.1});
  }
  return y+(L-1)*2.95;
}
function bank(g,L){
  plaza(g,'bankhall');
  const h=upper(g,L,5.94,-1.04,8.28,5.89,C.stone);
  g.box(0,.12,-1.04,8.6,5.86,6.05,C.stone);
  for(let i=0;i<4;i++)g.box(0,.08+i*.15,3.17-i*.21,8.96-i*.23,.15,3.46-i*.42,0xd9d2c4);
  for(let i=0;i<9;i++)g.box(0,.88+i*.48,-1.04,8.64,.038,6.1,0xb9a78a);
  for(const s of [-1,1]){
    for(let j=-1;j<=1;j++)g.win(0,-1,s>0?1:3,j*1.83,1.06,4.34,1.03,3.37,ivory,0x255173);
    g.win(0,0,0,s*2.56,1.02,2.05,1.66,3.41,ivory,0x274d60);
    for(const x of [1.45,2.62,3.8])column(g,x*s,3.02,.67,4.18,.24);
    planter(g,s*3.41,4.37,1.37);
    g.box(.13*s,.72,2.26,.047,1.6,.1,brass);
  }
  g.win(0,0,0,0,.71,2.12,2.3,3.6,ink,0x183846);
  for(const y of [4.77,5.99])g.box(0,y,-.37,9.07,.2,8.03,ivory);
  g.box(0,4.93,2.71,8.69,1.08,1.66,0xd9c7a3);
  g.gable(0,6.35,2.63,8.63,1.64,1.93,0x354761,ivory,'z',.25);
  for(const s of [-1,1])g.beam(0,7.78,3.65,s*4.13,6.24,3.65,.13,brass);
  g.ring(0,6.84,3.72,.43,.089,brass);
  for(let i=-1;i<=1;i++)g.box(i*.155,6.65,3.74,.09,.37,.09,brass);
  g.hip(0,h+.26,-1.21,8.41,1.37,5.84,0x38495d,.32);
}
function palace(g,L){
  plaza(g,'wedding');
  const h=upper(g,L,5,-.94,7.89,5.88,C.cream);
  g.box(0,.1,-.87,8.55,4.9,6.52,0xf1e7d0);
  for(let i=0;i<3;i++)g.box(0,.06+i*.16,3.5-i*.17,6.42-i*.21,.16,2.88-i*.34,ivory);
  g.box(0,.56,3.67,2.4,.04,2.62,0x971e36);
  g.win(0,0,0,0,.58,2.41,2.78,3.37,brass,0x77354b);
  for(const x of [-1.22,0,1.22])g.box(x,.55,2.55,.078,3.06,.12,brass);
  for(const x of [-.19,.19])g.box(x,1.32,2.64,.066,.68,.1,warm,FX.GLOW);
  for(const x of [-2.3,2.3])g.lamp(x,4.48,1.78);
  arch(g,0,2.65,2.49,1.48,brass);
  g.box(0,3.6,2.75,6.25,1,1.16,0x972c43);
  g.box(0,4.58,2.72,6.6,.26,1.57,ivory);
  for(const s of [-1,1]){
    for(const x of [1.64,2.83])column(g,x*s,3.05,.52,3.15,.18);
    for(let j=-1;j<=1;j++)g.win(0,-1,s>0?1:3,j*1.74,.93,4.31,1.1,2.92,brass);
    g.cyl(3.53*s,.08,1.94,1,1,5.46,ivory,16);
    for(const y of [.4,3.86,5.35])g.cyl(3.53*s,y,1.94,1.08,1.08,.16,brass,16,FX.METAL);
    g.dome(3.53*s,5.55,1.94,1.12,1.38,brass,FX.METAL);
    g.ball(3.53*s,7.02,1.94,.17,.23,.17,warm,1,FX.GLOW);
    g.win(0,0,0,s*3.53,.93,2.9,.88,2.43,brass,0x684751);
    for(const z of [3.71,4.57])planter(g,s*3.86,z,1.3);
    g.tree(s*4.28,-3.9,.68,1);
  }
  g.box(0,h,-.94,8.61,.22,6.46,ivory);
  g.cyl(0,h+.2,-.86,2.95,2.95,.83,0xd9c7a3,32);
  for(const y of [.27,.97])g.cyl(0,h+y,-.86,3.07,3.07,.12,brass,32,FX.GLOW);
  g.dome(0,h+1.07,-.86,3.01,2.93,0x097e85,FX.METAL,32);
  for(let i=0;i<12;i++){
    const a=i*Math.PI/6;
    for(let j=0;j<6;j++){
      const pt=t=>[3.03*Math.cos(t)*Math.cos(a),h+1.07+2.96*Math.sin(t),-.86+3.03*Math.cos(t)*Math.sin(a)];
      g.beam(...pt(j*Math.PI/12),...pt((j+1)*Math.PI/12),.05,brass);
    }
  }
  g.cone(0,h+3.94,-.86,.18,1.13,brass);
  g.ball(0,h+4.35,-.86,.23,.23,.23,brass,1,FX.GLOW);
}
function nar(g,L){
  plaza(g,'restaurant');
  g.box(0,.12,-1.55,8.56,3.99,5.41,0xa75f46);
  const h=upper(g,L,4.11,-1.55,8.56,5.41,0xc98a62);
  g.hip(0,h+.21,-1.55,8.72,2.27,5.52,C.terra,.38);
  g.box(-2.86,h,-2.38,.86,2.44,.84,0xa75f46);
  g.box(-2.86,h+2.44,-2.38,1.01,.15,1.02,0x603a26);
  for(const x of [-2.76,0,2.76]){
    g.win(0,0,0,x,.35,1.17,1.97,2.48,0x452920,0x244449);
    arch(g,x,1.4,1.97,1.1,0xf1d4a7);
    g.box(x,.32,1.32,.08,2.5,.1,0x512c23);
  }
  g.box(0,.08,3.08,8.97,.16,3.68,0x98683f);
  for(const s of [-1,1]){
    for(let i=-1;i<=1;i++)g.win(0,-1.55,s>0?1:3,i*1.58,.74,4.29,1,1.87,ivory);
    for(const x of [1.18,4.23])g.box(s*x,.18,4.32,.17,2.97,.17,0x5b3a26);
    for(let i=0;i<7;i++)g.box(s*(1.2+i*.51),3.05,2.91,.17,.14,3.56,0x98683f);
    g.box(s*2.72,2.89,4.32,3.31,.2,.21,0x5b3a26);
    for(let j=0;j<7;j++)g.ball(s*(1.24+j*.48),2.76-.24*Math.sin(j*Math.PI/6),4.34,.085,.105,.085,warm,0,FX.GLOW);
    g.cyl(s*2.69,.24,3,.12,.12,.74,ink);
    g.cyl(s*2.69,.98,3,.67,.67,.08,ivory,16);
    for(const j of [-1,1]){
      g.box(s*2.69+j*.88,.25,3,.44,.48,.56,0x70271f);
      g.box(s*2.69+j*1.09,.7,3,.09,.59,.56,0x98683f);
    }
    planter(g,s*2.71,4.51,2.62,0xd92935);
  }
}
function autoHall(g,L){
  plaza(g,'dealer');
  const h=upper(g,L,4.86,-1,8.5,5.91,ink);
  g.box(0,.1,-.75,9,.17,7.6,0x929ba6);
  g.box(0,.22,-4.21,8.98,4.57,.37,ink);
  g.box(0,.22,-3.96,6.77,3.19,.14,0x305879);
  for(const s of [-1,1]){
    g.box(s*4.37,.24,-.61,.18,4.11,7.28,0x253e4b,FX.WIN);
    for(let i=-2;i<=2;i++)g.box(s*4.45,.24,-.56+i*1.72,.14,4.18,.13,ink);
    g.cyl(s*2,.28,-.78,2.09,2.09,.15,0x647486,28);
    g.car(s*2,-.78,s>0?-.47:.53,s>0?0x2c73bd:0xe03128,.44);
    g.box(s*4.13,.24,2.88,.28,3.43,.28,ink);
  }
  for(let i=-1;i<=1;i++)g.box(i*2.7,3.43,-.55,.12,.1,6.57,0xd9faff,FX.GLOW);
  g.box(0,3.49,-.56,9.22,.07,7.37,0x3a4652);
  g.box(0,3.55,-.56,9.22,1.31,7.37,ink);
  g.box(0,4.86,-.56,9.47,.15,7.66,0xc1d1d5);
  g.box(0,3.56,3.15,9.21,.11,.12,0x53ddff,FX.GLOW);
  g.box(-3.69,.19,3.22,1.19,5.33,.68,0xcd3132);
  g.ring(-3.68,4.56,3.6,.4,.067,ivory,22,FX.GLOW);
  for(let i=-2;i<=2;i++)g.flat(i*1.5,.08,4,.09,1.91,ivory);
  for(const s of [-1,1])g.cyl(s*3.5,.12,4.5,.1,.1,.72,ink);
}
function rose(g,L){
  plaza(g,'salon');
  const pink=0xde899a, berry=0x8f3554;
  const h=upper(g,L,4.36,-1.22,7.81,5.88,pink);
  g.box(-.64,.11,-1.08,7.26,4.25,6.58,pink);
  g.box(-.64,4.16,-1.08,7.5,.26,6.88,ivory);
  g.hip(-.64,h+.22,-1.08,7.42,1.74,6.71,0x76374f,.24);
  g.cyl(2.71,.12,1.34,1.78,1.78,5.2,0xf1b4b6,24);
  for(const y of [.14,3.6,5.15])g.cyl(2.71,y,1.34,1.88,1.88,.19,ivory,24);
  g.cone(2.71,5.33,1.34,1.95,2.17,berry,24);
  g.ball(2.71,7.61,1.34,.16,.22,.16,brass);
  for(let i=-3;i<=3;i++){
    const a=i*.53,x=2.71+1.79*Math.sin(a),z=1.34+1.79*Math.cos(a);
    g.box(x,.64,z,.79,2.62,.08,ivory,0,a);
    g.box(x+.06*Math.sin(a),.75,z+.06*Math.cos(a),.64,2.39,.06,0x563b56,FX.WIN,a);
  }
  g.ring(2.71,4.49,3.16,.54,.069,brass);
  for(const s of [-1,1]){
    g.ring(2.71+s*.15,4.29,3.21,.12,.031,ivory,12,FX.GLOW);
    g.beam(2.71+s*.09,4.39,3.21,2.71-s*.22,4.84,3.21,.054,ivory,FX.GLOW);
  }
  for(const x of [-2.93,-.81]){
    g.win(0,0,0,x,.29,2.26,1.6,2.49,ivory,0x4c3746);
    arch(g,x,2.5,2.05,.91,ivory);
  }
  awning(g,-1.88,3.13,2.38,4.31,1.14,berry,ivory);
  for(const x of [-3.86,.27,3.37])planter(g,x,3.89,1.3,0xeb568a);
  g.tree(4,-3,.83,1);
}
function silk(g,L){
  plaza(g,'boutique');
  const black=0x231e29;
  const h=upper(g,L,7.26,-.9,8.57,6.66,black);
  g.box(0,.12,-.84,8.77,.22,6.81,black);
  g.box(0,.25,-3.95,8.75,4,.32,black);
  g.box(0,3.22,-.82,8.74,4.04,6.83,black);
  g.box(0,h,-.82,9.08,.21,7.13,brass,FX.METAL);
  g.box(0,h+.21,-.82,9.2,.23,7.23,black);
  g.win(0,0,0,0,.37,1.97,1.74,2.74,brass,0x302533);
  for(const s of [-1,1]){
    g.box(s*4.24,.14,-.8,.29,3.16,6.8,black);
    g.box(s*.99,.22,2.56,.16,3.14,.29,brass);
    g.box(s*2.64,.24,.35,3.24,3.03,.21,0xa27c68);
    for(let j=0;j<2;j++){
      const x=s*(1.89+j*1.42), z=1.62;
      g.cyl(x,.3,z,.43,.43,.23,ivory);
      g.cyl(x,.53,z,.05,.05,.5,brass);
      const fabric=[0x177573,0xd24554,0xffdfad,0x473363][(s+1)+j];
      g.cone(x,.86,z,.48,.92,fabric,12,0,.19);
      g.cyl(x,1.78,z,.18,.35,.53,fabric);
      g.ball(x,2.57,z,.19,.26,.19,ivory);
      g.cyl(x,2.29,z,.1,.1,.16,ivory);
      g.box(x,3.1,z,.91,.09,.19,warm,FX.GLOW);
    }
    for(let j=0;j<5;j++)g.box(s*(3.47+j*.17),4.27,2.76,.076,2.91,.26,brass);
    for(let j=-2;j<=2;j++)g.win(0,-.82,s>0?1:3,j*1.26,4.66,4.4,.85,2.03,brass);
    planter(g,s*3.85,3.55,1.47);
  }
  for(let i=-2;i<=2;i++)g.win(0,0,0,i*1.33,4.47,2.62,1.03,2.37,brass,0x251c2c);
  g.box(0,4.32,3.01,6.96,.15,1.06,brass);
  for(let j=-14;j<=14;j++)g.box(j*.24,4.4,3.51,.04,.76,.05,black);
  g.box(0,5.13,3.51,6.92,.074,.07,brass);
}

// Xəzər sahilində dalğavari mərtəbələr
function wave(g,L){
  let count=15+5*L;
  lot(g,2,0xd9d2c4,0);
  g.box(0,.1,0,16.5,4.3,15.3,ink);
  for(let j=0;j<4;j++)for(let i=-2;i<=2;i++)g.win(0,0,j,i*3.1,.42,j%2?8.28:7.7,2.74,3.5,0xc8a665,0x113b4c);
  for(let i=0;i<count;i++){
    const y=4.4+i*3, a=i*.053, r=13.3-2.6*Math.sin(i/count*Math.PI);
    g.box(0,y,0,r,3,r,0x125872,FX.WIN,a);
    g.box(0,y,0,r+1.41,.28,r+1.41,0xedeee9,0,a);
    if(i%4===0)g.box(0,y+.28,0,r+1.23,.095,r+1.23,0x76e6fc,FX.GLOW,a);
    for(let side=0;side<4;side++){
      const t=a+side*Math.PI/2;
      for(let u=-2;u<=2;u++){
        const x=r*u/5,z=r*.505;
        g.box(x*Math.cos(t)+z*Math.sin(t),y+.28,z*Math.cos(t)-x*Math.sin(t),.13,2.72,.2,ink,0,t);
      }
    }
  }
  const h=4.4+3*count;
  g.box(0,h,0,14.8,.52,14.8,ivory,0,count*.053);
  g.cyl(0,h+.52,0,5,4.2,3,ink,20);
  for(let i=0;i<3;i++)g.cyl(0,h+.8+i,0,5.14-i*.25,5.14-i*.25,.16,0x6dd5fc,20,FX.GLOW);
  g.box(0,3.84,8.54,7.48,.23,2.41,brass);
  for(const x of [-7.23,7.23]){g.tree(x,8.67,1.1,1);planter(g,x*.71,9.15,2);}
}
function terraces(g,L){
  lot(g,2,C.pave,0);
  const f=4+L*2;
  for(let i=0;i<f;i++){
    const y=.12+i*3.2,z=-1.2-i*.25,d=12.4-i*.5;
    g.box(0,y,z,16,3.2,d,0x514638);
    g.facade(0,y,z,16,d,1,3.2,{gap:2.6,ww:1.99,wh:2.32,sill:.45,frame:null,glass:0x255166});
    g.box(0,y+3.14,z+.42,17.28,.27,d+1.66,ivory);
    for(const x of [-6.83,0,6.83])g.box(x,y,z+d/2+.51,.68,3.17,1.02,0x98683f);
    if(i>0){
      g.box(0,y+.4,z+d/2+1.52,16.51,.76,.12,0x3c7c81,FX.WIN);
      g.box(0,y+1.14,z+d/2+1.52,16.68,.09,.14,ink);
      g.box(i%2?4:-4,y+.34,z+d/2+1.57,4.41,.42,.58,C.stone);
      g.box(i%2?4:-4,y+.76,z+d/2+1.57,4.27,.43,.51,0x467337);
    }
  }
  g.box(0,3,6.16,6.5,.22,2.53,ink);
  g.box(0,.21,5.7,1.92,2.79,.21,0x184755,FX.WIN);
  for(const x of [-5.38,5.38]){g.tree(x,8.28,.93);planter(g,x,9.42,3.77);}
  g.oy=f*3.2+.34;
  for(const x of [-6,-4,4,6])g.tree(x,-4,.63,1);
  g.box(0,0,-4,5,2.3,4,0x98683f);
  g.box(0,2.3,-4,5.48,.27,4.48,ivory);
  g.oy=0;
}

const M = {
  house(g, L, v) {
    lot(g, 1); fence(g, 1); path(g, 1.6, 3.2, 1.3, 3.2);
    if(v>=3){
      const h=3.35*(L>1?3:2);
      g.box(0,.08,-.85,7.64,h,6.25,v===3?C.stone:0xf0e6d5);
      g.facade(0,.28,-.85,7.64,6.25,L>1?3:2,3.28,{gap:2});
      for(let y=3.35;y<h;y+=3.35){
        g.box(0,y,2.82,7.2,.21,1.28,C.cream);
        for(let i=-11;i<=11;i++)g.box(i*.31,y+.18,3.39,.052,.91,.05,0x344449);
        g.box(0,y+1.06,3.39,7,.07,.09,C.dark);
        for(const x of [-2,2]){g.box(x,y+.65,3.52,1.15,.32,.34,0xac5b41);for(let j=-2;j<=2;j++)g.ball(x+j*.22,y+1,3.56,.13,.14,.14,j%2?0xcd4960:0x589356,0);}
      }
      door(g,0,2.37,1.45,2.45,0x12605e);g.hip(0,h+.31,-.85,7.86,1.98,6.36,v===3?C.terra:C.slate);
      g.tree(-3.7,3.66,.74,0);return;
    }
    const r = ROOFS[(v * 2 + L) % 6], fl = L === 1 ? 1 : 2, h = fl * 3 + 0.2;
    g.box(0, 0.05, -0.8, 6.6, 0.35, 5.8, 0xa59c8d);
    g.box(0, 0.3, -0.8, 6.4, h, 5.6, C.white, FX.TINT);
    if (v === 0) g.gable(0, h + 0.3, -0.8, 6.4, 2.3, 5.6, r, C.white, 'x');
    else if (v === 1) g.hip(0, h + 0.3, -0.8, 6.4, 2.2, 5.6, r);
    else { g.gable(0, h + 0.3, -0.8, 6.4, 2, 5.6, r, C.white, 'x'); g.box(-1.6, 0.3, 2.5, 2.8, h - 0.3, 1.4, C.white, FX.TINT); g.gable(-1.6, h, 2.2, 2.8, 1.5, 2.2, r, C.white, 'z', 0.3); }
    const fz = 2.0;
    door(g, 1.6, fz + 0.04, 1.1, 2.1, [0x7a3b2a, 0x2f6d73, 0x8a6a3a][v]);
    g.box(1.6, 2.7, fz + 0.6, 2.2, 0.14, 1.4, r); g.box(0.65, 0.1, fz + 1.15, 0.12, 2.6, 0.12, 0xf5f1e8); g.box(2.55, 0.1, fz + 1.15, 0.12, 2.6, 0.12, 0xf5f1e8);
    if (v !== 2) g.win(0, -0.8, 0, -1.6, 1.1, 2.8, 1.7, 1.3); else g.win(-1.6, 2.5, 0, 0, 1.1, 0.7, 1.5, 1.3);
    if (fl > 1) for (const u of [-1.7, 1.6]) (v === 2 && u < 0) ? g.win(-1.6, 2.5, 0, 0, 4.1, 0.7, 1.4, 1.2) : g.win(0, -0.8, 0, u, 4.1, 2.8, 1.4, 1.3);
    for (const s of [1, 3]) for (let f = 0; f < fl; f++) for (const u of [-1.3, 1.3]) g.win(0, -0.8, s, u, 1.1 + f * 3, 3.2, 1.1, 1.2);
    for (let f = 0; f < fl; f++) g.win(0, -0.8, 2, 0, 1.1 + f * 3, 2.8, 2, 1.2);
    g.box(-2, h + 1.2, -1.9, 0.7, 1.9, 0.7, 0xb5694d); if (v === 1) g.smoke.push([-2, h + 3.3, -1.9, 0.25]);
    g.tree(-3.5, 3.4, 0.75, v === 1 ? 1 : 0); g.bush(-0.3, 2.9, 0.7); g.bush(0.4, 2.9, 0.6);
    if (L > 1) { g.bush(3.4, 0.5, 0.8); g.bush(3.3, 3.2, 0.6); }
    if (L > 2) { solarPanel(g, 0.4, h + 0.65, 1.45, 3.2, 1.7, 0.78); g.flat(-2.6, 0.1, 3.9, 1.7, 1, C.water, FX.POOL); }
  },
  villa(g, L, v) {
    lot(g, 2); fence(g, 2, 0xe9dcc2); path(g, 3.5, 7.2, 2.6, 4.6); const w = v ? C.cream : C.white;
    g.box(0, 0.05, -3.5, 14.6, 0.35, 8.6, 0xa59c8d); g.box(-2.8, 0.3, -3.5, 8.4, 6.6, 8, w, FX.TINT); g.box(4.4, 0.3, -3.5, 5.6, 3.5, 8, w, FX.TINT);
    if (v) { g.hip(-2.8, 6.9, -3.5, 8.4, 2.4, 8, C.terra); parapet(g, 4.4, 3.8, -3.5, 5.6, 8); } else { g.box(-2.8, 6.9, -3.5, 9.4, 0.35, 9, 0xfaf8f2); g.box(4.4, 3.8, -3.2, 6.4, 0.3, 9, 0xfaf8f2); }
    for (const u of [-2.4, 0, 2.4]) { g.win(-2.8, -3.5, 0, u, 0.6, 4, 1.8, 2.4, 0xfaf8f2, 0x77a6b4); g.win(-2.8, -3.5, 0, u, 4, 4, 1.8, 2.1); g.win(-2.8, -3.5, 2, u, 4, 4, 1.5, 1.6); }
    g.balcony(-2.8, -3.5, 0, 0, 3.6, 4, 7, 0xcfe3e8); door(g, 3.4, 0.55, 1.5, 2.5, 0x5b3a26); g.win(4.4, -3.5, 0, 1.5, 1, 2.8, 1.8, 1.6);
    g.win(4.4, -3.5, 1, 0, 1, 2.8, 3, 1.6); for (const u of [-2, 2]) { g.win(-2.8, -3.5, 3, u, 1, 4.2, 1.5, 1.7); g.win(-2.8, -3.5, 3, u, 4, 4.2, 1.5, 1.7); }
    g.box(-4, 0.04, 5.2, 8.2, 0.2, 5.4, 0xe9e1d0); g.flat(-4, 0.27, 5.2, 7, 4.2, C.water, FX.POOL); umbrella(g, 1.1, 5.6, 0xf2b233);
    for (const x of [-7, -5.6]) g.box(x + 0.5, 0.25, 8.5, 0.8, 0.25, 1.4, 0xffffff);
    g.tree(8, 7.8, 1.1, 2); g.tree(-8.3, 8.2, 1, 2); g.tree(8.2, -8, 1.1, 1); g.tree(-8.4, -8, 1.1, 1); g.hedge(0, 9.2, 5, 0.7);
    if (L > 1) g.car(6.6, 4.4, 0, 0xb83a32); if (L > 2) { solarPanel(g, 4.4, 4.2, -3.5, 4.6, 5, 0.22); fountain(g, 4.2, 5.4, 1.2); }
  },
  apartment(g, L, v) {
    if(v===2)return terraces(g,L);
    lot(g, 2, C.pave, 0); g.flat(0, 0.08, 7.6, 15, 3.4, C.lawn, FX.GRASS); path(g, 0, 7.8, 2.6, 4.2, C.pave2);
    const f = 4 + L * 2 + v, fh = 3, h = f * fh + 1.2;
    const bl = (x, z, w, d, hh) => { g.box(x, 0.05, z, w, hh, d, C.white, FX.TINT); parapet(g, x, hh, z, w + 0.4, d + 0.4); };
    if (v === 0) {
      bl(0, -1.5, 16, 11.5, h); g.box(0, 0.05, -1.5, 16.2, 3.6, 11.7, 0x9c8f7d);
      g.facade(0, 1.2, -1.5, 16, 11.5, f, fh, { skip: 1, balcony: (s, fl, i) => s === 0 && i % 2 === 0, bal: 0xbcd3d4 });
      for (let i = 1; i < f; i += 1) g.box(0, 1.2 + i * fh - 0.12, -1.5, 16.15, 0.14, 11.65, 0xdcd3c1);
    } else {
      bl(-4.2, -2, 7.6, 13, h); bl(4.2, -3, 8.4, 10, h - fh * 2); g.box(0, 0.05, -2, 17.2, 3.4, 12.4, 0x8f887c);
      g.facade(-4.2, 1.2, -2, 7.6, 13, f, fh, { skip: 1, gap: 2.4, balcony: (s, fl, i) => s === 0 || (s === 3 && i % 2), bal: 0xd9a441 });
      g.facade(4.2, 1.2, -3, 8.4, 10, f - 2, fh, { skip: 1, sides: [0, 1, 2], balcony: (s, fl, i) => s === 1 && i % 2, bal: 0xbcd3d4 });
    }
    const fz = v ? 4.0 : 4.35; glassDoor(g, 0, fz, 2.4); g.box(0, 3.1, fz + 0.9, 4.2, 0.25, 2, 0x47545b);
    for (const x of [-6, -3.6, 3.6, 6]) g.win(0, 0, 0, x, 0.7, fz, 1.8, 2, 0xe8e2d4, 0x88afb8);
    shopFront(g, fz, [-4.8, 4.8], v + L);   // birinci mərtəbədə dükanlar: çardaq və lövhə
    roofClutter(g, h, 9, 2); g.ox = 4; g.box(0, h - (v ? 6 : 0), -3, 0.1, 3, 0.1, 0x777777); g.ox = 0;
    g.tree(-7.6, 8, 0.95); g.tree(7.6, 8, 1.05); g.tree(-4.4, 8.4, 0.8); g.bush(3, 7.2); g.bench(4.6, 7, 0); g.lamp(-2, 7);
    if (L > 1) { for (let i = 0; i < 4; i++) g.hedge(-6 + i * 4, 9.4, 2.4, 0.5); } if (L > 2) { g.flat(v ? 4.2 : 3, h - (v ? 5.9 : -0.1), -2, 6, 6, C.lawn, FX.GRASS); g.oy = h - (v ? 6 : 0); g.tree(v ? 4 : 4.5, -3.5, 0.7); g.oy = 0; }
  },
  tower(g, L, v) {
    if(v===2)return wave(g,L);
    lot(g, 2, C.pave, 0); const f = 15 + L * 5 + v * 3, fh = 3, b = 4.6;
    g.box(0, 0.05, 0, 18, b, 17, 0xcabfa9); g.box(0, b, 0, 18.4, 0.3, 17.4, 0xf3eee2);
    for (const s of [0, 1, 2, 3]) for (let i = -2; i <= 2; i++) g.win(0, 0, s, i * 3.3, 0.5, s % 2 ? 9 : 8.5, 2.6, 3.3, 0x4b5960, 0x7fb0bd);
    g.box(0, 3.9, 9.4, 6, 0.25, 2.4, 0x47545b);
    const h = b + f * fh;
    if (v === 0) {
      g.box(0, b, 0, 12.5, f * fh, 12.5, C.white, FX.TINT);
      for (const [x, z] of [[-6.3, -6.3], [6.3, -6.3], [-6.3, 6.3], [6.3, 6.3]]) g.box(x, b, z, 1.4, f * fh + 2, 1.4, 0xf7f4ec);
      g.facade(0, b, 0, 12.5, 12.5, f, fh, { gap: 2.5, ww: 1.7, wh: 1.9, sill: 0.6, frame: null, balcony: (s, fl, i, n) => i === 1 || i === n - 2, bal: 0xa9cdd2 });
      g.box(0, h, 0, 13.4, 1.2, 13.4, 0xf7f4ec); g.box(0, h + 1.2, 0, 7, 3.4, 7, 0xdcd3c1); g.box(0, h + 4.6, 0, 7.6, 0.3, 7.6, 0x47545b);
    } else {
      const st = [[14, 13, 0.6], [11.5, 11, 0.85], [8.5, 8.5, 1]]; let y = b, pf = 0;
      for (const [w, d, k] of st) { const n = Math.round(f * k) - pf; g.box(0, y, 0, w, n * fh, d, C.white, FX.TINT); g.facade(0, y, 0, w, d, n, fh, { gap: 2.2, ww: 1.5, wh: 2, sill: 0.5, frame: null, glass: 0x6d95a6 }); y += n * fh; pf += n; g.box(0, y, 0, w + 0.6, 0.5, d + 0.6, 0xf7f4ec); if (k < 1) for (const q of [-1, 1]) { g.oy = y; g.tree(q * (w / 2 - 0.9), d / 2 - 0.9, 0.45); g.oy = 0; } }
      g.cone(0, y + 0.5, 0, 4, 6, 0x3f7f7c, 4, 0, 0.4, Math.PI / 4);
      g.box(0, y + 6, 0, 0.18, 6, 0.18, 0xd0d5d7, FX.METAL); g.ball(0, y + 12, 0, 0.35, 0.35, 0.35, 0xff5a48, 0, FX.GLOW);
    }
    for (const x of [-7.6, 7.6]) { g.tree(x, 9.2, 0.6, 1); } g.lamp(-4.4, 9.4); g.lamp(4.4, 9.4);
  },
  // ---------------------------------------------------------------- dövlət xidmətləri və gündəlik binalar
  xidmet(g, L) { lot(g, 2, C.pave, 0); const h = civic(g, 16, 11, 2 + L, 0xf3efe6, { cols: 0, sign: 0xffffff }); g.box(0, 0.05, 4.6, 12, 4.2, 0.3, 0x86b7c4, FX.GLASS); glassDoor(g, 0, 4.8, 4, 3.4); g.box(0, 4.4, 6.2, 14, 0.3, 3.2, 0x1f6f8b); for (const x of [-8, 8]) g.tree(x, 7.8, 0.9); for (let i = 0; i < 4; i++) g.box(-6 + i * 4, 0.06, 8.6, 2.2, 0.45, 0.6, 0x8a7a62); },
  sosial(g, L) { lot(g, 2, C.lawn); civic(g, 15, 10, 2 + Math.min(L, 2), 0xe8dcc6, { cols: 4, sign: 0xf6e3b4 }); g.box(5.5, 0.06, 7.6, 3.2, 0.4, 2.4, 0xbdb5a5); g.box(7, 0.4, 7.6, 0.2, 0.9, 2.4, 0x9a9a92, FX.METAL); for (const x of [-7, -5, 7.5]) g.bush(x, 8.6, 1); for (let i = 0; i < 3; i++) g.box(-5 + i * 2.4, 0.06, 9, 1.8, 0.45, 0.6, 0x7a5a3a); },
  vergi(g, L) { lot(g, 2, C.pave, 0); civic(g, 15, 11, 3 + L, 0xd9d1c1, { cols: 6, col: 0xe8e2d4, sign: 0xe2f0f6 }); roofClutter(g, 3, 4, 1); },
  court(g, L) { lot(g, 2, 0xd4cdbf, 0); civic(g, 17, 12, 2 + Math.min(L, 2), 0xe9e2d2, { cols: 8, fh: 4.4, dome: 3.2, sign: 0xf1e0b0 }); for (const x of [-6, 6]) { g.box(x, 0.06, 9.2, 1.2, 1.4, 1.2, 0xbdb5a5); g.ball(x, 1.9, 9.2, 0.5, 0.5, 0.5, 0xcfc8b8); } },
  ministry(g, L) { lot(g, 3, C.pave, 0); const f = 6 + L * 2, h = civic(g, 24, 16, f, 0xe7e0d0, { cols: 10, fh: 3.6, sign: 0xf3e6c6, z0: -3 });
    g.box(0, h, -3, 8, 8, 8, 0xe7e0d0, FX.TINT); g.facade(0, h, -3, 8, 8, 2, 3.6, { ww: 1, wh: 1.9, gap: 2, frame: 0xf1ece2, glass: 0x5a7f92 }); g.cone(0, h + 8, -3, 5.4, 4, 0x6f8a86, 4, FX.METAL, 0, Math.PI / 4); g.box(0, h + 12, -3, 0.2, 3, 0.2, 0xd8dcdd, FX.METAL);
    for (let i = -3; i <= 3; i++) g.tree(i * 3.6, 13.6, 0.8); g.flat(0, 0.04, 11, 10, 3, 0x9fb7a0, FX.GRASS); },
  stat(g, L) { lot(g, 1, C.pave, 0); const f = 3 + L, h = f * 3.4 + 0.6; g.box(0, 0.05, -0.5, 8.4, h, 7.6, 0xdfe5e8, FX.TINT); g.facade(0, 0.6, -0.5, 8.4, 7.6, f, 3.4, { ww: 1.6, wh: 2.2, gap: 2.4, glass: 0x7aa4b8 }); parapet(g, 0, h, -0.5, 8.6, 7.8);
    glassDoor(g, 0, 3.35, 2.4, 2.8); for (let i = 0; i < 4; i++) g.box(-2.4 + i * 1.6, h + 0.3, -0.5, 0.9, 1 + i * 0.8, 0.9, [0x2d8fb5, 0xf4623a, 0x5fa36a, 0xe0b43c][i], FX.PAINT); g.box(0, h - 1.6, 3.18, 5, 0.8, 0.1, 0xdff6ff, FX.GLOW); },
  cbank(g, L) { lot(g, 2, 0xcfc8ba, 0); const h = civic(g, 16, 12, 3, 0xd8cfbd, { cols: 8, fh: 4.2, col: 0xf0ead9, sign: 0xf2d98a }); const f = 8 + L * 6;
    g.box(0, h, -2, 10, f * 3.4, 8, 0x3b4a52, FX.METAL); for (const sd of [0, 1, 2, 3]) for (let i = 0; i < f; i++) for (let k = -1; k <= 1; k++) g.win(0, -2, sd, k * 3, h + 0.6 + i * 3.4, sd % 2 ? 5 : 4, 2.6, 2.6, null, 0x9cc3cf);
    g.box(0, h + f * 3.4, -2, 10.6, 1.2, 8.6, 0xd2a84a, FX.METAL); g.box(0, h + f * 3.4 + 1.2, -2, 1.2, 4, 1.2, 0xd2a84a, FX.METAL); },
  kinder(g, L) { lot(g, 2, C.lawn); g.box(-3, 0.05, -3, 12, 4.2, 8, 0xf6e7c8, FX.TINT); g.facade(-3, 0.05, -3, 12, 8, 1, 4, { ww: 2, wh: 2, gap: 3, frame: 0xffffff, glass: 0x7fb4cc });
    g.gable(-3, 4.25, -3, 12, 2.4, 8, 0xe0663f, 0xf6e7c8); door(g, -3, 1.06, 1.6, 2.4, 0x2d8fb5); awning(g, -3, 2.6, 1.6, 4, 1.4, 0xf4c542, 0xffffff);
    g.flat(4, 0.04, 5, 9, 8, 0xe8c98a, 0); g.box(2.4, 0.05, 4, 0.2, 2.4, 0.2, 0xf4623a, FX.PAINT); g.box(4.6, 0.05, 4, 0.2, 2.4, 0.2, 0xf4623a, FX.PAINT); g.box(3.5, 2.4, 4, 2.6, 0.18, 0.18, 0xf4623a, FX.PAINT); g.box(3.5, 0.7, 4, 0.8, 0.08, 0.4, 0x2d8fb5);
    g.beam(6.4, 2.2, 6, 8.6, 0.2, 8, 0.5, 0x5fa36a); g.box(6.4, 0.05, 5.8, 1, 2.2, 1, 0x5fa36a, FX.PAINT); g.cyl(2.6, 0.05, 7.6, 1.4, 1.4, 0.4, 0xd9b977, 16); for (const [x, z] of [[-8, 7], [8.5, -7], [-8.5, -8]]) g.tree(x, z, 0.8); },
  fuel(g, L) { lot(g, 2, C.pave, 0); g.box(0, 5, 1, 14, 0.7, 8, 0xf3f3f0); g.box(0, 5.4, 5.05, 14, 0.5, 0.1, 0x1f8a5b, FX.GLOW); g.box(0, 5.4, -3.05, 14, 0.5, 0.1, 0x1f8a5b, FX.GLOW);
    for (const x of [-4.5, 4.5]) { g.box(x, 0.05, 1, 0.5, 5, 0.5, 0xdadad6, FX.METAL); for (const z of [-1, 3]) { g.box(x - 2.2, 0.15, z, 1, 1.8, 0.7, 0xe6e6e2); g.box(x - 2.2, 1.3, z + 0.36, 0.7, 0.5, 0.02, 0x7fd8a8, FX.GLOW); } g.box(x - 2.2, 0.05, 1, 1.6, 0.15, 6, 0xd8d0c0); }
    g.box(0, 0.05, -7, 10, 3.4, 4.5, 0xf0ede6); g.win(0, -7, 0, 0, 0.3, 2.26, 7, 2.6, null, 0x86b7c4); g.box(0, 3.3, -4.6, 10, 0.5, 0.1, 0x1f8a5b, FX.GLOW);
    g.box(8.6, 0.05, 8.2, 0.4, 6, 0.4, 0xdadad6, FX.METAL); g.box(8.6, 6, 8.2, 2, 2.6, 0.4, 0x1f8a5b); g.box(8.6, 6.4, 8.42, 1.6, 1.6, 0.02, 0xffffff, FX.GLOW); },
  taxi(g, L) { lot(g, 2, 0x8a8f91, FX.ROAD); g.box(-4, 0.05, -5, 11, 5.5, 8, 0xd9d5cc, FX.TINT); for (let i = 0; i < 3; i++) g.box(-7.5 + i * 3.6, 0.05, -0.95, 3, 4, 0.1, 0x6d7275, FX.METAL); g.box(-4, 5.4, -0.9, 11, 0.6, 0.15, 0xf4c542, FX.GLOW);
    g.box(5.5, 0.05, -6, 6, 3.4, 5, 0xeeeae2); g.facade(5.5, 0.05, -6, 6, 5, 1, 3.2, { ww: 1.4, wh: 1.6, gap: 2.2 }); door(g, 5.5, -3.44, 1.2, 2.2);
    for (let i = 0; i < 5; i++) { const x = -8 + i * 3.4; g.flat(x, 0.06, 6, 0.12, 5, 0xffffff); } for (let i = 0; i < 4; i++) { const x = -6.3 + i * 3.4; g.box(x, 0.3, 6, 1.7, 0.8, 3.8, 0xf4c542, FX.PAINT); g.box(x, 1.1, 5.8, 1.5, 0.6, 2.2, 0x2a3236, FX.GLASS); g.box(x, 1.75, 5.8, 0.6, 0.25, 0.3, 0xffffff, FX.GLOW); }
    g.box(6.5, 0.3, 4.5, 2.4, 1.6, 7.5, 0x2d8fb5, FX.PAINT); g.box(6.5, 1.3, 4.5, 2.42, 0.7, 7, 0x2a3236, FX.GLASS); },
  hamam(g, L) { lot(g, 1, 0xd8cdb8, 0); g.box(0, 0.05, -0.5, 8.4, 3.6, 7.6, 0xd9c3a0, FX.TINT); for (const [x, z, r] of [[0, -0.5, 2.6], [-2.8, -2.6, 1.3], [2.8, -2.6, 1.3], [-2.8, 1.8, 1.1], [2.8, 1.8, 1.1]]) { g.cyl(x, 3.6, z, r, r, 0.5, 0xd9c3a0, 16); g.dome(x, 4.1, z, r, r * 0.8, 0xe8dcc6, 0, 16); }
    for (const a of [0, 1, 2, 3, 4, 5]) g.cyl(Math.cos(a) * 1.4, 6.2, -0.5 + Math.sin(a) * 1.4, 0.12, 0.12, 0.5, 0x9fd0dc, 6, FX.GLASS); g.box(0, 0.05, 3.25, 2.4, 3, 0.4, 0xc7ad85); g.box(0, 2.6, 3.4, 1.4, 1.1, 0.1, 0xc7ad85); door(g, 0, 3.5, 1.3, 2.3, 0x5a3a22); g.bush(-3.4, 4.2, 0.8); g.bush(3.4, 4.2, 0.8); },
  worship(g, L) { lot(g, 2, 0xe3dccd, 0); g.box(0, 0.05, -2, 12, 6, 11, 0xefe7d6, FX.TINT); for (const sd of [0, 1, 2, 3]) for (let i = -1; i <= 1; i++) g.win(0, -2, sd, i * 3.4, 2, sd % 2 ? 6 : 5.5, 1.4, 3, 0xd8cdb8, 0x4f7f8f);
    g.cyl(0, 6, -2, 5.2, 5.2, 0.8, 0xe6dccb, 28); g.dome(0, 6.8, -2, 5.2, 4.6, 0x5c8f96, FX.METAL, 28); g.cyl(0, 11.3, -2, 0.08, 0.08, 1.6, 0xd2a84a, 6, FX.METAL);
    for (const [x, z] of [[-4.6, -6.6], [4.6, -6.6], [-4.6, 2.6], [4.6, 2.6]]) { g.cyl(x, 6, z, 1.2, 1.2, 0.5, 0xe6dccb, 12); g.dome(x, 6.5, z, 1.2, 1, 0x5c8f96, FX.METAL, 12); }
    g.cyl(7.6, 0.05, -6, 0.9, 0.9, 15, 0xefe7d6, 12); g.cyl(7.6, 12, -6, 1.3, 1.3, 0.6, 0xe6dccb, 12); g.cone(7.6, 15.05, -6, 0.9, 3, 0x5c8f96, 12, FX.METAL);
    g.box(0, 0.05, 4.6, 5, 5, 1.6, 0xe6dccb); g.box(0, 0.05, 5.35, 2.4, 3.6, 0.2, 0x4a3524); g.flat(0, 0.04, 7.8, 14, 4, 0xd4cbb9, 0); g.cyl(-5, 0.05, 7.6, 1.2, 1.2, 0.6, 0xbdb5a5, 16); g.flat(-5, 0.62, 7.6, 1.8, 1.8, 0x6a9fb0, FX.POOL); for (const x of [-9, 9]) g.tree(x, 7.5, 1, 1); },
  cemetery(g, L) { lot(g, 2, 0x7b8b5a); for (let x = -9.4; x <= 9.4; x += 0.9) { g.box(x, 0.05, -9.7, 0.7, 1.2, 0.25, 0xa8a196); g.box(x, 0.05, 9.7, 0.7, 1.2, 0.25, 0xa8a196); } for (let z = -9.4; z <= 9.4; z += 0.9) { g.box(-9.7, 0.05, z, 0.25, 1.2, 0.7, 0xa8a196); g.box(9.7, 0.05, z, 0.25, 1.2, 0.7, 0xa8a196); }
    g.box(0, 0.05, 9.7, 3, 2.4, 0.4, 0x8d877c); g.flat(0, 0.05, 0, 2.2, 19, 0xb8ad97, 0); for (let r = 0; r < 6; r++) for (let k = 0; k < 7; k++) { const x = (k < 3.5 ? -8 + k * 1.9 : 1.6 + (k - 3.5) * 1.9 + 0.9), z = -7.6 + r * 2.8; g.box(x, 0.05, z, 0.8, 1.1 + ((r + k) % 3) * 0.2, 0.18, [0x6f6a64, 0x8d877c, 0x4e4a46][(r * 7 + k) % 3]); g.box(x, 0.05, z + 0.7, 0.9, 0.12, 1.3, 0x8a9a64); }
    for (const [x, z] of [[-8.6, 8.6], [8.6, 8.6], [-8.6, -8.6], [8.6, -8.6], [-2, 0], [2, 4]]) g.tree(x, z, 1, 1); },
  landfill(g, L) { lot(g, 3, 0x8c7f62); for (let x = -14.4; x <= 14.4; x += 2.4) { g.box(x, 0.05, -14.6, 2.2, 2.6, 0.08, 0x8a9a8a, FX.METAL); g.box(x, 0.05, 14.6, 2.2, 2.6, 0.08, 0x8a9a8a, FX.METAL); }
    for (const [x, z, r, h, c] of [[-5, -4, 7, 4.5, 0x6f6450], [5, -6, 6, 3.8, 0x7d7058], [-2, 5, 5.5, 3, 0x75694f], [7, 6, 4, 2.4, 0x6a6048]]) { g.cone(x, 0.05, z, r, h, c, 10); for (let i = 0; i < 8; i++) { const a = i * 0.8 + x; g.box(x + Math.cos(a) * r * 0.5, h * 0.4, z + Math.sin(a) * r * 0.5, 0.7, 0.5, 0.5, [0x2d8fb5, 0xd2463a, 0xe8e2d0, 0x4c5b64][i % 4], 0, a); } }
    g.box(-11, 0.05, 11, 4, 3, 3, 0xd8d3c8); g.box(-11, 3, 11, 4.2, 0.3, 3.2, 0x5a6266); g.box(9, 0.3, 11, 2.4, 2, 5, 0x5fa36a, FX.PAINT); g.box(9, 2.3, 9.2, 2.4, 1.2, 1.4, 0x2a3236, FX.GLASS); g.box(-2, 0.5, -10, 1.4, 1.2, 3, 0xe0b43c, FX.PAINT); g.beam(-2, 1.6, -11.5, -2, 3.4, -13.5, 0.25, 0xe0b43c); },
  sewage(g, L) { lot(g, 2, 0x9aa38a); for (const [x, z] of [[-5, -4], [5, -4], [-5, 5]]) { g.cyl(x, 0.05, z, 4, 4, 1.4, 0xc8c4bb, 24); g.flat(x, 1.47, z, 6.6, 6.6, 0x5f7e72, FX.POOL); g.beam(x - 3.8, 1.8, z, x + 3.8, 1.8, z, 0.2, 0x9aa1a5, FX.METAL); }
    g.box(5, 0.05, 5, 6, 3.6, 5, 0xdedad0); g.facade(5, 0.05, 5, 6, 5, 1, 3.4, { ww: 1.2, wh: 1.2, gap: 2 }); g.box(5, 3.65, 5, 6.2, 0.3, 5.2, 0x5a6266); for (let i = 0; i < 3; i++) g.cyl(2.6 + i * 2.4, 3.6, 3.2, 0.25, 0.25, 1.2, 0x9aa1a5, 8, FX.METAL); g.beam(-1, 0.5, -4, 1, 0.5, -4, 0.4, 0x6d7275, FX.METAL); },
  telecom(g, L) { lot(g, 1, C.pave, 0); g.box(-2.4, 0.05, 2, 4, 2.8, 3.4, 0xdfe2e4); door(g, -2.4, 3.72, 1, 2); const H = 22 + L * 6;
    for (const [x, z] of [[-1.4, -1.4], [1.4, -1.4], [1.4, 1.4], [-1.4, 1.4]]) g.beam(x * 1.6 + 1.2, 0.05, z * 1.6 - 1, x * 0.25 + 1.2, H, z * 0.25 - 1, 0.18, 0xd8423a, FX.PAINT);
    for (let y = 3; y < H; y += 3) { const q = 1.4 * 1.6 - (1.4 * 1.6 - 0.35) * (y / H); g.box(1.2, y, -1, q * 2, 0.12, 0.12, y % 6 ? 0xffffff : 0xd8423a); g.box(1.2, y, -1, 0.12, 0.12, q * 2, y % 6 ? 0xffffff : 0xd8423a); }
    for (const [y, r] of [[H * 0.62, 1.3], [H * 0.8, 1.1]]) for (const a of [0, 2.1, 4.2]) g.box(1.2 + Math.cos(a) * r, y, -1 + Math.sin(a) * r, 0.35, 1.6, 0.35, 0xeeeeee, 0, -a); g.dome(1.2, H * 0.72, -1 + 1, 0.9, 0.5, 0xf2f2f0); g.box(1.2, H, -1, 0.15, 2, 0.15, 0xff3b30, FX.SIGNAL); g.h = H; },
  fhn(g, L) { lot(g, 2, C.pave, 0); g.box(-3, 0.05, -3, 13, 7, 9, 0xeeeae2, FX.TINT); for (let i = 0; i < 3; i++) { g.box(-7 + i * 4, 0.05, 1.55, 3.4, 4.6, 0.1, 0xf47f20, FX.PAINT); g.box(-7 + i * 4, 4.65, 1.58, 3.4, 0.08, 0.08, 0xffffff); }
    g.facade(-3, 4.8, -3, 13, 9, 1, 2.4, { ww: 1.6, wh: 1.4, gap: 2.4, sides: [0, 1, 2, 3] }); g.box(-3, 6.2, 1.6, 8, 0.8, 0.1, 0xf47f20, FX.GLOW); parapet(g, -3, 7, -3, 13.2, 9.2);
    g.box(6, 0.05, -5, 3, 13, 3, 0xd9d3c6); g.box(6, 13, -5, 3.4, 0.5, 3.4, 0xf47f20); g.flat(0, 0.06, 6.5, 6, 6, 0xd8d0c0, 0); g.ring(0, 0.07, 6.5, 2.2, 0.12, 0xf4c542, 28, 0, false); g.box(0, 0.07, 6.5, 0.4, 0.02, 2.4, 0xf4c542); g.box(0, 0.07, 6.5, 2.4, 0.02, 0.4, 0xf4c542);
    g.box(7, 0.3, 4.5, 2.4, 1.8, 6, 0xf47f20, FX.PAINT); g.box(7, 1.3, 2, 2.42, 0.9, 1.4, 0x2a3236, FX.GLASS); g.box(7, 2.15, 2.4, 1.6, 0.25, 0.4, 0x2d8fb5, FX.SIGNAL); },
  oilfield(g, L) { lot(g, 2, 0x9c8a6a);                    // Abşeron mancanaqları, rezervuarlar, qazma qülləsi
    const jack = (x, z, r) => { const c = Math.cos(r), sn = Math.sin(r), P = (u, v) => [x + u * c, z - u * sn]; let [a, b] = P(0, 0);
      g.box(a, 0.05, b, 3.6, 0.4, 1.2, 0x5a5650, 0, r); [a, b] = P(-0.4, 0); g.box(a, 0.4, b, 0.25, 2.4, 0.25, 0x2f3235, FX.METAL, r); [a, b] = P(0.6, 0); g.box(a, 0.4, b, 0.25, 2.4, 0.25, 0x2f3235, FX.METAL, r);
      [a, b] = P(0.1, 0); g.box(a, 2.7, b, 4.2, 0.35, 0.35, 0x2f3235, FX.METAL, r); [a, b] = P(2.2, 0); g.box(a, 2.2, b, 0.4, 1.2, 0.5, 0x2f3235, FX.METAL, r); [a, b] = P(-1.4, 0); g.box(a, 0.6, b, 0.9, 1.2, 0.9, 0xc9a33a, FX.PAINT, r); [a, b] = P(2.2, 0); g.cyl(a, 0.05, b, 0.12, 0.12, 2, 0x2f3235, 6); };
    jack(-6, -6, 0.3); jack(4, -7, -0.4); jack(-7, 4, 1.2); jack(1, 2, 0.8);
    for (const [x, z] of [[7, 5], [7, 1]]) { g.cyl(x, 0.05, z, 1.7, 1.7, 3.2, 0xe8e4da, 20); g.cyl(x, 3.25, z, 1.75, 1.75, 0.15, 0x9a958c, 20); g.box(x - 1.7, 0.05, z, 0.1, 3.2, 0.1, 0x8a8a84); }
    for (let k = 0; k < 4; k++) { const h = 3 + k * 3.2, w = 2.6 - k * 0.55; for (const [dx, dz] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) g.box(-1 + dx * w / 2, h - 3, 7.5 + dz * w / 2, 0.15, 3.3, 0.15, 0xc84b2e, FX.PAINT); g.box(-1, h, 7.5, w + 0.2, 0.12, w + 0.2, 0xc84b2e, FX.PAINT); }
    g.beam(-8, 0.4, 8, 8, 0.4, 8.5, 0.18, 0x55595c, FX.METAL); g.beam(-8, 0.4, -1, 6, 0.4, 3, 0.18, 0x55595c, FX.METAL); g.flat(-3, 0.05, -2, 3, 2, 0x2a2420, 0); g.h = 13; },
  evcharge(g, L) { lot(g, 1, C.pave, 0); g.box(0, 3.4, -0.5, 8.6, 0.35, 6.6, 0xf2f2ef); for (let i = 0; i < 12; i++) g.box(-3.8 + (i % 6) * 1.5, 3.76, -3.3 + Math.floor(i / 6) * 5.6, 1.3, 0.05, 1.2, 0x1d3a5c, FX.GLASS);
    for (const x of [-3.6, 3.6]) g.box(x, 0.05, -0.5, 0.3, 3.4, 0.3, 0xdcdcd8, FX.METAL);
    for (let i = 0; i < 3; i++) { const x = -2.6 + i * 2.6; g.box(x, 0.05, -2.6, 0.6, 1.6, 0.4, 0x2f9c6a, FX.PAINT); g.box(x, 1.15, -2.38, 0.4, 0.3, 0.02, 0xbff5dc, FX.GLOW); g.flat(x, 0.06, 0.2, 2.2, 4.4, 0x3fa86f, 0); g.box(x, 0.3, 0.4, 1.7, 0.7, 3.8, [0xe8e8e4, 0x2d8fb5, 0x3a3f44][i], FX.PAINT); g.box(x, 0.95, 0.2, 1.5, 0.55, 2.2, 0x22292e, FX.GLASS); } },
  bikeshare(g, L) { lot(g, 1, C.pave, 0); g.box(0, 2.6, -2.4, 8, 0.15, 2.4, 0x2d8fb5, FX.PAINT); for (const x of [-3.8, 3.8]) g.box(x, 0.05, -2.4, 0.15, 2.6, 0.15, 0xdcdcd8, FX.METAL);
    for (let i = 0; i < 7; i++) { const x = -3.3 + i * 1.1; g.box(x, 0.05, -3.1, 0.12, 0.9, 0.12, 0x9aa1a5, FX.METAL); g.ring(x, 0.45, -2.6, 0.38, 0.05, 0x22262a, 14, 0, true); g.ring(x, 0.45, -1.5, 0.38, 0.05, 0x22262a, 14, 0, true); g.box(x, 0.75, -2.05, 0.08, 0.08, 1.1, 0x2fb37a, FX.PAINT); g.box(x, 1.05, -1.6, 0.4, 0.06, 0.08, 0x22262a); }
    for (let i = 0; i < 4; i++) { const x = -2.4 + i * 1.6; g.box(x, 0.15, 2.4, 0.18, 0.08, 1.1, 0x26292c); g.box(x, 0.2, 2.95, 0.06, 1.1, 0.06, 0x26292c); g.box(x, 1.25, 2.95, 0.5, 0.05, 0.05, 0x26292c); g.box(x, 0.12, 2.4, 0.2, 0.18, 0.2, 0xf4c542, FX.PAINT); }
    g.box(3.6, 0.05, 2.6, 1, 2, 0.5, 0x2d8fb5, FX.PAINT); g.box(3.6, 1.3, 2.86, 0.7, 0.5, 0.02, 0xdff6ff, FX.GLOW); g.tree(-4, 3.6, 0.7); },
  reserve(g, L) { lot(g, 3, 0x8aa25a);                   // qoruq: göl, qamışlıq, ceyranlar, quş müşahidə qülləsi
    g.flat(-3, 0.06, -2, 14, 10, 0x5e9fb0, FX.POOL); for (let i = 0; i < 26; i++) { const a = i * 0.24, x = -3 + Math.cos(a) * 7.4, z = -2 + Math.sin(a) * 5.4; g.cyl(x, 0.05, z, 0.06, 0.02, 1.4 + (i % 3) * 0.3, 0x9a8a4a, 4); }
    for (const [x, z, r] of [[9, 9, 0.5], [6, 11, -0.7], [10, 5, 2.4], [-10, 9, 1.1], [-7, 11, -2]]) { const c = Math.cos(r), sn = Math.sin(r);
      g.ball(x, 1.1, z, 0.75, 0.42, 0.32, 0xc69a63, 1, 0, r); g.ball(x + 0.8 * c, 1.55, z - 0.8 * sn, 0.22, 0.26, 0.2, 0xc69a63, 1, 0, r); g.box(x + 0.95 * c, 1.95, z - 0.95 * sn, 0.05, 0.4, 0.05, 0x3a2e22);
      for (const [u, v] of [[0.45, 0.18], [0.45, -0.18], [-0.45, 0.18], [-0.45, -0.18]]) g.box(x + u * c + v * sn, 0.05, z - u * sn + v * c, 0.07, 0.75, 0.07, 0x8a6a45); g.ball(x - 0.2 * c, 1.0, z + 0.2 * sn, 0.5, 0.2, 0.28, 0xf2eadc, 1, 0, r); }
    for (const [x, z] of [[-12, -12], [-8, -13], [12, -11], [13, -6], [-13, 2], [11, -1], [2, 12], [-2, 9]]) g.tree(x, z, 1.1, 1);
    g.box(10, 0.05, -9, 3, 0.3, 3, 0x7a5a3a); for (const [dx, dz] of [[-1.2, -1.2], [1.2, -1.2], [1.2, 1.2], [-1.2, 1.2]]) g.box(10 + dx, 0.3, -9 + dz, 0.25, 6, 0.25, 0x7a5a3a); g.box(10, 6.3, -9, 3.4, 0.25, 3.4, 0x7a5a3a); g.gable(10, 7.4, -9, 3.4, 1.2, 3.4, 0x5a4a32, 0x7a5a3a); g.beam(10, 0.3, -6.5, 10, 6.3, -7.6, 0.2, 0x7a5a3a);
    for (const [x, z] of [[-4, -3], [-1, -1], [-6, 0]]) g.ball(x, 0.25, z, 0.3, 0.18, 0.18, 0xf4f4f0, 1); g.box(0, 0.05, 13.6, 4, 2.4, 0.3, 0x6a5038); g.box(0, 1.9, 13.8, 3.4, 0.5, 0.06, 0xe8dcc0); },
  snowdepot(g, L) { lot(g, 2, C.pave, 0); g.box(-3, 0.05, -4, 12, 5.6, 8, 0xd8dcde, FX.TINT); g.cyl(-3, 5.6, -4, 4.1, 4.1, 0.01, 0xd8dcde, 3); for (let i = 0; i < 3; i++) { g.box(-7 + i * 4, 0.05, 0.05, 3.2, 4.4, 0.1, 0x4c5b64, FX.METAL); }
    g.box(-3, 5.65, -4, 12.4, 0.5, 8.4, 0xe0663f); g.cone(6.5, 0.05, -5, 3.2, 3.6, 0xd9cfc0, 10); g.cone(6.5, 3.5, -5, 0.6, 0.5, 0xf8f8f6, 8);
    for (let i = 0; i < 2; i++) { const x = -5 + i * 6; g.box(x, 0.4, 5, 2.4, 2, 5, 0xf47f20, FX.PAINT); g.box(x, 1.6, 3.1, 2.42, 1.1, 1.4, 0x2a3236, FX.GLASS); g.box(x, 0.3, 2.2, 3.4, 0.9, 0.3, 0xe8e8e4, FX.METAL, 0.3); g.box(x, 2.55, 3.4, 1.4, 0.18, 0.3, 0xf4c542, FX.SIGNAL); } },
  heathub(g, L) { lot(g, 1, C.pave, 0); g.box(-0.8, 0.05, -0.8, 6.4, 4.2, 5.6, 0xc8a07a, FX.TINT); g.facade(-0.8, 0.05, -0.8, 6.4, 5.6, 1, 4, { ww: 1.4, wh: 2, gap: 2.2 }); door(g, -0.8, 2.01, 1.4, 2.4, 0x5a6266); parapet(g, -0.8, 4.25, -0.8, 6.6, 5.8);
    g.cyl(3, 0.05, -2.5, 0.55, 0.65, 11, 0xb84a32, 12); g.cyl(3, 10, -2.5, 0.68, 0.68, 0.6, 0xe8e4da, 12); for (const x of [-3, -1]) g.beam(x, 2.5, 2.6, x, 2.5, 4.6, 0.25, 0x9aa1a5, FX.METAL); g.box(3.2, 0.05, 2.6, 1.6, 1.4, 2, 0x9aa1a5, FX.METAL); },
  pharmacy(g,L,v) { storefront(g,L,v,'pharmacy'); },
  bakery(g,L,v) { storefront(g,L,v,'bakery'); },
  postoffice(g,L,v) { storefront(g,L,v,'postoffice'); },
  barber(g,L,v) { storefront(g,L,v,'barber'); },
  shop(g,L,v) { storefront(g,L,v,'shop'); },
  boutique: silk,
  bankhall: bank,
  wedding: palace,
  dealer: autoHall,
  salon: rose,
  restaurant: nar,
  cafe(g, L, v) {
    lot(g, 1, 0xd8c9ab, 0); const r = [C.teal, C.terra, 0x7a4d6b][v];
    g.box(-0.8, 0.05, -2.2, 7, 3.8 + (L - 1) * 2.8, 4.4, C.cream, FX.TINT); const h = 3.85 + (L - 1) * 2.8;
    g.hip(-0.8, h, -2.2, 7, 1.7, 4.4, r); for (const x of [-2.6, 0]) g.win(-0.8, -2.2, 0, x + 0.8, 0.6, 2.2, 2, 2.2, 0x5b3a26, 0xb7d3cf); door(g, 1.7, 0.05, 1.1, 2.3, 0x5b3a26);
    awning(g, -0.8, 3.2, 0, 7, 1.3, r, 0xfff6e6); if (L > 1) g.facade(-0.8, 3.2, -2.2, 7, 4.4, L - 1, 2.8, { gap: 2.3 });
    umbrella(g, -3, 3, r); umbrella(g, 0.4, 3.2, 0xfff6e6); umbrella(g, 3.2, 2.2, r); g.tree(3.9, -3.4, 0.85); g.lamp(-4.3, 4.4, 3);
    for (let i = 0; i < 9; i++) g.ball(-4.2 + i * 1.05, 2.75 + Math.sin(i * 1.1) * 0.12, 4.5, 0.1, 0.1, 0.1, 0xffd28a, 0, FX.GLOW); g.beam(-4.3, 2.8, 4.5, 4.3, 2.8, 4.5, 0.04, 0x444444); g.box(4.3, 0, 4.5, 0.1, 2.8, 0.1, 0x444444);
    g.box(3.4, 0.06, -0.3, 1.6, 0.6, 0.6, 0x6fa55a, FX.LEAF);
  },
  market(g, L) {
    lot(g, 2, C.asphalt, 0); g.box(0, 0.05, -3.6, 18, 6, 10.6, C.white, FX.TINT); parapet(g, 0, 6, -3.6, 18.4, 11, 0xdfd8ca, 1); g.box(0, 0.05, -3.6, 18.2, 1.1, 10.8, 0x2d7f86);
    for (let i = -3; i <= 3; i++) if (i) g.win(0, -3.6, 0, i * 2.3, 0.9, 5.4, 2, 2.6, C.dark, 0x9cc7cf);
    g.box(0, 0.05, 2.1, 5, 7.2, 1.4, 0xf2b233); glassDoor(g, 0, 2.85, 3.6, 3); g.box(0, 4.6, 2.9, 4, 1.5, 0.12, 0xfff7df, FX.GLOW);
    for (let i = 0; i < 6; i++) { g.flat(-8 + i * 3.2, 0.1, 6.4, 0.12, 4.4, 0xf4f4f0); if (i % 2 === 0 && i < 5) g.car(-6.4 + i * 3.2, 6.4, i % 4 ? Math.PI : 0, [0xd64b3c, 0xe9e9e6, 0x2f77a8][i / 2]); }
    g.ac(-5, 6, -5); g.ac(-2, 6, -6); g.ac(4, 6, -4); g.tree(-9, 9, 0.7); g.tree(9, 9, 0.7); g.lamp(0, 9, 6);
    if (L > 1) for (let i = 0; i < 3; i++) solarPanel(g, -5 + i * 5, 6.2, -1.5, 4.2, 3, 0.3); if (L > 2) { g.box(0, 6, -6, 12, 3.4, 5, C.white, FX.TINT); g.facade(0, 6, -6, 12, 5, 1, 3.2); }
  },
  mall(g, L) {
    lot(g, 3, C.pave, 0); g.box(-1, 0.05, -3, 26, 10 + L * 1.5, 19, C.white, FX.TINT); const h = 10 + L * 1.5; parapet(g, -1, h, -3, 26.4, 19.4, 0xf7f4ec, 1);
    g.facade(-1, 1, -3, 26, 19, 2 + (L > 1 ? 1 : 0), 4, { gap: 3.4, ww: 2.6, wh: 2.7, sides: [1, 2, 3], frame: C.dark });
    g.cyl(0, 0.05, 6, 7, 7, h + 1.5, 0xdfe9ea, 24); for (let i = 0; i < 11; i++) { const a = -1.35 + i * 0.27, R = 7.06; for (let f = 0; f < 3; f++) { const c = Math.cos(a), s = Math.sin(a), w = 0.85, y = 0.6 + f * 3.8; const x = s * R, z = 6 + c * R; g.quad([x - c * w, y, z + s * w], [x + c * w, y, z - s * w], [x + c * w, y + 3.2, z - s * w], [x - c * w, y + 3.2, z + s * w], 0x7fb5c4, FX.WIN); } }
    g.dome(0, h + 1.5, 6, 6.6, 4, 0x8fc6d2, FX.WIN); g.ring(0, h + 1.6, 6, 6.8, 0.25, 0xf2b233, 28, FX.GLOW, false);
    g.box(-9, 0.05, 6.7, 8, 7, 0.4, 0xf4623a); g.box(-9, 4.4, 7, 5.4, 1.4, 0.15, 0xffe2c4, FX.GLOW); g.box(9, 0.05, 6.7, 6, 7, 0.4, 0x2d7f86); g.box(9, 4.4, 7, 4, 1.4, 0.15, 0xd7fbff, FX.GLOW);
    for (const x of [-12, -8, 8, 12]) { g.tree(x, 11.4, 0.9, 2); } fountain(g, 0, 14 - 0.4, 0.9); g.flat(-1, h + 0.1, -5, 14, 8, C.lawn, FX.GRASS); for (let i = 0; i < 5; i++) { g.oy = h; g.tree(-7 + i * 3, -5 + (i % 2) * 3, 0.6); g.oy = 0; } g.ac(8, h, -9); g.ac(10, h, -6); g.lamp(-5, 12.5); g.lamp(5, 12.5); g.bench(-4, 11); g.bench(4, 11);
  },
  hotel(g, L, v) {
    lot(g, 2, 0xd8c9ab, 0); const f = 6 + L * 3, h = 4.5 + f * 3; g.box(0, 0.05, -2, 18, 4.5, 13, 0xd9c7a3); g.box(0, 4.5, -2, 18.4, 0.35, 13.4, 0xf7f4ec);
    for (const x of [-7, -4.4, 4.4, 7]) g.win(0, -2, 0, x, 0.6, 6.5, 2, 3.1, C.gold, 0x8bb8bd); glassDoor(g, 0, 4.6, 3.6, 3.2); g.box(0, 3.7, 7, 7, 0.35, 4.8, C.gold, FX.METAL); for (const x of [-3, 3]) g.cyl(x, 0.05, 9, 0.2, 0.2, 3.7, C.gold, 10, FX.METAL);
    g.box(0, 4.8, -3.5, 15, f * 3, 8, C.white, FX.TINT); g.facade(0, 4.8, -3.5, 15, 8, f, 3, { gap: 2.5, ww: 1.6, wh: 2, sill: 0.4, balcony: (s) => s === 0, bal: 0xa9cdd2 });
    g.box(0, h + 0.3, -3.5, 15.6, 0.5, 8.6, 0xf7f4ec); g.box(-3.5, h + 0.8, -3.5, 6, 2.6, 5, 0xd9c7a3); g.box(0, h + 0.9, 0.6, 9, 1.7, 0.25, v ? 0x47c4d6 : 0xffb347, FX.GLOW);
    g.flat(4.2, h + 0.9, -3.5, 5.2, 3.4, C.water, FX.POOL); for (const x of [-8.6, 8.6]) { g.tree(x, 8.4, 1.1, 2); g.tree(x, 5.8, 0.9, 2); } flag(g, -6, 9, 8, 0xf4623a); flag(g, 5, 9, 8, 0x2d8fb5); g.car(0, 7.4, Math.PI / 2, 0xf2c12e);
  },
  workshop(g, L, v) {
    lot(g, 2, 0xa9a294, 0); g.box(-1, 0.05, -2, 16, 5.6, 11, v ? 0xc98a62 : C.brick); const n = 4;
    for (let i = 0; i < n; i++) { const x = -1 - 8 + (i + 0.5) * 4, a = x - 2, b = x + 2; g.quad([a, 5.6, 3.5], [b, 5.6, 3.5], [b, 5.65, -7.5], [a, 5.65, -7.5], 0x667078); g.quad([b, 5.6, 3.5], [b, 5.6, -7.5], [b, 8.1, -7.5], [b, 8.1, 3.5], 0x8fb9c4, FX.WIN); g.quad([a, 5.6, 3.5], [b, 8.1, 3.5], [b, 8.1, -7.5], [a, 5.6, -7.5], 0x7a858c); g._tri([a, 5.6, 3.5], [b, 5.6, 3.5], [b, 8.1, 3.5], C.brick); g._tri([b, 5.6, -7.5], [a, 5.6, -7.5], [b, 8.1, -7.5], C.brick); }
    for (const x of [-5.5, -1]) { g.box(x, 0.1, 3.55, 3.4, 3.8, 0.12, 0xd9dcda, FX.METAL); for (let i = 0; i < 5; i++) g.box(x, 0.6 + i * 0.7, 3.63, 3.4, 0.05, 0.05, 0x8d9496); } door(g, 3.4, 3.55); g.win(-1, -2, 0, 6.2, 1.2, 5.5, 2, 1.6);
    g.facade(-1, 0.6, -2, 16, 11, 1, 4.4, { sides: [1, 2, 3], wh: 2, gap: 3.4, ww: 2 }); g.cyl(8.2, 0.05, -6.5, 0.9, 0.7, 11 + L, 0xb46a50, 12); g.ring(8.2, 10 + L, -6.5, 0.78, 0.12, 0xf3efe6, 14, 0, false); g.smoke.push([8.2, 11.4 + L, -6.5, 0.6]);
    for (let i = 0; i < 5; i++) g.box(-8 + (i % 3) * 1.4, 0.05 + (i > 2 ? 1.1 : 0), 6 + (i % 2) * 0.3, 1.2, 1.1, 1.2, C.wood); g.box(5.6, 0.05, 6.4, 6, 2.4, 2.4, [0x2f77a8, 0xf4623a][v] ?? 0x2f77a8); if (L > 1) g.box(5.6, 2.5, 6.4, 6, 2.4, 2.4, 0xe0aa3e); if (L > 2) for (let i = 0; i < 3; i++) g.ac(-6 + i * 4, 8.1, -2);
  },
  factory(g, L) {
    lot(g, 3, 0x9b968b, 0); g.box(-3, 0.05, -4, 20, 9, 16, 0xd5d1c6); g.box(-3, 0.05, -4, 20.2, 2, 16.2, 0x2f6d86); g.box(-3, 9, -4, 20.6, 0.5, 16.6, 0x7b868c);
    for (let i = 0; i < 5; i++) { g.box(-11 + i * 4, 9.5, -4, 1.8, 1.5, 14, 0xa9b4b8); g.quad([-12 + i * 4 + 1.9, 9.7, 3], [-12 + i * 4 + 1.9, 9.7, -11], [-12 + i * 4 + 1.9, 10.8, -11], [-12 + i * 4 + 1.9, 10.8, 3], 0x9ec7d0, FX.WIN); }
    g.facade(-3, 4.4, -4, 20, 16, 1, 4, { gap: 2.6, ww: 2, wh: 2.2, frame: C.dark }); for (const x of [-9, -4, 1]) { g.box(x, 0.1, 4.05, 3.6, 4, 0.14, 0xf2b233); g.box(x, 4.1, 4.5, 4, 0.2, 1.2, C.dark); }
    for (let i = 0; i < 2 + (L > 1 ? 1 : 0); i++) { const z = -9 + i * 5, H = 22 + L * 2; g.cyl(10.5, 0.05, z, 1.5, 1, H, 0xd8d3c8, 14); for (const k of [0.72, 0.86]) g.cyl(10.5, H * k, z, 1.22, 1.16, 1.4, 0xd14b3a, 14); g.smoke.push([10.5, H + 0.5, z, 1.3]); g.ball(11.6, H, z, 0.25, 0.25, 0.25, 0xff4a3a, 0, FX.GLOW); }
    for (const z of [5, 9]) { g.cyl(11, 0.05, z, 1.9, 1.9, 5, 0xe8e6df, 16, FX.METAL); g.dome(11, 5.05, z, 1.9, 0.8, 0xcfd3d2); } g.beam(8, 6, -9, 8, 6, 4, 0.5, 0xc2723a); g.beam(8, 6, 3, 11, 5.3, 5, 0.4, 0xc2723a);
    g.box(-9, 0.05, 10, 8, 5.5, 5.5, C.white, FX.TINT); g.facade(-9, 0.4, 10, 8, 5.5, 2, 2.6, { gap: 2 });
    for (let i = 0; i < 6; i++) g.box(-1 + (i % 3) * 2.7, 0.05 + (i > 2 ? 2.4 : 0), 11, 2.5, 2.4, 5.5, [0xd64b3c, 0x2f77a8, 0x4f8b5e, 0xe0aa3e, 0xd64b3c, 0x7c8890][i]);
    if (L > 2) { g.cyl(5, 9.5, -8, 2.4, 1.8, 6, 0xc9ccca, 16); g.smoke.push([5, 15.6, -8, 1]); }
  },
  office(g, L, v) {
    lot(g, 2, C.pave, 0); const f = 5 + L * 3, h = f * 3.4 + 1; const c = v ? 0x6f96a8 : 0x7fb0bd;
    g.box(0, 0.05, -1, 15, h, 13, v ? 0x4c5b64 : 0xeae6db, v ? FX.METAL : FX.TINT); for (let i = 0; i < f; i++) { const y = 1 + i * 3.4; for (const s of [0, 1, 2, 3]) { const len = s % 2 ? 13 : 15, off = s % 2 ? 7.5 : 6.5, n = v ? 5 : 4; for (let q = 0; q < n; q++) g.win(0, -1, s, (q - (n - 1) / 2) * ((len - 0.6) / n), y, off, (len - 0.6) / n - (v ? 0.12 : 0.9), 2.5, null, c); } if (!v) g.box(0, y - 0.45, -1, 15.5, 0.3, 13.5, 0xf7f4ec); }
    parapet(g, 0, h, -1, 15.4, 13.4, 0xdcd6c9, 0.9); roofClutter(g, h, 9, 3); glassDoor(g, 0, 5.6, 4, 3); g.box(0, 3.6, 7, 6.5, 0.3, 3, 0xf4623a); g.box(0, h - 2.2, 5.75, 5, 1.2, 0.1, 0xdff6ff, FX.GLOW);
    g.box(-5.6, 0.06, 8.2, 5, 0.6, 1.8, 0xe6dfd0); g.box(5.6, 0.06, 8.2, 5, 0.6, 1.8, 0xe6dfd0); for (const x of [-7, -4.4, 4.4, 7]) g.bush(x, 8.2, 1.1); g.tree(-8.8, 5, 0.8); g.tree(8.8, 5, 0.8); flag(g, 8.4, 8.8, 7); if (L > 2) for (let i = 0; i < 3; i++) solarPanel(g, -4 + i * 4, h + 0.2, 2.6, 3.4, 2.6, 0.4);
  },
  bizcenter(g, L, v) {
    lot(g, 2, 0xcfc8ba, 0); g.box(0, 0.05, 0, 18, 6, 17, 0x43525b, FX.METAL); for (const s of [0, 1, 2, 3]) for (let i = -2; i <= 2; i++) g.win(0, 0, s, i * 3.3, 0.5, s % 2 ? 9 : 8.5, 3.1, 4.8, null, 0x93c4cf); g.box(0, 6, 0, 18.5, 0.35, 17.5, 0xf7f4ec); glassDoor(g, 0, 8.6, 4, 4);
    const f = 20 + L * 8, fh = 3.3; let y = 6.3;
    if (v === 0) {                                          // burulan qüllə
      const seg = f; for (let i = 0; i < seg; i++) { const a = (i / seg) * 0.9, w = 12.6 - 3.4 * Math.pow(i / seg, 1.6), q = w / 2; const P = (k, t, r = q) => { const b = a + t + k * Math.PI / 2 + Math.PI / 4; return [Math.sin(b) * r * 1.414, Math.cos(b) * r * 1.414]; }; for (let k = 0; k < 4; k++) { const A = P(k, 0), B = P(k + 1, 0); for (let p = 0; p < 3; p++) { const u0 = p / 3 + 0.015, u1 = (p + 1) / 3 - 0.015, mx = (u) => [A[0] + (B[0] - A[0]) * u, A[1] + (B[1] - A[1]) * u]; const a0 = mx(u0), b0 = mx(u1); g.quad([a0[0], y + 0.35, a0[1]], [b0[0], y + 0.35, b0[1]], [b0[0], y + fh, b0[1]], [a0[0], y + fh, a0[1]], 0x5f97ab, FX.WIN); } } const s4 = q * 2 + 0.25; g.box(0, y, 0, s4, 0.35, s4, 0xe9eef0, FX.METAL, a); y += fh; }
      g.cone(0, y, 0, 5.2, 5, 0xe9eef0, 4, FX.METAL, 1.2, 0.9 + Math.PI / 4);
    } else { for (const [w, k] of [[13, 0.55], [10, 0.3], [7, 0.15]]) { const n = Math.round(f * k); g.box(0, y, 0, w, n * fh, w, 0x3c5560, FX.METAL); for (let i = 0; i < n; i++) for (const s of [0, 1, 2, 3]) for (let q = 0; q < 4; q++) g.win(0, 0, s, (q - 1.5) * (w / 4), y + i * fh + 0.3, w / 2, w / 4 - 0.14, 2.85, null, 0x6fa9b8); for (const [a, b] of [[1, 1], [1, -1], [-1, 1], [-1, -1]]) g.box(a * w / 2, y, b * w / 2, 0.7, n * fh + 1.5, 0.7, 0xe9eef0, FX.METAL); y += n * fh; g.box(0, y, 0, w + 0.5, 0.5, w + 0.5, 0xe9eef0, FX.METAL); } }
    g.box(0, y, 0, 0.35, 15, 0.35, 0xe9eef0, FX.METAL); g.ball(0, y + 15, 0, 0.5, 0.5, 0.5, 0xff5a48, 0, FX.GLOW); for (const x of [-7.6, 7.6]) g.tree(x, 9.1, 0.6, 1); g.lamp(-3.6, 9.4); g.lamp(3.6, 9.4);
  },
  techpark(g, L) {
    lot(g, 3); path(g, 0, 10, 4, 10); path(g, 0, 3, 26, 4); for (const [x, z, w, d, f] of [[-8, -7, 11, 12, 3 + L], [8, -7, 11, 12, 2 + L]]) { const h = f * 3.6 + 0.6; g.box(x, 0.05, z, w, h, d, 0xf1f3f0); for (let i = 0; i < f; i++) for (const s of [0, 1, 2, 3]) g.win(x, z, s, 0, 0.8 + i * 3.6, s % 2 ? w / 2 : d / 2, (s % 2 ? d : w) - 0.8, 2.3, null, 0x74b6bd); g.flat(x, h + 0.08, z, w - 1, d - 1, C.lawn, FX.GRASS); parapet(g, x, h, z, w + 0.3, d + 0.3, 0xffffff, 0.6); g.oy = h; g.tree(x - 2, z + 2, 0.6); g.tree(x + 3, z - 3, 0.7); g.oy = 0; solarPanel(g, x + 1, h + 0.3, z + 4, 5, 2.4, 0.4); }
    g.beam(-3, 8, -7, 3, 8, -7, 2.6, 0x8fc6d2, FX.WIN); g.dome(0, 0.05, 6.5, 5.6, 5, 0xa8d8dd, FX.WIN); g.ring(0, 0.2, 6.5, 5.7, 0.22, 0xffffff, 28, 0, false); for (let i = 0; i < 4; i++) g.ring(0, 0.1, 6.5, 5.65, 0.08, 0xffffff, 24, 0, true);
    for (const [x, z] of [[-12, 4], [12, 4], [-11, 12], [11, 12], [-6, 12.5], [6, 12.5]]) g.tree(x, z, 1); g.lamp(-3, 13); g.lamp(3, 13); g.bench(-9, 8, 0.6); g.bench(9, 8, -0.6); g.cyl(-12.6, 0, -13, 0.2, 0.2, 14, 0xd0d5d7, 8, FX.METAL); g.spinning(-12.6, 14, -13, 0.6, 1, () => { g.cone(-12.6, 14, -13, 1.6, 0.9, 0xffffff, 12, 0, 0.2); g.box(-11.8, 14.6, -13, 1.6, 0.12, 0.12, 0x888888); });
  },
  school(g, L) {
    lot(g, 2); path(g, 0, 6.5, 4, 6.6); g.box(0, 0.05, -4.4, 18, 7 + (L > 1 ? 3.3 : 0), 8, C.cream, FX.TINT); const h = 7 + (L > 1 ? 3.3 : 0); g.hip(0, h, -4.4, 18, 2.4, 8, C.terra); g.facade(0, 0.4, -4.4, 18, 8, L > 1 ? 3 : 2, 3.3, { gap: 2.6, ww: 1.7, wh: 1.8, sides: [1, 2, 3] }); for (let f = 0; f < (L > 1 ? 3 : 2); f++) for (const x of [-7.4, -5, 5, 7.4]) g.win(0, -4.4, 0, x, 1.3 + f * 3.3, 4, 1.8, 1.8);
    g.box(0, 0.05, 0.4, 6.4, h + 0.6, 2.4, 0xf2b233); g.gable(0, h + 0.6, 0.4, 6.4, 2, 2.6, C.terra2, 0xf2b233, 'z', 0.3); glassDoor(g, 0, 1.75, 2.8, 2.6); g.cyl(0, 0, 0, 0.01, 0.01, 0.01, 0); g.box(0, h - 2.2, 1.65, 2.2, 2.2, 0.1, 0xffffff, FX.GLOW); g.box(0, h - 1.15, 1.75, 0.12, 0.9, 0.06, 0x222222); g.box(0.3, h - 1.15, 1.75, 0.7, 0.1, 0.06, 0x222222); flag(g, 3.8, 3.4, 9);
    g.flat(-6, 0.1, 5.2, 6.6, 8, 0xc9694a); g.flat(-6, 0.12, 5.2, 5.6, 0.12, 0xffffff); for (const z of [1.6, 8.8]) { g.box(-6, 0, z, 0.12, 3, 0.12, C.dark); g.box(-6, 2.6, z, 1.6, 1, 0.1, 0xffffff); }
    g.box(6.4, 0.05, 6.2, 0.2, 2.2, 0.2, 0x2d8fb5); g.box(8.4, 0.05, 6.2, 0.2, 2.2, 0.2, 0x2d8fb5); g.beam(6.4, 2.2, 6.2, 8.4, 2.2, 6.2, 0.16, 0xf4623a); g.quad([6.7, 0.1, 8], [8.1, 0.1, 8], [8.1, 1.9, 6.3], [6.7, 1.9, 6.3], 0xf2b233); g.tree(4.6, 8.4, 0.8); g.tree(8.8, 1.6, 0.9); g.tree(-9, 9, 0.7); if (L > 2) for (const x of [-5.5, 5.5]) solarPanel(g, x, h + 0.5, -1.4, 5, 2.4, 0.5);
  },
  university(g, L) {
    lot(g, 3); path(g, 0, 8, 5, 13); path(g, 0, 7.5, 26, 2.4); const h = 8 + L * 2.4; g.box(0, 0.05, -7, 14, h, 12, C.stone); g.box(-10, 0.05, -3, 7, h - 2, 19, C.stone); g.box(10, 0.05, -3, 7, h - 2, 19, C.stone); for (const x of [-10, 10]) { g.hip(x, h - 2, -3, 7, 2, 19, C.teal, 0.3); g.facade(x, 0.4, -3, 7, 19, Math.floor((h - 2) / 3.3), 3.3, { gap: 2.5 }); } g.facade(0, 0.4, -7, 14, 12, Math.floor(h / 3.4), 3.4, { sides: [2], gap: 2.5 });
    g.box(0, 0.05, 0.3, 13, 0.9, 3.4, 0xe6dfd0); g.box(0, 0.05, 2.4, 11, 0.45, 1.6, 0xe6dfd0); for (let i = 0; i < 6; i++) { const x = -5 + i * 2; g.cyl(x, 0.9, 0.9, 0.42, 0.36, h - 2.3, 0xf7f1e2, 12); g.box(x, h - 1.5, 0.9, 1, 0.35, 1, 0xf7f1e2); } g.box(0, h - 1.2, 0, 13, 1.2, 3.2, 0xf1e7d0); g.gable(0, h, -0.6, 13, 2.6, 4.2, C.teal, 0xf1e7d0, 'z', 0.3); g.win(0, -1, 0, 0, 1, 0.1, 2.4, 3.6, 0xf7f1e2, 0x6b4630);
    g.cyl(0, h, -7.5, 4.6, 4.6, 3.4, 0xf1e7d0, 20); for (let i = 0; i < 10; i++) { const a = i * 0.628; g.box(Math.sin(a) * 4.7, h, -7.5 + Math.cos(a) * 4.7, 0.5, 3.4, 0.5, 0xffffff); } g.dome(0, h + 3.4, -7.5, 4.8, 4.8, 0x3f8f8c); g.cyl(0, h + 8, -7.5, 0.7, 0.5, 1.4, 0xf7f1e2, 10); g.ball(0, h + 9.8, -7.5, 0.4, 0.4, 0.4, C.gold, 1, FX.METAL);
    fountain(g, 0, 10, 2); for (const [x, z] of [[-6, 11.5], [6, 11.5], [-12, 11.5], [12, 11.5], [-4.6, 4.8], [4.6, 4.8]]) g.tree(x, z, 1); for (const x of [-8.5, 8.5]) { g.hedge(x, 9.4, 5, 0.6); g.bench(x, 8.9); g.lamp(x + 2, 13); }
  },
  clinic(g, L) {
    lot(g, 2, C.pave, 0); const f = 1 + L, h = f * 3.3 + 1; g.box(-1.5, 0.05, -2.5, 14, h, 11, 0xf6f6f2); g.box(-1.5, 0.05, -2.5, 14.2, 1, 11.2, 0x2d9a94); g.facade(-1.5, 0.8, -2.5, 14, 11, f, 3.3, { gap: 2.5, ww: 1.7 }); parapet(g, -1.5, h, -2.5, 14.4, 11.4, 0x2d9a94, 0.7); g.box(4.5, 0.05, 3.2, 5, 4, 3.4, 0x2d9a94); glassDoor(g, 4.5, 5, 3, 2.8); plus(g, -4, h - 1.6, 3.2, 2.2);
    g.box(4.5, 4.1, 4, 6, 0.3, 5.5, 0xf6f6f2); g.ox = 7.4; g.box(0, 0.35, -4, 2.2, 1.7, 5, 0xffffff); g.box(0, 1.2, -4, 2.25, 0.3, 5.05, 0xe2504a); g.box(0, 2.1, -5, 1.4, 0.25, 0.4, 0x3a8cff, FX.GLOW); g.box(0, 0.05, -4, 1.8, 0.35, 4.2, 0x222222); g.ox = 0; for (const x of [-8, -5, -2]) { g.bush(x, 4.8, 1); g.tree(x - 0.5, 8, 0.8); } g.lamp(2, 8.6); g.ac(-3, h, -4); g.ac(0, h, -3); if (L > 2) solarPanel(g, 2.5, h + 0.2, -3, 4, 4, 0.3);
  },
  hospital(g, L) {
    lot(g, 3, C.pave, 0); const f = 5 + L * 2, h = f * 3.4 + 1; g.box(-5, 0.05, -5, 14, h, 15, 0xf7f7f3); g.box(7.5, 0.05, -6, 11, h * 0.62, 13, 0xeaf1f0); g.facade(-5, 0.8, -5, 14, 15, f, 3.4, { gap: 2.4, ww: 1.8, wh: 1.7, frame: 0xffffff }); g.facade(7.5, 0.8, -6, 11, 13, Math.floor((h * 0.62 - 1) / 3.4), 3.4, { gap: 2.4, ww: 1.8, sides: [0, 1, 2] }); for (const x of [-12.1, 2.1]) g.box(x, 0.05, 2.6, 0.5, h + 1.4, 0.5, 0x2d9a94);
    parapet(g, -5, h, -5, 14.4, 15.4, 0x2d9a94, 0.8); plus(g, -5, h - 2.6, 2.7, 3.4); const ry = h * 0.62 + 0.05; g.cyl(7.5, ry, -6, 4.6, 4.6, 0.5, 0x5f6b72, 24); g.ring(7.5, ry + 0.55, -6, 3.8, 0.14, 0xffffff, 28, 0, false); g.box(6.5, ry + 0.5, -6, 0.5, 0.08, 3.4, 0xffffff); g.box(8.5, ry + 0.5, -6, 0.5, 0.08, 3.4, 0xffffff); g.box(7.5, ry + 0.5, -6, 2, 0.08, 0.5, 0xffffff); for (let i = 0; i < 6; i++) g.ball(7.5 + Math.cos(i * 1.047) * 4.3, ry + 0.6, -6 + Math.sin(i * 1.047) * 4.3, 0.18, 0.18, 0.18, 0x7dff9a, 0, FX.GLOW);
    g.box(5, 0.05, 4.4, 12, 4.4, 7, 0x2d9a94); g.box(5, 4.4, 5.6, 13, 0.35, 9.6, 0xffffff); g.box(5, 3, 8, 9, 0.9, 0.2, 0xff6a5c, FX.GLOW); glassDoor(g, 5, 7.95, 5, 2.6); for (const x of [2, 8]) { g.box(x, 0.35, 11.4, 2.2, 1.7, 5, 0xffffff); g.box(x, 1.2, 11.4, 2.25, 0.3, 5.05, 0xe2504a); g.box(x, 2.1, 12.4, 1.4, 0.25, 0.4, 0x3a8cff, FX.GLOW); g.box(x, 0.05, 11.4, 1.8, 0.35, 4.2, 0x222222); }
    g.flat(-7.5, 0.1, 9.2, 13, 9, C.lawn, FX.GRASS); for (const [x, z] of [[-12, 7], [-4, 7], [-12, 12], [-4, 12], [-8, 9.5]]) g.tree(x, z, 0.95); g.bench(-8, 12); g.lamp(-1, 13.5, 5); g.lamp(12.5, 13.5, 5); g.ac(-8, h, -8); g.ac(-3, h, -9);
  },
  police(g, L) {
    lot(g, 2, 0x8f9296, 0); const f = 1 + L, h = f * 3.4 + 1; g.box(-1.5, 0.05, -2.5, 15, h, 10, 0xe8e8e2); g.box(-1.5, 0.05, -2.5, 15.2, 1.2, 10.2, 0x2c4a78); g.box(-1.5, h - 1, -2.5, 15.3, 1, 10.3, 0x2c4a78); g.facade(-1.5, 1, -2.5, 15, 10, f, 3.3, { gap: 2.7, ww: 1.7 }); g.box(-1.5, 0.05, 3.2, 5, 4.4, 2, 0x2c4a78); glassDoor(g, -1.5, 4.3, 3, 2.8); g.box(-1.5, 3.4, 4.35, 3.4, 0.7, 0.1, 0xbfe0ff, FX.GLOW);
    for (const x of [-3.6, 0.6]) g.ball(x, 4.7, 4, 0.35, 0.35, 0.35, 0x4a8dff, 1, FX.GLOW); for (const [x, z, r] of [[4, 7.4, 0], [7.4, 7.4, 0], [-6, 7.6, Math.PI / 2]]) { g.car(x, z, r, 0xf2f3f3); g.box(x, 1.55, z, 1.2, 0.18, 0.3, 0x3a7bff, FX.GLOW, r); g.box(x, 0.55, z, 1.8, 0.2, 4.15, 0x2c4a78, 0, r); } g.cyl(5, h, -5, 0.15, 0.1, 9, 0xd14b3a, 6); g.ball(5, h + 9, -5, 0.25, 0.25, 0.25, 0xff5a48, 0, FX.GLOW); flag(g, -8.6, 4, 9); g.tree(-9, 8.8, 0.7); g.ac(-5, h, -4); g.ac(0, h, -4);
  },
  fire(g, L) {
    lot(g, 2, 0x8f9296, 0); g.box(-2, 0.05, -2.5, 14.5, 6.4, 10, 0xc14a38); parapet(g, -2, 6.4, -2.5, 14.9, 10.4, 0xf3efe6, 0.8); for (const x of [-6.6, -2, 2.6]) { g.box(x, 0.1, 2.55, 3.8, 4.2, 0.16, 0xf3efe6); g.box(x, 0.1, 2.62, 3.4, 3.9, 0.14, 0xe6e8e6); for (let i = 0; i < 3; i++) g.win(x, 2.62, 0, (i - 1) * 1.05, 2.4, 0.05, 0.8, 0.8, C.dark); } g.box(-2, 4.8, 2.6, 11, 1, 0.1, 0xffe2a8, FX.GLOW);
    const t = 11 + L * 3; g.box(7.4, 0.05, -4.5, 4, t, 4, 0xb34332); g.facade(7.4, 1, -4.5, 4, 4, Math.floor(t / 3.4), 3.4, { ww: 1, wh: 1.4 }); g.hip(7.4, t, -4.5, 4, 2, 4, C.slate); g.ball(7.4, t + 2.3, -4.5, 0.3, 0.3, 0.3, 0xff5a48, 0, FX.GLOW); const x = -2, z = 6.6; g.box(x, 0.5, z, 2.4, 2, 6, 0xd63d2e, FX.METAL); g.box(x, 1.4, z + 2.2, 2.45, 0.8, 1, 0x2a3640); g.beam(x, 2.8, z - 2.8, x, 3.2, z + 2.6, 0.5, 0xe6e8e6); g.box(x, 2.5, z + 2.4, 1.6, 0.25, 0.4, 0x3a8cff, FX.GLOW); g.box(x, 0.06, z, 2, 0.5, 5, 0x222222); g.tree(8.4, 7.6, 0.9); g.tree(-9, 8.6, 0.7); flag(g, 4.6, 5, 8, 0xd63d2e); g.facade(-2, 0.4, -2.5, 14.5, 10, 2, 3, { sides: [2, 3] });
  },
  pearl(g,L){
    lot(g,3,0xe3d5bc,0);
    const h=20+4*L,gold=0xdca74b,stone=0xffedce;
    for(const x of [-9,0,9]){
      const y=x?h:h+6,w=x?8:10,z=x?-2:-3;
      g.box(x,0,z,w,y,15,stone);
      g.facade(x,0,z,w,15,Math.floor(y/4),4,{gap:2.6,ww:1.7,wh:2.7,glass:0x326171,skip:1,frame:null});
      for(let j=4;j<y;j+=4)g.box(x,j,z,w+.4,.28,15.6,gold);
      for(const s of [-1,1])g.box(x+s*(w/2-.2),0,z+7.7,.56,y,.72,stone);
      g.box(x,y,z,w+.8,.65,16,stone);g.box(x,y+.66,z,w+.3,.36,15.4,gold);
      g.dome(x,y+1,z,w*.48,x?3:5,0x387473,FX.METAL);
      g.cone(x,y+(x?4:6),z,.28,3,gold);
    }
    for(const x of [-11,-8,-5,5,8,11])g.win(x,0,0,0,.3,5.6,2.3,3.4);
    glassDoor(g,0,4.55,5,4);g.flat(0,.12,9.7,4,10,0x922a39);
    for(const s of [-1,1]){
      g.cyl(s*3.4,0,9,.36,.36,4.6,stone);
      g.tree(s*12,10,1.4,2);fountain(g,s*8,10,1.5);
    }
    g.box(0,4.4,7,8.6,.6,6,gold);
    for(let i=-2;i<=2;i++)g.ball(i*1.32,5.6,9.6,.47,.47,.47,0xffdc76,1,FX.GLOW);
  },
  atrium(g,L){
    lot(g,3,0xbac1c2,0);
    const h=9+L*3;
    g.box(0,0,-3,26,h,18,0x26617b,FX.WIN);
    for(let f=0;f<=h;f+=3)g.box(0,f,-3,27,.48,19,C.white);
    for(const s of [-1,1]){
      for(let i=0;i<8;i++)g.box(s*(4.9+i*1.1),.2,6.7,.44,h+.6,1.6,[0xe35846,0xffac3d,0xf3e2be,0x2fb6ad][i%4],0,s*.48);
      for(let i=0;i<6;i++)g.box(s*13.2,.1,i*3-10.5,.36,h,1.3,0x384755);
      g.car(10*s,11,1.57,s>0?0xc34b32:0xf1db75);g.tree(s*5,11,1,2);
    }
    g.cyl(0,0,5,4.8,4.8,h+1,0x64bad9,32,FX.WIN);
    for(let i=0;i<=h;i+=3)g.cyl(0,i,5,5,5,.26,0xffda77,32);
    g.dome(0,h+1,5,5,3,0x73dbea,FX.WIN);glassDoor(g,0,9.8,4,3);
    g.box(0,3.4,10,8,.4,3,C.white);g.ring(0,h-2,9.97,1.6,.23,0xffcf61,24,FX.GLOW);
  },
  skytable(g,L){
    lot(g,2,0xada79f,0);
    const h=26+5*L;
    g.cyl(0,0,0,4.6,3.4,h,0x22537a,24,FX.WIN);
    for(let i=0;i<12;i++){
      const a=i*Math.PI/6,x=Math.cos(a),z=Math.sin(a);
      g.beam(4.6*x,.1,4.6*z,3.4*x,h,3.4*z,.34,C.white);
      g.box(7.7*x,h+1,7.7*z,.21,4,.21,C.gold);
    }
    for(let i=4;i<h;i+=4)g.ring(0,i,0,4.65-1.2*i/h,.12,0x86b9d4,24,0,false);
    g.cyl(0,h-3,0,3.6,8,4,0xead4ae,36);g.cyl(0,h+1,0,7.7,7.7,4,0x794338,36,FX.WIN);
    for(const j of [1,5])g.cyl(0,h+j,0,8.4,8.4,.35,0xffae36,36,FX.GLOW);
    g.dome(0,h+5.35,0,6,2.6,0x352b45,FX.METAL);
    g.cyl(0,h+7.8,0,.14,.07,5,C.gold);g.ball(0,h+13,0,.42,.42,.42,0xff4821,1,FX.GLOW);
    glassDoor(g,0,4.6,3,3);g.box(0,3.4,5,6,.42,3,C.gold);
    for(const x of [-7,7])for(const z of [-6,6])g.tree(x,z,1.15,1);
  },
  pulse(g,L){
    lot(g,2,0x504961,0);const h=6+2*L,ink=0x1d1632;
    g.box(0,0,-1,16,h,13,ink);
    for(const s of [-1,1]){
      for(let i=0;i<7;i++)g.box(s*8.08,1,i*1.7-6,.22,h-2,.72,0x5433aa,FX.WIN);
      g.lamp(s*7,8);
      for(let i=0;i<3;i++){
        const x=s*(3.6+i*1.65);
        for(const t of [-1,1])g.beam(x, h/2,5.8,x+s*1.32,h/2+t*h*.416,5.8,.34,[0x39dffa,0x8b56fa,0xff3c9a][i],FX.GLOW);
      }
    }
    for(let i=0;i<3;i++)g.box(0,h-.35+i*.43,-1,16.4-i,.19,13.5-i,i===1?0x29cef4:0xff3998,FX.GLOW);
    g.ball(0,h+1.8,-1,3.45,3.45,3.45,0xb878fa,2,FX.METAL);
    g.ring(0,h+1.8,-1,4,.15,0x35dbfa,32,FX.GLOW,false);
    g.ring(0,h-2,5.8,1.72,.24,0xff5497,28,FX.GLOW);glassDoor(g,0,5.6,4,3);
    for(let i=0;i<5;i++)g.box(0,.1,6+i*.8,5,.12,.46,i%2?0x20cad9:0xdf458e,FX.GLOW);
  },
  circuit(g,L){
    lot(g,4);
    const road=0x333741;
    for(const s of [-1,1]){
      g.flat(0,.12,s*12,20,6,road);
      for(let i=0;i<16;i++){
        const a=(i+.5)*Math.PI/16;
        for(const r of [9,12,15])g.box(s*(10+Math.sin(a)*r*.54),r===12?.08:.14,Math.cos(a)*r,r===12?5.5:.55,r===12?.06:.18,r*.23,r===12?road:i%2?C.white:0xe53122,0,s*(a-Math.PI/2));
      }
      for(let j=0;j<10;j++)for(const r of [9,15])g.box(j*2-9,.12,r*s,2,.18,.55,j%2?C.white:0xe53122);
    }
    for(let i=0;i<5+L;i++)g.box(0,0,1-i*1.2,17,.85+i*.72,1.22,i%2?0xe13b28:0xf2ece2);
    for(const x of [-8,8]){g.box(x,0,-6,.45,8,.45,C.white);g.beam(x,5,-6,x,8,0,.27,C.white);flag(g,x,3,5,0xe63522)}
    g.box(0,8,-3,19,.45,9,0x223953);
    for(let i=0;i<6;i++)for(let j=0;j<2;j++)g.flat(4+j,.19,9.5+i,1,1,(i+j)%2?0x111111:C.white);
    for(const [x,z,c] of [[1,11,0xe72022],[-5,13,0x1899c6],[6,-12,0xff8800]]){
      g.box(x,.3,z,4,.48,1,c);g.box(x,.62,z,1.6,.44,.8,c);g.box(x-2,1,z,.46,.22,2,road);
      for(const t of [-1,1])for(const u of [-1,1])g.ball(x+t*1.3,.51,z+u*.81,.51,.51,.33,0x15151c,1);
    }
  },
  regatta(g,L){
    lot(g,3,0xf4dfb7,0);g.flat(0,.13,5,29.6,19.6,0x2194b7,FX.POOL);
    g.box(0,0,-9,23,4+L,8,0xfaf0dc);g.facade(0,.2,-9,23,8,1,4,{ww:2.22,wh:3,glass:0x226184});
    g.box(0,4+L,-9,24,.54,9,0x174369);g.box(0,5+L,-9,11,2.2,6,0x245a78,FX.WIN);g.box(0,7.2+L,-9,12,.35,7,C.white);
    g.box(0,.18,-4,29,.42,3,C.wood);
    for(const x of [-12,-4,4,12])g.box(x,.18,5,1.36,.4,16,C.wood);
    for(const x of [-8,0,8]){
      g.ball(x,.38,5,1.8,.95,5,C.white,2);g.box(x,1,5,2.7,.38,6,C.wood);
      g.box(x,1.35,5,.16,11,.16,C.white);
      for(const s of [-1,1])g.quad([x+s*.2,s===1?2:12,5],[x+s*2.75,s===1?2:3,6],[x+s*2.55,s===1?3:2,6],[x+s*.2,s===1?9:2,5],s===1?0xf9f5eb:x===0?0xf5843c:0x2486db);
    }
    for(const s of [-1,1])g.tree(s*13,-8,1.24,2);
  },
  parkdeck(g,L){
    lot(g,2,0x81868b,0);
    for(let j=0;j<=L+2;j++){
      let y=.1+j*3.1;g.box(0,y,-1,17,.4,14,C.concrete);
      for(let x of [-7,-2,2,7])for(let z of [-7,5])g.box(x,y,z,.5,3,.5,C.dark);
      for(let i=-2;i<3;i++)g.car(i*2.85,1,0,[0xc62e35,0x185b98,C.white,C.gold][(i+2+j)%4],y+.42);
      g.box(0,y+.45,6,17,.56,.16,j%2?0x20969e:C.white);
    }
    g.box(7,0,6.4,2,9,1,0x164791);g.box(7,5,7,.98,3,.18,C.white);g.ring(7.4,7.5,7,.64,.23,C.white);
  },
  windrose(g,L){
    lot(g,2,0xe4d1a7,0);
    const gold=0xfac458,sea=0x134e60;
    g.cyl(0,0,0,8.8,8.8,.55,sea,48);
    g.cyl(0,.55,0,8.4,8.4,.18,0x36a8c1,48,FX.POOL);
    g.cyl(0,.73,0,5.7,5.3,.66,0xefd59e,40);
    g.cyl(0,1.4,0,5,5,.24,sea,36);
    for(let i=0;i<16;i++){
      const a=i*Math.PI/8;
      g.box(8.6*Math.sin(a),.55,8.6*Math.cos(a),.24,.22,.6,gold,FX.GLOW,a);
    }
    for(const x of [-8,8])for(const z of [-8,8])g.tree(x,z,1.12,2);
    for(const x of [-3,3])g.cyl(x,1.6,0,.33,.23,3.25,gold,12);
    const y=9;
    g.ring(0,y,0,5.65,.52,gold,48,FX.METAL);
    g.ring(0,y,0,4.97,.14,sea,48);
    g.ring(0,15.6,0,1,.23,gold,20);
    for(let i=0;i<8;i++){
      const a=i*Math.PI/4,s=Math.sin(a),c=Math.cos(a),r=i%2?3.3:5;
      const top=[r*s,y+r*c,0],k=[0,y,1.45],l=[-c+s,y+s+c,0],u=[c+s,y-s+c,0];
      for(const z of [1,-1]){
        k[2]=z*1.45;
        g.quad(k,u,top,top,i===0?0xef4829:gold,FX.METAL);
        g.quad(k,top,l,l,i===0?0xaf2a21:0xffedba);
        g.quad(k,top,u,u,i===0?0xef4829:gold,FX.METAL);
        g.quad(k,l,top,top,i===0?0xaf2a21:0xffedba);
      }
    }
    g.ball(0,y,0,1.08,1.08,1.6,sea,2,FX.METAL);
  },
  chimes(g,L){
    lot(g,2,0xd8c3a6,0);
    const h=12+L*2, jade=0x176065, ivory=0xffedc4;
    for(const [y,w,t,c] of [[0,12,.45,ivory],[.45,10,.5,C.stone],[.95,8,h,0xb75e42],[h,9,.6,ivory],[h+.6,8.4,7,jade],[h+7.6,9,.5,C.gold]])g.box(0,y,0,w,t,w,c);
    for(let i=0;i<4;i++){
      const a=i*Math.PI/2,x=Math.round(Math.cos(a)),z=Math.round(Math.sin(a));
      for(const s of [-3.7,3.7])g.box(3.7*x-s*z,1,3.7*z+s*x,.85,h,.85,ivory);
      for(let y=5;y<h-2;y+=3)for(const s of [-1.6,0,1.6])g.win(0,0,i,s,y,4,.84,2,ivory,0x19394c);
      const Y=h+4;
      g.ball(x*4.25,Y,z*4.25,x?.19:2.88,2.88,z?.19:2.88,ivory,2,FX.GLOW);
      const line=(a,r,t,w)=>g.beam(x*4.48+z*r*Math.sin(a),Y+r*Math.cos(a),z*4.48+x*r*Math.sin(a),x*4.48+z*t*Math.sin(a),Y+t*Math.cos(a),z*4.48+x*t*Math.sin(a),w,0x182639);
      for(let k=0;k<12;k++)line(k*Math.PI/6,2.28,2.65,.18);
      line(-1,0,1.6,.31);line(1,0,2.17,.2);
    }
    g.cone(0,h+8,0,6,7,jade,8);g.ball(0,h+15,0,.68,.68,.68,C.gold,1,FX.GLOW);g.cone(0,h+15,0,.22,2,C.gold,8);
    door(g,0,4.1,2.6,3.6,jade);
    for(const x of [-7,7]){g.tree(x,-6,1.2,1);g.lamp(x,7);g.tree(x,1,.8,1)}
  },
  wings(g,L){
    lot(g,2);path(g,0,6,5,8);
    const h=3+L, c=0xefcf81;
    for(const [x,z,r,y] of [[-5,3,4,2],[5,3,4,2],[0,-2,7,h]]){
      g.cyl(x,0,z,r,r,y,0x207477,24,FX.WIN);
      g.dome(x,y,z,r,r*.93,0x52cabc,FX.WIN,24);
      for(let i=0;i<12;i++){
        const a=i*Math.PI/6,pt=t=>[x+r*Math.cos(a)*Math.cos(t),y+r*.93*Math.sin(t),z+r*Math.sin(a)*Math.cos(t)];
        const [u,,v]=pt(0);g.box(u,0,v,.18,y,.18,c);
        for(let j=0;j<6;j++)g.beam(...pt(j*Math.PI/12),...pt((j+1)*Math.PI/12),.12,c);
      }
      g.ring(x,y,z,r,.19,c,32,0,false);
      g.ball(x,y+.93*r,z,.32,.43,.32,c,1,FX.GLOW);
    }
    glassDoor(g,0,5,3,3);
    for(const s of [-1,1]){
      g.tree(s*8,-6,1,1);
      for(let j=0;j<9;j++)g.ball(s*(3+j*.7),.5,8,.55,.52,.61,[0xff945a,0xec5289,0xffcd42][j%3],1);
      for(const j of [0,1])g.ball(s*(j?1.28:.9),4+j*1.7,5.45,j?1.25:.92,j?1.35:.92,.28,j?0xff8a30:0xe53c62,2,FX.GLOW);
      g.beam(0,5,5.8,s*.5,6.8,5.8,.13,C.dark);
    }
    g.ball(0,4.85,5.8,.25,1.4,.25,C.dark,1);
  },
  rhythm(g,L){
    lot(g,2,0x918a97,0);
    const h=6+L, dark=0x222338;
    g.box(0,0,-1,16,h,13,dark);
    for(let j=0;j<3;j++)g.box(0,h-j*.33,-1,16.4,.13,13.4,0xff4588,FX.GLOW);
    for(let i=0;i<21;i++){
      const x=(i-10)*.74,t=1.3+Math.abs(4*Math.sin(i*.65));
      g.box(x,h,0,.56,t,10,dark);
      g.box(x,h,.0,.44,t+.08,10.16,[0x41cde1,0x7f78fa,0xe74799,0xff9856][Math.floor(i/6)],FX.GLOW);
      g.box(x,.1,7.7,.69,.18,3.7,C.white);
      if([0,1,3,4,5].includes(i%7))g.box(x+.36,.25,6.8,.39,.2,1.9,dark);
    }
    for(const s of [-1,1]){
      for(let i=0;i<10;i++)g.box(8.1*s,1,i*1.2-6.4,.15,h-2,.56,0x8f89e7,FX.WIN);
      for(const y of [2,h-2]){g.ball(5*s,y,5.6,1.64,1.64,.22,0x111322,2);g.ring(5*s,y,5.86,1.38,.13,s>0?0xfc5595:0x47d4ed,24,FX.GLOW);g.ball(5*s,y,5.86,.57,.57,.2,C.metal,1)}
    }
    glassDoor(g,0,5.6,4,3.5);g.box(0,3.8,6,5,.24,2,0xffb537,FX.GLOW);
  },
  park(g, L, v) {
    lot(g, 1); path(g, 0, 0, 1.4, 9.6, C.sand); path(g, 0, 0, 9.6, 1.4, C.sand); g.cyl(0, 0.05, 0, 2.6, 2.6, 0.06, C.sand, 18);
    if (v === 0) fountain(g, 0, 0, 1.5); else if (v === 1) { for (const [x, z] of [[-1.4, -1.4], [1.4, -1.4], [-1.4, 1.4], [1.4, 1.4]]) g.cyl(x, 0.1, z, 0.14, 0.14, 2.6, 0xf7f4ec, 8); g.cone(0, 2.7, 0, 2.6, 1.5, C.teal, 8); } else { g.box(0, 0.1, 0, 1.4, 1, 1.4, 0xe6dfd0); g.cone(0, 1.1, 0, 0.5, 2.6, 0x5d8f7c, 6, FX.METAL, 0.25); g.ball(0, 4, 0, 0.45, 0.55, 0.45, 0x5d8f7c, 1, FX.METAL); }
    for (const [x, z, k] of [[-3.3, -3.3, 1], [3.3, -3.3, 0.85], [-3.3, 3.3, 0.85], [3.3, 3.3, 1.05]]) g.tree(x, z, k, (v + (x > 0)) % 3 === 1 ? 1 : 0); for (const [x, z] of [[-1.9, 3.4], [1.9, -3.4]]) { g.bench(x, z); g.ball(x, 0.2, z + (z > 0 ? 1 : -1), 0.6, 0.35, 0.5, [0xe2578f, 0xf2b233, 0x9b6bd3][v], 1); } g.lamp(1.3, 1.6, 3); if (L > 1) g.lamp(-1.3, -1.6, 3); if (L > 2) for (let i = 0; i < 8; i++) { const a = i * 0.785; g.ball(Math.cos(a) * 2.9, 0.15, Math.sin(a) * 2.9, 0.4, 0.3, 0.4, i % 2 ? 0xe2578f : 0xffd45c, 0); }
  },
  bigpark(g, L) {
    lot(g, 3); g.cyl(-5, 0.06, -4, 7, 7, 0.04, C.sand, 26); g.cyl(-5, 0.08, -4, 6, 6, 0.06, C.water, 26, FX.POOL); g.cyl(0, 0.07, -8, 4, 4, 0.06, C.water, 20, FX.POOL); path(g, 0, 8, 2, 13, C.sand); path(g, 5, 0, 2, 28, C.sand); path(g, 0, 6, 28, 2, C.sand); g.beam(-12, 1, -4, 2, 1, -4, 0.01, 0xffffff);
    for (let i = 0; i < 9; i++) { const a = i / 8, x = -11 + a * 12, y = 0.3 + Math.sin(a * Math.PI) * 1.4; g.box(x, y, -4, 1.6, 0.16, 2, 0xb07a4a); g.box(x, y, -3.05, 0.1, 1, 0.1, 0xf4ede0); g.box(x, y, -4.95, 0.1, 1, 0.1, 0xf4ede0); } for (const z of [1.5]) { const x = 9.5; for (let i = 0; i < 6; i++) { const a = i * 1.047; g.cyl(x + Math.cos(a) * 2.6, 0.1, z + Math.sin(a) * 2.6, 0.16, 0.16, 3, 0xf7f4ec, 8); } g.cyl(x, 0.06, z, 3.2, 3.2, 0.4, 0xe6dfd0, 18); g.cone(x, 3.1, z, 3.8, 2, C.teal, 12); g.ball(x, 5.2, z, 0.25, 0.25, 0.25, C.gold, 0, FX.METAL); }
    const pts = [[-12.5, 4], [-12.5, 9], [-8, 10.5], [-4, 10], [-3, 2.8], [2.6, 11], [2.6, 3], [8, 12], [12, 11], [12.6, 7.6], [8, -5], [12, -5], [8.4, -9], [12.4, -11], [8, -13], [1.6, -13], [-5, -13], [-12.6, -12], [12.6, -1.6], [-9.5, 13], [2.4, -2]]; pts.forEach(([x, z], i) => g.tree(x, z, 0.9 + (i % 4) * 0.12, i % 7 === 3 ? 1 : 0));
    fountain(g, -6, 6.1, 1.6); for (const [x, z] of [[1.6, 9], [6.6, 9], [-9, 4.6], [3.6, -10]]) { g.bench(x, z, x > 4 ? 1.57 : 0); g.lamp(x + 1.2, z, 3.2); } for (let i = 0; i < 12; i++) g.ball(-1 + (i % 6) * 0.9, 0.15, 13 - Math.floor(i / 6) * 0.9, 0.4, 0.3, 0.4, [0xe2578f, 0xffd45c, 0x9b6bd3][i % 3], 0); if (L > 1) { g.box(-10, 0.1, -13, 4, 3, 2.6, C.cream); g.hip(-10, 3.1, -13, 4, 1.2, 2.6, C.terra); } if (L > 2) for (let i = 0; i < 3; i++) { g.ball(-7 + i * 2, 0.35, -3 + i, 0.5, 0.3, 0.3, 0xffffff, 0); g.box(-6.7 + i * 2, 0.4, -3 + i, 0.1, 0.6, 0.1, 0xffffff); }
  },
  sport(g, L) {
    lot(g, 2); g.box(-4.4, 0.05, -5, 10.6, 5 + L, 9, C.white, FX.TINT); const h = 5 + L; g.facade(-4.4, 1, -5, 10.6, 9, 1, 4, { gap: 3, ww: 2.4, wh: 2.6 }); for (let i = 0; i < 6; i++) { const a = (i / 6) * Math.PI, b = ((i + 1) / 6) * Math.PI; g.quad([-4.4 - 5.5 * Math.cos(a), h + 2 * Math.sin(a), -0.4], [-4.4 - 5.5 * Math.cos(b), h + 2 * Math.sin(b), -0.4], [-4.4 - 5.5 * Math.cos(b), h + 2 * Math.sin(b), -9.7], [-4.4 - 5.5 * Math.cos(a), h + 2 * Math.sin(a), -9.7], 0x2d8fb5); g._tri([-4.4 - 5.5 * Math.cos(b), h + 2 * Math.sin(b), -0.5], [-4.4 - 5.5 * Math.cos(a), h + 2 * Math.sin(a), -0.5], [-4.4, h, -0.5], 0xdfe9ea); }
    glassDoor(g, -4.4, -0.45, 2.6, 2.6); g.flat(5.4, 0.1, -3.4, 7.4, 12.4, 0x2f7f5c); g.flat(5.4, 0.12, -3.4, 5.4, 10.4, 0x3c9a70); g.box(5.4, 0.1, -3.4, 6.4, 1, 0.06, 0xf4f4f0); for (const x of [2.8, 8]) g.box(x, 0.12, -3.4, 0.1, 0.03, 10.4, 0xffffff); for (const z of [-8.6, 1.8, -5.8, -1]) g.box(5.4, 0.12, z, 5.3, 0.03, 0.1, 0xffffff); g.flat(-3, 0.1, 6.2, 13, 6.4, 0xc9694a); g.flat(-3, 0.12, 6.2, 0.12, 6.4, 0xffffff); for (const x of [-8.8, 2.8]) { g.box(x, 0, 6.2, 0.14, 3, 0.14, C.dark); g.box(x, 2.5, 6.2, 0.1, 1.1, 1.7, 0xffffff); }
    for (const [x, z] of [[1.2, 2.8], [9.2, 3.2], [-9.4, 2.8], [9.2, 9.2]]) { g.box(x, 0, z, 0.16, 7, 0.16, 0xc9ccca, FX.METAL); g.box(x, 6.8, z, 1.4, 0.6, 0.3, 0xfff4d8, FX.GLOW); } g.tree(6.4, 7, 0.9); if (L > 1) g.flat(-4.4, 0.1, 1.6, 8, 1.6, C.water, FX.POOL);
  },
  museum(g, L) {
    lot(g, 2, 0xd8c9ab, 0); g.box(0, 0.05, -1.5, 17, 1.4, 14, 0xe9dfc8); for (let i = 0; i < 3; i++) g.box(0, 0.05, 6.2 + i * 0.7, 11, 1.1 - i * 0.36, 0.7, 0xe9dfc8); const h = 8 + L; g.box(0, 1.4, -2.6, 15, h - 1.4, 10.6, C.stone); for (let i = 0; i < 6; i++) { const x = -5.5 + i * 2.2; g.cyl(x, 1.4, 4.6, 0.55, 0.46, h - 2.8, 0xfaf4e4, 14); g.box(x, 1.4, 4.6, 1.3, 0.3, 1.3, 0xfaf4e4); g.box(x, h - 1.4, 4.6, 1.3, 0.35, 1.3, 0xfaf4e4); } g.box(0, h - 1.05, 1.4, 15, 1.3, 8, 0xf1e7d0); g.gable(0, h + 0.25, 1.4, 15, 3, 8, 0x9c6b4a, 0xf1e7d0, 'z', 0.4);
    g.win(0, -2.6, 0, 0, 1.5, 5.3, 2.4, 4.4, 0xfaf4e4, 0x6b4630); for (const x of [-4.4, 4.4]) { g.win(0, -2.6, 0, x, 2.6, 5.3, 1.6, 3); g.box(x * 1.25, 2.2, 5.3, 1.3, h - 4.4, 0.06, x < 0 ? 0xc14a38 : 0x2c6f93); } g.facade(0, 2, -2.6, 15, 10.6, 1, 5, { sides: [1, 2, 3], wh: 3, gap: 3 }); g.dome(0, h + 0.2, -5, 3.4, 2.6, 0x8fc6d2, FX.WIN);
    for (const x of [-8, 8]) { g.box(x, 0.05, 7.6, 1.6, 1.6, 1.6, 0xe9dfc8); g.ball(x, 2.5, 7.6, 0.7, 0.9, 1, 0x5d8f7c, 1, FX.METAL); g.tree(x, -8.4, 0.8, 1); g.lamp(x * 0.8, 9); } if (L > 2) flag(g, 0, 9.4, 9, C.gold);
  },
  funpark(g, L) {
    lot(g, 3, 0xd8c9ab, 0); const R = 10 + L, cy = R + 2.5, cx = -4, cz = -8; for (const s of [-1.6, 1.6]) { g.beam(cx - 6, 0, cz + s * 1.3, cx, cy, cz + s, 0.5, 0xf7f4ec); g.beam(cx + 6, 0, cz + s * 1.3, cx, cy, cz + s, 0.5, 0xf7f4ec); } g.spinning(cx, cy, cz, 0.16, 0, () => { for (const s of [-1, 1]) { g.ring(cx, cy, cz + s, R, 0.22, 0xf4623a, 36, FX.GLOW); g.ring(cx, cy, cz + s, R * 0.55, 0.14, 0xffd45c, 30, FX.GLOW); } for (let i = 0; i < 14; i++) { const a = (i / 14) * Math.PI * 2, x = cx + Math.cos(a) * R, y = cy + Math.sin(a) * R; g.beam(cx, cy, cz - 0.9, x, y, cz - 0.9, 0.13, 0xe8ecec); g.beam(cx, cy, cz + 0.9, x, y, cz + 0.9, 0.13, 0xe8ecec); g.ball(x, y, cz, 0.95, 0.95, 0.95, [0xe2578f, 0x2d8fb5, 0xf2b233, 0x3fa66b, 0x9b6bd3][i % 5], 1); } g.cyl(cx, cy - 0.8, cz, 1, 1, 1.6, 0xf2b233, 14); });
    const kx = 8, kz = 5; g.cyl(kx, 0.06, kz, 4.6, 4.6, 0.5, 0xc14a38, 22); g.spinning(kx, 0, kz, 0.6, 1, () => { g.cyl(kx, 0.5, kz, 0.7, 0.7, 4.6, 0xfff1cf, 12); for (let i = 0; i < 8; i++) { const a = i * 0.785, x = kx + Math.cos(a) * 3.2, z = kz + Math.sin(a) * 3.2; g.cyl(x, 0.5, z, 0.07, 0.07, 4, C.gold, 6, FX.METAL); g.ball(x, 1.8 + (i % 2) * 0.5, z, 0.5, 0.45, 0.9, [0xffffff, 0xe2578f, 0xf2b233, 0x2d8fb5][i % 4], 1); } g.cone(kx, 4.6, kz, 4.8, 2.6, 0xf2b233, 16); g.ring(kx, 4.6, kz, 4.7, 0.2, 0xffe3a1, 26, FX.GLOW, false); });
    for (let i = 0; i < 26; i++) { const t = i / 26, t2 = (i + 1) / 26; const P = (q) => [9.5 + Math.cos(q * 6.283) * 4.2, 2.6 + Math.sin(q * 12.566) * 2 + Math.sin(q * 6.283) * 1.2, -8 + Math.sin(q * 6.283) * 5.2]; const a = P(t), b = P(t2); g.beam(...a, ...b, 0.35, 0x2d8fb5); if (i % 2 === 0) g.box(a[0], 0, a[2], 0.18, a[1], 0.18, 0xf7f4ec); }
    for (const [x, z, c] of [[-11, 5, 0xe2578f], [-7, 5, 0x2d8fb5], [-11, 10, 0xf2b233]]) { g.box(x, 0.05, z, 2.6, 2.4, 2.6, 0xfff6e6); g.cone(x, 2.4, z, 2.2, 1.8, c, 8); } g.box(0, 0, 13.2, 9, 0.01, 0.01, 0xffffff); for (const x of [-4, 4]) g.cyl(x, 0, 13.2, 0.5, 0.5, 5, 0xf4623a, 10); g.box(0, 5, 13.2, 9.4, 1.5, 0.5, 0xffd45c, FX.GLOW); for (const [x, z] of [[-13, 13], [13, 13], [-13, -13], [2, 1], [-3, 8]]) g.tree(x, z, 0.9); g.lamp(3, 9); g.lamp(-3, 3); g.h = cy + R;
  },
  stadium(g, L) {
    lot(g, 4, C.pave, 0); const N = 40, oval = (a, r) => [Math.cos(a) * (12 + r), Math.sin(a) * (9 + r)]; g.flat(0, 0.1, 0, 23, 16, 0x4f9a45, FX.MATTE); for (let i = 0; i < 5; i++) g.flat(-9.2 + i * 4.6, 0.12, 0, 2.3, 15, 0x5dab50); g.flat(0, 0.14, 0, 0.16, 15, 0xffffff); g.ring(0, 0.14, 0, 2.4, 0.07, 0xffffff, 24, 0, false); for (const z of [-7.5, 7.5]) g.flat(0, 0.14, z, 21, 0.14, 0xffffff); for (const x of [-10.5, 10.5]) { g.flat(x, 0.14, 0, 0.14, 15, 0xffffff); g.flat(x * 0.86, 0.14, 0, 0.12, 8, 0xffffff); g.box(x, 0.1, 0, 0.1, 1.7, 4, 0xffffff); }
    const tiers = 4 + L; for (let i = 0; i < N; i++) { const a = (i / N) * 6.2832, b = ((i + 1) / N) * 6.2832; for (let t = 0; t < tiers; t++) { const r0 = 2 + t * 1.05, r1 = r0 + 1.05, y0 = 0.6 + t * 1.15, y1 = y0 + 1.15, A = oval(a, r0), B = oval(b, r0), D = oval(a, r1), E = oval(b, r1); const c = [(i >> 2) % 2 ? 0x2d7fa8 : 0xf4f1ea, 0xf4623a][t === 2 ? 1 : 0]; g.quad([A[0], y0, A[1]], [B[0], y0, B[1]], [E[0], y0, E[1]], [D[0], y0, D[1]], c); g.quad([D[0], y0, D[1]], [E[0], y0, E[1]], [E[0], y1, E[1]], [D[0], y1, D[1]], 0xb9bcb8); } const ro = 2 + tiers * 1.05, H = 0.6 + tiers * 1.15 + 3, O = oval(a, ro + 0.6), Q = oval(b, ro + 0.6); g.quad([Q[0], 0, Q[1]], [O[0], 0, O[1]], [O[0], H, O[1]], [Q[0], H, Q[1]], i % 2 ? 0xf1ede2 : 0xd9e5e8, i % 2 ? 0 : FX.WIN); const I = oval(a, ro - 4.5), J = oval(b, ro - 4.5); g.quad([O[0], H, O[1]], [I[0], H + 1, I[1]], [J[0], H + 1, J[1]], [Q[0], H, Q[1]], 0xfafaf6); g.quad([Q[0], H - 0.1, Q[1]], [J[0], H + 0.9, J[1]], [I[0], H + 0.9, I[1]], [O[0], H - 0.1, O[1]], 0xb9c4c8); if (i % 5 === 0) { g.beam(O[0], H, O[1], I[0], H + 3.4, I[1], 0.2, 0xf4623a); g.box(I[0], H + 0.6, I[1], 1.2, 0.7, 1.2, 0xfff6dc, FX.GLOW); } if (i === 0) g.h = H + 4; } for (const [x, z] of [[-18, -18], [18, -18], [-18, 18], [18, 18], [-14.5, 18.3], [14.5, 18.3]]) g.tree(x, z, 1);
  },
  landmark(g) {
    lot(g, 2); path(g, 0, 6, 4, 8); g.cyl(0, 0.05, 0, 8, 7, 4, 0xe9dfc8, 24); for (let i = 0; i < 12; i++) { const a = i * 0.5236; const c = Math.cos(a), s = Math.sin(a), R = 7.75, w = 1.2; g.quad([s * R - c * w, 0.7, c * R + s * w], [s * R + c * w, 0.7, c * R - s * w], [s * (R - 0.6) + c * w, 3.2, c * (R - 0.6) - s * w], [s * (R - 0.6) - c * w, 3.2, c * (R - 0.6) + s * w], 0x7fb0bd, FX.WIN); } g.cyl(0, 4, 0, 3.2, 1.7, 88, 0xf1ede4, 20); for (let i = 0; i < 4; i++) { const a = i * 1.5708 + 0.785; g.beam(Math.cos(a) * 7, 3.5, Math.sin(a) * 7, Math.cos(a) * 1.8, 34, Math.sin(a) * 1.8, 1, 0xf1ede4); } for (let i = 0; i < 9; i++) g.ring(0, 14 + i * 8, 0, 2.95 - i * 0.14, 0.12, 0x58d0e0, 24, FX.GLOW, false);
    g.cone(0, 90, 0, 2.2, 5, 0xf1ede4, 26, 0, 8.6); g.cyl(0, 95, 0, 8.8, 8.8, 3.6, 0x77b3c2, 30, FX.WIN); g.cyl(0, 98.6, 0, 9.3, 9.3, 0.7, 0xf4623a, 30, FX.GLOW); g.cyl(0, 99.3, 0, 7.4, 7, 3, 0x77b3c2, 28, FX.WIN); g.dome(0, 102.3, 0, 7, 3.4, 0xf1ede4, 0, 26); g.cyl(0, 105, 0, 0.9, 0.35, 26, 0xd14b3a, 8); for (let i = 0; i < 3; i++) g.cyl(0, 110 + i * 7, 0, 0.82 - i * 0.12, 0.76 - i * 0.12, 3, 0xffffff, 8); g.ball(0, 131.5, 0, 0.6, 0.6, 0.6, 0xff5a48, 0, FX.GLOW); for (const [x, z] of [[-8, 8], [8, 8], [-8, -8], [8, -8]]) g.tree(x, z, 1);
  },
  wind(g, L, v) {
    lot(g, 1); const H = 24 + L * 4; g.cyl(0, 0.05, 0, 1.8, 1.8, 0.4, 0xc9c5ba, 14); g.cyl(0, 0.4, 0, 1, 0.55, H, 0xf7f7f4, 14); g.box(0, H + 0.2, -0.3, 1.3, 1.4, 3.4, 0xf7f7f4); g.ball(0, H + 0.95, 1.7, 0.7, 0.7, 0.8, 0xf7f7f4, 1); g.spinning(0, H + 0.95, 1.9, 1.1, 0, () => { for (let i = 0; i < 3; i++) { const a = i * 2.094, c = Math.cos(a), s = Math.sin(a), l = 11 + L, y = H + 0.95; const P = (r, w, z) => [c * r - s * w, y + s * r + c * w, 1.95 + z]; g.quad(P(0.5, -0.35, 0), P(l * 0.3, -0.7, 0.15), P(l * 0.3, 0.55, -0.15), P(0.5, 0.35, 0), 0xfafafa); g.quad(P(l * 0.3, -0.7, 0.15), P(l, -0.1, 0), P(l, 0.1, 0), P(l * 0.3, 0.55, -0.15), 0xfafafa); g.quad(P(0.5, 0.35, -0.02), P(l * 0.3, 0.55, -0.17), P(l * 0.3, -0.7, 0.13), P(0.5, -0.35, -0.02), 0xe4e6e4); g.quad(P(l * 0.3, 0.55, -0.17), P(l, 0.1, -0.02), P(l, -0.1, -0.02), P(l * 0.3, -0.7, 0.13), 0xe4e6e4); } }); g.ball(0, H + 1.8, -1.4, 0.18, 0.18, 0.18, 0xff4a3a, 0, FX.GLOW); g.box(2.6, 0.05, 2.4, 1.6, 1.7, 1.2, 0xd8d8d2); g.bush(-3, 2.6, 1); g.bush(3.2, -3, 0.8);
  },
  solar(g, L) {
    lot(g, 2); for (let r = 0; r < 4; r++) for (let c = 0; c < 2; c++) { const x = -4.6 + c * 9.2, z = -7.2 + r * 4.6; solarPanel(g, x, 0.9 + (L - 1) * 0.4, z, 8.2, 2.8, 0.5); for (const q of [-3, 3]) g.box(x + q, 0.05, z - 0.6, 0.16, 1.4, 0.16, C.metal); } g.box(8.4, 0.05, 9, 2, 2, 1.2, 0xe8e6df); fence(g, 2, 0x9aa4a9); if (L > 2) { g.box(-8, 0.05, 9, 3, 2.4, 1.6, 0x3fa66b); }
  },
  powerplant(g, L) {
    lot(g, 3, 0x9b968b, 0); const N = 22, tower = (x, z, s) => { const pr = [[0, 5.4], [5, 4.4], [10, 3.7], [15, 3.5], [19, 3.8]]; for (let j = 0; j < 4; j++) for (let i = 0; i < N; i++) { const a = (i / N) * 6.2832, b = ((i + 1) / N) * 6.2832, [y0, r0] = pr[j], [y1, r1] = pr[j + 1], q = s; const nn = (an, r, y) => [x + Math.sin(an) * r * q, y * q, z + Math.cos(an) * r * q]; g.quad(nn(a, r0, y0), nn(b, r0, y0), nn(b, r1, y1), nn(a, r1, y1), j === 3 ? 0xd14b3a : 0xe4dfd3, 0, 0.5); g.quad(nn(b, r0 * 0.96, y0), nn(a, r0 * 0.96, y0), nn(a, r1 * 0.96, y1), nn(b, r1 * 0.96, y1), 0x9a958a, 0, 0.5); } g.smoke.push([x, 19.5 * s, z, 3]); if (g.h < 19 * s) g.h = 19 * s; }; tower(-8, -8, 1.05); if (L > 1) tower(3.6, -8.4, 0.95);
    g.box(6, 0.05, 4, 15, 10, 10, 0xd5d1c6); g.box(6, 10, 4, 15.5, 0.5, 10.5, 0x7b868c); g.facade(6, 1, 4, 15, 10, 2, 4.2, { gap: 3, ww: 2.2, wh: 2.6, frame: C.dark }); g.box(6, 0.05, 4, 15.2, 1.6, 10.2, 0xf2b233); g.cyl(11.5, 0.05, -5, 1.3, 0.9, 27, 0xd8d3c8, 14); for (const k of [20, 24]) g.cyl(11.5, k, -5, 1.06, 1.02, 1.6, 0xd14b3a, 14); g.smoke.push([11.5, 27.6, -5, 1.4]); for (let i = 0; i < 3; i++) { g.box(-11 + i * 4, 0.05, 8, 2.6, 2.6, 2.6, 0x6f7d84, FX.METAL); for (const q of [-0.7, 0, 0.7]) { g.cyl(-11 + i * 4 + q, 2.65, 8, 0.16, 0.16, 1.2, 0xc98a5a, 8); } } for (const x of [-12, -4]) { g.box(x, 0, 12.4, 0.3, 11, 0.3, C.metal, FX.METAL); g.box(x, 9.4, 12.4, 4.4, 0.25, 0.25, C.metal, FX.METAL); } for (const q of [-1.9, 1.9]) g.beam(-12 + q, 9.4, 12.4, -4 + q, 9.4, 12.4, 0.06, 0x333333); g.beam(-1.5, 5, 4, -5, 3, -5, 0.7, 0xc2723a); if (L > 2) g.box(6, 10.5, 4, 8, 3, 5, 0xc3beb2);
  },
  pump(g, L, v) {
    lot(g, 1, C.pave, 0); g.box(-0.6, 0.05, -1, 6, 4, 5.4, C.cream); g.hip(-0.6, 4.05, -1, 6, 1.6, 5.4, 0x2d7fa8); door(g, -0.6, 1.8, 1.4, 2.4, 0x2d7fa8); g.facade(-0.6, 0.4, -1, 6, 5.4, 1, 3, { sides: [1, 2, 3], gap: 2.4 }); for (const x of [-2, 1.6]) { g.cyl(x, 0.1, 3.6, 0.5, 0.5, 1, 0x2d7fa8, 12, FX.METAL); g.beam(x, 0.8, 3.6, x, 0.8, 4.9, 0.45, 0x2d7fa8, FX.METAL); } g.cyl(3.6, 0.05, -2.6, 1.1, 1.1, 2.6 + L, 0xe8ecec, 14, FX.METAL); g.dome(3.6, 2.65 + L, -2.6, 1.1, 0.6, 0x2d7fa8); g.beam(3.6, 1, -2.6, 1.6, 1, 3.6, 0.3, 0x2d7fa8, FX.METAL); g.lamp(-4, 4.2, 3.2);
  },
  watertower(g, L) {
    lot(g, 1); const H = 11 + L * 2; for (const [x, z] of [[-2, -2], [2, -2], [-2, 2], [2, 2]]) g.beam(x * 1.35, 0, z * 1.35, x, H, z, 0.34, 0xe6e8e6, FX.METAL); for (const y of [0.35, 0.68]) for (const s of [-1, 1]) { const k = 2 * (1.35 - 0.35 * y); g.beam(-k, H * y, s * k, k, H * y, s * k, 0.16, 0xc9ccca); g.beam(s * k, H * y, -k, s * k, H * y, k, 0.16, 0xc9ccca); } g.cyl(0, 0, 0, 0.35, 0.35, H, 0x2d8fb5, 10); g.cone(0, H - 1.4, 0, 1.2, 1.6, 0x2d8fb5, 18, 0, 3.4); g.cyl(0, H + 0.2, 0, 3.4, 3.4, 4.2, 0xf4f4f0, 20); g.cyl(0, H + 1.6, 0, 3.46, 3.46, 1, 0x2d8fb5, 20); g.cone(0, H + 4.4, 0, 3.8, 1.7, 0x2d8fb5, 20); g.ball(0, H + 6.2, 0, 0.2, 0.2, 0.2, 0xff5a48, 0, FX.GLOW); g.bush(3.4, 3.4); g.bush(-3.4, 3.2, 0.8);
  },
  recycling(g, L) {
    lot(g, 2, 0xa9a294, 0); g.box(-2, 0.05, -3.4, 14, 7, 9.4, 0xe8ece4); g.box(-2, 0.05, -3.4, 14.2, 1.8, 9.6, 0x3fa66b); g.gable(-2, 7, -3.4, 14, 2, 9.4, 0x3f8a5c, 0xe8ece4, 'x', 0.3); for (const x of [-6, -1]) g.box(x, 0.1, 1.35, 3.8, 4.2, 0.12, 0x3f8a5c); g.facade(-2, 2.6, -3.4, 14, 9.4, 1, 4, { sides: [1, 2, 3], gap: 3 }); g.beam(3.4, 0.6, 5, 7.6, 6, -3, 1, 0x58666d); g.cyl(8, 0.05, -5, 1.6, 1.6, 7, 0x8fc2a0, 14); g.cone(8, 7, -5, 1.7, 1.2, 0x3f8a5c, 14); [[0x3fa66b, -8], [0x2d8fb5, -5.4], [0xf2b233, -2.8], [0xd14b3a, -0.2]].forEach(([c, x]) => { g.box(x, 0.05, 6.6, 2, 1.8, 1.6, c); g.box(x, 1.85, 6.6, 2.1, 0.16, 1.7, 0x3a4147); }); g.cone(6, 0.05, 6.6, 2.4, 2, 0x8d7a5d, 8); g.tree(-8.8, 9, 0.7); g.tree(3, 9, 0.7); if (L > 1) solarPanel(g, -2, 7.6, 0.4, 11, 2.4, 0.4);
  },
  bus(g, L, v) {
    lot(g, 1, C.pave, 0); g.box(0, 0.05, 0.2, 7.4, 0.2, 3, 0xe6dfd0); g.box(0, 3, 0.4, 7.8, 0.22, 3.4, 0x2d8fb5); for (const x of [-3.4, 3.4]) g.box(x, 0.2, -0.9, 0.16, 2.8, 0.16, C.dark); g.box(0, 0.5, -0.95, 6.6, 2.2, 0.08, 0x9cc7cf, FX.WIN); g.bench(-1, -0.2); g.bench(1.6, -0.2); g.box(3.4, 0.6, 0.4, 0.2, 2, 1.6, 0xfff1cf, FX.GLOW); g.box(4.2, 0, 3, 0.12, 3.4, 0.12, C.dark); g.box(4.2, 2.6, 3, 0.1, 1, 1, 0xf2b233, FX.GLOW); g.tree(-3.2, -3.4, 0.8); g.tree(2.4, -3.6, 0.9); g.bush(0, -3.2); g.lamp(-4.2, 3, 4); if (L > 1) solarPanel(g, 0, 3.3, 0.6, 6, 2, 0.25);
  },
  metro(g, L) {
    lot(g, 1, C.pave, 0); for (let i = 0; i < 5; i++) g.box(0, 0.06, 2.6 - i * 1, 3.6, 0.05, 0.9, [0x9a958a, 0x8a857b, 0x6f6b63, 0x55524c, 0x3a3835][i]); for (const x of [-2, 2]) g.box(x, 0.05, 0.4, 0.3, 1.1, 6, 0xe6dfd0); for (let i = 0; i < 7; i++) { const a = (i / 6) * Math.PI, b = ((i + 1) / 6) * Math.PI; if (i < 6) { const P = (q, z) => [-Math.cos(q) * 2.6, 0.8 + Math.sin(q) * 2.8, z]; g.quad(P(a, 3.2), P(b, 3.2), P(b, -2.8), P(a, -2.8), 0x8fc6d2, FX.WIN); } for (const z of [3.2, 0.2, -2.8]) { if (i < 6) g.beam(-Math.cos(a) * 2.6, 0.8 + Math.sin(a) * 2.8, z, -Math.cos(b) * 2.6, 0.8 + Math.sin(b) * 2.8, z, 0.18, 0xf7f4ec); } } g.box(3.8, 0, 3.6, 0.2, 5, 0.2, C.dark); g.box(3.8, 4.2, 3.6, 1.9, 1.9, 0.3, 0xd63d2e, FX.GLOW); g.beam(3.15, 4.6, 3.78, 3.5, 5.7, 3.78, 0.16, 0xffffff); g.beam(3.5, 5.7, 3.78, 3.8, 5, 3.78, 0.16, 0xffffff); g.beam(3.8, 5, 3.78, 4.1, 5.7, 3.78, 0.16, 0xffffff); g.beam(4.1, 5.7, 3.78, 4.45, 4.6, 3.78, 0.16, 0xffffff); g.tree(-3.8, -3.6, 0.8); g.tree(3.6, -3.6, 0.8); g.bench(-3.6, 2, 1.57); g.h = 6;
  },
  // ---------------------------------------------------------------- yeni tikililər
  teahouse(g, L, v) {                                      // çayxana: eyvan, samovar, kilim
    lot(g, 1, 0xd8c9ab, 0); const h = 3.4 + (L - 1) * 2.8, r = [0x8c4a3a, C.teal, 0x6b4a33][v % 3];
    g.box(-0.6, 0.05, -2.4, 7.6, h, 4.4, C.stone, FX.TINT); g.hip(-0.6, h, -2.4, 7.6, 1.4, 4.4, r); g.win(-0.6, -2.4, 0, -2.2, 0.7, 2.2, 1.6, 2, 0x6b4630, 0xd9b77a); g.win(-0.6, -2.4, 0, 1.6, 0.7, 2.2, 1.6, 2, 0x6b4630, 0xd9b77a); door(g, -0.3, -0.1, 1.2, 2.3, 0x6b4630);
    g.box(-0.6, 0.05, 2.3, 8.6, 0.35, 4.6, 0x9c7a55); for (const x of [-4.6, 3.4]) for (const z of [0.3, 4.4]) g.box(x, 0.4, z, 0.22, 2.7, 0.22, 0x6b4630); g.box(-0.6, 3.1, 2.3, 8.6, 0.18, 4.6, 0x6b4630); g.quad([-4.9, 3.28, 0], [3.7, 3.28, 0], [3.7, 2.9, 4.7], [-4.9, 2.9, 4.7], r);
    for (const [x, z] of [[-3, 2.6], [0.6, 2.6]]) { g.box(x, 0.4, z, 2.2, 0.06, 1.4, 0xa8322a); g.box(x, 0.4, z, 1.2, 0.55, 0.8, 0x7a5536); g.cyl(x - 0.2, 0.95, z, 0.06, 0.08, 0.2, 0xb05a2a, 8); g.cyl(x + 0.25, 0.95, z + 0.1, 0.06, 0.08, 0.2, 0xb05a2a, 8); }
    g.cyl(2.6, 0.4, 2.2, 0.32, 0.4, 0.75, C.gold, 14, FX.METAL); g.cyl(2.6, 1.15, 2.2, 0.16, 0.22, 0.3, C.gold, 12, FX.METAL); for (let i = 0; i < 7; i++) g.ball(-4.4 + i * 1.3, 2.75, 4.6, 0.1, 0.1, 0.1, 0xffd28a, 0, FX.GLOW); g.tree(4.1, -3.8, 0.8, 1); g.lamp(4.2, 4.5, 3);
  },
  oldhouse(g, L, v) {                                      // köhnə şəhər evi: daş, ağac şüşəbənd, qara qır dam
    lot(g, 1, 0xcdbb98, 0); const h = 2 + (L > 1 ? 1 : 0), fh = 3, sh = [0x6b4630, 0x2d6e72, 0x7a3b2c][v % 3];
    g.box(0, 0.05, -0.6, 8.2, h * fh, 7.2, 0xd8c29a, FX.TINT); g.box(0, h * fh + 0.05, -0.6, 8.5, 0.28, 7.5, 0x2a2826); g.box(0, h * fh + 0.33, -0.6, 8.2, 0.5, 0.2, 0xd2bb92);
    for (let f = 0; f < h; f++) for (const u of [-2.6, 0, 2.6]) { if (f === 1 && u !== 2.6) continue; g.win(0, -0.6, 0, u, f * fh + 0.9, 3.6, 1, 1.6, 0xb7a27c, 0x4d6c7a); }
    door(g, -2.6, 3.05, 1.1, 2.3, sh);
    for (let f = 0; f < h; f++) { for (const u of [-2.4, 0, 2.4]) g.win(0, -0.6, 2, u, f * fh + 0.9, 3.6, 1, 1.6, 0xb7a27c, 0x4d6c7a); for (const sd of [1, 3]) for (const u of [-1.6, 1.6]) g.win(0, -0.6, sd, u, f * fh + 0.9, 4.1, 1, 1.6, 0xb7a27c, 0x4d6c7a); }
    g.box(-1.3, fh - 0.15, 3.6, 5, 0.25, 1.3, sh); g.box(-1.3, fh + 0.1, 4.2, 5, 2.4, 0.1, sh); for (let i = 0; i < 6; i++) g.box(-3.6 + i * 0.92, fh + 0.9, 4.27, 0.7, 1.4, 0.04, 0x9fc3cf, FX.WIN); for (let i = 0; i < 7; i++) g.box(-3.75 + i * 0.82, fh + 0.1, 4.25, 0.08, 2.4, 0.12, sh); g.box(-1.3, fh + 2.5, 3.6, 5.2, 0.15, 1.4, 0x2a2826);
    for (const x of [-3.6, 1]) g.beam(x, fh - 1.3, 3.0, x, fh - 0.15, 4.1, 0.1, sh); g.tree(3.3, 3.6, 0.55, 0); g.box(3, 0.05, 2.8, 1.2, 0.6, 0.5, 0x9c7a55);
  },
  airport(g, L) {                                          // terminal, idarə qülləsi, uçuş zolağı, dayanan təyyarə
    lot(g, 3, 0x9aa09a, 0); g.flat(0, 0.1, -5, 29.6, 7, 0x3f4448); for (let i = 0; i < 7; i++) g.flat(-12 + i * 4, 0.13, -5, 2.2, 0.35, 0xf2f2ee); g.flat(0, 0.13, -8.2, 29.6, 0.2, 0xf2d24b); g.flat(0, 0.13, -1.8, 29.6, 0.2, 0xf2d24b);
    g.box(-2, 0.05, 6.5, 20, 6, 9, 0xe8ebec, FX.TINT); g.box(-2, 0.05, 11.05, 19.6, 5.6, 0.2, 0x8fb0c2, FX.GLASS); for (let i = 0; i < 9; i++) g.box(-11 + i * 2.25, 0.05, 11.2, 0.2, 6, 0.25, 0xdfe4e6, FX.METAL);
    for (let i = 0; i < 6; i++) { const x = -11 + i * 3.6; g.box(x, 6, 6.5, 3.2, 0.6 + Math.sin(i / 5 * Math.PI) * 1.4, 9.6, 0xf2f4f5, FX.METAL); }
    g.box(-2, 3, 1.6, 2.4, 2.4, 2.6, 0xd6dadc, FX.METAL); g.box(-2, 3, 0.2, 1.6, 2, 2.2, 0xa9b2b8, FX.METAL);
    g.cyl(11, 0.05, 6.5, 1.3, 1.1, 16, 0xe8ebec, 14); g.cyl(11, 16, 6.5, 2.4, 2.4, 2.8, 0x5f88a0, 14, FX.GLASS); g.cyl(11, 18.8, 6.5, 2.6, 2.6, 0.4, 0xf2f4f5, 14); g.box(11, 19.2, 6.5, 0.12, 2.5, 0.12, 0xdddddd, FX.METAL); g.box(11, 21.8, 6.5, 0.4, 0.4, 0.4, 0xff3a2a, FX.GLOW);
    plane(g, 7, -4.5, 0.75, 0); for (const x of [-13, 13]) g.lamp(x, 13, 5); g.h = 22;
  },
  jet(g) { plane(g, 0, 0, 1); },
  liner(g) {                                               // kruiz gəmisi (hərəkətli)
    g.box(0, -1, 0, 9, 5, 52, 0xf4f6f7); g.box(0, -1.2, 0, 9.2, 1.4, 52.2, 0x1f3a5a); g.ball(0, 1.5, 25, 4.5, 2.5, 6, 0xf4f6f7);
    for (let f = 0; f < 5; f++) { g.box(0, 4 + f * 2.2, -2 - f, 8 - f * 0.4, 2.2, 38 - f * 4, 0xf9fafb); g.box(0, 4.8 + f * 2.2, -2 - f, 8.1 - f * 0.4, 0.7, 38.2 - f * 4, 0x30485e, FX.WIN); }
    g.cyl(0, 15, -10, 1.6, 1.4, 5, 0xc0392b, 14); g.cyl(0, 19.6, -10, 1.7, 1.7, 0.6, 0x1f2a33, 14); g.flat(0, 15.2, 6, 5, 8, 0x5db7d6, 7); g.h = 20;
  },
  cruise(g, L) {                                           // kruiz terminalı və uzun körpü
    lot(g, 2, C.pave, 0); g.box(-3, 0.05, -2, 10, 7, 9, 0xf2f4f5, FX.TINT); g.box(-3, 0.05, 2.6, 9.6, 6.4, 0.2, 0x8fb0c2, FX.GLASS); for (let i = 0; i < 4; i++) g.box(-3, 7 + i * 0.5, -2, 10 - i * 1.4, 0.5, 9, i % 2 ? 0x2d6f9a : 0xf2f4f5, FX.METAL);
    g.box(5.5, 0.05, 0, 3, 1.2, 18, 0xbfb6a6); for (let i = 0; i < 6; i++) g.cyl(5.5, -2, -8 + i * 3.2, 0.25, 0.25, 3.2, 0x6b4630, 8); g.box(5.5, 1.25, 0, 0.1, 1, 18, 0xe8e4dc); g.lamp(-8, 7.5, 4.5); g.lamp(8, -8, 4.5); flag(g, -8.5, -7, 7); flag(g, -6.5, -7, 7, 0xd8442c);
    for (let i = 0; i < 8; i++) g.box(-6 + i * 1.3, 0.05, 6 + (i % 3) * 0.6, 0.45, 1.7, 0.45, [0xd8442c, 0x2d6f9a, 0xe0c040, 0x3c8a3f][i % 4]); g.h = 9;
  },
  townhouse(g, L, v) {                                     // sıra evləri: 4 ev, kərpic, eyvan, ön bağça
    lot(g, 2, C.lawn); const fl = 2 + (L > 2 ? 1 : 0), fh = 3.1, walls = [0xa65a3e, 0xc9b28a, 0x8d4a35, 0xd8cdb8], doors = [0x2d4f6b, 0x6b2d2d, 0x2f5a3a, 0x5a4a2f];
    for (let i = 0; i < 4; i++) { const x = -7.2 + i * 4.8, c = walls[(i + v) % 4], h = fl * fh;
      g.box(x, 0.05, -2.2, 4.6, h, 9.5, c, FX.TINT); g.gable(x, h, -2.2, 4.8, 2.2, 9.9, 0x5b5f66, c, 'z', 0.3); g.box(x + 1.4, h + 0.4, -4, 0.7, 1.6, 0.7, 0x8a4a35);
      for (let f = 0; f < fl; f++) { g.win(x, -2.2, 0, -0.9, f * fh + 0.9, 4.75, 0.9, 1.5, 0xf3efe6, 0x4d6c7a); if (f) g.win(x, -2.2, 0, 1, f * fh + 0.9, 4.75, 0.9, 1.5, 0xf3efe6, 0x4d6c7a); g.win(x, -2.2, 2, 0, f * fh + 0.9, 4.75, 1.2, 1.5, 0xf3efe6, 0x4d6c7a); }
      door(g, x + 1, 2.6, 1, 2.2, doors[(i + v) % 4]); g.box(x + 1, 0.05, 3.1, 1.6, 0.3, 0.9, 0xd6cfc2); g.box(x + 1, 2.5, 3.0, 1.6, 0.12, 0.8, 0xe8e4dc);
      g.box(x, fh - 0.1, 2.9, 3.2, 0.14, 0.9, 0xe7e2d8); for (let k = 0; k < 7; k++) g.box(x - 1.5 + k * 0.5, fh, 3.3, 0.05, 0.9, 0.05, 0x2b2e31, FX.METAL); g.box(x, fh + 0.9, 3.3, 3.2, 0.06, 0.06, 0x2b2e31, FX.METAL);
      g.box(x - 1, 0.05, 5.6, 2.2, 0.35, 3.4, 0x6a4a32); for (let k = 0; k < 3; k++) g.ball(x - 1.6 + k * 0.6, 0.6, 5.6, 0.35, 0.3, 0.35, [0x5f9a3c, 0xd8442c, 0xe0c040][(k + i) % 3], 1, FX.LEAF);
      g.box(x + 2.35, 0.05, 5.6, 0.08, 1.1, 3.6, 0xf0ece4); }
    g.tree(-8.5, 8.3, 0.7, 0); g.tree(8.5, 8.3, 0.7, 0); g.lamp(0, 8.6, 4);
  },
  twins(g, L) {                                            // iki şüşə qüllə, göy körpü, tac
    lot(g, 3, C.pave, 0); const f = 18 + L * 5, fh = 3.6, h = f * fh;
    for (const [x, z, r] of [[-5.5, -3, 0], [5.5, -3, 1]]) {
      g.box(x, 0.05, z, 8.6, 6, 8.6, 0x3c4248, FX.METAL); g.box(x, 6, z, 8, h - 6, 8, 0x6f8fa3, FX.GLASS);
      for (let i = 1; i < f; i++) g.box(x, i * fh, z, 8.08, 0.12, 8.08, 0xcfd6da, FX.METAL); for (const [a, b] of [[-4, -4], [4, -4], [-4, 4], [4, 4]]) g.box(x + a, 6, z + b, 0.3, h - 6, 0.3, 0xdfe4e6, FX.METAL);
      g.box(x, h, z, 7, 2.2, 7, 0xdfe4e6, FX.METAL); g.box(x, h + 2.2, z, 5, 1.6, 5, 0x6f8fa3, FX.GLASS); g.cone(x, h + 3.8, z, 2.2, 6, 0xdfe4e6, 4, FX.METAL); g.box(x, h + 9.8, z, 0.18, 6, 0.18, 0xe8e8e8, FX.METAL); g.box(x, h + 15.8, z, 0.4, 0.4, 0.4, 0xff3a2a, FX.GLOW);
      g.box(x, 0.05, z + 4.4, 4, 4.4, 0.3, 0xa9c4d2, FX.GLASS); g.box(x, 4.45, z + 5, 5.4, 0.25, 2.2, 0xdfe4e6, FX.METAL); }
    const by = Math.round(f * 0.55) * fh; g.box(0, by, -3, 3.2, 3.4, 4, 0x8fb0c2, FX.GLASS); g.box(0, by - 0.2, -3, 3.4, 0.3, 4.3, 0xdfe4e6, FX.METAL); g.box(0, by + 3.4, -3, 3.4, 0.3, 4.3, 0xdfe4e6, FX.METAL);
    g.flat(0, 0.1, 9, 26, 7, 0xd6d0c4); g.cyl(0, 0.1, 9.5, 2.6, 2.6, 0.5, 0xbcb6aa, 20); g.flat(0, 0.62, 9.5, 4, 4, 0x6f9fb8, 7); for (const x of [-11, -7, 7, 11]) g.tree(x, 11.5, 0.8, 1); g.h = h + 16;
  },
  opera(g, L) {                                            // dalğavari dam, sütunlu foye, meydanda fəvvarə
    lot(g, 3, C.pave, 0); const H = 9 + L;
    g.box(0, 0.05, -4, 24, 1.2, 15, 0xe6e0d4); g.box(0, 1.25, -4, 22, H, 13, 0xf2ede2, FX.TINT);
    for (let i = 0; i < 15; i++) { const x = -10.5 + i * 1.5, y = H + 1.25 + Math.sin(i / 14 * Math.PI) * 3.4; g.box(x, y - 0.45, -4, 1.56, 0.9, 14.2, 0xf7f5f0, FX.METAL); if (y - H - 1.7 > 0.05) g.box(x, H + 1.25, -4, 1.5, y - H - 1.7, 12.8, 0xa9c4d2, FX.GLASS); }
    for (let i = 0; i < 8; i++) { g.win(0, -4, 2, -8.75 + i * 2.5, 2.4, 6.5, 1.1, H - 3.2, 0xe6e0d4, 0x6d8fa0); g.box(-10 + i * 2.5 + 1.25, 1.25, -10.6, 0.5, H, 0.4, 0xe9e3d6); }
    for (const sd of [1, 3]) for (let i = 0; i < 4; i++) g.win(0, -4, sd, -4.5 + i * 3, 2.4, 11, 1.1, H - 3.2, 0xe6e0d4, 0x6d8fa0);
    g.box(0, 1.25, 3.2, 20, H - 1, 0.25, 0x9fbccb, FX.GLASS); for (let i = 0; i < 9; i++) { g.cyl(-9.6 + i * 2.4, 1.25, 3.9, 0.35, 0.35, H - 0.6, 0xf7f5f0, 14); } g.box(0, H + 0.6, 3.9, 21, 0.7, 1.6, 0xf7f5f0);
    for (let i = 0; i < 6; i++) g.box(0, 0.05 + i * 0.2, 4.8 + i * 0.45, 18 - i * 0.4, 0.2, 0.5, 0xe6e0d4);
    g.flat(0, 0.1, 10, 28, 8.5, 0xdcd5c6); g.cyl(0, 0.1, 10.5, 3, 3, 0.6, 0xcfc6b5, 24); g.flat(0, 0.72, 10.5, 5.2, 5.2, 0x6f9fb8, 7); g.cyl(0, 0.7, 10.5, 0.4, 0.3, 2.4, 0xcfc6b5, 12); g.ball(0, 3.2, 10.5, 0.6, 0.8, 0.6, 0xbfe0ee, 1, FX.GLASS);
    for (const x of [-12, -8, 8, 12]) { g.tree(x, 12.5, 0.75, 0); g.lamp(x * 0.75, 9, 4.5); } g.h = H + 6;
  },
  station(g, L) {                                          // vağzal: saat qülləsi, şüşə tağlı perron zalı
    lot(g, 3, C.pave, 0); const H = 8 + L;
    g.box(-3, 0.05, 4, 18, H, 7, 0xd9c49c, FX.TINT); g.box(-3, H, 4, 18.4, 0.6, 7.4, 0xc9b086); for (let i = 0; i < 6; i++) { const x = -10.5 + i * 3; g.box(x, 0.05, 7.55, 1.8, 4.2, 0.1, 0x3a4248); g.ring(x, 4.2, 7.6, 0.9, 0.12, 0xc9b086, 14, 0, true, Math.PI); g.win(-3, 4, 0, x + 7.5, 5.6, 3.5, 1.4, 1.6, 0xc9b086, 0x4d6c7a); }
    g.box(7.5, 0.05, 4, 4, H + 12, 4, 0xd2bb92, FX.TINT); g.box(7.5, H + 12, 4, 4.6, 0.5, 4.6, 0xc9b086); g.cone(7.5, H + 12.5, 4, 3, 4, 0x5b6a72, 4); for (const [a, b] of [[0, 2.05], [2.05, 0]]) { g.cyl(7.5 + a, H + 8, 4 + b, 1.4, 1.4, 0.15, 0xf5f2e8, 24); }
    for (let i = 0; i < 7; i++) { const z = -2.5 - i * 1.4; g.ring(-3, 0, z, 8.5, 0.22, 0xdfe4e6, 24, FX.METAL, true, Math.PI); } g.box(-3, 7.8, -6.7, 2, 0.3, 9, 0xdfe4e6, FX.METAL);
    for (let i = 0; i < 6; i++) { const a = (i + 0.5) / 6 * Math.PI, x = -3 + Math.cos(a) * 8.2, y = Math.sin(a) * 8.2; g.box(x, y - 0.6, -6.7, 2.4, 0.08, 9, 0xa9c4d2, FX.GLASS, 0); }
    g.box(-3, 0.05, -6.7, 14, 0.9, 9, 0xbdb6a8); g.box(-6, 0.95, -6.7, 1.4, 0.15, 9, 0x5a5f63, FX.METAL); g.box(0, 0.95, -6.7, 1.4, 0.15, 9, 0x5a5f63, FX.METAL);
    g.box(-6, 1.1, -7, 2.4, 2.6, 8, 0x2d6f9a, FX.METAL); g.box(-6, 2.2, -7, 2.42, 0.9, 7.6, 0x9fc3cf, FX.WIN);
    for (const x of [-12, 12]) g.tree(x, 11, 0.7, 1); g.lamp(-12, 9, 4); g.lamp(0, 9, 4); g.h = H + 17;
  },
  greenhouse(g, L) {                                       // botanika bağı: şüşə günbəzlər, gül ləkləri, gölməçə
    lot(g, 3, C.lawn); g.flat(0, 0.09, 0, 3, 30, C.pave2); g.flat(0, 0.09, 4, 30, 3, C.pave2);
    for (const [x, z, r] of [[-7, -6, 5.5], [7, -6, 4.2], [0, -9.5, 3.4]]) { g.cyl(x, 0.05, z, r + 0.3, r + 0.3, 0.8, 0xe8e3d8, 24); g.dome(x, 0.85, z, r, r * 0.95, 0xb8d6dd, FX.GLASS, 22); for (let i = 0; i < 8; i++) { const a = i / 8 * Math.PI * 2; g.beam(x + Math.cos(a) * r, 0.85, z + Math.sin(a) * r, x, 0.85 + r * 0.95, z, 0.07, 0xf3f3ef, FX.METAL); } g.ball(x, 1.6, z, r * 0.55, r * 0.5, r * 0.55, 0x4f8f3c, 1, FX.LEAF); }
    const fl = [0xd8442c, 0xe0c040, 0xc9538a, 0xf0f0f0, 0x8a5ad0]; for (let i = 0; i < 8; i++) { const x = -12 + (i % 4) * 3.2 + (i > 3 ? 15 : 0), z = 8 + (i % 2) * 3; g.box(x, 0.05, z, 2.6, 0.4, 1.8, 0x6a4a32); for (let k = 0; k < 5; k++) g.ball(x - 1 + k * 0.5, 0.6, z, 0.28, 0.25, 0.28, fl[(i + k) % 5], 1, FX.LEAF); }
    g.cyl(9, 0.05, 9.5, 3, 3, 0.3, 0xbcb6aa, 20); g.flat(9, 0.37, 9.5, 5, 5, 0x6f9fb8, 7); for (const [x, z] of [[-12, -12], [12, -12], [-12, 0], [12, 1]]) g.tree(x, z, 0.8, 0); g.lamp(-2, 6, 3.5); g.lamp(2, 2, 3.5); g.h = 7;
  },
  orchard(g, L) {                                          // nar bağı: cərgə ağaclar, qırmızı meyvələr, suvarma arxı, daxma
    lot(g, 3, 0x6f7f45); const n = 4 + Math.min(L, 3);
    for (let i = 0; i < n; i++) for (let k = 0; k < 5; k++) { const x = -12 + i * (24 / (n - 1)), z = -11 + k * 4.6, s = 0.8 + ((i * 7 + k * 3) % 5) * 0.06;
      g.cyl(x, 0, z, 0.16, 0.2, 1.3 * s, 0x5a4232, 6); g.ball(x, 1.3 * s + 1.1, z, 1.45 * s, 1.2 * s, 1.45 * s, 0x4f6f32, 1, FX.LEAF); g.ball(x + 0.4, 1.3 * s + 0.9, z - 0.3, 1.0 * s, 0.85 * s, 1.0 * s, 0x5d7d3a, 1, FX.LEAF);
      for (let f = 0; f < 5; f++) { const a = f * 1.3 + i; g.ball(x + Math.cos(a) * 1.25 * s, 1.3 * s + 0.75 + (f % 3) * 0.35, z + Math.sin(a) * 1.25 * s, 0.2, 0.2, 0.2, 0xb3262a, 1); } }
    for (let i = 0; i < n - 1; i++) g.flat(-12 + (i + 0.5) * (24 / (n - 1)), 0.03, 0, 0.5, 26, 0x6a8fa0, 7);
    g.box(10.5, 0.05, 12, 4, 2.6, 3, 0xc9b28a); g.gable(10.5, 2.65, 12, 4, 1.3, 3, 0x8d4a35, 0xc9b28a); door(g, 10.5, 13.5, 1, 1.9, 0x5a3a22);
    for (let i = 0; i < 6; i++) g.box(-10 + i * 0.9, 0.05, 13.2, 0.7, 0.45, 0.5, 0x8a6a42); g.h = 4;
  },
  vineyard(g, L) {                                         // üzüm bağı: çardaq cərgələri, tənəklər, salxımlar
    lot(g, 3, 0x8a7a52); const rows = 5 + Math.min(L, 3);
    for (let i = 0; i < rows; i++) { const z = -12 + i * (24 / (rows - 1));
      for (let k = 0; k < 6; k++) g.cyl(-12 + k * 4.8, 0, z, 0.07, 0.07, 1.9, 0x6a5038, 5);
      g.box(0, 1.85, z, 24.2, 0.05, 0.05, 0x9a9a92, FX.METAL); g.box(0, 1.2, z, 24.2, 0.04, 0.04, 0x9a9a92, FX.METAL);
      g.box(0, 1.0, z, 23.6, 1.0, 0.55, 0x4d6e2c, FX.LEAF); g.box(0, 1.55, z, 23.6, 0.45, 0.75, 0x5f7f34, FX.LEAF);
      for (let k = 0; k < 10; k++) { const x = -11 + k * 2.45 + (i % 2) * 0.6; g.ball(x, 0.75, z + 0.35, 0.18, 0.28, 0.16, k % 3 ? 0x4a2350 : 0x9fae4a, 1); g.ball(x, 0.75, z - 0.35, 0.18, 0.28, 0.16, 0x4a2350, 1); } }
    g.box(-11, 0.05, 13.4, 3.6, 2.2, 2.2, 0xd8cdb8); g.gable(-11, 2.25, 13.4, 3.6, 1, 2.2, 0x8d4a35, 0xd8cdb8); for (let i = 0; i < 3; i++) g.cyl(-7.6 + i * 1.1, 0.05, 13.6, 0.45, 0.45, 0.9, 0x7a5232, 10); g.h = 3;
  },
  oceanarium(g, L) {                                       // dalğa formalı bina, şüşə tunel, balina heykəli
    lot(g, 2, C.pave, 0); const H = 7 + L;
    for (let i = 0; i < 8; i++) { const z = -7 + i * 1.8, y = H + Math.sin(i / 7 * Math.PI * 1.5) * 2.4; g.box(0, 0.05, z, 15, y, 1.85, i % 2 ? 0x2f7fa8 : 0x3a8fb8, FX.TINT); g.box(0, y, z, 15.4, 0.35, 1.9, 0xf2f4f5, FX.METAL); }
    g.box(0, 0.05, 7.6, 12, 4.4, 0.25, 0x9fc9d8, FX.GLASS); g.box(0, 4.45, 8.2, 13, 0.3, 1.6, 0xf2f4f5, FX.METAL); door(g, 0, 7.8, 2.4, 2.8, 0x2b3a44);
    for (let i = 0; i < 5; i++) g.ring(-8.5, 0, -6 + i * 2.6, 2.2, 0.12, 0xdfe4e6, 18, FX.METAL, true, Math.PI); g.box(-8.5, 0.05, -0.8, 4.2, 2.1, 13, 0x6fb3cc, FX.GLASS);
    g.ball(6, 2.2, 9.5, 1.4, 1, 2.6, 0x3b5f78, 1); g.cone(6, 2.2, 12.3, 0.9, 1.2, 0x3b5f78, 8); g.cyl(6, 0.05, 9.5, 2.4, 2.4, 0.5, 0xd6d0c4, 18);
    for (const x of [-9, 9]) g.tree(x, 10, 0.6, 2); g.h = H + 3;
  },
  bazaar(g, L) {                                           // örtülü bazar: tağlı zal, piştaxtalar, tentələr
    lot(g, 2, C.pave, 0); const w = 16, d = 10, h = 4.6 + (L - 1) * 0.8;
    g.box(0, 0.05, -3.5, w, h, d, 0xd9c49c, FX.TINT); g.gable(0, h, -3.5, w + 0.4, 2.6, d + 0.4, 0x7a8a8c, 0xd9c49c, 'x', 0.3); for (let i = 0; i < 5; i++) g.box(-6 + i * 3, h + 1.25, -3.5, 1.2, 0.5, d * 0.8, 0xcfe3e6, FX.WIN);
    for (let i = 0; i < 5; i++) { const x = -6.4 + i * 3.2; g.box(x, 0.05, 1.53, 2.2, 3.2, 0.1, 0x3a2f26); g.ring(x, 3.2, 1.6, 1.1, 0.22, 0xc9b086, 14, 0, true, Math.PI); }
    for (const u of [-6, -3, 0, 3, 6]) g.win(0, -3.5, 2, u, 2.2, d / 2, 1.3, 1.6, 0xc9b086, 0x4d6c7a); for (const sd of [1, 3]) for (const u of [-2.5, 0, 2.5]) g.win(0, -3.5, sd, u, 2.2, w / 2, 1.3, 1.6, 0xc9b086, 0x4d6c7a);
    const fr = [0xd8442c, 0xf0a020, 0x5d9b2f, 0xa83252, 0xe0c040, 0x7a4a2a];
    for (let i = 0; i < 6; i++) { const x = -6.8 + i * 2.75, a = [0xb83a2a, 0x2d7f86, 0xd89a2a][i % 3]; g.box(x, 0.05, 4.4, 2.2, 0.9, 1.2, 0x8a6440); for (let k = 0; k < 6; k++) g.ball(x - 0.8 + (k % 3) * 0.8, 1.05, 4.1 + ((k / 3) | 0) * 0.6, 0.32, 0.18, 0.28, fr[(i + k) % 6]); for (const q of [-1, 1]) g.box(x + q * 1.05, 0.05, 3.9, 0.08, 2.5, 0.08, 0x6b4630); awning(g, x, 2.7, 3.6, 2.4, 1.6, a, 0xf3ead8); }
    g.box(7.2, 0.05, 6.8, 1.6, 1.2, 1.6, 0x9c3a2a); g.box(-7.4, 0.05, 7, 1.2, 0.7, 2.2, 0xb3533a); g.lamp(-8.6, 8.4, 4); g.lamp(8.6, 8.4, 4); g.tree(8.2, -8.6, 0.9, 1); g.tree(-8.2, -8.6, 0.9, 1);
  },
  caravan(g, L) {                                          // karvansara: daxili həyət, tağlar, qala divarı
    lot(g, 2, 0xcbb894, 0); const h = 6 + L * 1.3, W = 17, c = 0xd8c08f, d = 0xc7ac78;
    for (const [x, z, w, dd] of [[0, -7.3, W, 2.4], [0, 7.3, W, 2.4], [-7.3, 0, 2.4, 12.2], [7.3, 0, 2.4, 12.2]]) g.box(x, 0.05, z, w, h, dd, c, FX.TINT);
    for (const [x, z] of [[-8, -8], [8, -8], [-8, 8], [8, 8]]) { g.cyl(x, 0.05, z, 1.7, 1.6, h + 1.4, d, 14); g.cyl(x, h + 1.4, z, 1.85, 1.85, 0.5, c, 14); }
    for (let i = -3; i <= 3; i++) { const x = i * 2.3; if (i) for (const z of [-8.55, 8.55]) g.box(x, h - 0.1, z, 0.9, 0.7, 0.3, c); } g.box(0, 0.05, 8.6, 4.2, h + 1.6, 0.9, d); g.box(0, 0.05, 9.08, 2.4, 3.6, 0.1, 0x4a3020); g.dome(0, 3.6, 9.06, 1.2, 1.2, 0x4a3020); for (let k = 0; k < 6; k++) g.ball(-1.6 + k * 0.64, h + 1.1, 9.06, 0.18, 0.18, 0.06, 0x2c6f93, 0);
    for (let i = 0; i < 5; i++) { const x = -4.6 + i * 2.3; for (const s of [-1, 1]) { g.box(x, 0.05, s * 6.05, 1.6, 2.3, 0.1, 0x6b4630); g.dome(x, 2.3, s * 6.05, 0.8, 0.7, 0x6b4630); } }
    g.box(0, 0.06, 0, 10, 0.04, 9.8, 0xb9a27c); g.cyl(0, 0.05, 0, 1.6, 1.8, 0.7, 0xd8c08f, 16); g.cyl(0, 0.75, 0, 1.3, 1.3, 0.05, C.water, 16, 7); for (const [x, z] of [[-3, -2.5], [3, 2.5], [3, -2.5], [-3, 2.5]]) g.tree(x, z, 0.75, 1); g.h = h + 2;
  },
  boulevard(g, L) {                                        // dənizkənarı bulvar: gəzinti yolu, palmalar, skamyalar
    lot(g, 2, 0xd5c9b0, 0); g.box(0, 0.05, 0, 20, 0.2, 20, 0xe0d6c2); for (let i = 0; i < 10; i++) g.flat(-9 + i * 2, 0.27, 0, 0.12, 20, 0xc9bda5);
    for (const z of [-6, 0.5, 7]) { g.box(0, 0.25, z, 20, 0.25, 2.6, 0x86ad58, FX.GRASS); for (let x = -8; x <= 8; x += 4) g.tree(x, z, 0.9 + (x % 8 === 0 ? 0.15 : 0), 2); }
    for (let x = -8.5; x <= 8.5; x += 3.4) for (const z of [-3, 4]) { g.box(x, 0.25, z, 1.8, 0.45, 0.5, 0x8d6a46); g.box(x, 0.7, z - 0.22, 1.8, 0.5, 0.08, 0x8d6a46); } for (let x = -9; x <= 9; x += 3) g.lamp(x, 9.4, 4.2);
    for (let x = -9.8; x <= 9.8; x += 0.7) g.box(x, 0.25, 9.8, 0.08, 1.05, 0.08, 0x40484d, FX.METAL); g.box(0, 1.2, 9.8, 19.6, 0.08, 0.1, 0x40484d, FX.METAL); if (L > 1) { g.cyl(-5, 0.25, -2.6, 1.5, 1.6, 0.5, 0xe8e2d4, 18); g.cyl(-5, 0.7, -2.6, 1.3, 1.3, 0.05, C.water, 18, 7); g.cyl(-5, 0.7, -2.6, 0.15, 0.15, 1.2, 0xe8e2d4, 8); }
    if (L > 2) { g.box(5, 0.25, -2.4, 3, 2.6, 2.2, 0xf2e8d5); awning(g, 5, 2.4, -1.3, 3, 1, 0xf4623a, 0xfff6e6); }
  },
  // ---------------------------------------------------------------- V24: yeni tikililər
  seafort(g, L) {                                          // dəniz qalası: daş meydança; qalanın özü GLB modeldir (city30.js)
    lot(g, 3, 0xc9b48f, 0); g.flat(0, 0.08, 0, 29, 29, 0xb8a37c); for (let i = 0; i < 6; i++) g.box(-12.5 + i * 5, 0.05, 14, 0.4, 0.9, 0.4, 0x8a7a62); },
  spacedish(g, L) {                                        // kosmik rabitə: beton meydança, idarəetmə binası; antena və radar GLB-dir (city30.js)
    lot(g, 3, C.pave, 0); g.flat(0, 0.08, 0, 29, 29, 0xbfbab0); g.box(-9, 0.05, 9, 9, 4, 6, 0xf2f0ea); g.box(-9, 4.05, 9, 9.4, 0.3, 6.4, 0x3a3f44, FX.METAL); g.box(-9, 1.6, 12.02, 7, 1.4, 0.05, 0x2a3a48, FX.GLASS); g.box(-9, 4.5, 11.5, 0.12, 2.4, 0.12, 0xcfd3d6, FX.METAL); g.h = 30; },
  mudvolcano(g, L) {                                       // palçıq vulkanları: boz təpələr, palçıq gölməçələri, taxta cığır, kiçik muzey
    lot(g, 2, 0x9a9384, 0); for (const [x, z, r, h] of [[-3, -2, 3.2, 2.6], [3.5, 1, 2.6, 2.0], [-1, 5, 2, 1.4], [5, -5, 1.8, 1.2]]) { g.cone(x, 0.05, z, r, h, 0x6f675c, 14); g.cyl(x, h - 0.1, z, r * 0.22, r * 0.22, 0.12, 0x4f4a42, 12, FX.POOL); }
    for (const [x, z] of [[1, -5], [-5, 2], [6, 5]]) g.cyl(x, 0.06, z, 1.1, 1.1, 0.06, 0x5a544a, 14, FX.POOL);
    for (let i = 0; i < 9; i++) g.box(-8 + i * 2, 0.25, 8.2, 2, 0.12, 1.4, 0x8a6a4a); g.box(7.5, 0.05, 7.5, 3.4, 3, 3, 0xe8e0d0); g.box(7.5, 3.05, 7.5, 3.8, 0.25, 3.4, 0x6a4a34); g.box(7.5, 1, 9.02, 1.2, 2, 0.05, 0x3a2a1c);
    g.box(-8, 0.05, 8.6, 0.12, 1.4, 0.12, 0x6a4a34); g.box(-8, 1.3, 8.6, 1.4, 0.7, 0.08, 0xe8d8b0); },
  monostation(g, L) {                                      // monorels stansiyası: hündür platforma, şüşəli gözləmə zalı, pilləkən
    lot(g, 1, C.pave, 0); for (const [x, z] of [[-3, -3], [3, -3], [-3, 3], [3, 3]]) g.box(x, 0.05, z, 0.6, 9.5, 0.6, 0xcfd3d6, FX.METAL); g.box(0, 9.5, 0, 8, 0.5, 8, 0xd9dcde); g.box(0, 10, -2.6, 7.6, 2.6, 2.2, 0x9fc4d8, FX.GLASS); g.box(0, 12.7, 0, 8.4, 0.3, 8.4, 0x3a3f44, FX.METAL);
    for (let k = 0; k < 12; k++) g.box(3.4, 0.05 + k * 0.8, -3 + k * 0.5, 1.2, 0.2, 0.6, 0x8f9aa2, FX.METAL); g.box(0, 0.05, 0, 2, 3, 2, 0xe8e4dc); g.box(0, 11.3, 2.3, 7.6, 0.12, 0.12, 0xf2b233, FX.GLOW); },
  oilrig(g, L) {                                           // neft terminalı (platformanın özü dənizdə, city28.js çəkir): çənlər, boru, kran
    lot(g, 2, 0xa8a49c, 0); for (const [x, z] of [[-5, -4], [-5, 3], [1, -4]]) { g.cyl(x, 0.05, z, 2.4, 2.4, 4.6, 0xe8e6e0, 18, FX.METAL); g.cyl(x, 4.65, z, 2.45, 2.2, 0.4, 0xc8c4bc, 18, FX.METAL); }
    g.box(5, 0.05, 4, 6, 3.4, 4, 0xd9d4c8); g.box(5, 3.45, 4, 6.4, 0.25, 4.4, 0x3a3f44, FX.METAL); for (let i = 0; i < 6; i++) g.beam(2 + i * 1.2, 0.8, -1, 2 + i * 1.2, 0.8, -9.4, 0.3, 0x6f7678, FX.METAL); g.beam(-2, 1, 8, 9, 1, -9.4, 0.5, 0x2a2d30, FX.METAL);
    g.box(7, 0.05, -6, 0.6, 9, 0.6, 0xf2b233, FX.PAINT); g.beam(7, 9, -6, 2, 8, -6, 0.3, 0xf2b233, FX.PAINT); g.smoke.push([-5, 5.2, 3, 0.4]); },
  planetarium(g, L) {                                      // planetari: dairəvi baza, böyük ağ gümbəz, şüşə giriş, teleskop qülləsi
    lot(g, 2, C.pave, 0); g.flat(0, 0.08, 0, 19, 19, 0xd9d2c3); g.cyl(0, 0.05, -1, 7.2, 7.2, 4.2, 0xe8e4dc, 28, FX.TINT); g.box(0, 4.2, -1, 15.2, 0.3, 0.3, 0xb8b2a6);
    g.ball(0, 4.3, -1, 7, 7, 7, 0xf2f0ea, 3, FX.METAL); g.cyl(0, 11.2, -1, 0.5, 0.3, 0.6, 0xb8b2a6, 10, FX.METAL);
    g.box(0, 0.05, 6.4, 6, 3.4, 2.6, 0x2a3a48, FX.GLASS); g.box(0, 3.45, 6.4, 6.4, 0.25, 3, 0x3a3f44, FX.METAL); glassDoor(g, 0, 7.72, 2.4, 2.6); g.box(0, 3.9, 7.9, 4.6, 0.6, 0.1, 0x1b2a4a, FX.GLOW);
    g.cyl(7.2, 0.05, 6.2, 1.1, 1.1, 5.4, 0xd9d4ca, 14); g.ball(7.2, 5.45, 6.2, 1.15, 1.15, 1.15, 0xb8bec4, 2, FX.METAL); g.beam(7.2, 6.1, 6.2, 7.9, 6.9, 5.6, 0.18, 0x3a3f44);
    for (const x of [-6, -3, 3]) g.box(x, 0.05, 8.6, 1.6, 0.45, 0.5, 0x9a9288); g.lamp(-8.4, 8.4, 0); g.lamp(8.6, -8.4, 0); },
  aquarium(g, L) {                                         // akvarium: uzun bina, qabaqda böyük şüşə hovuz, dalğavari dam
    lot(g, 2, C.pave, 0); g.flat(0, 0.08, 0, 19, 19, 0xd9d2c3); g.box(0, 0.05, -3.5, 17, 7, 9, 0x2f7fa8, FX.TINT); for (let i = 0; i < 6; i++) g.box(-7.1 + i * 2.84, 7.05, -3.5, 2.84, 0.7 + Math.sin(i * 1.3) * 0.5 + 0.6, 9.2, 0xe8f2f6, FX.METAL);
    g.box(0, 0.05, 1.3, 14, 4.2, 0.12, 0x1e6b8f, FX.GLOW); g.flat(0, 0.1, 3.5, 14, 4.4, 0xd8c79a); for (let i = 0; i < 7; i++) g.ball(-6 + i * 2, 0.1, 2 + (i % 3), 0.5, 0.35 + (i % 2) * 0.3, 0.4, [0x5a7a5a, 0x8a6a5a, 0x3a6a4a][i % 3], 1); for (const x of [-6.95, 6.95]) for (const z of [5.65]) g.box(x, 0.05, z, 0.2, 4.4, 0.2, 0x3a3f44, FX.METAL); g.box(0, 0.05, 5.65, 14, 0.3, 0.2, 0x3a3f44, FX.METAL); for (const x of [-7.1, 7.1]) g.box(x, 0.05, 3.5, 0.08, 4.4, 4.5, 0x9fd4e8, FX.GLASS); g.box(0, 4.25, 3.5, 14.3, 0.16, 4.6, 0x3a3f44, FX.METAL);
    g.box(0, 0.05, 0.4, 0.4, 0.6, 0.4, 0xd8cbb0); glassDoor(g, -5, 1.05, 2.2, 2.6); g.box(-5, 5.5, 1.02, 5, 1, 0.1, 0x8fe0ff, FX.GLOW); g.cone(6.5, 0.05, 8.2, 0.6, 1.2, 0x2f7fa8, 8); g.lamp(8.4, 8.4, 0); },
  monument(g, L) {                                         // abidə: kiçik meydança, oturacaqlar, ortada postament (fiquru oyun özü qoyur)
    lot(g, 1, C.pave, 0); g.flat(0, 0.08, 0, 9, 9, 0xd9d2c3); g.cyl(0, 0.08, 0, 3.2, 3.2, 0.12, 0xcfc8ba, 24); for (const a of [0.8, 2.4, 3.9, 5.5]) g.box(Math.cos(a) * 3.8, 0.05, Math.sin(a) * 3.8, 1.4, 0.45, 0.45, 0x8a6a4a);
    for (const [x, z] of [[-3.8, -3.8], [3.8, 3.8], [-3.8, 3.8], [3.8, -3.8]]) g.cone(x, 0.05, z, 0.5, 1.4, 0x3a7a3a, 8); },
  cinema(g, L) {                                           // kinoteatr: hündür zal, işıqlı afişa lövhəsi, giriş çardağı
    lot(g, 1, C.pave, 0); const h = 8 + L; g.box(0, 0.05, -1, 9, h, 7.5, 0x3a3f5c, FX.TINT); g.box(0, 0.05, 3, 9, 3.6, 1.4, 0x2b2f44); glassDoor(g, -1.6, 3.75, 2.4, 2.6); glassDoor(g, 1.6, 3.75, 2.4, 2.6);
    g.box(0, 3.65, 3.9, 9.4, 0.3, 2.6, 0xe0aa3e, FX.METAL); for (let i = 0; i < 9; i++) g.ball(-4 + i, 3.58, 5.1, 0.12, 0.12, 0.12, 0xfff1c8, 1, FX.GLOW);
    g.box(0, h - 3.6, 2.8, 7, 2.6, 0.3, 0x1b1d24); g.box(0, h - 3.6, 2.97, 6.4, 2.1, 0.05, 0xf2b233, FX.GLOW); for (const x of [-2.4, 0, 2.4]) g.box(x, h - 3.6, 3.01, 1.8, 1.6, 0.03, [0xe2574c, 0x2d8fb5, 0x9b6bd3][(x / 2.4 + 1) | 0], FX.GLOW);
    parapet(g, 0, h, -1, 9.3, 7.8); for (const x of [-4.2, 4.2]) g.box(x, 0.05, 4.4, 0.25, 3.4, 0.25, 0x2b2f44); g.lamp(-4.4, 4.6, 3.8);
  },
  zoo(g, L) {                                              // zoopark: vollyerlər, gölməçə, zürafə və fil fiqurları, ağaclar
    lot(g, 3, C.lawn); path(g, 0, 0, 3, 28); path(g, 0, 0, 28, 3); fence(g, 3, 0x6b4630);
    for (const [x, z] of [[-8, -8], [8, -8], [-8, 8], [8, 8]]) { g.flat(x, 0.08, z, 10, 10, 0xc8b27e); for (let i = 0; i < 10; i++) { const a = i / 10 * 6.283; g.box(x + Math.cos(a) * 4.6, 0.05, z + Math.sin(a) * 4.6, 0.12, 1.5, 0.12, 0x7a5a38); } }
    g.flat(8, 0.1, 8, 6, 5, C.water, FX.POOL); for (const s of [-1, 1]) { const x = -8 + s * 1.5, z = -8; g.box(x, 0.05, z, 0.16, 2.6, 0.16, 0xd6a34a); g.box(x + 0.2, 0.05, z, 0.16, 2.6, 0.16, 0xd6a34a); g.box(x + 0.1, 2.6, z, 0.6, 0.8, 1.6, 0xd9a64e); g.beam(x + 0.1, 3.2, z + 0.6, x + 0.1, 5.6, z + 1.2, 0.18, 0xd9a64e); g.box(x + 0.1, 5.6, z + 1.4, 0.3, 0.3, 0.6, 0xd9a64e); }
    g.ball(8, 1.6, -8, 1.6, 1.3, 2.2, 0x8d8a86, 1); for (const [a, b] of [[-0.8, -1.2], [0.8, -1.2], [-0.8, 1.2], [0.8, 1.2]]) g.box(8 + a, 0.05, -8 + b, 0.5, 1.2, 0.5, 0x8d8a86); g.ball(8, 2.1, -5.7, 0.8, 0.8, 0.8, 0x8d8a86, 1); g.beam(8, 1.9, -5.1, 8, 0.6, -4.6, 0.16, 0x8d8a86);
    for (const [x, z] of [[-12, 0], [12, 0], [0, -12], [0, 12], [-3, -12], [3, 12], [-12, 4], [12, -4]]) g.tree(x, z, 1.1); g.box(0, 0.05, 13.4, 4, 3.2, 1, 0x7a5a38); g.box(0, 3.2, 13.4, 4.6, 0.6, 1.2, 0x3fa66b); g.bench(-4, 3, 0); g.bench(4, -3, 0);
  },
  icerink(g, L) {                                          // buz meydançası: şəffaf damlı zal, buz səthi
    lot(g, 2, C.pave, 0); g.box(0, 0.05, -1, 17, 6 + L, 13, 0xdfe7ec, FX.TINT); g.facade(0, 0.5, -1, 17, 13, 1, 5, { gap: 2.4, glass: 0x7fb3c8, ww: 1.8, wh: 3.4 });
    g.cyl(0, 6 + L, -1, 6.6, 6.6, 0.6, 0xc9d4da, 24); g.dome(0, 6.6 + L, -1, 8, 3.2, 0xa9d4e8, FX.GLASS, 24); g.box(0, 6 + L, -1, 17.4, 0.4, 13.4, 0xb7c3ca);
    glassDoor(g, 0, 5.55, 4, 3); g.box(0, 3.6, 6.4, 7, 0.8, 0.2, 0x2d8fb5, FX.GLOW); g.flat(5, 0.1, 7.6, 6, 3, 0xe8f4f8); g.lamp(-7, 8); g.lamp(7, 8);
  },
  circus(g, L) {                                           // sirk: qırmızı-ağ zolaqlı çadır, bayraqlar
    lot(g, 2, C.lawn); g.flat(0, 0.08, 0, 16, 16, C.sand); const r = 7, n = 16;
    for (let i = 0; i < n; i++) { const a0 = i / n * 6.283, a1 = (i + 1) / n * 6.283, c = i % 2 ? 0xf4f1ea : 0xd8343f; g.quad([Math.cos(a0) * r, 0.05, Math.sin(a0) * r], [Math.cos(a1) * r, 0.05, Math.sin(a1) * r], [Math.cos(a1) * r, 4, Math.sin(a1) * r], [Math.cos(a0) * r, 4, Math.sin(a0) * r], c)._tri([Math.cos(a0) * r, 4, Math.sin(a0) * r], [Math.cos(a1) * r, 4, Math.sin(a1) * r], [0, 9 + L, 0], c)._tri([Math.cos(a1) * r, 4, Math.sin(a1) * r], [Math.cos(a0) * r, 4, Math.sin(a0) * r], [0, 9 + L, 0], c); }
    g.cyl(0, 0.05, 0, 0.18, 0.18, 10.5 + L, 0xc9a24a, 8, FX.METAL); flag(g, 0, 0, 10.5 + L, 0xf2b233); g.box(0, 0.05, 7.2, 3, 3.2, 1.2, 0xd8343f); g.box(0, 3.2, 7.2, 3.6, 0.5, 1.6, 0xf2b233, FX.GLOW);
    for (const a of [0.6, 2.2, 3.9, 5.4]) g.beam(Math.cos(a) * 7, 4, Math.sin(a) * 7, Math.cos(a) * 9.4, 0.05, Math.sin(a) * 9.4, 0.04, 0x6b4630); g.lamp(-8.5, 8.5); g.lamp(8.5, 8.5);
  },
  pool(g, L) {                                             // üzgüçülük hovuzu: açıq hovuz, tullanma qülləsi, şezlonqlar
    lot(g, 2, 0xe8e1d2, 0); g.box(0, 0.05, -1, 15, 0.4, 10, 0xd9d2c3); g.flat(0, 0.47, -1, 13.4, 8.4, C.water, FX.POOL); for (let i = -3; i <= 3; i++) g.box(i * 1.9, 0.48, -1, 0.05, 0.02, 8.2, 0xf4f4f2);
    g.box(6.2, 0.45, -4.6, 0.6, 5, 0.6, 0xf4f4f2); g.box(6.2, 5.4, -3.6, 1, 0.12, 2.4, 0x2d8fb5); g.box(-4, 0.05, 6.4, 10, 3.4, 3, 0xf3efe6, FX.TINT); glassDoor(g, -4, 7.95, 2.4, 2.4); g.box(-4, 3.45, 6.4, 10.4, 0.25, 3.4, 0x2d8fb5);
    for (let i = 0; i < 5; i++) { g.box(3 + i * 1.3, 0.25, 6.4, 0.6, 0.2, 1.8, 0xf2f2ee); umbrella(g, 3.6 + (i % 2) * 2.6, 8.4, 0xf2b233); }
  },
  tennis(g, L) {                                           // tennis kortu: mavi səth, ağ xətlər, tor, hasar
    lot(g, 1, 0x3f7f5a, 0); g.flat(0, 0.07, 0, 6.8, 8.6, 0x2f6ba8); for (const x of [-3.2, 3.2]) g.flat(x, 0.075, 0, 0.08, 8.4, 0xf4f4f2); for (const z of [-4.2, 4.2, -2.3, 2.3]) g.flat(0, 0.075, z, 6.4, 0.08, 0xf4f4f2); g.flat(0, 0.075, 0, 0.08, 4.6, 0xf4f4f2);
    g.box(0, 0.05, 0, 7, 0.95, 0.05, 0xe8e8e2); for (const x of [-3.5, 3.5]) g.box(x, 0.05, 0, 0.1, 1.05, 0.1, 0x3a3f44, FX.METAL);
    for (const [x, z, w, d] of [[0, -4.8, 9.6, 0.05], [0, 4.8, 9.6, 0.05], [-4.8, 0, 0.05, 9.6], [4.8, 0, 0.05, 9.6]]) { for (let k = -4; k <= 4; k += 2) g.box(x + (w > 1 ? k : 0), 0.05, z + (w > 1 ? 0 : k), 0.08, 3, 0.08, 0x3a3f44, FX.METAL); g.box(x, 3, z, w + 0.06, 0.08, d + 0.06, 0x3a3f44, FX.METAL); g.box(x, 0.05, z, w, 1.1, d, 0x2f6a4a); } g.lamp(-4.6, -4.6, 5); g.lamp(4.6, 4.6, 5);
  },
  velodrome(g, L) {                                        // velodrom: oval maili trek, tribuna, qövsvari dam
    lot(g, 3, C.pave, 0); const R = 11, n = 28;
    for (let i = 0; i < n; i++) { const a0 = i / n * 6.283, a1 = (i + 1) / n * 6.283, p = (a, r, y) => [Math.cos(a) * r * 1.2, y, Math.sin(a) * r]; g.quad(p(a0, R - 3, 0.1), p(a1, R - 3, 0.1), p(a1, R, 1.6), p(a0, R, 1.6), 0xc49a6c).quad(p(a0, R, 1.6), p(a1, R, 1.6), p(a1, R + 2, 4.2), p(a0, R + 2, 4.2), 0x8d939a)._tri(p(a0, R + 2, 4.2), p(a1, R + 2, 4.2), p(a1, R + 2, 0.05), 0xd9d6cf)._tri(p(a0, R + 2, 4.2), p(a1, R + 2, 0.05), p(a0, R + 2, 0.05), 0xd9d6cf); }
    g.flat(0, 0.09, 0, 18, 12, C.lawn, FX.GRASS); for (let i = 0; i < 7; i++) g.beam(-12 + i * 4, 4.2, -9, -12 + i * 4, 8 + L, 0, 0.25, 0xe6e8ea, FX.METAL); g.box(0, 8 + L, 0, 26, 0.3, 4, 0xe6e8ea, FX.METAL);
  },
  datacenter(g, L) {                                       // data mərkəzi: pəncərəsiz bloklar, soyuducu qurğular, generatorlar
    lot(g, 2, C.pave, 0); const h = 7 + L * 2; for (const x of [-4.2, 4.2]) { g.box(x, 0.05, -2, 7.6, h, 12, 0x5d6670, FX.TINT); for (let k = 0; k < 4; k++) g.box(x, 1 + k * (h - 1.5) / 4, 4.02, 7.2, 0.12, 0.05, 0x2d8fb5, FX.GLOW); parapet(g, x, h, -2, 7.9, 12.3, 0x4a525a, 0.5); }
    for (let i = 0; i < 6; i++) { const x = -6 + (i % 3) * 6, z = -6 + ((i / 3) | 0) * 7; g.box(x, h, z, 2.2, 1.2, 2.2, 0xc9ccca, FX.METAL); g.cyl(x, h + 1.2, z, 0.8, 0.8, 0.12, 0x2a2d30, 12); }
    for (const x of [-5, 0, 5]) { g.box(x, 0.05, 7.4, 3.4, 2.2, 2, 0xdcd8cf, FX.METAL); g.cyl(x + 1.1, 2.25, 7.4, 0.12, 0.12, 1, 0x5a5f63, 6); } g.box(0, 0.05, 4.6, 2.4, 2.6, 0.6, 0x2a2d30); fence(g, 2, 0x8f979e);
  },
  shelter(g, L) {                                          // heyvan sığınacağı: alçaq bina, hasarlı həyət, it budkaları
    lot(g, 1, C.lawn); g.box(0, 0.05, -2.6, 8, 3.4, 4.2, 0xf1e3c8, FX.TINT); g.gable(0, 3.45, -2.6, 8.4, 1.4, 4.6, C.terra, 0xf1e3c8, 'x'); door(g, 0, -0.45, 1.2, 2.2); g.box(0, 2.6, -0.4, 3.2, 0.6, 0.1, 0xe2574c, FX.GLOW);
    g.flat(0, 0.08, 2.6, 8.4, 4.4, 0xc8b27e); for (let i = 0; i < 9; i++) { g.box(-4.2 + i * 1.05, 0.05, 4.8, 0.08, 1.2, 0.08, 0xf1ece0); } g.box(0, 1.15, 4.8, 8.4, 0.06, 0.06, 0xf1ece0);
    for (const x of [-2.6, 0, 2.6]) { g.box(x, 0.05, 2.4, 1.1, 0.8, 1.1, 0x98683f); g.gable(x, 0.85, 2.4, 1.3, 0.5, 1.3, 0xb9583a, 0x98683f, 'x', 0.1); }
  },
  busterminal(g, L) {                                      // avtovağzal: uzun çardaq, platformalar, gözləmə zalı
    lot(g, 2, C.asphalt, 0); g.box(-6.6, 0.05, -2, 6, 4.6, 14, 0xeae5da, FX.TINT); g.facade(-6.6, 0.5, -2, 6, 14, 1, 4, { gap: 2.2, glass: 0x7fb3c8, ww: 1.8, wh: 2.8, sides: [1] });
    g.box(2.4, 4.4, 0, 13, 0.35, 16, 0xd9dde0, FX.METAL); for (const x of [-3, 2, 7]) for (const z of [-7, 0, 7]) g.box(x, 0.05, z, 0.3, 4.4, 0.3, 0x9aa4a9, FX.METAL);
    for (const x of [-1, 4]) { g.box(x, 0.05, 0, 1.4, 0.25, 15, 0xc9c1b2); for (let z = -6; z <= 6; z += 3) g.bench(x, z, Math.PI / 2); } for (const x of [1.5, 6.5]) for (let z = -6; z <= 6; z += 4) g.flat(x, 0.075, z, 0.1, 2.6, 0xf4f4f2);
    g.box(-6.6, 4.65, 5.1, 5, 0.9, 0.2, 0x2d8fb5, FX.GLOW); flag(g, -9.2, 7, 7, 0x2d8fb5);
  },
  fueldepot(g, L) {                                        // yanacaq deposu: ağ silindrik çənlər, borular, yükləmə estakadası
    lot(g, 2, 0xb8b7b0, 0); for (const [x, z, r] of [[-5, -5, 3.2], [3, -5, 3.2], [-5, 3, 2.6], [3, 3, 2.6]]) { g.cyl(x, 0.05, z, r, r, 5 + L, 0xf2f2ee, 20, FX.METAL); g.cyl(x, 5 + L, z, r, r * 0.3, 0.8, 0xe6e6e2, 20, FX.METAL); g.ring(x, 2 + L * 0.5, z, r + 0.02, 0.08, 0xd8343f, 24, FX.METAL, false); g.flat(x, 0.08, z, r * 2.6, r * 2.6, 0x9a958c); }
    for (const z of [-1, -0.4]) g.beam(-9, 1.2, z, 9, 1.2, z, 0.14, 0xe0aa3e, FX.METAL); g.box(7.4, 0.05, 7, 3, 3.6, 4, 0xd9d2c3); g.box(7.4, 3.6, 7, 3.4, 0.3, 4.6, 0xd8343f); fence(g, 2, 0x8f979e);
  },
  beach(g, L) {                                            // çimərlik: qum, şezlonq və çətirlər, xilasedici qülləsi, duş
    lot(g, 2, C.sand, 0); g.flat(0, 0.09, 6, 20, 8, 0xe7d6ad); for (let i = 0; i < 12; i++) { const x = -8 + (i % 6) * 3.2, z = -4 + ((i / 6) | 0) * 4; umbrella(g, x, z, [0xe2574c, 0x2d8fb5, 0xf2b233, 0x3fa66b][i % 4]); g.box(x + 0.9, 0.2, z + 0.2, 0.6, 0.15, 1.7, 0xf4f4f2); }
    g.box(7, 0.05, 6, 0.2, 3, 0.2, 0xf4f4f2); g.box(7.8, 0.05, 6, 0.2, 3, 0.2, 0xf4f4f2); g.box(7.4, 3, 6, 1.8, 0.2, 1.8, 0xf4f4f2); g.box(7.4, 3.2, 6, 1.6, 1.4, 1.6, 0xd8343f); g.gable(7.4, 4.6, 6, 2, 0.6, 2, 0xf4f4f2, 0xd8343f, 'x', 0.1);
    g.box(-8, 0.05, 7, 0.15, 2.4, 0.15, 0x9aa4a9, FX.METAL); g.box(-7.6, 2.3, 7, 0.9, 0.08, 0.15, 0x9aa4a9, FX.METAL); g.box(0, 0.05, -8.6, 6, 2.6, 1.6, 0xf3efe6); g.box(0, 2.6, -8.6, 6.4, 0.2, 2, 0x2d8fb5);
  },
  pierfood(g, L) {                                         // iskələ restoranı: dirəklər üstündə taxta göyərtə, şüşəli zal, çətirlər
    lot(g, 1, 0xcfc4ad, 0); g.box(0, 0.1, 1.5, 9, 0.3, 7, 0xa8865e); for (const x of [-4, 0, 4]) for (const z of [-1.5, 4.5]) g.cyl(x, -1.6, z, 0.18, 0.18, 1.8, 0x6b4630, 6);
    g.box(0, 0.4, -1.4, 7, 3, 3.8, 0xf6f4ef, FX.TINT); g.box(0, 0.6, 0.52, 6.4, 2.2, 0.05, 0x7fb3c8, FX.GLASS); g.box(0, 3.4, -1.4, 7.6, 0.3, 4.4, 0x2d6f9a); g.box(0, 3.75, 0.7, 4, 0.6, 0.1, 0xf2b233, FX.GLOW);
    for (const x of [-3, 0, 3]) { umbrella(g, x, 3.4, 0xf4f1ea); } for (const x of [-4.4, 4.4]) g.box(x, 0.4, 1.5, 0.08, 1, 7, 0xf1ece0);
  },
  fishport(g, L) {                                         // balıqçı limanı: körpü, qayıqlar, anbar, kiçik mayak
    lot(g, 2, 0xcfc4ad, 0); g.box(-5, 0.05, -5, 8, 4, 6, 0x8fa3ad, FX.TINT); g.gable(-5, 4.05, -5, 8.4, 1.6, 6.4, 0x5c6b70, 0x8fa3ad, 'x'); g.box(-5, 0.05, -1.9, 3.2, 3, 0.15, 0x3a4147);
    g.box(4, 0.2, 2, 2, 0.3, 16, 0xa8865e); for (let z = -5; z <= 9; z += 2.8) g.cyl(5, -1.4, z, 0.14, 0.14, 1.8, 0x6b4630, 6);
    for (const [x, z, c] of [[7, 2, 0x2d6f9a], [7, 6.5, 0xd8343f], [1.2, 5, 0x3fa66b]]) { g.ball(x, -0.1, z, 0.9, 0.5, 2.4, c, 1); g.box(x, 0.35, z - 0.3, 0.8, 0.7, 1, 0xf4f4f2); g.box(x, 0.9, z + 0.8, 0.06, 2.4, 0.06, 0xdddddd); }
    g.cyl(-7.4, 0.05, 6.4, 0.9, 0.7, 6, 0xf4f4f2, 12); g.ring(-7.4, 3, 6.4, 0.85, 0.25, 0xd8343f, 16, 0, false); g.cyl(-7.4, 6, 6.4, 0.75, 0.75, 1, 0xfff1c8, 10, FX.GLOW); g.cone(-7.4, 7, 6.4, 0.85, 0.8, 0xd8343f, 10);
    for (const [x, z] of [[-1, -1], [-2.2, 0.5], [0.4, 0.8]]) g.box(x, 0.05, z, 0.8, 0.6, 0.6, 0x3c5f7a);
  },
  amphitheater(g, L) {                                     // açıq hava səhnəsi: yarımdairəvi pillələr, səhnə, işıq dirəkləri
    lot(g, 2, C.lawn); const q2 = (a, b, c, d, col) => { g.quad(a, b, c, d, col); g.quad(d, c, b, a, col); }; g.flat(0, 0.08, 0, 18, 18, 0xd9d2c3); for (let k = 0; k < 6; k++) { const r = 4 + k * 1.1, n = 20; for (let i = 0; i < n; i++) { const a0 = Math.PI * (0.1 + 0.8 * i / n), a1 = Math.PI * (0.1 + 0.8 * (i + 1) / n); q2([Math.cos(a0) * r, 0.05 + k * 0.45, -Math.sin(a0) * r + 3], [Math.cos(a1) * r, 0.05 + k * 0.45, -Math.sin(a1) * r + 3], [Math.cos(a1) * (r + 1.1), 0.05 + k * 0.45, -Math.sin(a1) * (r + 1.1) + 3], [Math.cos(a0) * (r + 1.1), 0.05 + k * 0.45, -Math.sin(a0) * (r + 1.1) + 3], 0xaaa397); q2([Math.cos(a0) * (r + 1.1), 0.05 + k * 0.45, -Math.sin(a0) * (r + 1.1) + 3], [Math.cos(a1) * (r + 1.1), 0.05 + k * 0.45, -Math.sin(a1) * (r + 1.1) + 3], [Math.cos(a1) * (r + 1.1), 0.5 + k * 0.45, -Math.sin(a1) * (r + 1.1) + 3], [Math.cos(a0) * (r + 1.1), 0.5 + k * 0.45, -Math.sin(a0) * (r + 1.1) + 3], 0x8a8478); } }
    g.box(0, 0.05, 6, 10, 1.1, 4.4, 0x3a3f44); g.box(0, 1.15, 8, 10.4, 5, 0.3, 0x1b1d24); for (const x of [-5.2, 5.2]) { g.box(x, 0.05, 7.8, 0.3, 7, 0.3, 0x3a3f44, FX.METAL); g.box(x, 6.4, 6, 0.3, 0.3, 4, 0x3a3f44, FX.METAL); for (const z of [5, 6.5]) g.box(x, 6.1, z, 0.4, 0.3, 0.4, 0xfff1c8, FX.GLOW); } g.box(0, 6.6, 6, 10.6, 0.3, 4.4, 0x3a3f44, FX.METAL);
  },
  billboard(g, L) {                                        // reklam lövhəsi: iki dirək, işıqlı panel (hər səviyyədə böyüyür)
    lot(g, 1, C.lawn); const w = 6 + L, hh = 5 + L; for (const x of [-w / 3, w / 3]) g.box(x, 0.05, 0, 0.35, hh, 0.35, 0x5a5f63, FX.METAL);
    g.box(0, hh, 0, w + 0.4, 3.2, 0.3, 0x2a2d30, FX.METAL); g.box(0, hh + 0.15, 0.17, w, 2.9, 0.04, 0xffffff, FX.GLOW); for (const [x, c] of [[-w / 3, 0xe2574c], [0, 0xf2b233], [w / 3, 0x2d8fb5]]) g.box(x, hh + 0.9, 0.2, w / 3.4, 1.6, 0.02, c, FX.GLOW); g.box(0, hh + 2.25, 0.2, w * 0.7, 0.3, 0.02, 0x1b1d24);
    g.box(0, hh - 0.15, 0.6, w, 0.08, 0.8, 0x5a5f63, FX.METAL);
  },
  cargoport(g, L) {                                        // yük limanı: konteyner yığınları, iki portal kran, yük gəmisi
    lot(g, 3, 0x9a958c, 0); const CC = [0xd8343f, 0x2d6f9a, 0xf2b233, 0x3fa66b, 0xf4f4f2, 0x9b6bd3];
    for (let i = 0; i < 24; i++) { const x = -12 + (i % 6) * 2.8, z = -10 + ((i / 6) | 0) * 3, s = 1 + ((i * 7) % 3); for (let k = 0; k < s; k++) g.box(x, 0.05 + k * 1.3, z, 2.5, 1.25, 1.2, CC[(i + k) % 6], FX.METAL); }
    for (const x of [-5, 5]) { for (const [a, b] of [[-2, 4], [2, 4], [-2, 9], [2, 9]]) g.box(x + a, 0.05, b, 0.5, 14, 0.5, 0xe0aa3e, FX.METAL); g.box(x, 14, 6.5, 5, 0.8, 16, 0xe0aa3e, FX.METAL); g.box(x, 12.4, 10, 2, 1.6, 2, 0x3a3f44); }
    g.box(0, -1.2, 12.6, 26, 3, 4.6, 0x2a3f5c, FX.METAL); g.box(0, 1.8, 12.6, 26, 0.3, 4.6, 0x8a2a24); g.box(11, 1.8, 12.6, 4, 4, 4, 0xf4f4f2); for (let i = 0; i < 8; i++) g.box(-9 + i * 2.6, 2.1, 12.6, 2.4, 1.2, 3.6, CC[i % 6], FX.METAL);
  },
  cablecar(g, L) {                                         // teleferik stansiyası: şüşəli zal, metal qüllə, yuxarıda ip çarxı
    lot(g, 1, C.lawn); g.flat(0, 0.08, 0, 9, 9, 0xd9d2c3); g.box(0, 0.05, 2.6, 7, 3.2, 3.4, 0xe8e2d6); g.box(0, 0.9, 4.31, 5.4, 1.9, 0.04, 0x9fc4d8, FX.GLASS); g.box(0, 3.25, 2.6, 7.4, 0.25, 3.8, 0x3a3f44, FX.METAL); g.box(0, 3.5, 4.4, 3, 0.6, 0.1, 0xd8343f, FX.PAINT);
    for (const [a, b] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) g.beam(a * 1.4, 0.05, b * 1.4 - 1, a * 0.45, 12.6, b * 0.45, 0.16, 0x6f7678, FX.METAL);
    for (let y = 2; y < 12; y += 2.5) { const w = 1.4 - (y / 12.6) * 0.95; g.box(0, y, -1 + 1 * (y / 12.6), w * 2, 0.1, 0.1, 0x6f7678, FX.METAL); }
    g.box(0, 12.6, 0, 1.6, 0.25, 3.4, 0x3a3f44, FX.METAL); g.ring(0, 13.2, 0, 1.3, 0.1, 0xd8343f, 24, FX.PAINT, false); g.cyl(0, 12.85, 0, 0.18, 0.18, 0.5, 0x3a3f44, 8, FX.METAL); g.box(0, 13.9, 0, 0.3, 0.3, 0.3, 0xff4a3a, FX.GLOW);
  },
  marina(g, L) {                                           // yaxt limanı: körpülər, yaxtalar, klub binası
    lot(g, 2, 0xcfc4ad, 0); g.box(-4, 0.05, -5, 9, 4 + L, 7, 0xf6f4ef); g.box(-4, 4 + L, -5, 10, 0.3, 8, 0x2d6f9a); g.facade(-4, 0.4, -5, 9, 7, 1, 3.4, { gap: 2.2, glass: 0x7fb3c8, ww: 1.8, wh: 2.2 }); flag(g, -8.6, -0.6, 7, 0x2d8fb5); flag(g, 0.2, -0.6, 7, 0xf4623a);
    for (const x of [4, 8]) { g.box(x, 0.2, 2, 1.4, 0.25, 15, 0xa8865e); for (let z = -4; z <= 9; z += 2.6) g.cyl(x + 0.75, -1.4, z, 0.14, 0.14, 1.9, 0x6b4630, 6); }
    for (const [x, z, c] of [[6, 0, 0xffffff], [6, 5.5, 0xf2f0ea], [9.6, 2.5, 0xffffff], [2.4, 6, 0xfff6e6]]) { g.ball(x, -0.2, z, 0.85, 0.6, 2.4, c, 1); g.box(x, 0.35, z, 1.3, 0.3, 3, 0xd9cfbb); g.box(x, 0.65, z - 0.4, 0.9, 0.6, 1.3, c); g.box(x, 0.6, z + 0.2, 0.08, 6 + (x % 3), 0.08, 0xdddddd); g.quad([x, 1.2, z + 0.3], [x, 6.2 + (x % 3), z + 0.25], [x, 1.3, z + 2.2], [x, 1.2, z + 2.2], 0xf8f6f0); }
    g.box(-4, 0.06, 3.4, 9, 0.05, 6, 0xb3a68e); for (const x of [-7, -4, -1]) umbrella(g, x, 4, 0x2d6f9a); g.lamp(-8.6, 8, 3.6); g.lamp(0.4, 8, 3.6);
  },
  fortress(g, L) {                                         // qədim qala: dairəvi bürc, divarlar, mazğallar
    lot(g, 2, 0xb9a988, 0); const st = 0xc9b48c, dk = 0xb39c74;
    for (const [x, z, w, d] of [[0, -8.2, 15, 2], [-8.2, 0, 2, 15], [8.2, 0, 2, 15], [-5, 8.2, 6, 2], [5, 8.2, 6, 2]]) { g.box(x, 0.05, z, w, 5.2, d, st, FX.TINT); for (let i = 0; i < Math.max(w, d) / 1.6; i++) { const u = -Math.max(w, d) / 2 + 0.8 + i * 1.6; g.box(x + (w > d ? u : 0), 5.2, z + (w > d ? 0 : u), w > d ? 0.8 : w, 0.9, w > d ? d : 0.8, st); } }
    for (const [x, z] of [[-8.2, -8.2], [8.2, -8.2], [-8.2, 8.2], [8.2, 8.2]]) { g.cyl(x, 0.05, z, 2, 2.2, 7, dk, 16); for (let i = 0; i < 10; i++) { const a = i * 0.628; g.box(x + Math.cos(a) * 1.85, 7, z + Math.sin(a) * 1.85, 0.7, 0.9, 0.7, dk); } }
    g.cyl(0, 0.05, -1, 4.2, 3.7, 15 + L * 2, st, 26); g.cyl(0, 15 + L * 2, -1, 4.3, 4.3, 0.6, dk, 26); for (let i = 0; i < 14; i++) { const a = i * 0.449; g.box(Math.cos(a) * 3.9, 15.6 + L * 2, -1 + Math.sin(a) * 3.9, 0.9, 1, 0.9, st); } g.box(4.1, 0.05, -1, 2.2, 13 + L * 2, 3, st); for (let k = 0; k < 4; k++) g.win(0, -1, 0, 0, 3 + k * 3.4, 4.25, 0.6, 1.2, 0x7a6448, 0x2a2620);
    g.box(0, 0.05, 8.7, 3, 3.8, 1, 0x5a4028); g.dome(0, 3.6, 8.7, 1.5, 1.4, dk); flag(g, 0, -1, 21 + L * 2, 0x2d8fb5); g.h = 22 + L * 2;
  },
  observatory(g, L) {                                      // rəsədxana: ağ günbəz, teleskop yarığı
    lot(g, 2, 0xcfd3cf, 0); g.box(0, 0.05, -1, 14, 5, 12, 0xf2f0ea); g.facade(0, 0.5, -1, 14, 12, 1, 4, { gap: 2.8 }); g.box(0, 5, -1, 14.4, 0.4, 12.4, 0xd5d1c6); glassDoor(g, 0, 5.05, 3, 2.6);
    g.cyl(0, 5.4, -1, 5.2, 5.2, 2.4, 0xe9e6de, 28); g.dome(0, 7.8, -1, 5.2, 4.6, 0xf6f6f3, FX.METAL, 28); g.box(0, 7.6, 1.2, 1.6, 4.4, 3.6, 0x2a3036, 0); g.beam(0, 9, -1, 0, 12.6, 3.4, 0.7, 0xd8dcdf); g.ring(0, 7.9, -1, 5.25, 0.16, 0xc9a24a, 30, FX.METAL, false);
    if (L > 1) { g.cyl(-5, 5.4, 3, 1.4, 1.4, 1.4, 0xe9e6de, 14); g.dome(-5, 6.8, 3, 1.4, 1.3, 0xf6f6f3, FX.METAL); } if (L > 2) { g.box(5.6, 5.4, 3, 0.3, 4, 0.3, C.metal, FX.METAL); g.dome(5.6, 9.4, 3, 1.8, -0.9, 0xf2f2f2, FX.METAL); }
    for (const x of [-6, 6]) g.tree(x, 7.6, 0.9, 1); g.lamp(-3, 8); g.lamp(3, 8); g.h = 12.4;
  },
  aquapark(g, L) {                                         // aquapark: hovuzlar, burulğan borular
    lot(g, 3, 0xd9d3c2, 0); g.box(0, 0.05, 0, 30, 0.35, 30, 0xece6d6); for (const [x, z, w, d] of [[-6, 4, 14, 10], [7, 8, 8, 8], [8, -6, 9, 7]]) { g.box(x, 0.38, z, w, 0.05, d, 0x3fa7bd, 7); g.box(x, 0.36, z, w + 0.8, 0.1, d + 0.8, 0xf4f2ec); }
    g.box(-8, 0.4, -9, 9, 12 + L, 6, 0xf6f4ef); g.box(-8, 12.4 + L, -9, 9.4, 0.4, 6.4, 0x2d8fb5); for (let k = 0; k < 4; k++) g.box(-12.4, 0.4 + k * 3, -9, 0.6, 0.15, 5, 0xffd45c);
    const slide = (c, y0, turns, r, cx, cz, x1, z1) => { let p = null; const n = 40; for (let i = 0; i <= n; i++) { const t = i / n, a = t * turns * 6.283, q = [cx + Math.cos(a) * r * (1 - t * 0.3) + (x1 - cx) * t * t, y0 * (1 - t) + 0.8, cz + Math.sin(a) * r * (1 - t * 0.3) + (z1 - cz) * t * t]; if (p) g.beam(...p, ...q, 0.75, c); p = q; } };
    slide(0xf4623a, 12 + L, 1.6, 3, -3, -10, -6, 2); slide(0xffd45c, 9 + L, 1.1, 2.4, -12, -2, -9, 5); slide(0x3fa66b, 11 + L, 0.9, 1.6, -4.5, -6, 5, 6);
    for (const [x, z, c] of [[11, 0, 0xe2578f], [3, 12, 0xf2b233], [12, 12, 0x2d8fb5]]) umbrella(g, x, z, c); for (const [x, z] of [[-13, 12], [13, 13], [13, -13], [0, -13]]) g.tree(x, z, 1, 2); g.h = 14 + L;
  },
  library(g, L) {                                          // kitabxana: şüşə fasad, kitab rəfləri
    lot(g, 1, 0xd8d2c4, 0); const h = 4 + L * 1.6; g.box(0, 0.05, -1.4, 8, h, 6, 0xe8e1d0, FX.TINT); g.box(0, h, -1.4, 8.6, 0.4, 6.6, 0x6b4a33);
    g.box(0, 0.6, 1.7, 6, h - 1.2, 0.1, 0x8fb7c4, FX.WIN); for (let i = 0; i < 4; i++) for (let k = 0; k < Math.floor(h - 1.2); k++) g.box(-2.25 + i * 1.5, 0.75 + k, 1.6, 1.3, 0.75, 0.25, [0xa8322a, 0x2d6f93, 0xd9a443, 0x3f7a4c][(i + k) % 4]); for (const x of [-3, -1, 1, 3]) g.box(x, 0.6, 1.76, 0.12, h - 1.2, 0.12, 0x6b4a33);
    g.box(0, 0.05, 3, 4, 0.3, 1.8, 0xcfc8b8); g.tree(-3.6, 3.8, 0.75); g.tree(3.6, 3.8, 0.75); g.box(0, h + 0.4, -1.4, 3.6, 1.2, 0.3, 0xf2e8d5);
  },
  oil(g, L) {                                              // neft buruqları: nasos-mancanaqlar, çənlər
    lot(g, 2, 0x8f8676, 0); const jack = (x, z, s) => { g.box(x, 0.05, z, 3.2 * s, 0.5, 1.2 * s, 0x5a5f63); for (const q of [-0.4, 0.4]) g.beam(x - 0.2 * s, 0.5, z + q * s, x, 3.6 * s, z, 0.18, 0x3b4147); g.spinning(x, 3.6 * s, z, 0.7, 0, () => { g.box(x, 3.4 * s, z, 5 * s, 0.4, 0.5, 0xf2b233); g.box(x + 2.5 * s, 2.6 * s, z, 0.5, 1.6 * s, 0.6, 0x3b4147); g.box(x - 2.4 * s, 3.1 * s, z, 0.9, 0.9, 0.7, 0x3b4147); }); g.cyl(x + 2.5 * s, 0, z, 0.15, 0.15, 1.4, 0x3b4147, 6); g.cyl(x - 1.8 * s, 0.5, z, 0.7 * s, 0.7 * s, 0.4, 0xc14a38, 12); };
    jack(-4.5, -4, 1.35); jack(4.5, -5.5, 1.2); jack(-3, 5, 1.15); if (L > 1) jack(6, 4, 1.25);
    for (const [x, z] of [[7.5, -1], [-8, 0.5]]) { g.cyl(x, 0.05, z, 1.9, 1.9, 4.2, 0xdedbd2, 18); g.cyl(x, 4.25, z, 1.95, 0.4, 0.6, 0xc9c5ba, 18); g.ring(x, 2.2, z, 1.95, 0.08, 0xc14a38, 24, 0, false); }
    g.beam(-8, 1, 0.5, -5, 0.6, -4, 0.25, 0x3b4147); g.beam(7.5, 1, -1, 4, 0.6, -6, 0.25, 0x3b4147); g.box(1, 0.05, 6, 4, 3, 3, 0xd5d1c6); g.box(1, 3, 6, 4.3, 0.2, 3.3, 0x6f7d84); fence(g, 2, 0x8a8f90); g.smoke.push([7.5, 5, -1, 0.6]); g.h = 5;
  },
  novruz(g, L) {                                           // Novruz meydanı: tonqal, səməni, xonça, lövhə
    lot(g, 3, 0xd6cdb9, 0); g.box(0, 0.05, 0, 30, 0.2, 30, 0xe4dccb); for (let i = 0; i < 16; i++) { const a = i * 0.3927; g.flat(Math.cos(a) * 9, 0.26, Math.sin(a) * 9, 1.3, 1.3, 0xc9b38a); }
    g.cyl(0, 0.25, 0, 3.2, 3.3, 0.6, 0x9c9182, 22); for (let i = 0; i < 9; i++) { const a = i * 0.698; g.beam(Math.cos(a) * 1.8, 0.85, Math.sin(a) * 1.8, Math.cos(a + 2.4) * 0.3, 3.2, Math.sin(a + 2.4) * 0.3, 0.25, 0x6b4630); } g.cone(0, 0.8, 0, 1.6, 3.2, 0xff8a2a, 9, FX.GLOW); g.cone(0, 0.8, 0, 0.9, 4.4, 0xffd45c, 7, FX.GLOW); g.smoke.push([0, 5, 0, 1.4]);
    for (const [x, z] of [[-9, -9], [9, -9], [-9, 9], [9, 9]]) { g.cyl(x, 0.25, z, 1.6, 1.2, 0.4, 0xe6dccb, 14); g.cyl(x, 0.65, z, 1.1, 1.1, 0.9, 0x6fae3e, 14, FX.LEAF); g.box(x, 0.65, z, 2.4, 0.25, 0.25, 0xc4283a); }
    for (const x of [-12, -6, 6, 12]) { g.box(x, 0.25, -12.4, 4, 2.6, 2.6, 0xf2e8d5); awning(g, x, 2.6, -11, 4, 1, [0xc4283a, 0x2d8fb5, 0x3fa66b, 0xf2b233][(x + 12) / 6 | 0], 0xfff6e6); }
    for (let i = 0; i < 26; i++) { const t = i / 25, x = -13 + t * 26; g.ball(x, 6 - Math.sin(t * Math.PI) * 1.4, 13, 0.18, 0.18, 0.18, [0xc4283a, 0xf2b233, 0x3fa66b, 0x2d8fb5][i % 4], 0, FX.GLOW); } for (const x of [-13, 13]) g.box(x, 0.25, 13, 0.25, 6.2, 0.25, 0x6b4630); for (const [x, z] of [[-14, 0], [14, 0], [0, 14.2], [0, -14.2]]) g.tree(x, z, 0.9); g.lamp(-5, 6); g.lamp(5, -6); g.h = 6;
  },
  wheel(g, L) {                                            // böyük çarxıfələk: 40 kabin, gecə işıqları
    lot(g, 2, 0xd8c9ab, 0); const R = 17, cy = R + 3, cz = -1; for (const s of [-1, 1]) { g.beam(-6, 0, cz + s * 3.2, 0, cy, cz + s * 1.2, 0.7, 0xf7f4ec); g.beam(6, 0, cz + s * 3.2, 0, cy, cz + s * 1.2, 0.7, 0xf7f4ec); }
    g.spinning(0, cy, cz, 0.06, 0, () => { for (const s of [-1, 1]) { g.ring(0, cy, cz + s * 1.1, R, 0.3, 0xffffff, 48, FX.METAL); g.ring(0, cy, cz + s * 1.1, R - 0.4, 0.12, 0xffd8a8, 48, FX.GLOW); } for (let i = 0; i < 24; i++) { const a = i / 24 * 6.283, x = Math.cos(a) * R, y = cy + Math.sin(a) * R; g.beam(0, cy, cz - 1.1, x, y, cz - 1.1, 0.1, 0xe8ecec); g.beam(0, cy, cz + 1.1, x, y, cz + 1.1, 0.1, 0xe8ecec); g.ball(x, y - 1, cz, 1.05, 1.15, 1.05, [0xffffff, 0x8fd0e6, 0xf2b233][i % 3], 1, FX.WIN); } g.cyl(0, cy - 0.9, cz, 1.6, 1.6, 1.8, 0xc9ccca, 16, FX.METAL); });
    g.box(0, 0.05, 7.5, 10, 3, 4, 0xf6f4ef); g.box(0, 3, 7.5, 10.4, 0.35, 4.4, 0x2d8fb5); g.facade(0, 0.3, 7.5, 10, 4, 1, 2.8, { gap: 2 }); for (const x of [-8, 8]) g.tree(x, 6, 0.9, 2); g.h = cy + R;
  },
  lighthouse(g, L) {                                       // mayak: qırmızı-ağ zolaqlı qüllə, fənər
    lot(g, 1, 0xc9bfa6, 0); g.cyl(0, 0.05, 0, 2.4, 2.6, 0.8, 0xa49a88, 16); for (let i = 0; i < 6; i++) g.cyl(0, 0.85 + i * 2.1, 0, 1.75 - i * 0.12, 1.75 - (i + 1) * 0.12, 2.1, i % 2 ? 0xffffff : 0xc4283a, 18);
    const t = 13.45; g.cyl(0, t, 0, 1.4, 1.4, 0.3, 0x2a3036, 18); g.cyl(0, t + 0.3, 0, 0.9, 0.9, 1.6, 0xffe9a8, 14, FX.GLOW); g.cone(0, t + 1.9, 0, 1.2, 1.1, 0x2a3036, 14); g.ring(0, t + 0.35, 0, 1.35, 0.06, 0x2a3036, 20, 0, false); g.box(2.5, 0.05, 1.8, 2.6, 2.4, 2.4, 0xf4f2ec); g.hip(2.5, 2.45, 1.8, 2.6, 0.9, 2.4, 0xc4283a); g.h = t + 3;
  },
  spaceport(g, L) {                                        // kosmik mərkəz: raket, qüllə, idarəetmə binası
    lot(g, 3, 0xbdbab2, 0); g.box(4, 0.05, -4, 14, 1, 14, 0x8f8c86); g.box(4, 1, -4, 6, 0.3, 6, 0x5a5f63); const x = 4, z = -4;
    // raketin özü city28.js-də çəkilir: buraxılış günü meydançadan qalxır
    g.box(x - 4.6, 1.3, z, 1.6, 26, 1.6, 0xc4283a); for (let k = 0; k < 8; k++) { g.beam(x - 4.6, 1.3 + k * 3.2, z, x - 3, 2.9 + k * 3.2, z, 0.2, 0xc4283a); } g.beam(x - 3.9, 18, z, x - 1.5, 18, z, 0.5, 0x6f7d84);
    g.box(-8, 0.05, 6, 12, 6, 9, 0xf2f0ea); g.facade(-8, 0.4, 6, 12, 9, 2, 2.8, { gap: 2.2, glass: 0x3e6f8a }); g.dome(-8, 6, 6, 3, 2.4, 0xd8dcdf, FX.METAL); g.box(-8, 6, 10.6, 6, 1, 0.3, 0x2d6f9a); for (const [a, b] of [[-12, -10], [-6, -12], [12, 10]]) { g.box(a, 0.05, b, 0.3, 7, 0.3, C.metal, FX.METAL); g.dome(a, 7, b, 2.4, -1.2, 0xf2f2f2, FX.METAL); }
    g.smoke.push([x, 1.5, z + 1.5, 0.8]); g.h = 28;
  },
  ruin(g, L, v) {                                          // xarabalıq: L = ölçü, v = 1 yanğın (his), 0 uçqun
    const s = L * T / 2 - 0.6, burnt = v === 1, c = [burnt ? 0x4a4440 : 0xa89f90, burnt ? 0x2f2b28 : 0x8f877a, burnt ? 0x5c5249 : 0xbcb3a3, 0x6b4630];
    lot(g, L, burnt ? 0x5d574e : 0x9f9786, 0); for (const [x, z, w, d] of [[0, -s + 0.3, s * 2, 0.6], [-s + 0.3, 0, 0.6, s * 2]]) { let u = -s; while (u < s) { const len = 1 + g.rnd() * 2.6, h = 0.6 + g.rnd() * (2.2 + L); g.box(x + (w > d ? u + len / 2 : 0), 0.05, z + (w > d ? 0 : u + len / 2), w > d ? len : w, h, w > d ? d : len, c[(u * 7 | 0) % 3 < 0 ? 0 : (u * 7 | 0) % 3]); u += len + g.rnd() * 0.8; } }
    for (let i = 0; i < 14 * L * L; i++) { const x = (g.rnd() - 0.5) * s * 1.8, z = (g.rnd() - 0.5) * s * 1.8, a = g.rnd() * 3, w = 0.4 + g.rnd() * 1.5; g.box(x, 0.02, z, w, 0.25 + g.rnd() * 0.7, w * (0.4 + g.rnd()), c[i % 3], 0, a); }
    for (let i = 0; i < 4 * L; i++) { const x = (g.rnd() - 0.5) * s * 1.6, z = (g.rnd() - 0.5) * s * 1.6; g.beam(x, 0.2, z, x + (g.rnd() - 0.5) * 3, 0.4 + g.rnd() * 1.6, z + (g.rnd() - 0.5) * 3, 0.16, burnt ? 0x231e1b : c[3]); }
    for (const [x, z] of [[-s, -s], [s, -s], [-s, s], [s, s], [0, s]]) { g.box(x, 0.05, z, 0.12, 1.1, 0.12, 0xd8a03a); } g.beam(-s, 0.95, s, s, 0.95, s, 0.05, 0xe2402c); g.beam(-s, 0.95, -s, -s, 0.95, s, 0.05, 0xe2402c); g.beam(s, 0.95, -s, s, 0.95, s, 0.05, 0xe2402c); g.h = 3 + L;
  },
  cityhall(g, L) {
    lot(g, 3); path(g, 0, 8.5, 8, 12, 0xd8c9ab); path(g, 0, 9, 27, 3, 0xd8c9ab); const h = 9 + L * 1.5; g.box(0, 0.05, -4, 24, h, 11, C.stone); g.box(0, 0.05, -4, 24.4, 1.4, 11.4, 0xc7b591); g.box(0, h, -4, 25, 0.7, 12, 0xf1e7d0); parapet(g, 0, h + 0.7, -4, 24.4, 11.4, 0xf1e7d0, 0.9); g.facade(0, 1.5, -4, 24, 11, 2, 4, { gap: 2.8, ww: 1.5, wh: 2.6, sides: [1, 2, 3] }); for (const s of [-1, 1]) for (let i = 0; i < 3; i++) for (let f = 0; f < 2; f++) g.win(0, -4, 0, s * (5.6 + i * 2.6), 2 + f * 4, 5.5, 1.5, 2.6, 0xf7f1e2);
    g.box(0, 0.05, 2.4, 9, 1, 3, 0xe6dfd0); g.box(0, 0.05, 4.2, 8, 0.5, 1.2, 0xe6dfd0); for (let i = 0; i < 4; i++) g.cyl(-3.3 + i * 2.2, 1, 3, 0.42, 0.36, h - 2, 0xfaf4e4, 12); g.box(0, h - 1, 2.4, 9, 1.4, 2.6, 0xf1e7d0); g.gable(0, h + 0.4, 2, 9, 2.4, 3.6, C.teal, 0xf1e7d0, 'z', 0.3); g.win(0, -4, 0, 0, 1.2, 5.5, 2.2, 3.8, 0xfaf4e4, 0x6b4630);
    g.box(0, h + 0.7, -4, 5.4, 8, 5.4, C.stone); for (const s of [0, 1, 2, 3]) { g.win(0, -4, s, 0, h + 2, 2.7, 1.4, 2.4); } const cy = h + 6.6; for (const [x, z, r] of [[0, -1.25, 0], [0, -6.75, 0], [2.75, -4, 1.5708], [-2.75, -4, 1.5708]]) g.box(x, cy - 1, z, 2, 2, 0.08, 0xfff7df, FX.GLOW, r); g.box(0.02, cy, -1.18, 0.12, 0.8, 0.06, 0x222222); g.box(0.3, cy, -1.18, 0.6, 0.1, 0.06, 0x222222); g.box(0, h + 8.7, -4, 6, 0.5, 6, 0xf1e7d0); g.dome(0, h + 9.2, -4, 2.8, 3.6, 0x3f8f8c); g.cyl(0, h + 12.6, -4, 0.16, 0.08, 4, C.gold, 8, FX.METAL); g.ball(0, h + 13, -4, 0.35, 0.35, 0.35, C.gold, 1, FX.METAL);
    fountain(g, 0, 9, 2.3); for (const x of [-8.5, 8.5]) { flag(g, x, 5.6, 10, x < 0 ? 0x2d8fb5 : 0xf4623a); g.tree(x * 1.4, 11.5, 1, 1); g.tree(x * 0.75, 12.2, 1); g.hedge(x, 11, 6, 0.7); g.bench(x * 0.6, 10.6); g.lamp(x * 0.5, 13.4); } g.tree(-13, 4, 0.9, 1); g.tree(13, 4, 0.9, 1);
  },
};

['workshop','postoffice','boutique','office','hotel','mall'].forEach((base,i)=>{
  M['stage'+i]=(g,L)=>{M[base](g,L,1);const x=[7,4,4,8,8,12][i];flag(g,x,x,5+i,[0x249581,0xe68323,0x4382c2,0xc44029,0xe9bc51,0x1f6776][i])};
});
const VARIANTS = { bankhall:5, boutique:5, salon:5, restaurant:5, wedding:5, dealer:5, townhouse: 4, oldhouse: 3, house: 5, shop: 5, cafe: 3, teahouse: 3, park: 3, villa: 2, apartment: 3, tower: 3, hotel: 2, workshop: 2, office: 2, bizcenter: 2 };
const cache = new Map();

// Yaşayış binasının birinci mərtəbəsində dükan: parusin çardaq, saçaq, işıqlı lövhə, vitrin çərçivəsi
const AWN = [0x2f6b4f, 0x9c2f2f, 0x2f4f7a, 0xc98a2b, 0x6b3f6e];
function shopFront(g, fz, xs, k) {
  xs.forEach((x, i) => {
    const c = AWN[(k + i * 2) % AWN.length];
    g.box(x, 2.82, fz + 0.45, 4.5, 0.09, 0.9, c); g.box(x, 2.68, fz + 0.92, 4.5, 0.26, 0.05, c);
    for (let j = -2; j <= 2; j++) g.box(x + j * 0.9, 2.905, fz + 0.45, 0.42, 0.012, 0.86, 0xf2eee4);
    g.box(x, 3.2, fz + 0.06, 3.4, 0.42, 0.08, 0xfff1d8, FX.GLOW); g.box(x, 3.2, fz + 0.03, 3.6, 0.52, 0.04, 0x2b2f33);
    g.box(x, 0.05, fz + 0.03, 4.3, 0.55, 0.06, 0x3a3f44);
  });
}
// ---------------------------------------------------------------- dam detalları
// Düz damı modelin öz həndəsəsindən tapır, boş yerlərə kondisioner, boru, su çəni, antenna, peyk antennası, günəş paneli düzür.
// Hovuz, ot, işıqlı və pəncərəli səthlər, eləcə də damdakı hündür hissələr toxunulmazdır.
const ROOF_KIT = new Set(['apartment','tower','townhouse','hotel','mall','market','shop','cafe','restaurant','salon','boutique','bankhall','dealer','pharmacy','bakery','postoffice','barber','office','bizcenter','techpark','workshop','factory','school','university','clinic','hospital','police','fire','xidmet','sosial','vergi','court','ministry','stat','cbank','kinder','telecom','fhn','library','twins','parkdeck','taxi']);
const SOLAR_KIT = new Set(['office','bizcenter','techpark','school','university','factory','ministry','stat','cbank','twins']);
function roofKit(g, type, seed) {
  const P = g.p, N = g.n, F = g.f, n = P.length / 9, lv = new Map(), hi = [];
  for (let t = 0; t < n; t++) {
    const o = t * 9; if (N[o + 1] < 0.97 || N[o + 4] < 0.97 || N[o + 7] < 0.97) continue;
    const y = (P[o + 1] + P[o + 4] + P[o + 7]) / 3, ax = P[o], az = P[o + 2], bx = P[o + 3], bz = P[o + 5], cx = P[o + 6], cz = P[o + 8], ar = Math.abs((bx - ax) * (cz - az) - (cx - ax) * (bz - az)) / 2, fx = F[t * 9];
    const tri = [ax, az, bx, bz, cx, cz, y], ok = fx === 0 || fx === 4 || fx === 8 || fx === 10;
    if (ok && y > 6.5 && ar > 0.01) { const k = Math.round(y * 4); const L = lv.get(k) || lv.set(k, { y, area: 0, tris: [] }).get(k); L.area += ar; L.tris.push(tri); } else if (y > 6.5) hi.push(tri);
  }
  const top = [...lv.values()].filter((L) => L.area >= 30).sort((a, b) => b.y - a.y)[0]; if (!top) return;
  const y0 = top.y, inTri = (x, z, q) => { const d1 = (x - q[2]) * (q[1] - q[3]) - (q[0] - q[2]) * (z - q[3]), d2 = (x - q[4]) * (q[3] - q[5]) - (q[2] - q[4]) * (z - q[5]), d3 = (x - q[0]) * (q[5] - q[1]) - (q[4] - q[0]) * (z - q[1]); return !((d1 < 0 || d2 < 0 || d3 < 0) && (d1 > 0 || d2 > 0 || d3 > 0)); };
  const onRoof = (x, z) => top.tris.some((q) => inTri(x, z, q));
  // hündür maneələr: bu səviyyədən yuxarıda olan və ya istifadə olunmayan səthlər (hovuz, ot, işıq)
  const blocks = []; for (const L of lv.values()) if (L.y > y0 + 0.12) for (const q of L.tris) blocks.push(q); for (const q of hi) if (q[6] > y0 - 0.3) blocks.push(q);
  const boxes = blocks.map((q) => [Math.min(q[0], q[2], q[4]) - 0.35, Math.min(q[1], q[3], q[5]) - 0.35, Math.max(q[0], q[2], q[4]) + 0.35, Math.max(q[1], q[3], q[5]) + 0.35]);
  let xs = 1e9, xe = -1e9, zs = 1e9, ze = -1e9; for (const q of top.tris) { xs = Math.min(xs, q[0], q[2], q[4]); xe = Math.max(xe, q[0], q[2], q[4]); zs = Math.min(zs, q[1], q[3], q[5]); ze = Math.max(ze, q[1], q[3], q[5]); }
  const used = [], free = (x, z, w, d) => { const m = 0.55; for (const [a, b] of [[-1, -1], [1, -1], [1, 1], [-1, 1], [0, 0]]) if (!onRoof(x + a * (w / 2 + m), z + b * (d / 2 + m))) return false; const r = [x - w / 2, z - d / 2, x + w / 2, z + d / 2]; for (const b of boxes) if (r[0] < b[2] && r[2] > b[0] && r[1] < b[3] && r[3] > b[1]) return false; for (const b of used) if (r[0] < b[2] + 0.5 && r[2] > b[0] - 0.5 && r[1] < b[3] + 0.5 && r[3] > b[1] + 0.5) return false; used.push(r); return true; };
  const sv = g.seed, so = [g.ox, g.oy, g.oz], ss = g.spin, sc = g.cls; g.seed = 9001 + seed * 131; g.ox = g.oy = g.oz = 0; g.spin = [0, 0, 0, 0];
  const R = () => g.rnd(), spot = (w, d, tries = 14) => { for (let i = 0; i < tries; i++) { const x = xs + (xe - xs) * R(), z = zs + (ze - zs) * R(); if (free(x, z, w, d)) return [x, z]; } return null; };
  const want = Math.min(12, Math.max(2, Math.round(top.area / 26))), M2 = 0x9aa0a5, y = y0 + 0.02;
  if (SOLAR_KIT.has(type) && top.area > 90) { const rows = Math.min(4, Math.floor(top.area / 90)); for (let i = 0; i < rows; i++) { const p = spot(4.6, 1.9, 20); if (!p) break; const [x, z] = p; for (const q of [-1.4, 1.4]) g.box(x + q, y, z, 0.12, 0.45, 0.12, M2, FX.METAL); g.box(x, y + 0.45, z, 4.5, 0.08, 1.8, 0x1d3147, FX.METAL); g.box(x, y + 0.53, z, 4.3, 0.015, 1.65, 0x2b4a6b, FX.GLASS); } }
  for (let i = 0; i < want; i++) {
    const r = R();
    if (r < 0.4) { const p = spot(1.6, 1.3); if (p) g.ac(p[0], y, p[1]); }                                     // kondisioner
    else if (r < 0.55) { const p = spot(0.5, 0.5); if (p) { g.cyl(p[0], y, p[1], 0.16, 0.16, 1.1 + R() * 0.6, M2, 8, FX.METAL); g.cyl(p[0], y + 1.25, p[1], 0.24, 0.24, 0.12, 0x6f7678, 8, FX.METAL); } }   // havalandırma borusu
    else if (r < 0.68) { const p = spot(2.2, 2.2); if (p) { const [x, z] = p; for (const [a, b] of [[-0.7, -0.7], [0.7, -0.7], [0.7, 0.7], [-0.7, 0.7]]) g.box(x + a, y, z + b, 0.12, 1, 0.12, 0x6f7678, FX.METAL); g.cyl(x, y + 1, z, 1, 1, 1.5, 0xe3e1da, 14); g.cyl(x, y + 2.5, z, 1.02, 0.15, 0.25, 0xd2d0c8, 14); } }   // su çəni
    else if (r < 0.8) { const p = spot(0.8, 0.8); if (p) { const [x, z] = p, h = 2.5 + R() * 2.5; g.cyl(x, y, z, 0.05, 0.04, h, 0x55595c, 6, FX.METAL); for (let k = 1; k <= 3; k++) g.box(x, y + h * (0.45 + k * 0.15), z, 1.1 - k * 0.2, 0.04, 0.04, 0x55595c, FX.METAL, R() * 3); } }   // antenna
    else if (r < 0.9) { const p = spot(1.1, 1.1); if (p) { const [x, z] = p; g.cyl(x, y, z, 0.05, 0.05, 0.7, 0x6f7678, 6, FX.METAL); g.ball(x, y + 0.95, z, 0.5, 0.5, 0.12, 0xeeeeea, 1); } }   // peyk antennası
    else { const p = spot(2.6, 1.6); if (p) { g.box(p[0], y, p[1], 2.4, 1.1, 1.4, 0xb9bcbd, FX.METAL); g.box(p[0], y + 1.1, p[1], 2.5, 0.08, 1.5, 0x8d9295, FX.METAL); for (let k = -1; k <= 1; k++) g.box(p[0] + k * 0.7, y + 0.3, p[1] + 0.71, 0.5, 0.5, 0.02, 0x3a3e41); } }   // ventilyasiya qurğusu
  }
  g.greenSpots = []; for (let i = 0; i < 5; i++) { const p = spot(2, 2, 40); if (p) g.greenSpots.push([p[0], y0 + 0.03, p[1]]); }   // yaşıl dam proqramı üçün boş yerlər
  g.seed = sv; [g.ox, g.oy, g.oz] = so; g.spin = ss; g.cls = sc;
}
/** Tikilinin 1 m-lik xanalarla tutduğu yer (0,75 m-dən hündür həndəsə və ağac gövdələri): maşın həyətə yalnız boş yerə girir */
function footprint(g) {
  const P = g.p; let hx = 5; for (let i = 0; i < P.length; i += 3) hx = Math.max(hx, Math.abs(P[i]), Math.abs(P[i + 2])); hx = Math.min(25, Math.ceil(hx / 5) * 5); const n = hx * 2, G = new Uint8Array(n * n);
  const mark = (x0, z0, x1, z1) => { for (let z = Math.max(0, Math.floor(z0 + hx)); z <= Math.min(n - 1, Math.floor(z1 + hx)); z++) for (let x = Math.max(0, Math.floor(x0 + hx)); x <= Math.min(n - 1, Math.floor(x1 + hx)); x++) G[z * n + x] = 1; };
  for (let i = 0; i < P.length; i += 9) { if (Math.max(P[i + 1], P[i + 4], P[i + 7]) < 0.75) continue; mark(Math.min(P[i], P[i + 3], P[i + 6]), Math.min(P[i + 2], P[i + 5], P[i + 8]), Math.max(P[i], P[i + 3], P[i + 6]), Math.max(P[i + 2], P[i + 5], P[i + 8])); }
  for (const [x, , z, sc] of g.plants) { const r = 0.6 * (sc || 1); mark(x - r, z - r, x + r, z + r); }
  const wet = [], F = g.f, NN = g.n;   // hovuz və fəvvarə hovuzlarının mərkəzləri (fəvvarə şousu, ördəklər)
  for (let t = 0; t < P.length / 9; t++) { if (F[t * 9] !== FX.POOL || NN[t * 9 + 1] < 0.9) continue; const o = t * 9, cx = (P[o] + P[o + 3] + P[o + 6]) / 3, cz = (P[o + 2] + P[o + 5] + P[o + 8]) / 3, cy = (P[o + 1] + P[o + 4] + P[o + 7]) / 3, ar = Math.abs((P[o + 3] - P[o]) * (P[o + 8] - P[o + 2]) - (P[o + 6] - P[o]) * (P[o + 5] - P[o + 2])) / 2; let q = wet.find((w) => Math.hypot(w.sx / w.a - cx, w.sz / w.a - cz) < 4); if (!q) wet.push(q = { sx: 0, sz: 0, sy: 0, a: 0 }); q.sx += cx * ar; q.sz += cz * ar; q.sy += cy * ar; q.a += ar; }
  return { h: hx, n, g: G, pools: wet.filter((w) => w.a > 0.5).map((w) => [w.sx / w.a, w.sy / w.a, w.sz / w.a, w.a]) };
}
export const variantOf = (type, id) => { const v = pick28(type, id); return v >= 0 ? v : oldVariant(type, id); };   // V29: binaların bir hissəsi yeni üslubdadır
export const old29 = (type) => OLD29[type]?.length ?? -1;
const oldVariant = (type, id) => (id * 7 + (id >> 3)) % (VARIANTS[type] || 1);

let THEME = null;
/** Xəritənin rəng əvəzləmələri: modellər xəritə dəyişəndə yenidən qurulur */
export function setTheme(t) { THEME = t; }
/** Boş vaxtlarda açıq tikililərin modellərini əvvəlcədən hazırlayır: ilk tikiləndə ekran donmasın */
/** Keşi boşaldır (telefonda: menyu şəkillərindən sonra və xəritə dəyişəndə). Səhnədəki binaların öz nüsxəsi var. */
export const forget = () => cache.clear();
export function prewarm(types, maxLevel = 3) {
  if (LEAN) return;   // V37: bütün variantları yığmaq telefonun yaddaşını doldururdu, model yalnız lazım olanda qurulur
  const q = []; for (const t of types) if (M[t]) for (let l = 1; l <= maxLevel; l++) { for (let v = 0; v < (VARIANTS[t] || 1); v++) q.push([t, l, v]); (BINA[t] || []).forEach((_, i) => q.push([t, l, 100 + i])); }
  const idle = window.requestIdleCallback || ((f) => setTimeout(() => f({ timeRemaining: () => 8 }), 60)), th = THEME;
  const run = (d) => { while (q.length && d.timeRemaining() > 4 && THEME === th) { const [t, l, v] = q.shift(); model(t, l, v); } if (q.length && THEME === th) idle(run); };
  idle(run);
}
export function model(type, level, v = 0) {
  const old = ERA.on && ERA.i < 2, k = `${type}|${level}|${v}|${THEME?.id || ''}${old ? '|e' : ''}`;   // V36: köhnə dövrlərdə həyətlərdə maşın olmur
  if (!cache.has(k)) {
    Geo.swap = THEME?.swap || null; const g = new Geo();
    if(fronts[type] && v){
      const [metal,stone,paving]=[
        [],[0xbd8249,0xffe2bd,0xc4ad94],[0xa8c6cc,0xe4eaf0,0x969fa6],
        [0xe09b6a,0xe7b599,0xc4ada0],[0xeac062,0xc3daca,0x97aa9d]
      ][v];
      Geo.swap={...Geo.swap,[brass]:metal,[C.stone]:stone,[ivory]:stone,[0xcfc8ba]:paving};
    }
    g.seed = 17 + level * 31 + v * 101;
    const cf = g.carFn; if (old) g.carFn = null;
    if (v >= 300) ERA36[type][v - 300](g, level); else if (v >= 200) (OLD29[type])[v - 200](g, level); else if (v >= 100) BINA[type][v - 100](g, level); else M[type](g, level, v);
    if (old) g.carFn = cf;
    if (v < 100 && ROOF_KIT.has(type) && !old) roofKit(g, type, level * 7 + v);
    if(fronts[type] && v)for(const side of [-1,1]){
      const x=side*4.39;
      if(v===1||v===4){
        g.cyl(x,.08,4.31,.37,.45,.58,ink,10);
        for(let j=0;j<(v===4?3:1);j++)g.ball(x,1.11+j*.63,4.31,.48-j*.065,.59,.47,0x326641,0);
      }else{
        g.cyl(x,.07,4.2,.17,.075,2.52,ink,10);
        g.cyl(x,2.39,4.2,.25,.25,.12,brass,12);
        g.ball(x,2.75,4.2,.29,.36,.29,warm,FX.GLOW);
        if(v===3){
          g.box(x,1.37,4.2,.11,.07,1.27,brass);
          for(const s of [-1,1])g.ball(x,1.29,4.2+s*.47,.26,.29,.25,0xc93f56,0);
        }
      }
    }
    const occ = footprint(g); cache.set(k, { geo: g.build(), smoke: g.smoke, plants: g.plants, h: Math.max(3, g.h), occ, green: g.greenSpots || [] }); Geo.swap = null;
  }
  return cache.get(k);
}

// rayon üslubuna görə divar rəngləri
export const STYLE = {
  mixed: [0xf4ead6, 0xe9d7b6, 0xf0f0ea, 0xe8c9a8, 0xdfe5de, 0xf3d9c0, 0xd9c9b0, 0xe6e0d2],
  stone: [0xe6d2a8, 0xdcc494, 0xeddcb8, 0xd3b987],
  modern: [0xffffff, 0xf1f4f4, 0xdfe6e8, 0xe9ecea],
  color: [0xf0a27a, 0x8fc7c4, 0xf2cf72, 0xe58c8c, 0xa5c98f, 0x9db9e0],
  brick: [0xc77a5c, 0xb9694e, 0xd18f6d, 0xa95c45],
};
export const modelTypes = Object.keys(M);
