// GLB modelləri (V30): yükləyici (meshopt), keş, statik əşyalar üçün instancing və animasiyalı personajlar (insanlar, heyvanlar).
import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { MeshoptDecoder } from 'three/addons/libs/meshopt_decoder.module.js';
import * as SU from 'three/addons/utils/SkeletonUtils.js';
import { retarget } from './retarget30.js';

const BASE = (self.CDN||'')+'/static/city/x30/', V = () => document.body.dataset.v || '1';
const L = new GLTFLoader(); L.setMeshoptDecoder(MeshoptDecoder);
const CACHE = new Map();
/** Telefon rejimi: əlavə xəritələr (ao, normal, metal/kobudluq) atılır, rəng şəkli kiçildilir, görünməyən hissələr (dişlər, vəzilər) silinir */
export const LITE = { on: false, px: 256 };
const DROP = ['aoMap', 'normalMap', 'roughnessMap', 'metalnessMap', 'bumpMap', 'displacementMap', 'specularIntensityMap', 'specularColorMap', 'clearcoatMap', 'clearcoatNormalMap', 'clearcoatRoughnessMap', 'sheenColorMap', 'sheenRoughnessMap', 'transmissionMap', 'thicknessMap', 'iridescenceMap', 'iridescenceThicknessMap', 'anisotropyMap'];
const HIDE = /teeth|gland|tongue|eyelash|tear/i, SHRUNK = new WeakSet();
const shrink = (t, px) => { if (!t || SHRUNK.has(t)) return; SHRUNK.add(t); const im = t.image, w = im?.width || 0, h = im?.height || 0; if (!w || Math.max(w, h) <= px) return; const k = px / Math.max(w, h), c = document.createElement('canvas'); c.width = Math.max(1, Math.round(w * k)); c.height = Math.max(1, Math.round(h * k)); c.getContext('2d').drawImage(im, 0, 0, c.width, c.height); try { im.close?.(); } catch (e) { } t.image = c; t.needsUpdate = true; };
const lite = (g) => { if (!g) return g; const rm = [];
  if (!LITE.on) { g.scene.traverse((q) => { if (q.isMesh && HIDE.test(q.name)) rm.push(q); }); for (const q of rm) q.parent?.remove(q); return g; }   // V38: ağzın içi və göz vəziləri şəhər məsafəsindən görünmür
  g.scene.traverse((q) => { if (!q.isMesh) return; if (HIDE.test(q.name)) { rm.push(q); return; } for (const m of Array.isArray(q.material) ? q.material : [q.material]) { if (!m) continue; for (const k of DROP) if (m[k]) { m[k].dispose(); m[k] = null; } if (m.emissiveMap) shrink(m.emissiveMap, LITE.px); shrink(m.map, LITE.px); m.needsUpdate = true; } }); for (const q of rm) q.parent?.remove(q); return g; };
export const load = (f) => { if (!CACHE.has(f)) CACHE.set(f, L.loadAsync(`${BASE}${f}?v=${V()}`).then(lite).catch((e) => { CACHE.delete(f); console.warn('GLB', f, e); return null; })); return CACHE.get(f); };
export const SEX = ['f', 'm', 'f', 'm', 'f', 'm', 'f', 'm', 'm', 'm'];
const skin = (o) => { let m = null; o.traverse((q) => { if (q.isSkinnedMesh && !m) m = q; }); return m; };
const shade = (o) => o.traverse((q) => { if (q.isMesh) { q.castShadow = true; q.receiveShadow = true; q.frustumCulled = false; const m = q.material; if (m) { m.envMapIntensity = 0.6; if (m.map) m.map.anisotropy = LITE.on ? 1 : 4; } if (LITE.on || /eye/i.test(q.name)) q.castShadow = false; } });

/** Kvantlanmış (meshopt) atributları Float32-yə çevirir ki, matrisə vurmaq olsun */
const deq = (geo) => { for (const n of Object.keys(geo.attributes)) { const a = geo.attributes[n]; if (!a.normalized && a.array instanceof Float32Array && !a.isInterleavedBufferAttribute) continue; const k = a.itemSize, f = new Float32Array(a.count * k), get = [a.getX, a.getY, a.getZ, a.getW]; for (let i = 0; i < a.count; i++) for (let j = 0; j < k; j++) f[i * k + j] = get[j].call(a, i); geo.setAttribute(n, new THREE.BufferAttribute(f, k)); } return geo; };
/** Statik əşya: GLB-nin hər hissəsi üçün InstancedMesh; ölçü fit() ilə verilir */
export class Props {
  constructor(scene, file, cap, fit) { this.n = 0; this.parts = null; this.cap = cap; this.M = new THREE.Matrix4(); this.go = () => { this.go = null; load(file).then((g) => { if (!g) return; const root = g.scene; root.updateMatrixWorld(true); const box = new THREE.Box3().setFromObject(root), sz = box.getSize(new THREE.Vector3()), F = fit(sz, box); const base = new THREE.Matrix4().makeScale(F.s, F.s, F.s).multiply(new THREE.Matrix4().makeTranslation(-(box.min.x + box.max.x) / 2 * (F.cx ?? 1), -(F.y0 ?? box.min.y), -(box.min.z + box.max.z) / 2 * (F.cz ?? 1)));
    if (F.ry) base.premultiply(new THREE.Matrix4().makeRotationY(F.ry));
    this.parts = []; root.traverse((q) => { if (!q.isMesh) return; const geo = deq(q.geometry.clone()).applyMatrix4(q.matrixWorld).applyMatrix4(base), im = new THREE.InstancedMesh(geo, q.material, cap); im.count = 0; im.castShadow = F.shadow !== false; im.receiveShadow = true; im.frustumCulled = false; im.instanceMatrix.setUsage(THREE.DynamicDrawUsage); scene.add(im); this.parts.push(im); }); }); }; if (!LITE.on) this.go(); }
  begin() { this.n = 0; }
  put(x, y, z, ry = 0, s = 1) { this.go?.(); if (!this.parts || this.n >= this.cap) return; this.M.compose(new THREE.Vector3(x, y, z), new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 1, 0), ry), new THREE.Vector3(s, s, s)); for (const p of this.parts) p.setMatrixAt(this.n, this.M); this.n++; }
  end() { if (!this.parts) return; for (const p of this.parts) { p.count = this.n; p.instanceMatrix.needsUpdate = true; } }
  get ready() { return !!this.parts; }
}

/** Animasiyalı personaj: klonlanmış səhnə, mikser, adlı hərəkətlər */
export class Actor {
  constructor(obj, clips, height) { this.obj = obj; this.mix = new THREE.AnimationMixer(obj); this.acts = {}; for (const [k, c] of Object.entries(clips)) if (c) this.acts[k] = this.mix.clipAction(c); this.cur = null; this.h = height; }
  play(k, fade = 0.3) { const a = this.acts[k]; if (!a || this.cur === a) return; a.reset().setEffectiveWeight(1).play(); if (this.cur) this.cur.crossFadeTo(a, fade, false); this.cur = a; }
  set speed(v) { this.mix.timeScale = v; }
}

// --- insanlar: avatar + Mesh2Motion animasiyaları (bir dəfə köçürülür, keşlənir)
const RIG = { p: null }, HCLIPS = new Map();
async function rig() { if (!RIG.p) RIG.p = (async () => { const g = await load('a/rig.glb'); if (!g) return null; const m = skin(g.scene); return { root: g.scene, mesh: m }; })(); return RIG.p; }
async function avatarBase(i) { const g = await load(`h/${i}.glb`); if (!g) return null; return g; }
/** i: avatar nömrəsi, anims: lazım olan klip adları. Nəticə: Actor (obj = hündürlüyü ~1.7 m olan səhnə) */
export async function human(i, anims) {
  const [g, R] = await Promise.all([avatarBase(i), rig()]); if (!g || !R) return null;
  const obj = SU.clone(g.scene), m = skin(obj); if (!m) return null; m.skeleton.pose(); obj.updateMatrixWorld(true);
  const bone = (n) => m.skeleton.bones.find((b) => b.name === n), hp = new THREE.Vector3(), fp = new THREE.Vector3(); bone('Head').getWorldPosition(hp); bone('LeftFoot').getWorldPosition(fp);
  const H = SEX[i] === 'f' ? 1.64 : 1.76, k = H / Math.max(1e-3, (hp.y - fp.y) * 1.1); obj.scale.setScalar(k); obj.updateMatrixWorld(true); bone('LeftFoot').getWorldPosition(fp); obj.position.y = -fp.y + 0.08; const wrap = new THREE.Group(); wrap.add(obj); wrap.updateMatrixWorld(true); shade(wrap);
  const clips = {};
  for (const a of anims) { const key = `${i}|${a}`; if (!HCLIPS.has(key)) { const src = await load(`a/${a}.glb`); if (!src?.animations?.[0]) { HCLIPS.set(key, null); continue; } HCLIPS.set(key, retarget(m, R.mesh, R.root, src.animations[0])); } clips[a] = HCLIPS.get(key); }
  return new Actor(wrap, clips, H);
}

// --- heyvanlar: Mesh2Motion heyvanları (pişik, it, at, panda, qağayı) eyni adlı animasiya fayllarını işlədir
const ANIMAL = { cat: ['cat.glb', 'it-pisik', 0.55], dog: ['dog.glb', 'it-pisik', 0.85], panda: ['panda.glb', 'it-pisik', 1.5], horse: ['horse_model.glb', 'at', 2.3], gull: ['seagull.glb', 'qus', 0.75] };
export async function animal(kind, anims) {
  if (kind === 'fox') { const g = await load('z/Fox.glb'); if (!g) return null; const obj = SU.clone(g.scene); obj.updateMatrixWorld(true); const box = new THREE.Box3().setFromObject(obj), s = 0.9 / Math.max(1e-3, box.getSize(new THREE.Vector3()).z); obj.scale.setScalar(s); const w = new THREE.Group(); w.add(obj); shade(w); const C = Object.fromEntries(g.animations.map((a) => [a.name.toLowerCase(), a])); return new Actor(w, { walk: C.walk, idle: C.survey, run: C.run }, 0.4); }
  if (kind === 'deer') { const g = await load('z/DeerArmature.glb'); if (!g) return null; const obj = SU.clone(g.scene); const m = skin(obj); m?.skeleton.pose(); obj.updateMatrixWorld(true); const box = new THREE.Box3().setFromObject(obj, true), sz = box.getSize(new THREE.Vector3()), s = 1.5 / Math.max(1e-3, sz.y); obj.scale.setScalar(s); obj.position.y = -box.min.y * s; const w = new THREE.Group(); w.add(obj); shade(w); return new Actor(w, {}, 1.5); }
  const A = ANIMAL[kind]; if (!A) return null; const g = await load('z/' + A[0]); if (!g) return null;
  const obj = SU.clone(g.scene), m = skin(obj); m?.skeleton.pose(); obj.updateMatrixWorld(true); const box = new THREE.Box3().setFromObject(obj, true), sz = box.getSize(new THREE.Vector3()), len = kind === 'gull' ? sz.x : kind === 'horse' ? sz.y : Math.max(sz.z, sz.x), s = A[2] / Math.max(1e-3, len);
  obj.scale.setScalar(s); obj.position.y = -box.min.y * s; const w = new THREE.Group(); w.add(obj); shade(w);
  const clips = {}; for (const a of anims) { const f = await load(`z/${A[1]}_${a}.glb`); clips[a] = f?.animations?.[0] || null; }
  return new Actor(w, clips, A[2]);
}

/** Akvarium köpəkbalığı: öz animasiyası ilə */
export async function shark() { const g = await load('p/shark.glb'); if (!g) return null; const obj = SU.clone(g.scene); obj.updateMatrixWorld(true); const box = new THREE.Box3().setFromObject(obj, true), sz = box.getSize(new THREE.Vector3()), s = 2.4 / Math.max(1e-3, Math.max(sz.x, sz.z)); obj.scale.setScalar(s); const w = new THREE.Group(); w.add(obj); shade(w); const C = Object.fromEntries(g.animations.map((a) => [a.name, a])); return new Actor(w, { swim: C.swimming || g.animations[0] }, 1); }
