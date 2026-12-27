// Prosedur həndəsə qurucusu və bütün oyunda paylaşılan PBR material: foto teksturalar, dərinlikli pəncərələr, hava və mövsüm.
import { LEAN } from './eraflag.js';
import * as THREE from 'three';

export const T = 10;                       // bir kafel = 10 m
export const FX = { MATTE: 0, WIN: 1, GLOW: 2, SIGNAL: 3, TINT: 4, LEAF: 5, GRASS: 6, POOL: 7, METAL: 8, ROAD: 9, PAINT: 10, GLASS: 11, LED: 12, SCREEN: 13 };
// səth sinfi → surf.webp qatı
// Bir pikselin riyazi xətası bloom vasitəsilə bütün kadrı qaraltmasın
THREE.ShaderChunk.opaque_fragment += '\n{ float q=gl_FragColor.r+gl_FragColor.g+gl_FragColor.b; if(!(q>=0.&&q<1e4)) gl_FragColor.rgb=vec3(.08); gl_FragColor.rgb=min(gl_FragColor.rgb,vec3(9.)); }';
export const SF = { none: 0, suvaq: 1, panel: 2, kerpic: 3, kiremit: 4, plite: 5, asfalt: 6, dam: 7, ot: 8, torpaq: 9, metal: 10, taxta: 11, das: 12 };
const SET = (...l) => new Set(l);
const PAVE = SET(0xc9c1b2, 0xb5ad9f, 0xcfc7b8, 0xe4ddd0, 0xd8c9ab, 0xcfc8ba, 0xe9e1d0, 0xa9a294), ASPH = SET(0x565b60, 0x4d5257, 0x454a50, 0x8f9296, 0x9b968b), TILE = SET(0xb9583a, 0xa34a33, 0x8c4a3a, 0xc47a45, 0x5c6b70, 0x3f7f7c), BRICK = SET(0xa75f46, 0xc98a62, 0xb5694d, 0xb46a50, 0xc14a38, 0x9c8f7d, 0x8f887c), WOOD = SET(0x98683f, 0x8d6a46, 0x6b4630, 0x5b3a26, 0x7a3b2a, 0x8a6a3a, 0xa36a3a, 0x9a6a3f, 0x8a6a48), STONE = SET(0xe3d3b4, 0xcabfa9, 0xd9c7a3, 0xe6dfd0, 0xf1e7d0, 0xa59c8d, 0xd9d2c4, 0xb9b1a2);
function surface(hex, fx, ny, y) {
  if (fx === 6) return SF.ot; if (fx === 9) return SF.asfalt; if (fx === 8) return SF.metal; if (fx !== 0 && fx !== 4) return 0;
  const up = Math.abs(ny); if (ASPH.has(hex)) return up > 0.7 ? SF.asfalt : SF.panel; if (TILE.has(hex) && up > 0.25 && up < 0.985) return SF.kiremit; if (BRICK.has(hex) && up < 0.5) return SF.kerpic; if (WOOD.has(hex)) return SF.taxta; if (hex === 0x5d8a4a) return SF.ot;
  if (up > 0.7) return PAVE.has(hex) || y < 2.6 ? SF.plite : SF.dam; return STONE.has(hex) ? SF.das : fx === 4 ? SF.suvaq : hex === 0xb8b7b0 || hex === 0xd5d1c6 || hex === 0xe8e8e2 ? SF.panel : SF.suvaq;
}

export const U = {
  uLook: {value:2}, uTime: { value: 0 }, uNight: { value: 0 }, uSnow: { value: 0 }, uWet: { value: 0 }, uMono: { value: 0 },
  uLeaf: { value: new THREE.Color(0x5f9a3c) }, uLeaf2: { value: new THREE.Color(0x5f9a3c) }, uGrass: { value: new THREE.Color(1, 1, 1) },
  uLit: { value: 0.6 }, uSurf: { value: null }, uSurfH: { value: null }, uSurfOn: { value: 0 }, uCloud: { value: 0.3 }, uWind: { value: 1 }, uBloom: { value: 0 },
};

const _c = new THREE.Color();
const _v = new THREE.Vector3();
const cache = new Map();

function prim(key, make) {
  if (!cache.has(key)) {
    const g = make();
    cache.set(key, g.index ? g.toNonIndexed() : g);
  }
  return cache.get(key);
}

export class Geo {
  constructor() {
    this.p = []; this.n = []; this.c = []; this.f = []; this.s = [];
    this.spin = [0, 0, 0, 0]; this.axis = 0; this.smoke = []; this.h = 0;
    this.plants = []; this.cls = 0; this.ox = 0; this.oy = 0; this.oz = 0; this.seed = 1;
  }

  rnd() { this.seed = (this.seed * 16807) % 2147483647; return this.seed / 2147483647; }

  vert(x, y, z, nx, ny, nz, r, g, b, fx, rv) {
    x += this.ox; y += this.oy; z += this.oz;
    this.p.push(x, y, z); this.n.push(nx, ny, nz); this.c.push(r, g, b); this.f.push(fx, rv, this.axis + this.cls * 4); this.s.push(...this.spin);
    if (y > this.h && !this.spin[3]) this.h = y;
  }

  add(geom, color, fx = 0, m = null, rv = null) {
    const P = geom.attributes.position.array, N = geom.attributes.normal.array;
    _c.set(Geo.swap?.[color] ?? color);
    const { r, g, b } = _c, q = rv ?? this.rnd(), hex = typeof color === 'number' ? color : -1;
    const nm = m ? new THREE.Matrix3().getNormalMatrix(m) : null;
    for (let i = 0; i < P.length; i += 3) {
      _v.set(P[i], P[i + 1], P[i + 2]);
      if (m) _v.applyMatrix4(m);
      const { x, y, z } = _v;
      _v.set(N[i], N[i + 1], N[i + 2]);
      if (nm) _v.applyMatrix3(nm).normalize();
      if (i % 9 === 0) this.cls = surface(hex, fx, _v.y, y + this.oy);
      this.vert(x, y, z, _v.x, _v.y, _v.z, r, g, b, fx, q);
    }
    return this;
  }

  quad(a, b, c, d, color, fx = 0, rv = null) {
    const u = new THREE.Vector3().subVectors(new THREE.Vector3(...b), new THREE.Vector3(...a));
    const w = new THREE.Vector3().subVectors(new THREE.Vector3(...d), new THREE.Vector3(...a));
    const n = u.cross(w).normalize();
    _c.set(Geo.swap?.[color] ?? color); this.cls = surface(color, fx, n.y, a[1] + this.oy);
    const q = rv ?? this.rnd();
    for (const t of [a, b, c, a, c, d]) this.vert(t[0], t[1], t[2], n.x, n.y, n.z, _c.r, _c.g, _c.b, fx, q);
    return this;
  }

  /** Alt üzü olmayan qutu. (x,z) mərkəz, y alt səviyyə. */
  box(x, y, z, w, h, d, color, fx = 0, ry = 0) {
    const a = w / 2, b = d / 2, cs = Math.cos(ry), sn = Math.sin(ry);
    const t = (px, py, pz) => [x + px * cs + pz * sn, y + py, z - px * sn + pz * cs];
    const A = t(-a, 0, b), B = t(a, 0, b), C = t(a, 0, -b), D = t(-a, 0, -b), E = t(-a, h, b), F = t(a, h, b), G = t(a, h, -b), H = t(-a, h, -b);
    const rv = this.rnd();
    this.quad(A, B, F, E, color, fx, rv).quad(B, C, G, F, color, fx, rv).quad(C, D, H, G, color, fx, rv).quad(D, A, E, H, color, fx, rv).quad(E, F, G, H, color, fx, rv);
    return this;
  }

  flat(x, y, z, w, d, color, fx = 0) {
    const a = w / 2, b = d / 2;
    return this.quad([x - a, y, z + b], [x + a, y, z + b], [x + a, y, z - b], [x - a, y, z - b], color, fx);
  }

  cyl(x, y, z, r1, r2, h, color, seg = 12, fx = 0) {
    return Math.abs(r1 - r2) < 1e-4 ? this.cyl2(x, y, z, r1, h, color, seg, fx) : this.cone(x, y, z, r1, h, color, seg, fx, r2);
  }

  cone(x, y, z, r, h, color, seg = 8, fx = 0, r2 = 0, ry = 0) {
    const k = (r2 / r).toFixed(3);
    const g = prim(`k${seg}_${k}`, () => { const q = new THREE.CylinderGeometry(+k, 1, 1, seg, 1); q.translate(0, 0.5, 0); return q; });
    return this.add(g, color, fx, new THREE.Matrix4().makeTranslation(x, y, z).multiply(new THREE.Matrix4().makeRotationY(ry)).scale(new THREE.Vector3(r, h, r)));
  }

  ball(x, y, z, rx, ry, rz, color, det = 1, fx = 0) {
    const g = prim(`s${det}`, () => {
      const q = new THREE.IcosahedronGeometry(1, det);
      const P = q.attributes.position, N = q.attributes.normal;
      for (let i = 0; i < P.count; i++) N.setXYZ(i, P.getX(i), P.getY(i), P.getZ(i));
      return q;
    });
    return this.add(g, color, fx, new THREE.Matrix4().makeTranslation(x, y, z).scale(new THREE.Vector3(rx, ry ?? rx, rz ?? rx)));
  }

  dome(x, y, z, r, h, color, fx = 0, seg = 18) {
    const g = prim(`d${seg}`, () => new THREE.SphereGeometry(1, seg, 7, 0, Math.PI * 2, 0, Math.PI / 2));
    return this.add(g, color, fx, new THREE.Matrix4().makeTranslation(x, y, z).scale(new THREE.Vector3(r, h, r)));
  }

  ring(x, y, z, r, tube, color, seg = 28, fx = 0, upright = true, arc = Math.PI * 2) {
    const k = (tube / r).toFixed(3);
    const g = prim(`t${seg}_${k}_${arc.toFixed(2)}`, () => new THREE.TorusGeometry(1, +k, 5, seg, arc));
    const m = new THREE.Matrix4().makeTranslation(x, y, z);
    if (!upright) m.multiply(new THREE.Matrix4().makeRotationX(Math.PI / 2));
    return this.add(g, color, fx, m.scale(new THREE.Vector3(r, r, r)));
  }

  beam(ax, ay, az, bx, by, bz, t, color, fx = 0) {
    const a = new THREE.Vector3(ax, ay, az), b = new THREE.Vector3(bx, by, bz), d = b.clone().sub(a), L = d.length();
    const g = prim('beam', () => { const q = new THREE.BoxGeometry(1, 1, 1); q.translate(0, 0.5, 0); return q; });
    const q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.normalize());
    return this.add(g, color, fx, new THREE.Matrix4().compose(a, q, new THREE.Vector3(t, L, t)));
  }

  /** İki yamaclı dam; axis='x' olduqda bel x boyuncadır. */
  gable(x, y, z, w, h, d, color, wall, axis = 'x', over = 0.45) {
    const hw = w / 2, hd = d / 2, o = over, t = 0.22;
    const P = axis === 'x' ? (u, v, s) => [x + u, y + v, z + s] : (u, v, s) => [x + s, y + v, z - u];
    const L = axis === 'x' ? hw : hd, W = axis === 'x' ? hd : hw, dy = h * o / W;
    this.quad(P(-L - o, -dy, W + o), P(L + o, -dy, W + o), P(L + o, h, 0), P(-L - o, h, 0), color);
    this.quad(P(L + o, -dy, -W - o), P(-L - o, -dy, -W - o), P(-L - o, h, 0), P(L + o, h, 0), color);
    this.quad(P(L + o, -dy - t, W + o), P(-L - o, -dy - t, W + o), P(-L - o, h - t, 0), P(L + o, h - t, 0), 0x6d5a48);
    this.quad(P(-L - o, -dy - t, -W - o), P(L + o, -dy - t, -W - o), P(L + o, h - t, 0), P(-L - o, h - t, 0), 0x6d5a48);
    this.quad(P(-L - o, -dy - t, W + o), P(L + o, -dy - t, W + o), P(L + o, -dy, W + o), P(-L - o, -dy, W + o), 0xf3efe6);
    this.quad(P(L + o, -dy - t, -W - o), P(-L - o, -dy - t, -W - o), P(-L - o, -dy, -W - o), P(L + o, -dy, -W - o), 0xf3efe6);
    for (const s of [1, -1]) {
      const u = s * L, e = s * (L + o);
      const a = P(u, 0, s * W), b = P(u, 0, -s * W), c = P(u, h, 0);
      _c.set(wall); this.cls = SF.suvaq;
      const n = axis === 'x' ? [s, 0, 0] : [0, 0, -s];
      for (const q of [a, b, c]) this.vert(...q, ...n, _c.r, _c.g, _c.b, FX.TINT, 0);
      for (const k of [1, -1]) {
        const A = P(e, -dy - t, k * (W + o)), B = P(e, h - t, 0), C = P(e, h, 0), D = P(e, -dy, k * (W + o));
        s * k > 0 ? this.quad(A, B, C, D, 0xf3efe6) : this.quad(B, A, D, C, 0xf3efe6);
      }
    }
    if (y + h + this.oy > this.h) this.h = y + h + this.oy;
    return this;
  }

  hip(x, y, z, w, h, d, color, over = 0.4) {
    const a = w / 2 + over, b = d / 2 + over, r = Math.max(0, (w - d) / 2);
    const A = [x - a, y, z + b], B = [x + a, y, z + b], C = [x + a, y, z - b], D = [x - a, y, z - b], R = [x + r, y + h, z], L = [x - r, y + h, z];
    this.quad(A, B, R, L, color).quad(C, D, L, R, color).quad(B, C, R, R, color).quad(D, A, L, L, color);
    this._tri(B, C, R, color)._tri(D, A, L, color);
    this.box(x, y - 0.2, z, a * 2, 0.2, b * 2, 0xf3efe6);
    return this;
  }

  _tri(a, b, c, color) {
    const n = new THREE.Vector3(b[0] - a[0], b[1] - a[1], b[2] - a[2]).cross(new THREE.Vector3(c[0] - a[0], c[1] - a[1], c[2] - a[2])).normalize();
    _c.set(color); this.cls = surface(color, 0, n.y, a[1] + this.oy);
    for (const t of [a, b, c]) this.vert(...t, n.x, n.y, n.z, _c.r, _c.g, _c.b, 0, 0.5);
    return this;
  }

  /** Divardakı pəncərə. side: 0=+z 1=+x 2=-z 3=-x ; (u) divar boyunca, v alt, off divarın mərkəzdən məsafəsi */
  win(x, z, side, u, v, off, w, h, frame = 0xf6f3ec, glass = 0x5c8296) {
    const dir = [[1, 0, 0, 1], [0, -1, 1, 0], [-1, 0, 0, -1], [0, 1, -1, 0]][side];
    const P = (a, b, o) => [x + dir[0] * a + dir[2] * (off + o), b, z + dir[1] * a + dir[3] * (off + o)];
    if (frame !== null) this.quad(P(u - w / 2 - 0.14, v - 0.14, 0.04), P(u + w / 2 + 0.14, v - 0.14, 0.04), P(u + w / 2 + 0.14, v + h + 0.14, 0.04), P(u - w / 2 - 0.14, v + h + 0.14, 0.04), frame);
    if (frame !== null) { // pəncərəaltı və yuxarı kölgə: müstəvi yox, real dərinlik
      const a = w / 2 + 0.22; this.quad(P(u - a, v - 0.2, 0.2), P(u + a, v - 0.2, 0.2), P(u + a, v - 0.1, 0.2), P(u - a, v - 0.1, 0.2), frame).quad(P(u - a, v - 0.1, 0.2), P(u + a, v - 0.1, 0.2), P(u + a, v - 0.1, 0), P(u - a, v - 0.1, 0), frame);
      if (w < 2.3) { const m = w > 1 ? [0] : []; for (const q of m) this.quad(P(u + q - 0.035, v, 0.1), P(u + q + 0.035, v, 0.1), P(u + q + 0.035, v + h, 0.1), P(u + q - 0.035, v + h, 0.1), frame); }
    }
    this.quad(P(u - w / 2, v + h - 0.13, 0.085), P(u + w / 2, v + h - 0.13, 0.085), P(u + w / 2, v + h, 0.085), P(u - w / 2, v + h, 0.085), 0x23282b);
    return this.quad(P(u - w / 2, v, 0.07), P(u + w / 2, v, 0.07), P(u + w / 2, v + h, 0.07), P(u - w / 2, v + h, 0.07), glass, FX.WIN);
  }

  /** Dörd üzə mərtəbə-mərtəbə pəncərə düzür. */
  facade(x, y, z, w, d, floors, fh, o = {}) {
    const { ww = 1.3, wh = 1.6, gap = 2.6, sill = 0.9, frame = 0xf6f3ec, glass = 0x5c8296, sides = [0, 1, 2, 3], skip = 0, balcony = null, bal = 0xe9e2d4 } = o;
    if (floors - skip > 1 && sides.length > 2) { // mərtəbə kəmərləri, kondisionerlər, su boruları
      for (let f = skip + 1; f < floors; f++) this.box(x, y + f * fh - 0.1, z, w + 0.16, 0.16, d + 0.16, 0xcfcac0);
      for (const s of sides) { const len = s % 2 ? d : w, off = (s % 2 ? w : d) / 2, n = Math.max(1, Math.floor((len - 0.8) / gap)), D = [[1, 0, 0, 1], [0, -1, 1, 0], [-1, 0, 0, -1], [0, 1, -1, 0]][s], at = (u, o) => [x + D[0] * u + D[2] * o, z + D[1] * u + D[3] * o];
        { const [a, b] = at(len / 2 - 0.25, off + 0.07); this.box(a, y + skip * fh, b, 0.12, (floors - skip) * fh, 0.12, 0xa9a59b); }
        if (frame !== null) for (let f = skip; f < floors; f++) for (let i = 0; i < n - 1; i++) if (this.rnd() < 0.16 && !(balcony && (balcony(s, f, i, n) || balcony(s, f, i + 1, n)))) { const u = (i - n / 2 + 1) * (len / n), [a, b] = at(u, off + 0.24), t = s % 2; if (len / n - ww > 1) { this.box(a, y + f * fh + sill - 0.1, b, t ? 0.36 : 0.82, 0.56, t ? 0.82 : 0.36, 0xe3e3df); const [p, q] = at(u - 0.1, off + 0.43); this.box(p, y + f * fh + sill - 0.02, q, t ? 0.02 : 0.44, 0.42, t ? 0.44 : 0.02, 0x4a4e50); } }
      }
    }
    for (const s of sides) {
      const len = s % 2 ? d : w, off = (s % 2 ? w : d) / 2, n = Math.max(1, Math.floor((len - 0.8) / gap));
      for (let f = skip; f < floors; f++) {
        for (let i = 0; i < n; i++) {
          const u = (i - (n - 1) / 2) * (len / n), v = y + f * fh + sill;
          this.win(x, z, s, u, v, off, ww, wh, frame, glass);
          if (balcony && balcony(s, f, i, n)) this.balcony(x, z, s, u, v - sill + 0.05, off, Math.min(len / n - 0.3, ww + 1.1), bal);
        }
      }
    }
    return this;
  }

  balcony(x, z, side, u, v, off, w, color) {
    const dir = [[1, 0, 0, 1], [0, -1, 1, 0], [-1, 0, 0, -1], [0, 1, -1, 0]][side], o = off + 0.55;
    const cx = x + dir[0] * u + dir[2] * o, cz = z + dir[1] * u + dir[3] * o, s = side % 2;
    this.box(cx, v, cz, s ? 1.1 : w, 0.16, s ? w : 1.1, 0xd9d2c4);
    const ex = x + dir[0] * u + dir[2] * (off + 1.06), ez = z + dir[1] * u + dir[3] * (off + 1.06), gl = color !== 0xd9a441 && color !== 0xe9e2d4, c = gl ? 0x9fb4b8 : 0xffffff, fx = gl ? FX.METAL : FX.TINT;
    this.box(ex, v + 0.14, ez, s ? 0.06 : w, 0.86, s ? w : 0.06, c, fx); for (const k of [-1, 1]) { const px = x + dir[0] * (u + k * (w / 2 - 0.03)) + dir[2] * o, pz = z + dir[1] * (u + k * (w / 2 - 0.03)) + dir[3] * o; this.box(px, v + 0.14, pz, s ? 1.04 : 0.06, 0.86, s ? 0.06 : 1.04, c, fx); }
    return this.box(ex, v + 1.0, ez, s ? 0.11 : w + 0.06, 0.06, s ? w + 0.06 : 0.11, gl ? 0x9aa1a5 : 0xd9d4c8, gl ? FX.METAL : 0);
  }

  /** Ağac və kollar həndəsəyə yığılmır: mövqeyi qeyd olunur, meşə modulu real modellə əkir. */
  tree(x, z, s = 1, kind = 0) { this.plants.push([x + this.ox, this.oy + 0.05, z + this.oz, s, kind === 1 ? 'cypress' : kind === 2 ? 'palm' : 'leaf']); if (this.oy + 4 * s > this.h) this.h = this.oy + 4 * s; return this; }
  bush(x, z, s = 1) { this.plants.push([x + this.ox, this.oy + 0.02, z + this.oz, s, 'bush']); return this; }

  hedge(x, z, w, d, h = 0.8) { return this.box(x, 0.05, z, w, h, d, 0x5d8a4a); }

  lamp(x, z, h = 4.2) {
    this.box(x, 0, z, 0.14, h, 0.14, 0x3a4147, FX.METAL);
    return this.ball(x, h + 0.18, z, 0.26, 0.26, 0.26, 0xffdf9e, 0, FX.GLOW);
  }

  car(x, z, ry, color, y = 0.06) { return this.carFn ? this.carFn(this, x, z, ry, color, y) : this; }

  bench(x, z, ry = 0) { this.box(x, 0.35, z, 1.8, 0.1, 0.55, 0x9a6a3f, 0, ry); return this.box(x, 0.05, z, 1.4, 0.3, 0.3, 0x3c4347, 0, ry); }

  ac(x, y, z) { this.box(x, y, z, 1.5, 0.9, 1.2, 0xc9ccca, FX.METAL); return this.cyl2(x, y + 0.9, z, 0.45, 0.1, 0x6f7678); }

  cyl2(x, y, z, r, h, color, seg = 12, fx = 0) {
    const g = prim(`y${seg}`, () => { const q = new THREE.CylinderGeometry(1, 1, 1, seg, 1); q.translate(0, 0.5, 0); return q; });
    return this.add(g, color, fx, new THREE.Matrix4().makeTranslation(x, y, z).scale(new THREE.Vector3(r, h, r)));
  }

  /** axis: 0 = z ətrafında, 1 = y ətrafında, 2 = əza (x ətrafında yellənmə) */
  spinning(px, py, pz, speed, axis, fn) {
    this.spin = [px + this.ox, py + this.oy, pz + this.oz, speed]; this.axis = axis;
    fn();
    this.spin = [0, 0, 0, 0]; this.axis = 0;
    return this;
  }

  build() {
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(this.p, 3));
    g.setAttribute('normal', new THREE.Float32BufferAttribute(this.n, 3));
    g.setAttribute('color', new THREE.Float32BufferAttribute(this.c, 3));
    g.setAttribute('aFx', new THREE.Float32BufferAttribute(this.f, 3));
    g.setAttribute('aSpin', this.s.some((v) => v) ? new THREE.Float32BufferAttribute(this.s, 4) : new THREE.BufferAttribute(new Int8Array(this.s.length), 4));   // fırlanan hissə yoxdursa, 4 dəfə yüngül
    g.computeBoundingSphere();
    return g;
  }
}
const NOISE = `
float hash12(vec2 p){ vec3 p3=fract(vec3(p.xyx)*.1031); p3+=dot(p3,p3.yzx+33.33); return fract((p3.x+p3.y)*p3.z); }
float vnoise(vec2 p){ vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f); return mix(mix(hash12(i),hash12(i+vec2(1,0)),f.x),mix(hash12(i+vec2(0,1)),hash12(i+vec2(1,1)),f.x),f.y); }
float fbm2(vec2 p){ return vnoise(p)*.55+vnoise(p*2.1+7.)*.3+vnoise(p*4.3+13.)*.15; }
`;

const VERT_HEAD = `
attribute vec3 aFx; attribute vec4 aSpin;
#ifdef USE_INSTANCING
attribute vec3 iTint; attribute vec3 iData;
#endif
uniform float uTime; uniform float uWind;
varying vec3 vFx; varying vec3 vW; varying vec3 vWN; varying vec3 vData;
mat2 rot2(float a){ float c=cos(a),s=sin(a); return mat2(c,s,-s,c); }
vec3 spinIt(vec3 p, float w){
  if(aSpin.w==0.) return p;
  vec3 q=p-aSpin.xyz*w;
  float seed=0.;
  #ifdef USE_INSTANCING
  seed=iData.x;
  #endif
  float ax=mod(aFx.z,4.);
  if(ax<.5) q.xy=rot2(uTime*aSpin.w+seed*6.28)*q.xy;
  else if(ax<1.5) q.xz=rot2(uTime*aSpin.w)*q.xz;
  else { float k=1.;
  #ifdef USE_INSTANCING
  k=iData.y;
  #endif
  q.yz=rot2(sin(uTime*9.+seed*40.)*aSpin.w*k)*q.yz; }
  return q+aSpin.xyz*w;
}
`;

function patchVertex(s) {
  s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\n' + VERT_HEAD)
    .replace('#include <begin_vertex>', `vec3 transformed = spinIt(position, 1.);
      #ifdef USE_INSTANCING
      if(iData.y<-.01&&aSpin.w==0.) transformed.y=min(transformed.y,-iData.y);   // V29: tikilən bina mərtəbə-mərtəbə qalxır
      #endif
      if(aFx.x>4.5&&aFx.x<5.5){ float sw=sin(uTime*1.7+position.x*.6+position.z*.4)*.05*uWind*max(0.,position.y-1.5); transformed.x+=sw; transformed.z+=sw*.6; }`);
}

export function makeMaterial(opts = {}, extra = {}) {
  const m = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.86, metalness: 0, ...opts });
  m.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, U, extra.uniforms || {});
    patchVertex(s);
    s.vertexShader = s.vertexShader
      .replace('#include <beginnormal_vertex>', `#include <beginnormal_vertex>\nobjectNormal = spinIt(objectNormal, 0.);`)
      .replace('#include <color_vertex>', `#include <color_vertex>
        vFx=aFx; vData=vec3(0.5,0.,1.);
        #ifdef USE_INSTANCING
        vData=iData; if((aFx.x>3.5&&aFx.x<4.5)||(aFx.x>9.5&&aFx.x<10.5)) vColor.rgb*=iTint;
        #endif`)
      .replace('#include <worldpos_vertex>', `#include <worldpos_vertex>
        vec4 wq=vec4(transformed,1.); vec3 wn=objectNormal;
        #ifdef USE_INSTANCING
        wq=instanceMatrix*wq; wn=mat3(instanceMatrix)*wn;
        #endif
        vW=(modelMatrix*wq).xyz; vWN=normalize(mat3(modelMatrix)*wn);`);
    s.fragmentShader = s.fragmentShader
      .replace('#include <common>', `#include <common>
        uniform float uLook,uTime,uNight,uSnow,uWet,uMono,uLit,uCloud,uBloom; uniform vec3 uLeaf,uLeaf2,uGrass; uniform highp sampler2DArray uSurf,uSurfH; uniform float uSurfOn; float gH=0.,gBs=0.;
        varying vec3 vFx; varying vec3 vW; varying vec3 vWN; varying vec3 vData; ${extra.head || ''} ${NOISE}`)
      .replace('#include <color_fragment>', `#include <color_fragment>
        float fx=vFx.x; float isWin=step(.5,fx)*step(fx,1.5); vec3 glow=vec3(0.); float winF=0.,winM=0.;
        float mottle=vnoise(vW.xz*.9+vW.y*.7); float cls=floor(vFx.z*.25+.01); vec3 N0=normalize(vWN); float dist=length(vViewPosition); vec3 wT=normalize(vec3(N0.z,0.,-N0.x)+vec3(1e-5,0.,0.));
        if(isWin<.5&&fx<1.5||(fx>3.5&&fx<4.5)){ float lg=dot(diffuseColor.rgb,vec3(.2126,.7152,.0722)); diffuseColor.rgb=mix(vec3(lg),diffuseColor.rgb,.91)*.95; }
        if(cls>.5&&uSurfOn>.5){
          float sc=cls<1.5?5.5:cls<2.5?6.:cls<3.5?1.2:cls<4.5?3.2:cls<5.5?3.2:cls<6.5?5.:cls<7.5?2.6:cls<8.5?4.5:cls<9.5?3.:cls<10.5?4.:cls<11.5?2.:3.2;
          vec2 uvs=abs(N0.y)>.985||cls>7.5&&cls<9.5?vW.xz:vec2(dot(vW,wT),dot(vW,cross(N0,wT))); if(abs(N0.y)<.35) uvs.y=vW.y; uvs/=sc;
          vec4 q1=texture(uSurf,vec3(uvs,cls-1.)); gH=texture(uSurfH,vec3(uvs,cls-1.)).r; float l0=dot(diffuseColor.rgb,vec3(.2126,.7152,.0722)); vec3 ch=diffuseColor.rgb/max(l0,.03);
          if(cls>7.5&&cls<8.5){ vec3 t2=texture(uSurf,vec3(vW.zx/17.+.37,cls-1.)).rgb; float mc=fbm2(vW.xz*.017),m2=fbm2(vW.xz*.11+7.); vec3 tx=mix(q1.rgb,t2,.3+.4*smoothstep(30.,220.,dist)); vec3 dt=texture(uSurf,vec3(vW.xz/3.3,8.)).rgb; float bare=smoothstep(.62,.8,fbm2(vW.xz*.05+9.)*.8+m2*.2); tx=tx*mix(vec3(.50,.64,.50),vec3(.86,.80,.62),smoothstep(.25,.75,mc*.7+m2*.3)); tx=mix(tx,dt*vec3(.62,.60,.50),bare*.45); diffuseColor.rgb=tx*(uGrass/max(.05,dot(uGrass,vec3(.333))))*1.05;
#ifdef TERR
            diffuseColor.rgb*=clamp(vColor.rgb/uTerrRef,0.,2.6); float sd=smoothstep(.3,.75,vFx.y+(m2-.5)*.5); vec3 s1=texture(uSurf,vec3(vW.xz/2.6,8.)).rgb; float sl=dot(s1,vec3(.333)); diffuseColor.rgb=mix(diffuseColor.rgb,uSand*(.72+sl*1.05)*(1.-.45*smoothstep(-.2,-1.5,vW.y)),sd);
            float rk=smoothstep(30.,110.,vW.y+m2*40.); diffuseColor.rgb=mix(diffuseColor.rgb,uRock*(.6+sl*1.6),rk*.7);
            float snw=smoothstep(uSnowLine*.82,uSnowLine*1.08,vW.y+(m2-.5)*70.)*smoothstep(.25,.7,vWN.y); diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.86,.89,.93)*(.82+sl*.35),snw);
#endif
          }
          else if(cls>8.5&&cls<9.5) diffuseColor.rgb=q1.rgb*vec3(.8,.82,.8);
          else if(cls>2.5&&cls<3.5) diffuseColor.rgb=mix(vec3(dot(q1.rgb,vec3(.333))),q1.rgb,.62)*mix(vec3(1.),ch,.15)*(.45+l0*1.5);
          else if(cls>3.5&&cls<4.5) diffuseColor.rgb=mix(vec3(dot(q1.rgb,vec3(.333))),q1.rgb,.66)*mix(vec3(1.),ch,.12)*(.5+l0*1.4)*(.8+.4*vnoise(vW.xz*.35));
          else if(cls>10.5&&cls<11.5) diffuseColor.rgb=mix(q1.rgb*vec3(1.1,.9,.75),ch*.22,.35)*(.5+l0*1.6);
          else if(cls>5.5&&cls<6.5){ float patchy=smoothstep(.45,.75,fbm2(vW.xz*.045+3.)); vec3 tx=mix(vec3(1.),q1.rgb*5.3,.75); if(l0<.25) diffuseColor.rgb=vec3(.125,.122,.118)*(.84+.4*patchy)*tx; else diffuseColor.rgb=mix(diffuseColor.rgb*.82,vec3(.16),smoothstep(.5,.8,q1.g*1.6+vnoise(vW.xz*3.)*.5))*mix(vec3(1.),tx,.5); }
          else if(cls>6.5&&cls<7.5) diffuseColor.rgb=mix(q1.rgb*1.35,diffuseColor.rgb*.8,.35)*(.8+.35*vnoise(vW.xz*.2));
          else if(cls>4.5&&cls<5.5) diffuseColor.rgb*=mix(vec3(1.),q1.rgb*5.2,.8)*vec3(.96,.93,.9)*(.78+.3*fbm2(vW.xz*.09));
          else diffuseColor.rgb*=mix(vec3(1.),q1.rgb*(cls<1.5?4.85:cls>11.5?5.:4.5),cls<1.5?.38:cls<2.5?.7:cls>11.5?.85:.6);
          gBs=(cls<1.5?.010:cls<2.5?.014:cls<3.5?.016:cls<4.5?.085:cls<5.5?.012:cls<6.5?.006:cls<7.5?.02:cls<9.5?.035:cls<10.5?.02:cls<11.5?.004:.02)*(1.-smoothstep(60.,220.,dist));
          if(abs(N0.y)<.4){ float bh=fract(vData.x*13.37), bw=fract(vData.x*7.91); float run=vnoise(vec2(dot(vW,wT)*1.7,vW.y*.09)); float stain=smoothstep(.55,.95,run)*(.05+.13*bw)+smoothstep(1.6,0.,vW.y)*.16*(.5+.6*vnoise(vec2(dot(vW,wT)*.8,vW.y*1.4))); float streak=smoothstep(.62,.9,vnoise(vec2(dot(vW,wT)*3.1,vW.y*.035+bh*9.)))*smoothstep(0.,6.,vW.y)*.07*bw; diffuseColor.rgb*=(1.-stain-streak)*(.93+.14*bh)*mix(vec3(1.),vec3(1.03,1.,.95),step(.5,bh)); }
        } else if(isWin<.5) diffuseColor.rgb*=.95+.1*mottle;
        if(fx>4.5&&fx<5.5){ vec3 lf=mix(uLeaf,uLeaf2,fract(vData.x*7.+vFx.y*.5)); diffuseColor.rgb*=lf*(.8+.4*smoothstep(0.,6.,vW.y))*(.85+.3*mottle); if(uBloom>.01){ float bh=fract(sin(dot(floor(vW.xz/2.5),vec2(12.9898,78.233)))*43758.5); vec3 bc=mix(vec3(1.,.74,.84),vec3(1.,.96,.97),step(.5,fract(bh*7.3))); diffuseColor.rgb=mix(diffuseColor.rgb,bc*(.75+.3*mottle),uBloom*step(.5,bh)*.85*(1.-uSnow)); } }
        if(fx>5.5&&fx<6.5&&uSurfOn<.5) diffuseColor.rgb*=uGrass;
        if(fx>6.5&&fx<7.5){ float w=sin(vW.x*2.3+uTime*1.6)*sin(vW.z*2.1-uTime*1.3); diffuseColor.rgb+=w*.05; glow+=diffuseColor.rgb*uNight*.35; }
        if(isWin>.5){
          float h=fract(vFx.y*91.7+vData.x*57.3); h=fract(h+floor(uTime*.018+h*23.)*.618);   // V29: pəncərələr bir-bir yanıb-sönür
          float on=step(h,uLit)*vData.z; vec3 warm=mix(vec3(1.,.57,.24),vec3(.86,.92,1.),step(.78,fract(h*31.)));
          vec2 wp=vec2(dot(vW,wT),vW.y); vec3 V=normalize(vW-cameraPosition); float wall=step(abs(N0.y),.5); vec3 rd=vec3(dot(V,wT),V.y,max(.06,-dot(V,N0))); vec2 cs=vec2(3.6,3.05); vec2 cell=floor(wp/cs),cp=wp-cell*cs; float hr=hash12(cell+floor(vData.x*97.)), hk=hash12(cell*1.7+5.+floor(vData.x*53.));
          vec3 ro=vec3(cp,0.),inv=1./(rd+(1.-abs(sign(rd)))*1e-4+sign(rd)*1e-4); vec3 bx=vec3(cs,3.4+hr*1.6); vec3 tb=(step(0.,rd)*bx-ro)*inv; float tm=min(min(tb.x,tb.y),tb.z); vec3 hp=ro+rd*tm; vec3 rc=mix(vec3(.62,.57,.5),mix(vec3(.5,.55,.6),vec3(.66,.5,.4),hk),.6); float sh=1.-.62*hp.z/bx.z; vec3 room;
          if(tm==tb.y) room=rd.y>0.?vec3(.8)*sh:mix(vec3(.3,.22,.15),vec3(.35),hk)*sh*.8; else if(tm==tb.z){ room=rc*sh; float pic=step(.25,hp.x/cs.x)*step(hp.x/cs.x,.6)*step(1.2,hp.y)*step(hp.y,2.)*step(.5,hr); room*=1.-.45*pic; float sofa=step(hp.y,.85)*step(.15,hp.x/cs.x)*step(hp.x/cs.x,.8); room=mix(room,vec3(.2,.19,.2)*sh,sofa*.8); } else room=rc*.85*sh;
          float cu=step(.42,hk)*step(wp.x-cell.x*cs.x,cs.x*(.16+.5*fract(hr*7.)))+step(.86,hr); vec3 cloth=mix(vec3(.72,.7,.66),rc,.3)*(.72+.28*sin(wp.x*26.+sin(wp.y*2.)*.6)); room=mix(room,cloth,clamp(cu,0.,1.)*.9); room=mix(vec3(.18),room,wall);
          float day=1.-uNight; winF=pow(1.-clamp(-dot(V,N0),0.,1.),3.); glow+=room*(day*.072+on*uNight*1.25*(.6+.6*fract(h*13.))*warm)*(1.-winF*.75); float lod=1.-smoothstep(120.,420.,dist); float mu=1.-smoothstep(.035,.05,abs(fract(wp.x/1.2+.5)-.5)*1.2); mu=max(mu,1.-smoothstep(.03,.045,abs(fract(wp.y/3.05+.18)-.5)*3.05)*1.); winM=mu*lod*.0;
          diffuseColor.rgb=mix(vec3(.155,.295,.39),diffuseColor.rgb,.56)*(.8+.35*vnoise(vW.xz*.05+vW.y*.09));
        }
        if(fx>1.5&&fx<2.5) glow+=diffuseColor.rgb*uNight*2.35; diffuseColor.rgb*=.8;
        if(fx>2.5&&fx<3.5){ float ph=step(.5,fract(uTime*.09+floor(vW.x/10.)*.37+floor(vW.z/10.)*.21)); float g=step(vFx.y,.5); float o=mix(1.-ph,ph,g); glow+=mix(vec3(1.5,.12,.06),vec3(.1,1.3,.4),vFx.y<.25||(vFx.y>.5&&vFx.y<.75)?1.:0.)*o*(.6+uNight); }
        if(fx>11.5){   // V29: axan fasad işığı və media ekranı
          float sp=vData.x*6.283; float pk=mod(floor(uTime/16.+vData.x*4.),4.); vec3 pa=pk<.5?vec3(.1,.75,1.):pk<1.5?vec3(1.,.55,.16):pk<2.5?vec3(.75,.25,1.):vec3(.15,1.,.62), pb=pk<.5?vec3(.2,.25,1.):pk<1.5?vec3(1.,.16,.3):pk<2.5?vec3(.1,.8,.95):vec3(.1,.45,1.);
          if(fx<12.5){ float w=.5+.5*sin(vW.y*.13-uTime*1.4+sp); glow+=mix(pa,pb,w)*(.35+.65*w)*(uNight*2.1+.04); diffuseColor.rgb=vec3(.62); }
          else { vec2 p=vec2(dot(vW,wT),vW.y); float a1=sin(p.x*.42+sin(p.y*.31+uTime*.5)*1.6+uTime*.35), a2=sin(p.y*.55-uTime*.6+sin(p.x*.27-uTime*.3)*2.); vec3 sc=mix(pa,pb,.5+.5*a1)*(.16+.84*smoothstep(-.2,.9,a2)); sc=mix(sc,vec3(1.),smoothstep(.9,1.,sin(p.y*1.1+a1*2.-uTime*.9))*.28); float dt2=smoothstep(.5,.2,length(fract(p*5.)-.5)); sc*=mix(1.,.45+1.1*dt2,1.-smoothstep(25.,90.,dist)); glow+=sc*(.5+uNight*.6); diffuseColor.rgb=vec3(.03); }
        }
        if(vData.y<-.01){ float cy=-vData.y; float nr=smoothstep(cy-7.5,cy-3.5,vW.y); diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.30,.29,.275)*(.8+.35*mottle),nr); glow*=1.-nr; if(nr>.5) isWin=0.; }   // hələ üzlənməmiş beton mərtəbələr
        ${extra.color || ''}
        float up=smoothstep(.35,.75,vWN.y);
        float sn=up*smoothstep(1.-uSnow*1.25,1.15-uSnow*.9,vnoise(vW.xz*.35)*.6+.4*vnoise(vW.xz*1.7))*step(.01,uSnow);
        if(fx>6.5&&fx<7.5) sn*=.2; if(fx>8.5) sn*=.14; if(cls>5.5&&cls<6.5) sn*=.3+.35*smoothstep(.55,.8,vnoise(vW.xz*.6));   // təmizlənmiş yollar: qar ancaq kənarlarda
        if(cls>4.5&&cls<5.5&&N0.y>.95){
          vec2 edge=abs(fract(vW.xz*1.2)-.5);
          float joint=smoothstep(.474,.498,max(edge.x,edge.y));
          diffuseColor.rgb*=1.-.21*joint*(1.-smoothstep(18.,68.,dist));
        }
        if(isWin<.5){ float sv=vnoise(vW.xz*.9)*.6+vnoise(vW.xz*4.1)*.4; vec3 snowC=mix(vec3(.64,.69,.77),vec3(.84,.87,.91),sv)*(1.-.16*smoothstep(.55,1.,vnoise(vW.xz*.12+7.))-.1*smoothstep(.4,.9,vnoise(vW.xz*.035+3.))); diffuseColor.rgb=mix(diffuseColor.rgb,snowC,sn); }   // qar: hamar ağ yox, dalğalı, bir az mavi kölgəli
        float cs=smoothstep(.42,.7,fbm2(vW.xz*.0042+uTime*.006))*uCloud; diffuseColor.rgb*=1.-cs*.42;
        diffuseColor.rgb*=1.-uWet*.3*up; diffuseColor.rgb=mix(diffuseColor.rgb,diffuseColor.rgb*vec3(.82,.95,.88),uWet*up*.7);   // yaş torpaq: tündləşir, bir az yaşıllaşır
        if(fx>8.5&&fx<9.5&&up>.85&&uWet>.03){
          float puddle=smoothstep(.37,.66,vnoise(vW.xz*.42)+.09*mottle);
          float grazing=pow(1.-abs(normalize(vViewPosition).y),3.);
          glow+=mix(vec3(.115,.19,.25),vec3(.068,.06,.052),uNight)*puddle*grazing*uWet*1.65;
        }
        if(uLook>1.5){
          float facing=clamp(dot(N0,normalize(cameraPosition-vW)),0.,1.);
          float fres=pow(1.-facing,3.);
          if(isWin>.5)glow+=vec3(.15,.23,.34)*fres*(1.-uNight);
          if(fx>8.5&&fx<9.5&&up>.7){
            float speck=vnoise(vW.xz*83.);
            diffuseColor.rgb*=.86+.22*speck;
            glow+=vec3(.055,.064,.09)*fres*(.38+uWet);
          }
          diffuseColor.rgb*=mix(vec3(.92,.95,1.07),vec3(1.06,1.,.91),.4+.6*up);
        }else if(uLook>.5){
          diffuseColor.rgb=mix(diffuseColor.rgb,sqrt(max(diffuseColor.rgb,vec3(0.))),.24);
        }
        if(uMono>0.){ float l=dot(diffuseColor.rgb,vec3(.3,.59,.11)); diffuseColor.rgb=mix(diffuseColor.rgb,vec3(l*.55+.36),uMono*.9); glow*=1.-uMono*.7; }`)
      .replace('#include <roughnessmap_fragment>', `#include <roughnessmap_fragment>
        if(isWin>.5) roughnessFactor=.06+.05*vnoise(vW.xz*.4+vW.y); if(cls>.5&&isWin<.5) roughnessFactor=cls>9.5&&cls<10.5?.42:cls>5.5&&cls<6.5?.82+.12*gH:.96-.18*gH; if(fx>9.5&&fx<10.5) roughnessFactor=.26; if(fx>10.5) roughnessFactor=fx>11.5?.5:.05; if(fx>7.5&&fx<8.5) roughnessFactor=.38; if(fx>6.5&&fx<7.5) roughnessFactor=.08;
        roughnessFactor=mix(roughnessFactor,roughnessFactor*.45,uWet*up);`)
      .replace('#include <metalnessmap_fragment>', `#include <metalnessmap_fragment>
        if(isWin>.5) metalnessFactor=.69; if(fx>9.5&&fx<10.5) metalnessFactor=.42; if(fx>10.5) metalnessFactor=fx>11.5?0.:.75; if(fx>7.5&&fx<8.5) metalnessFactor=.55;`)
      .replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>
        if(gBs>0.){ vec3 dx=dFdx(-vViewPosition),dy=dFdy(-vViewPosition); vec3 r1=cross(dy,normal),r2=cross(normal,dx); float de=dot(dx,r1); vec3 gg=sign(de)*(dFdx(gH*gBs)*r1+dFdy(gH*gBs)*r2); vec3 nn=abs(de)*normal-gg; float nl=dot(nn,nn); if(nl>1e-20&&!isnan(nl)&&!isinf(nl)) normal=nn/sqrt(nl); }`)
      .replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>\ntotalEmissiveRadiance+=glow;${extra.emissive || ''}`);
  };
  m.customProgramCacheKey = () => 'y28' + (extra.key || '');
  return m;
}

export function makeDepth() {
  const m = new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking });
  m.onBeforeCompile = (s) => { Object.assign(s.uniforms, { uTime: U.uTime, uWind: U.uWind }); patchVertex(s); };
  return m;
}

/** Nümunə atributları olan InstancedMesh */
const dropArray = function () { this.array = null; };
/** V37: telefonda həndəsə GPU-ya yüklənən kimi yaddaşdakı nüsxəsi buraxılır */
export const release = (g) => { if (LEAN) { if (!g.boundingSphere) g.computeBoundingSphere(); for (const k of ['position', 'normal', 'color', 'aFx', 'aSpin']) g.attributes[k]?.onUpload(dropArray); } return g; };
export function instanced(geo, mat, count, depth) {
  const g = release(geo.clone());
  g.setAttribute('iTint', new THREE.InstancedBufferAttribute(new Float32Array(count * 3).fill(1), 3));
  g.setAttribute('iData', new THREE.InstancedBufferAttribute(new Float32Array(count * 3).fill(1), 3));
  const m = new THREE.InstancedMesh(g, mat, count);
  if (depth) m.customDepthMaterial = depth;
  m.frustumCulled = false;
  return m;
}

/** Foto teksturalar: zolaq şəkli qatlara bölünür (WebGL2 tekstura massivi). */
export async function loadSurfaces(v = '', size = 1024) {
  const get = async (n, ch) => { const b = await createImageBitmap(await (await fetch(`${self.CDN||''}/static/city/${n}.webp?v=${v}`)).blob()), L = Math.round(b.height / b.width), c = document.createElement('canvas'); c.width = size; c.height = size * L; const x = c.getContext('2d', { willReadFrequently: true }); x.imageSmoothingQuality = 'high'; x.drawImage(b, 0, 0, size, size * L); const d = x.getImageData(0, 0, size, size * L).data; let data; if (ch === 1) { data = new Uint8Array(size * size * L); for (let i = 0; i < data.length; i++) data[i] = d[i * 4]; } else data = new Uint8Array(d.buffer); const t = new THREE.DataArrayTexture(data, size, size, L); if (ch === 1) t.format = THREE.RedFormat; else t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.minFilter = THREE.LinearMipmapLinearFilter; t.magFilter = THREE.LinearFilter; t.generateMipmaps = true; t.anisotropy = 8; t.needsUpdate = true; return t; };
  const [a, b] = await Promise.all([get('surf', 4), get('surf_h', 1)]); U.uSurf.value = a; U.uSurfH.value = b; U.uSurfOn.value = 1;
}
