// Ağaclar: real yarpaq və qabıq teksturalı modellər, məsafəyə görə iki dəqiqlik səviyyəsi, küləklə yellənmə, mövsüm rəngi.
import * as THREE from 'three';
import { U } from './geo.js';

const O = new THREE.Object3D(), hash = (a, b = 0) => { const s = Math.sin(a * 127.1 + b * 311.7) * 43758.5453; return s - Math.floor(s); };
let DATA = null, MAT = null, DEP = null;
const WIND = 'uniform float uTime,uWind; attribute vec3 aX; varying vec3 vX; varying vec3 vTw; varying float vTs; vec3 sway(vec3 p,vec3 w){ float k=aX.y*.5+smoothstep(1.5,9.,p.y)*.5; float a=sin(uTime*1.1+w.x*.13+w.z*.17)*.10+sin(uTime*2.7+w.x*.9+p.y*1.3+p.x*2.)*.035*aX.y; return p+vec3(a,0.,a*.7)*uWind*k*smoothstep(.5,6.,p.y); }';
const patchV = (s) => { s.vertexShader = s.vertexShader.replace('#include <common>', `#include <common>\n${WIND}`).replace('#include <begin_vertex>', `vec3 iw=vec3(0.); float ts=0.5;\n#ifdef USE_INSTANCING\niw=instanceMatrix[3].xyz; ts=fract(sin(dot(iw.xz,vec2(12.98,78.23)))*43758.5);\n#endif\nvec3 transformed=sway(position,iw); vX=aX; vTs=ts; vTw=iw+position;`); };
const CELL = `vec2 cellUv(vec2 u,float c){ vec2 f=c>11.5?fract(u):clamp(u,0.,1.); f=f*.984+.008; return vec2((mod(c,4.)+f.x)*.25,1.-(floor(c*.25+.01)+1.-f.y)*.25); }`;

export async function loadTrees(v = '') {
  const [buf, tex] = await Promise.all([fetch((self.CDN||'')+'/static/city/trees.bin?v=' + v).then((r) => r.blob()).then((b) => new Response(b.stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer()), new Promise((ok, bad) => new THREE.TextureLoader().load((self.CDN||'')+'/static/city/tree.webp?v=' + v, ok, undefined, () => bad(new Error('Ağac teksturası yüklənmədi'))))]);
  tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 4; const n = new DataView(buf).getUint32(0, true), H = JSON.parse(new TextDecoder().decode(new Uint8Array(buf, 4, n))), o = 4 + n; DATA = {};
  for (const e of H) { const g = new THREE.BufferGeometry(), P = new Int16Array(buf, o + e.p, e.nv * 3), q = new Float32Array(P.length), uv = new Int16Array(buf, o + e.u, e.nv * 2), w = new Float32Array(uv.length), X = new Uint8Array(buf, o + e.x, e.nv * 3), x = new Float32Array(X.length); for (let i = 0; i < P.length; i++) { q[i] = P[i] / 1000; x[i] = i % 3 === 2 ? X[i] / 255 : X[i]; } for (let i = 0; i < w.length; i++) w[i] = uv[i] / 1000; g.setAttribute('position', new THREE.BufferAttribute(q, 3)); g.setAttribute('normal', new THREE.BufferAttribute(new Int8Array(buf, o + e.n, e.nv * 3), 3, true)); g.setAttribute('uv', new THREE.BufferAttribute(w, 2)); g.setAttribute('aX', new THREE.BufferAttribute(x, 3)); g.setIndex(new THREE.BufferAttribute(new Uint16Array(buf, o + e.i, e.ni), 1)); g.h = e.h; (DATA[e.name] ||= [])[e.lod] = g; }
  MAT = new THREE.MeshStandardMaterial({ map: tex, alphaTest: 0.42, side: THREE.DoubleSide, roughness: 0.82 }); MAT.onBeforeCompile = (s) => { Object.assign(s.uniforms, U); patchV(s); s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>\nuniform vec3 uLeaf,uLeaf2; uniform float uSnow,uMono,uWet,uBloom; varying vec3 vX; varying vec3 vTw; varying float vTs; ${CELL}`)
    .replace('#include <map_fragment>', `float lf=step(.5,vX.y); vec4 tx=texture2D(map,cellUv(vMapUv,vX.x)); if(lf<.5) tx.a=1.; float lum=dot(tx.rgb,vec3(.2126,.7152,.0722)); if(vX.x>3.5&&vX.x<5.5) tx.rgb=lum*vec3(.72,1.12,.34)*1.15; float ev=step(5.5,vX.x)*step(vX.x,9.5); vec3 sea=mix(uLeaf,uLeaf2,smoothstep(.55,.8,vTs)); vec3 sh=sea/max(.02,dot(sea,vec3(.2126,.7152,.0722))); vec3 lc=mix(tx.rgb,lum*mix(vec3(1.),sh,.82),ev>.5?.12:.86); lc=mix(vec3(dot(lc,vec3(.333))),lc,.86); lc*=mix(vec3(1.06,1.,.86),vec3(.86,.98,1.),fract(vTs*7.3))*(.86+.28*fract(vTs*3.1)); vec3 cc=mix(tx.rgb*.85,lc*1.75,lf); if(uBloom>.01){ float bh=fract(vTs*17.3+.31); vec3 bc=mix(vec3(1.,.72,.83),vec3(1.,.95,.96),step(.5,fract(vTs*41.))); cc=mix(cc,bc*(.7+.45*lum),uBloom*step(.48,bh)*lf*(1.-ev)*.9); } cc*=vX.z; float up=smoothstep(.1,.8,normalize(vNormal).y); cc=mix(cc,vec3(.82,.87,.93),uSnow*smoothstep(.45,.95,vX.z)*.75*lf); cc*=1.-uWet*.18; if(uMono>0.){ float l=dot(cc,vec3(.33)); cc=mix(cc,vec3(l*.6+.3),uMono*.9); } diffuseColor=vec4(cc,tx.a);`)
    .replace('#include <normal_fragment_begin>', '#include <normal_fragment_begin>\nif(lf>.5) normal=normalize(vNormal);')
    .replace('#include <lights_fragment_end>', `#include <lights_fragment_end>\n#if NUM_DIR_LIGHTS>0\nif(lf>.5){ float bk=pow(clamp(dot(normalize(-vViewPosition),directionalLights[0].direction)*.5+.5,0.,1.),3.); reflectedLight.directDiffuse+=diffuseColor.rgb*vec3(1.1,1.2,.5)*directionalLights[0].color*bk*.10*vX.z; }\n#endif`); }; MAT.customProgramCacheKey = () => 'tree1';
  DEP = new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking, map: tex, alphaTest: 0.42, side: THREE.DoubleSide }); DEP.onBeforeCompile = (s) => { Object.assign(s.uniforms, { uTime: U.uTime, uWind: U.uWind }); patchV(s); s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>\nvarying vec3 vX; ${CELL}`).replace('#include <map_fragment>', 'if(vX.y>.5) diffuseColor.a=texture2D(map,cellUv(vMapUv,vX.x)).a;'); };
}
export const treeReady = () => !!DATA;
const pickKind = (k, r) => (k === 'leaf' ? (r < 0.28 ? 'oak' : r < 0.5 ? 'oak2' : r < 0.72 ? 'ash' : r < 0.9 ? 'ash2' : 'aspen') : k === 'conifer' ? 'pine' : k);

export class Forest {
  constructor(scene) { this.scene = scene; this.sets = {}; this.m = new Map(); this.at = new THREE.Vector3(1e9, 0, 0); this.near = 130; this.cap = 260; }
  set(key, items) {                                     // items: [x, y, z, ölçü, növ]
    const out = key === 'out'; this.sets[key] = items.map(([x, y, z, s, k]) => { const r = hash(x * 1.3, z * 0.7), q = pickKind(k, r); return { x, y, z, s: s * (q === 'bush' ? 1.25 : q === 'palm' ? 0.95 : 0.78), k: q, r, out }; }); this.dirty = true;
  }
  _mesh(k, l, n, out) {
    const key = k + l + (out ? 'o' : ''); let m = this.m.get(key); if (m && m.instanceMatrix.count >= n) return m; if (m) { this.scene.remove(m); m.dispose(); }
    m = new THREE.InstancedMesh(DATA[k][l], MAT, Math.ceil(n * 1.3) + 8); m.customDepthMaterial = DEP; m.castShadow = !out; m.receiveShadow = l === 0; m.frustumCulled = false; m.instanceMatrix.setUsage(THREE.DynamicDrawUsage); this.m.set(key, m); this.scene.add(m); return m;
  }
  update(cam) {
    if (!DATA) return; const p = cam.position; if (!this.dirty && Math.hypot(p.x - this.at.x, p.y - this.at.y, p.z - this.at.z) < 14) return; this.dirty = false; this.at.copy(p); const B = {}, N2 = this.near * this.near; let c = 0;
    for (const L of Object.values(this.sets)) for (const t of L) { const d = (t.x - p.x) ** 2 + (t.y + 4 - p.y) ** 2 + (t.z - p.z) ** 2, l = d < N2 && c < this.cap ? (c++, 0) : 1; (B[t.k + l + (t.out ? 'o' : '')] ||= { k: t.k, l, o: t.out, a: [] }).a.push(t); }
    for (const m of this.m.values()) m.count = 0; for (const { k, l, o, a } of Object.values(B)) { const m = this._mesh(k, l, a.length, o); m.count = a.length; a.forEach((t, i) => { O.position.set(t.x, t.y, t.z); O.rotation.set(0, t.r * 6.283, 0); O.scale.set(t.s * (0.92 + hash(t.z) * 0.16), t.s * (0.9 + hash(t.x, 3) * 0.22), t.s * (0.92 + hash(t.x) * 0.16)); O.updateMatrix(); m.setMatrixAt(i, O.matrix); }); m.instanceMatrix.needsUpdate = true; }
  }
  /** Menyu şəkilləri üçün tək ağaclar */
  static group(plants) { const g = new THREE.Group(); if (DATA) for (const [x, y, z, s, k] of plants) { const q = pickKind(k, hash(x, z)), m = new THREE.Mesh(DATA[q][0], MAT); m.position.set(x, y, z); m.scale.setScalar(s * (q === 'bush' ? 1.25 : 0.78)); m.rotation.y = hash(z, x) * 6; g.add(m); } return g; }
}
