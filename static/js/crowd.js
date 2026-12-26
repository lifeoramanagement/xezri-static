// Piyadalar: personaj mühərrikində geyindirilmiş 16 real insandan hazırlanmış yüngül modellər, skelet animasiyası ekran kartında.
import * as THREE from 'three';
import { U } from './geo.js';

let D = null; const LODS = 2;
export async function loadPeople(v = '') {
  const [buf, map] = await Promise.all([fetch((self.CDN||'')+'/static/city/people.bin?v=' + v).then((r) => r.blob()).then((b) => new Response(b.stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer()), new Promise((ok, bad) => new THREE.TextureLoader().load((self.CDN||'')+'/static/city/people.webp?v=' + v, ok, undefined, () => bad(new Error('Piyada teksturası yüklənmədi'))))]);
  map.colorSpace = THREE.SRGBColorSpace; map.anisotropy = 4; map.flipY = false; const n = new DataView(buf).getUint32(0, true), H = JSON.parse(new TextDecoder().decode(new Uint8Array(buf, 4, n))), o = 4 + n, np = H.people.length;
  const an = new Float32Array(buf, o + H.anim, np * H.frames * H.bones * 12), tex = new THREE.DataTexture(an, H.bones * 3, np * H.frames, THREE.RGBAFormat, THREE.FloatType); tex.needsUpdate = true;
  const people = H.people.map((p) => ({ ...p, geo: p.lod.map((l) => { const g = new THREE.BufferGeometry(), P = new Int16Array(buf, o + l.p, l.nv * 3), q = new Float32Array(P.length), N = new Int8Array(buf, o + l.n, l.nv * 4), m = new Float32Array(l.nv * 3), h = new Float32Array(l.nv); for (let i = 0; i < P.length; i++) q[i] = P[i] / 10000; for (let i = 0; i < l.nv; i++) { for (let c = 0; c < 3; c++) m[i * 3 + c] = N[i * 4 + c] / 127; h[i] = N[i * 4 + 3]; } g.setAttribute('position', new THREE.BufferAttribute(q, 3)); g.setAttribute('normal', new THREE.BufferAttribute(m, 3)); g.setAttribute('aHair', new THREE.BufferAttribute(h, 1)); g.setAttribute('uv', new THREE.BufferAttribute(new Uint16Array(buf, o + l.u, l.nv * 2), 2, true)); const S = new Uint8Array(buf, o + l.s, l.nv * 4); g.setAttribute('aS', new THREE.BufferAttribute(Float32Array.from(S), 4)); g.setIndex(new THREE.BufferAttribute(new Uint16Array(buf, o + l.i, l.ni), 1)); return g; }) }));
  D = { map, tex, people, frames: H.frames, bones: H.bones };
}
const VERT = (F) => `attribute vec4 aS; attribute float aHair; attribute vec2 iWalk; varying float vHair; varying float vTone; uniform highp sampler2D uAn;
mat4 bm(float b,float f){ int y=int(aS.w)*${F}+int(f); int x=int(b)*3; return transpose(mat4(texelFetch(uAn,ivec2(x,y),0),texelFetch(uAn,ivec2(x+1,y),0),texelFetch(uAn,ivec2(x+2,y),0),vec4(0.,0.,0.,1.))); }
mat4 pose(){ float p=fract(iWalk.x)*${F}.; float a=floor(p),b=mod(a+1.,${F}.),k=p-a,w=aS.z/255.; return (bm(aS.x,a)*w+bm(aS.y,a)*(1.-w))*(1.-k)+(bm(aS.x,b)*w+bm(aS.y,b)*(1.-w))*k; }`;
function mats() {
  const uAn = { value: D.tex }, F = D.frames, inj = (s) => { s.uniforms.uAn = uAn; s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\n' + VERT(F)).replace('#include <beginnormal_vertex>', '#include <beginnormal_vertex>\nmat4 PM=pose(); objectNormal=mat3(PM)*objectNormal;').replace('#include <begin_vertex>', `vHair=aHair; vTone=iWalk.y;\n#ifdef DEP\nmat4 PM=pose();\n#endif\nvec3 transformed=(PM*vec4(position,1.)).xyz;`); };
  const m = new THREE.MeshStandardMaterial({ map: D.map, roughness: 0.82, side: THREE.DoubleSide }); m.onBeforeCompile = (s) => { inj(s); s.uniforms.uMono = U.uMono; s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying float vHair; varying float vTone; uniform float uMono;').replace('#include <map_fragment>', 'vec4 tx=texture2D(map,vMapUv); if(vHair>.5&&tx.a<.45) discard; diffuseColor.rgb=tx.rgb*(.86+.26*vTone); if(uMono>0.){ float l=dot(diffuseColor.rgb,vec3(.33)); diffuseColor.rgb=mix(diffuseColor.rgb,vec3(l*.6+.3),uMono*.8); }').replace('#include <normal_fragment_begin>', '#include <normal_fragment_begin>\nif(vHair>.5) normal=normalize(vNormal);'); };
  const d = new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking, side: THREE.DoubleSide }); d.defines = { DEP: 1 }; d.onBeforeCompile = inj; return [m, d];
}
export class Crowd {
  constructor(scene, cap = 48) {
    const [m, d] = mats(); this.cap = cap; this.sets = D.people.map((p) => p.geo.map((g, l) => { const q = new THREE.InstancedMesh(g, m, cap); q.customDepthMaterial = d; q.castShadow = true; q.receiveShadow = l === 0; q.frustumCulled = false; q.count = 0; q.instanceMatrix.setUsage(THREE.DynamicDrawUsage); const w = new THREE.InstancedBufferAttribute(new Float32Array(cap * 2), 2).setUsage(THREE.DynamicDrawUsage); g.setAttribute('iWalk', w); scene.add(q); return { q, w, n: 0 }; }));
    const by = (f) => D.people.map((p, i) => [p, i]).filter(([p]) => f(p)).map((q) => q[1]); this.pool = { mk: by((p) => p.sex === 'm' && p.age < 18), fk: by((p) => p.sex === 'f' && p.age < 18), mo: by((p) => p.sex === 'm' && p.age > 60), fo: by((p) => p.sex === 'f' && p.age > 60), m: by((p) => p.sex === 'm' && p.age >= 18 && p.age <= 60), f: by((p) => p.sex === 'f' && p.age >= 18 && p.age <= 60) };
  }
  /** Yaşa və cinsə uyğun görünüş, boy ölçüsü */
  who(id, sex, age) { const s = sex === 'f' ? 'f' : 'm', L = this.pool[age < 16 ? s + 'k' : age > 62 ? s + 'o' : s]; return L[(id * 7 + (id >> 3)) % L.length]; }
  begin() { for (const s of this.sets) for (const l of s) l.n = 0; }
  put(k, far, mat, phase, tone) { const l = this.sets[k][far ? 1 : 0]; if (l.n >= this.cap) return; l.q.setMatrixAt(l.n, mat); l.w.setXY(l.n, phase, tone); l.n++; }
  end() { for (const s of this.sets) for (const l of s) { l.q.count = l.n; if (l.n) { l.q.instanceMatrix.needsUpdate = true; l.w.needsUpdate = true; } } }
}
