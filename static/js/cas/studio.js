// Foto studiya: yumşaq qutu işıqları, əks olunan mühit, mərhələli fon, kamera rakursları.
import * as THREE from 'three';
export function studioEnv(r) {
  const s = new THREE.Scene(), box = (x, y, z, w, h, i, c = 0xffffff) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ color: new THREE.Color(c).multiplyScalar(i), side: THREE.DoubleSide })); m.position.set(x, y, z); m.lookAt(0, 0, 0); s.add(m); };
  s.add(new THREE.Mesh(new THREE.SphereGeometry(20, 24, 12), new THREE.MeshBasicMaterial({ color: 0x6e7072, side: THREE.BackSide }))); box(-5, 4, 7, 4, 6, 7, 0xfffaf4); box(6, 3, 7, 4, 6, 4.5, 0xf4f8ff); box(0, 9, 0, 8, 8, 2.4); box(-7, 3, -7, 3, 8, 3.5, 0xfffaf2); box(7, 3, -8, 3, 8, 3.5, 0xf0f5ff); box(0, -6, 0, 14, 14, 0.9, 0xe4e2de);
  const p = new THREE.PMREMGenerator(r), t = p.fromScene(s, 0.015).texture; p.dispose(); return t;
}
export function studioLights(scene, size = 2048) {
  const key = new THREE.SpotLight(0xfffaf5, 24, 0, 0.36, 1, 2); key.position.set(-1.15, 2.75, 3.6); key.target.position.set(0, 1.25, 0); key.castShadow = true; key.shadow.mapSize.set(size, size); key.shadow.bias = -0.00012; key.shadow.normalBias = 0.006; key.shadow.radius = 9; key.shadow.intensity = 0.72; key.shadow.camera.near = 1; key.shadow.camera.far = 9; const fill = new THREE.DirectionalLight(0xf4f7ff, 0.95); fill.position.set(2.6, 1.7, 3); const rl = new THREE.DirectionalLight(0xfff6ec, 0.9); rl.position.set(-2.6, 2.6, -3); const rr = new THREE.DirectionalLight(0xf0f5ff, 0.9); rr.position.set(2.8, 2.4, -2.6); scene.add(key, key.target, fill, rl, rr); return { key, fill, rl, rr };
}
export const VIEWS = { face: [0, 0.0, 0.62, 24], bust: [0, -0.1, 1.15, 26], body: [0, 0, 0, 26], legs: [0, 0, 0, 26], feet: [0, 0, 0, 26] };
export function studio(canvas, w, h, o = {}) {
  const r = new THREE.WebGLRenderer({ canvas, antialias: true, preserveDrawingBuffer: !!o.keep, alpha: !!o.alpha, powerPreference: 'high-performance' }); r.setPixelRatio(o.ratio || 1); r.setSize(w, h, false); r.shadowMap.enabled = true; r.shadowMap.type = THREE.VSMShadowMap; r.shadowMap.type = THREE.PCFShadowMap; r.toneMapping = THREE.NeutralToneMapping; r.toneMappingExposure = 0.82;
  const scene = new THREE.Scene(), cam = new THREE.PerspectiveCamera(26, w / h, 0.05, 40), L = studioLights(scene, o.shadow || 2048); scene.environment = studioEnv(r); scene.environmentIntensity = 0.7; const bg = { a: new THREE.Color(o.bg || 0xa9abad) };
  if (!o.alpha) { const g = new THREE.Mesh(new THREE.SphereGeometry(14, 32, 20), new THREE.ShaderMaterial({ side: THREE.BackSide, depthWrite: false, uniforms: { a: { value: bg.a } }, vertexShader: 'varying vec4 p; void main(){ p=projectionMatrix*modelViewMatrix*vec4(position,1.); gl_Position=p; }', fragmentShader: 'varying vec4 p; uniform vec3 a; void main(){ vec2 q=p.xy/p.w; float d=length(q*vec2(.8,.75)-vec2(-.08,.12)); gl_FragColor=vec4(mix(a*1.08,a*.66,smoothstep(0.,1.4,d)),1.);\n#include <tonemapping_fragment>\n#include <colorspace_fragment>\n}' })); g.position.y = 1; scene.add(g); }
  const fl = new THREE.Mesh(new THREE.CircleGeometry(3, 48), new THREE.ShadowMaterial({ opacity: 0.32 })); fl.rotation.x = -Math.PI / 2; fl.receiveShadow = true; scene.add(fl);
  const S = { r, scene, cam, L, bg, floor: fl, render: () => r.render(scene, cam), yaw: 0, frame(H, v) {                                                                          // rakurs → fokus nöqtəsi, məsafə, bucaq
      const p = H.headPos(), t = H.height || 1.7, asp = S.aspect || cam.aspect, fit = (hh) => hh / 2 / Math.tan(cam.fov * Math.PI / 360) / Math.min(1, asp * (v === 'body' ? 1.9 : 1.15)), q = { x: 0, y: 1, z: 0, d: 2, el: 0.04 };
      if (['face', 'bust', 'eyes', 'iris', 'lips', 'nose'].includes(v)) q.z = v === 'nose' ? p.z + 0.12 : p.z;
      if (v === 'face') { q.y = (H.mark('eye') + H.mark('mouth')) / 2 + 0.005; q.d = fit(0.34); } else if (v === 'bust') { q.y = p.y - 0.1; q.d = fit(0.66); } else if (v === 'body') { q.y = t * 0.5; q.d = fit(t * 1.07); } else if (v === 'top') { q.y = t * 0.7; q.d = fit(t * 0.6); } else if (v === 'legs') { q.y = t * 0.28; q.d = fit(t * 0.66); } else if (v === 'feet') { q.y = t * 0.07; q.d = fit(0.42); q.el = 0.35; }
      else if (v === 'eyes') { q.y = H.mark('eye') + 0.006; q.d = fit(0.15); } else if (v === 'iris') { q.y = H.mark('eye'); q.d = fit(0.07); q.x = H.J[H._bi('eye.L')].x; } else if (v === 'lips') { q.y = H.mark('mouth'); q.d = fit(0.11); } else if (v === 'nose') { q.y = H.mark('nose') + 0.01; q.d = fit(0.17); }
      else if (v === 'hand' || v === 'ear') { const b = new THREE.Vector3(), rg = H._ring; H.group.updateMatrixWorld(true); H.bone[v === 'hand' ? (rg ? 'finger4-1.L' : 'wrist.L') : 'head'].getWorldPosition(b); if (v === 'ear') { b.y += 0.035; b.x += 0.07; q.yaw = 0.75; } else { b.y -= rg ? 0.015 : 0.045; q.yaw = 0.95; } q.x = b.x; q.y = b.y; q.z = b.z; q.d = fit(v === 'hand' ? (rg ? 0.13 : 0.28) : 0.2); }
      return q;
    },
    look(q, yaw) { cam.position.set(q.x + Math.sin(yaw) * Math.cos(q.el) * q.d, q.y + Math.sin(q.el) * q.d, q.z + Math.cos(yaw) * Math.cos(q.el) * q.d); cam.lookAt(q.x, q.y, q.z); },
    view(H, v, yaw = S.yaw) { cam.updateProjectionMatrix(); const q = S.frame(H, v); S.look(q, yaw || q.yaw || 0); } }; return S;
}
