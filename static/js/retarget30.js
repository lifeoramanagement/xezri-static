// Animasiyanı Mesh2Motion skeletindən (pelvis, spine_01...) Mixamo tipli avatar skeletinə (Hips, Spine...) köçürür.
// Üsul: dünya fəzasında hər sümüyün dinc pozadan fərqi götürülür; əvvəlcə iki skeletin dinc pozası sümük istiqamətinə görə tutuşdurulur.
import * as THREE from 'three';

export const MAP = { Hips: 'pelvis', Spine: 'spine_01', Spine1: 'spine_02', Spine2: 'spine_03', Neck: 'neck_01', Head: 'head',
  LeftShoulder: 'clavicle_l', LeftArm: 'upperarm_l', LeftForeArm: 'lowerarm_l', LeftHand: 'hand_l', RightShoulder: 'clavicle_r', RightArm: 'upperarm_r', RightForeArm: 'lowerarm_r', RightHand: 'hand_r',
  LeftUpLeg: 'thigh_l', LeftLeg: 'calf_l', LeftFoot: 'foot_l', LeftToeBase: 'ball_l', RightUpLeg: 'thigh_r', RightLeg: 'calf_r', RightFoot: 'foot_r', RightToeBase: 'ball_r' };
const CHILD = { Spine: 'Spine1', Spine1: 'Spine2', Spine2: 'Neck', Neck: 'Head', LeftShoulder: 'LeftArm', LeftArm: 'LeftForeArm', LeftForeArm: 'LeftHand', RightShoulder: 'RightArm', RightArm: 'RightForeArm', RightForeArm: 'RightHand',
  LeftUpLeg: 'LeftLeg', LeftLeg: 'LeftFoot', LeftFoot: 'LeftToeBase', RightUpLeg: 'RightLeg', RightLeg: 'RightFoot', RightFoot: 'RightToeBase' };
const ORDER = Object.keys(MAP);
const q1 = new THREE.Quaternion(), q2 = new THREE.Quaternion(), v1 = new THREE.Vector3(), v2 = new THREE.Vector3(), v3 = new THREE.Vector3();
const wq = (o) => o.getWorldQuaternion(new THREE.Quaternion()), wp = (o) => o.getWorldPosition(new THREE.Vector3());

/** tgt, src: SkinnedMesh (dinc pozada). srcRoot: mənbə səhnəsi (mixer üçün). Nəticə: hədəf skeleti üçün AnimationClip */
export function retarget(tgt, src, srcRoot, clip, fps = 24) {
  const TB = Object.fromEntries(tgt.skeleton.bones.map((b) => [b.name, b])), SB = Object.fromEntries(src.skeleton.bones.map((b) => [b.name, b]));
  const names = ORDER.filter((n) => TB[n] && SB[MAP[n]]);
  tgt.skeleton.pose(); src.skeleton.pose(); tgt.updateMatrixWorld(true); srcRoot.updateMatrixWorld(true);
  // dinc pozalar və tutuşdurma
  const T0 = {}, S0 = {}, C = {};
  for (const n of names) { T0[n] = wq(TB[n]); S0[n] = wq(SB[MAP[n]]); C[n] = new THREE.Quaternion();
    const ch = CHILD[n]; if (ch && TB[ch] && SB[MAP[ch]]) { const dt = v1.copy(wp(TB[ch])).sub(wp(TB[n])).normalize(), ds = v2.copy(wp(SB[MAP[ch]])).sub(wp(SB[MAP[n]])).normalize(); if (dt.lengthSq() > 0 && ds.lengthSq() > 0) C[n].setFromUnitVectors(dt, ds); } }
  const hipT0 = wp(TB.Hips), hipS0 = wp(SB.pelvis), footT = wp(TB.LeftFoot), footS = wp(SB.foot_l), k = (hipT0.y - footT.y) / Math.max(1e-3, hipS0.y - footS.y);
  const tParent = TB.Hips.parent, mix = new THREE.AnimationMixer(srcRoot), act = mix.clipAction(clip); act.play();
  const n = Math.max(2, Math.ceil(clip.duration * fps) + 1), times = new Float32Array(n), Q = Object.fromEntries(names.map((nm) => [nm, new Float32Array(n * 4)])), P = new Float32Array(n * 3);
  const restLocal = Object.fromEntries(names.map((nm) => [nm, TB[nm].quaternion.clone()])), hipLocal0 = TB.Hips.position.clone();
  for (let i = 0; i < n; i++) {
    const t = Math.min(clip.duration, i / fps); times[i] = t; mix.setTime(t); srcRoot.updateMatrixWorld(true);
    for (const nm of names) TB[nm].quaternion.copy(restLocal[nm]); TB.Hips.position.copy(hipLocal0); tgt.updateMatrixWorld(true);
    for (const nm of names) { const b = TB[nm], s = SB[MAP[nm]]; const D = q1.copy(wq(s)).multiply(q2.copy(S0[nm]).invert()); const W = D.multiply(C[nm]).multiply(T0[nm]);
      const pw = wq(b.parent).invert(); const L = pw.multiply(W); b.quaternion.copy(L); b.updateMatrixWorld(true); L.toArray(Q[nm], i * 4); }
    // kalça hərəkəti: miqyaslanıb hədəfin valideyn fəzasına keçirilir
    const d = v3.copy(wp(SB.pelvis)).sub(hipS0).multiplyScalar(k), hw = v1.copy(hipT0).add(d); tParent.updateMatrixWorld(true); const hl = tParent.worldToLocal(hw.clone()); hl.toArray(P, i * 3);
  }
  mix.stopAllAction(); mix.uncacheRoot(srcRoot); tgt.skeleton.pose();
  const tracks = names.map((nm) => new THREE.QuaternionKeyframeTrack(`${nm}.quaternion`, times, Q[nm])); tracks.push(new THREE.VectorKeyframeTrack('Hips.position', times, P));
  return new THREE.AnimationClip(clip.name, clip.duration, tracks);
}
