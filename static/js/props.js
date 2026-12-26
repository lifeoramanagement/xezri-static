// Küçə əşyaları: Poly Haven (CC0) foto-skan modelləri, sadələşdirilmiş GLB. Yanğın kranı, zibil qabı, elektrik qutusu, skamya, qəhvə arabası.
import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';

export const PROP_FILES = { hydrant: 'fire_hydrant', trash: 'metal_trash_can', box: 'utility_box_01', bench: 'painted_wooden_bench', cart: 'CoffeeCart_01' };
const CAP = { hydrant: 30, trash: 50, box: 40, bench: 40, cart: 10 };
let DATA = null;

export async function loadProps(v = '') {
  const L = new GLTFLoader(); DATA = {};
  await Promise.all(Object.entries(PROP_FILES).map(async ([k, f]) => {
    try {
      const g = await L.loadAsync(`${self.CDN||''}/static/city/props/${f}.glb?v=${v}`); g.scene.updateMatrixWorld(true); const parts = [];
      g.scene.traverse((o) => { if (o.isMesh) { const geo = o.geometry.clone(); geo.applyMatrix4(o.matrixWorld); const m = o.material; m.envMapIntensity = 0.6; parts.push([geo, m]); } });
      const box = new THREE.Box3(); for (const [geo] of parts) { geo.computeBoundingBox(); box.union(geo.boundingBox); }
      for (const [geo] of parts) geo.translate(-(box.min.x + box.max.x) / 2, -box.min.y, -(box.min.z + box.max.z) / 2);   // oturacaq: yerə, mərkəzə
      DATA[k] = parts;
    } catch (e) { console.warn('prop', k, e); }
  }));
}

const O = new THREE.Object3D();
export class Props {
  constructor(scene) { this.scene = scene; this.meshes = {}; this.on = true; }
  set(list) {                                            // list: [növ, x, z, fırlanma]
    this.list = list; if (!DATA) return;
    const by = {}; for (const p of list) (by[p[0]] ||= []).push(p);
    for (const [k, parts] of Object.entries(DATA)) {
      let M = this.meshes[k];
      if (!M) { M = this.meshes[k] = parts.map(([geo, mat]) => { const q = new THREE.InstancedMesh(geo, mat, CAP[k]); q.castShadow = true; q.receiveShadow = true; q.count = 0; q.frustumCulled = false; this.scene.add(q); return q; }); }
      const L = (by[k] || []).slice(0, CAP[k]);
      L.forEach(([, x, z, r], i) => { O.position.set(x, 0.2, z); O.rotation.set(0, r, 0); O.scale.setScalar(k === 'cart' ? 1.15 : 1); O.updateMatrix(); for (const q of M) q.setMatrixAt(i, O.matrix); });
      for (const q of M) { q.count = this.on ? L.length : 0; q.instanceMatrix.needsUpdate = true; }
    }
  }
  setOn(v) { this.on = v; if (this.list) this.set(this.list); }
}
