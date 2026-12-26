// Real maşın modelləri (Sketchfab, CC BY 4.0): yaxındakı yol hərəkəti üçün. Uzaqdakılar köhnə yüngül modellə qalır.
// Kuzov materialı (PAINT) ağdır, rəngi hər maşına ayrıca verilir (instanceColor).
import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';

// fayl, fırlanma (ön tərəf +z olsun), uzunluq (m)
const MODELS = { sedan: ['sedan', -Math.PI / 2, 4.45], retro: ['retro', -Math.PI / 2, 4.6], suv: ['suv', 0, 4.5] };
const CAP = { sedan: 40, retro: 16, suv: 34, taxi: 22 };
const TAXI = new THREE.Color(0x4a2f6b);
let DATA = null;

export async function loadAutos(v = '') {
  const L = new GLTFLoader(), out = {};
  await Promise.all(Object.entries(MODELS).map(async ([k, [f, rot, len]]) => {
    try {
      const g = await L.loadAsync(`${self.CDN||''}/static/city/cars/${f}.glb?v=${v}`); g.scene.rotation.y = rot; g.scene.updateMatrixWorld(true); const parts = [];
      g.scene.traverse((o) => { if (o.isMesh) { const geo = o.geometry.clone(); geo.applyMatrix4(o.matrixWorld); const m = o.material, paint = m.name === 'PAINT'; m.envMapIntensity = paint ? 0.9 : 0.6; parts.push({ geo, mat: m, paint, light: /Lights_and_Glass$/.test(m.name) }); } });
      const box = new THREE.Box3(); for (const p of parts) { p.geo.computeBoundingBox(); box.union(p.geo.boundingBox); }
      const s = len / (box.max.z - box.min.z);
      for (const p of parts) { p.geo.translate(-(box.min.x + box.max.x) / 2, -box.min.y, -(box.min.z + box.max.z) / 2); p.geo.scale(s, s, s); }
      out[k] = { parts, top: (box.max.y - box.min.y) * s };
    } catch (e) { console.warn('auto', k, e); }
  }));
  if (Object.keys(out).length) DATA = out;
}
export const autosReady = () => !!DATA;

export class Autos {
  constructor(scene) { this.scene = scene; this.on = true; this.sets = null; this.lights = new Set(); }
  _make() {
    if (this.sets || !DATA) return; this.sets = {};
    const add = (k, src) => { const cap = CAP[k]; const meshes = src.parts.map((p) => { const q = new THREE.InstancedMesh(p.geo, p.mat, cap); q.castShadow = true; q.receiveShadow = false; q.count = 0; q.frustumCulled = false; q.instanceMatrix.setUsage(THREE.DynamicDrawUsage); if (p.paint) q.setColorAt(0, TAXI); if (p.light) this.lights.add(p.mat); this.scene.add(q); return { q, paint: p.paint }; }); this.sets[k] = { meshes, cap, n: 0, top: src.top }; };
    for (const k of Object.keys(DATA)) add(k, DATA[k]);
    if (DATA.sedan) {   // taksi: eyni sedan, bənövşəyi rəng, damda işıqlı lövhə
      add('taxi', DATA.sedan);
      const sg = new THREE.BoxGeometry(0.62, 0.17, 0.26); sg.translate(0, DATA.sedan.top + 0.08, -0.15);
      const sm = new THREE.InstancedMesh(sg, new THREE.MeshStandardMaterial({ color: 0xffe9a8, emissive: 0xffd36b, emissiveIntensity: 0.6, roughness: 0.5 }), CAP.taxi); sm.count = 0; sm.frustumCulled = false; this.scene.add(sm); this.sets.taxi.meshes.push({ q: sm, paint: false });
    }
    for (const m of this.lights) { m.emissive = new THREE.Color(0xffffff); m.emissiveMap = m.map; m.emissiveIntensity = 0; m.needsUpdate = true; }
  }
  /** Maşın üçün model: sedanların bir hissəsi retro olur */
  static model(kind, seed) { return kind === 'sedan' ? (seed < 0.28 ? 'retro' : 'sedan') : kind === 'police' ? 'sedan' : kind === 'suv' || kind === 'taxi' ? kind : null; }
  top(k) { return this.sets?.[k]?.top; }
  begin() { this._make(); if (this.sets) for (const s of Object.values(this.sets)) s.n = 0; }
  put(model, matrix, color) {
    if (!this.on || !this.sets) return false; const s = this.sets[model]; if (!s || s.n >= s.cap) return false;
    for (const { q, paint } of s.meshes) { q.setMatrixAt(s.n, matrix); if (paint) q.setColorAt(s.n, model === 'taxi' ? TAXI : color); }
    s.n++; return true;
  }
  end(night = 0) {
    if (!this.sets) return;
    for (const s of Object.values(this.sets)) for (const { q, paint } of s.meshes) { q.count = this.on ? s.n : 0; q.instanceMatrix.needsUpdate = true; if (paint && q.instanceColor) q.instanceColor.needsUpdate = true; }
    const e = night * 2.2; for (const m of this.lights) m.emissiveIntensity = e;
  }
  setOn(v) { this.on = v; if (!v && this.sets) for (const s of Object.values(this.sets)) for (const { q } of s.meshes) q.count = 0; }
}
