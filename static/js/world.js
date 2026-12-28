import {urban,motion,paints} from './metroworld.js';
// 3D dünya: relyef, su, ağaclar, binalar, kamera, seçim, tikinti önizləməsi, xəritə qatları, postprosesinq.
import * as THREE from 'three';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { GTAOPass } from 'three/addons/postprocessing/GTAOPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';
import { Geo, FX, SF, T, U, makeMaterial, makeDepth, instanced, release, loadSurfaces } from './geo.js';
import { loadPeople } from './crowd.js';
import { Forest, loadTrees } from './forest.js';
import { old29, fronts, model, variantOf, STYLE, setTheme, prewarm, forget } from './models.js';
import { ERA36 } from './bina29.js';
/** V36: binanın tikildiyi dövrün üslubu (köhnə binalar öz dövründə qalır) */
function eraVariant(b) { const e = b.e, t = b.type, h = (b.id * 5 + (b.id >> 2)) >>> 0;
  if (e <= 1 && (t === 'house' || t === 'oldhouse')) return 200 + h % 4;
  if (e <= 1 && (t === 'townhouse' || t === 'villa')) return 200 + h % 2;
  if (t === 'apartment') return e === 1 ? 100 : e === 2 ? 101 : e === 0 ? 200 + h % 2 : null;
  if (t === 'oil' && e <= 1) return 300 + e;
  if (e <= 1 && ERA36[t]) return 300;
  return null; }
import { themeOf, pick } from './themes.js';
import { buildRoads } from './roads.js';
import { ERA, LEAN } from './eraflag.js';
import { loadProps, Props } from './props.js';
import { loadAutos } from './autos.js';
import { Sky } from './sky.js';
import { Life } from './life.js';
import { Shore29, oldTiles, wall29 } from './city29.js';
import { Kino, Focus, scaffold28 } from './kino29.js';

const N = 64, SIZE = N * T, O = new THREE.Object3D(), clamp = THREE.MathUtils.clamp, smooth = THREE.MathUtils.smoothstep;
const hash = (a, b = 0) => { const s = Math.sin(a * 127.1 + b * 311.7) * 43758.5453; return s - Math.floor(s); };
const noise = (x, z) => { const i = Math.floor(x), j = Math.floor(z), f = x - i, g = z - j, u = f * f * (3 - 2 * f), v = g * g * (3 - 2 * g); return (hash(i, j) * (1 - u) + hash(i + 1, j) * u) * (1 - v) + (hash(i, j + 1) * (1 - u) + hash(i + 1, j + 1) * u) * v; };
const fbm = (x, z) => noise(x, z) * 0.55 + noise(x * 2.1 + 5, z * 2.1 + 9) * 0.3 + noise(x * 4.3 + 1, z * 4.3 + 3) * 0.15;
const labels = {pulse:['NEON','#962181'],skytable:['BULUD 36','#93522a'],atrium:['GALLERIA','#1768a6'],pearl:['İNCİ','#145345'],pharmacy:['APTEK','#09584d'],bakery:['TƏNDİR  •  ÇÖRƏK EVİ','#762d20'],postoffice:['POÇT','#163969'],barber:['BƏRBƏR','#222938'],shop:['MƏHƏLLƏ  MARKETİ','#1b5044'],boutique:['İPƏK  •  MODA'],dealer:['AVTOSALON'],restaurant:['NAR  •  RESTORAN'],wedding:['ŞADLIQ SARAYI'],salon:['GÖZƏLLİK SALONU'],bankhall:['XƏZƏR BANK']};
function lettering(type){
  const [name,bg]=labels[type], c=document.createElement('canvas'); c.width=1024; c.height=128;
  const p=c.getContext('2d'); p.fillStyle=fronts[type]?.[0]||bg||'#1b5044'; p.fillRect(0,0,1024,128);
  p.strokeStyle='#f3cf86';p.lineWidth=2;p.strokeRect(6,6,1012,116);
  p.fillStyle='#fff3d2';p.textAlign='center';p.textBaseline='middle';p.font=['bankhall','boutique','wedding','restaurant'].includes(type)?'bold 80px Georgia, serif':'bold 78px Onest, sans-serif';
  p.fillText(name,512,68,818);
  for(const x of [60,964]){p.save();p.translate(x,64);p.rotate(Math.PI/4);p.fillRect(-12,-12,24,24);p.restore();}
  const map=new THREE.CanvasTexture(c);map.colorSpace=THREE.SRGBColorSpace;map.anisotropy=4;
  return new THREE.MeshBasicMaterial({map,toneMapped:false});
}
function signs(w){
  w.lettering ||= new Map();
  const sets={};
  for(const b of w.list)if(labels[b.type]&&!w.birth.has(b.id))(sets[b.type] ||= []).push(b);
  for(const [k,m] of w.lettering)if(!sets[k])m.count=0;
  for(const [k,items] of Object.entries(sets)){
    const [,x,y,z,width,height]=fronts[k]||({pulse:[null,0,3.65,5.9,5,.76],skytable:[null,0,3,5,5,.8],atrium:[null,0,3.8,10,6,1],pearl:[null,0,4.7,10.1,7,.78]})[k]||[null,0,3.93,2.31,8.18,.97];
    let m=w.lettering.get(k);
    if(!m || m.instanceMatrix.count<items.length){
      if(m){w.scene.remove(m);m.geometry.dispose();m.dispose();}
      m=new THREE.InstancedMesh(new THREE.PlaneGeometry(width,height),m?.material||lettering(k),items.length*2);
      m.frustumCulled=false;w.lettering.set(k,m);w.scene.add(m);
    }
    m.count=items.length;
    items.forEach((b,i)=>{const a=b.rot*Math.PI/2;O.rotation.set(0,a,0);O.scale.set(1,1,1);O.position.set(b.cx+z*Math.sin(a)+x*Math.cos(a),y,b.cz+z*Math.cos(a)-x*Math.sin(a));O.updateMatrix();m.setMatrixAt(i,O.matrix);});
    m.instanceMatrix.needsUpdate=true;
  }
}
// Modul kran. Eyni həndəsə bütün fəal tikinti sahələri üçün paylaşılır.
function scaffold(w) {
  const g=new Geo(),yellow=0xf9ac23,dark=0x354353;
  for(const a of [-.41,.41])for(const b of [-.41,.41])g.box(a,0,b,.1,11.7,.1,yellow);
  for(let i=0;i<10;i++){
    const y=i*1.09;
    for(const s of [-.41,.41]){
      g.beam(-.41,y,s,.41,y+1.09,s,.078,yellow);
      g.beam(s,y,-.41,s,y+1.09,.41,.078,yellow);
    }
    g.box(0,y,0,.94,.07,.94,yellow);
  }
  for(const y of [10.7,11.43])g.box(3,y,0,13,.13,.7,yellow);
  for(let j=-3;j<9;j++){
    g.beam(j,10.74,.29,j+.5,11.42,.29,.09,yellow);
    g.beam(j+.5,11.42,.29,j+1,10.74,.29,.09,yellow);
  }
  g.box(0,11,0,.27,2.1,.27,yellow);
  g.beam(0,13,0,8.86,11.48,0,.05,dark);
  g.beam(0,13,0,-3.3,11.48,0,.05,dark);
  g.box(-2.73,10,0,1.39,1.41,1.21,dark);
  g.box(.86,9.7,0,1.01,1.06,1.24,0x28678d,FX.WIN);
  g.box(6.1,7.2,0,.04,3.5,.04,dark);
  g.box(6.1,6.89,0,.24,.4,.28,0xd74127);
  g.ball(0,13.18,0,.14,.14,.14,0xff5533,0,FX.GLOW);
  const geo=g.build(),mesh=instanced(geo,w.mat,16,w.depth);
  geo.dispose();mesh.castShadow=true;mesh.count=0;w.scene.add(mesh);return mesh;
}

export const QUALITY = { low: { ratio: 1, shadow: 1024, post: false, outer: 900 }, medium: { ratio: 1.5, shadow: 2048, post: true, gtao: false, outer: 2000 }, high: { ratio: 2, shadow: 4096, post: true, gtao: true, outer: 3200 } };

export class World {
  constructor(canvas, quality) {
    this.canvas = canvas; this.scene = new THREE.Scene(); this.quality = QUALITY[quality] ? quality : 'medium';
    this.renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
    if (LEAN) canvas.addEventListener('webglcontextrestored', () => location.reload());   // yaddaş nüsxəsi yoxdur: təmiz açılış
    this.renderer.shadowMap.enabled = true; this.renderer.shadowMap.type = THREE.PCFSoftShadowMap; this.renderer.toneMapping = THREE.ACESFilmicToneMapping; this.renderer.toneMappingExposure = 0.88;
    this.camera = new THREE.PerspectiveCamera(36, 1, 2, 6000); this.cam = { target: new THREE.Vector3(120, 0, 300), yaw: 0.7, pitch: 0.72, dist: 230, position: this.camera.position }; this.goal = { x: 120, z: 300, yaw: 0.7, pitch: 0.72, dist: 230 };
    this.mat = makeMaterial(); this.depth = makeDepth(); this.sky = new Sky(this.scene, this.renderer);
    this.groups = new Map(); this.byId = new Map(); this.list = []; this.occ = new Map(); this.emitters = []; this.birth = new Map(); this.districts = []; this.dmap = new Map(); this.treeSet = new Set(); this.hourSpeed = 0; this.ghost = null;
    this.forest = new Forest(this.scene); this.props = new Props(this.scene); this.life = new Life(this); this._pads(); this._markers(); this._overlay(); this.resize(); this.fx28 = World.fx28 ?? 1; this.setQuality(this.quality);
    this.ray = new THREE.Raycaster(); this.ground = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0);
  }

  setQuality(q) {
    this.quality = q; this.sky.liveEvery = q === 'low' ? 6 : 1.6; this.props?.setOn(q !== 'low'); this.life?.autos?.setOn(q !== 'low'); const c = QUALITY[q]; this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, c.ratio)); const s = this.sky.sun.shadow; s.mapSize.set(c.shadow, c.shadow); s.map?.dispose(); s.map = null;
    this.composer?.dispose(); this.composer = null;
    if (c.post) {
      const rt = new THREE.WebGLRenderTarget(4, 4, { type: THREE.HalfFloatType, samples: 4 }), fx = this.fx28 ?? 1; if (fx) rt.depthTexture = new THREE.DepthTexture(4, 4, THREE.UnsignedIntType); this.composer = new EffectComposer(this.renderer, rt); this.composer.addPass(new RenderPass(this.scene, this.camera)); this.kino = this.focus28 = null; if (fx) { this.composer.addPass(this.kino = new Kino(this, fx > 1)); this.composer.addPass(this.focus28 = new Focus(this)); }
      if (c.gtao) { const g = new GTAOPass(this.scene, this.camera, 4, 4); g.updateGtaoMaterial({ radius: 5, distanceExponent: 1.4, thickness: 3, scale: 1.15, samples: 12 }); g.updatePdMaterial({ lumaPhi: 10, depthPhi: 2, normalPhi: 3, radius: 5, rings: 2, samples: 12 }); const hide = g._overrideVisibility.bind(g); g._overrideVisibility = () => { hide(); for (const m of [...this.forest.m.values(), this.water, this.sky.rain, this.sky.snow, this.pools, this.entryGlow]) if (m?.visible) { m.visible = false; g._visibilityCache.push(m); } };   // V29: yarpaqlar qara ləkəyə çevrilməsin deyə künc kölgəsi ağacları saymır
        this.composer.addPass(g); }
      this.bloom = new UnrealBloomPass(new THREE.Vector2(4, 4), 0.25, 0.6, 0.9); this.composer.addPass(this.bloom); this.composer.addPass(new OutputPass());
    }
    this.resize(); if (this.state) this._outerTrees();
  }

  resize() { const w = this.w = window.innerWidth, h = this.h = window.innerHeight; this.renderer.setSize(w, h, false); this.camera.aspect = w / h; this.camera.fov = w < h ? 48 : 36; this.camera.updateProjectionMatrix(); if (this.composer) { this.composer.setPixelRatio(this.renderer.getPixelRatio()); this.composer.setSize(w, h); } }

  // ------------------------------------------------------------------ relyef
  mask(x, z) {                                       // hamarlanmış su maskası, dünya koordinatı
    const u = clamp(x / T - 0.5, 0, N - 1), v = clamp(z / T - 0.5, 0, N - 1), i = Math.min(N - 2, u | 0), j = Math.min(N - 2, v | 0), f = u - i, g = v - j, m = this.blur;
    return (m[j * N + i] * (1 - f) + m[j * N + i + 1] * f) * (1 - g) + (m[(j + 1) * N + i] * (1 - f) + m[(j + 1) * N + i + 1] * f) * g;
  }

  height(x, z) {
    const m = this.mask(x, z), bed = smooth(m, 0.46, 0.78), out = Math.max(-x, x - SIZE, -z, z - SIZE, 0);
    let h = -6.5 * bed; if (out > 0) { const r = smooth(out, 30, 620), hill = ((fbm(x * 0.0034 + 9, z * 0.0034 + 4) - 0.28) * 250 + fbm(x * 0.013, z * 0.013) * 26) * (this.th?.hills ?? 1) + (this.th?.hills > 1.5 ? Math.pow(Math.max(0, fbm(x * 0.006 + 2, z * 0.006 + 7) - 0.45), 1.6) * 700 * smooth(out, 200, 700) : 0); h = (Math.max(-2, hill) * r + smooth(out, 4, 60) * 1.4 * (fbm(x * 0.02, z * 0.02) - 0.2) * 5) * (1 - smooth(m, 0.2, 0.55)) + h; }
    return h;
  }

  _terrain(water) {
    let m = Float32Array.from(water, (c) => +c); const b = new Float32Array(N * N);
    for (let k = 0; k < 2; k++) { for (let z = 0; z < N; z++) for (let x = 0; x < N; x++) { let s = 0, w = 0; for (let a = -1; a <= 1; a++) for (let c = -1; c <= 1; c++) { const q = a || c ? 1 : 4; s += m[clamp(z + a, 0, N - 1) * N + clamp(x + c, 0, N - 1)] * q; w += q; } b[z * N + x] = s / w; } m = b.slice(); }
    this.blur = m;
    const ax = []; { let s = 7, p = -10; const L = []; while (p > -2300) { L.push(p); p -= s; s *= 1.115; } ax.push(...L.reverse()); for (let q = -5; q <= SIZE + 5; q += 5) ax.push(q); s = 7; p = SIZE + 10; while (p < SIZE + 2300) { ax.push(p); p += s; s *= 1.115; } }
    const n = ax.length, pos = new Float32Array(n * n * 3), col = new Float32Array(n * n * 3), fx = new Float32Array(n * n * 3), uv = new Float32Array(n * n * 2), id = []; const th = this.th, c = new THREE.Color(), g1 = new THREE.Color(th.g[0]), g2 = new THREE.Color(th.g[1]), g3 = new THREE.Color(th.g[2]), sand = new THREE.Color(th.sand), rock = new THREE.Color(th.rock), bed = new THREE.Color(th.bed), snow = new THREE.Color(0xf4f6f8), fl = new THREE.Color(0xd8c45a), fl2 = new THREE.Color(0xb98ac8);
    for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) {
      const x = ax[i], z = ax[j], k = j * n + i, h = this.height(x, z), q = fbm(x * 0.02, z * 0.02), r = noise(x * 0.11, z * 0.11), w = this.mask(x, z); pos.set([x, h, z], k * 3); c.copy(g1).lerp(g2, smooth(q, 0.35, 0.65)).lerp(g3, smooth(r, 0.55, 0.9) * 0.6);
      const near = smooth(w, 0.26, 0.42) * (1 - smooth(h, 1, 7)); const f = FX.GRASS; if (th.flowers) { const p = noise(x * 0.31 + 7, z * 0.31), p2 = noise(x * 0.27 + 3, z * 0.29 + 11); c.lerp(fl, smooth(p, 0.78, 0.95) * th.flowers).lerp(fl2, smooth(p2, 0.8, 0.96) * th.flowers * 0.7); } c.lerp(bed, 0); c.lerp(bed, 1 - smooth(h, -5, -1.6)); col.set([c.r, c.g, c.b], k * 3); fx.set([f, Math.max(near, 1 - smooth(h, -1.5, -0.5)), 4 * SF.ot], k * 3); uv.set([x / 26, z / 26], k * 2);
      if (i < n - 1 && j < n - 1) id.push(k, k + n, k + 1, k + 1, k + n, k + n + 1);
    }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setAttribute('color', new THREE.BufferAttribute(col, 3)); g.setAttribute('aFx', new THREE.BufferAttribute(fx, 3)); g.setAttribute('uv', new THREE.BufferAttribute(uv, 2)); g.setAttribute('aSpin', new THREE.BufferAttribute(new Float32Array(n * n * 4), 4)); g.setIndex(id); g.computeVertexNormals();
    if (!this.terrMat) {
      this.gridU = { value: 0 };
      this.terrU = { uTerrRef: { value: new THREE.Color(0x8b9358) }, uSand: { value: new THREE.Color() }, uRock: { value: new THREE.Color() }, uSnowLine: { value: 999 } };
      this.terrMat = makeMaterial({ roughness: 0.96 }, { key: 'terr', uniforms: { uGrid: this.gridU, ...this.terrU }, head: '\n#define TERR\nuniform float uGrid,uSnowLine; uniform vec3 uTerrRef,uSand,uRock;', color: `if(uGrid>.01){ vec2 gp=vW.xz/10.; vec2 gl=abs(fract(gp-.5)-.5)/fwidth(gp); float ln=1.-min(min(gl.x,gl.y),1.); float ins=step(0.,vW.x)*step(0.,vW.z)*step(vW.x,640.)*step(vW.z,640.); diffuseColor.rgb=mix(diffuseColor.rgb,vec3(1.),ln*.34*uGrid*ins*step(-.6,vW.y)); diffuseColor.rgb*=1.-(1.-ins)*.35*uGrid; }` });
    }
    { const T = this.terrU, d = new THREE.Color(0xdcc799), s = new THREE.Color(th.sand), r = new THREE.Color(th.rock), r0 = new THREE.Color(0x9c9280); T.uSand.value.setRGB(0.47 * s.r / d.r, 0.385 * s.g / d.g, 0.265 * s.b / d.b); T.uRock.value.setRGB(0.23 * r.r / r0.r, 0.21 * r.g / r0.g, 0.18 * r.b / r0.b); T.uSnowLine.value = th.snow; }
    this.terr?.geometry.dispose(); if (this.terr) this.terr.geometry = g; else { this.terr = new THREE.Mesh(g, this.terrMat); this.terr.receiveShadow = true; this.scene.add(this.terr); }
    this._waterMesh();
  }

  _waterMesh() {
    const d = new Uint8Array(N * N); for (let i = 0; i < d.length; i++) d[i] = this.blur[i] * 255; const t = new THREE.DataTexture(d, N, N, THREE.RedFormat); t.minFilter = t.magFilter = THREE.LinearFilter; t.needsUpdate = true;
    if (this.water) { this.maskU.value.dispose(); this.maskU.value = t; return; }
    this.maskU = { value: t }; const m = new THREE.MeshStandardMaterial({ color: 0x1f5f70, roughness: 0.09, metalness: 0.25, transparent: true, opacity: 0.9 });
    m.onBeforeCompile = (s) => { Object.assign(s.uniforms, { uW0: { value: new THREE.Vector3(...this.th.water[0]) }, uW1: { value: new THREE.Vector3(...this.th.water[1]) }, uTime: U.uTime, uMask: this.maskU, uNight: U.uNight, uWind: U.uWind, uMono: U.uMono }); s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vWp;').replace('#include <worldpos_vertex>', '#include <worldpos_vertex>\nvWp=(modelMatrix*vec4(transformed,1.)).xyz;');
      s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>
        varying vec3 vWp; uniform float uTime,uNight,uWind,uMono; uniform vec3 uW0,uW1; uniform sampler2D uMask;
        float wh(vec2 p){ return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453); } float wn(vec2 p){ vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f); return mix(mix(wh(i),wh(i+vec2(1,0)),f.x),mix(wh(i+vec2(0,1)),wh(i+vec2(1,1)),f.x),f.y); }
        float wv(vec2 p){ float t=uTime*.55; return wn(p*.16+vec2(t*.5,t*.2))*.55+wn(p*.43-vec2(t*.4,-t*.6))*.3+wn(p*1.05+vec2(-t,t*.8))*.15; }`)
        .replace('#include <normal_fragment_maps>', `float fd=1.-smoothstep(300.,1600.,length(vViewPosition)); vec2 e=vec2(.35,0.); float h0=wv(vWp.xz); vec3 wnm=normalize(vec3((h0-wv(vWp.xz+e.xy))*1.5*fd*(.7+uWind*.3),1.,(h0-wv(vWp.xz+e.yx))*1.5*fd*(.7+uWind*.3))); normal=normalize((viewMatrix*vec4(wnm,0.)).xyz);`)
        .replace('#include <color_fragment>', `#include <color_fragment>
        float mk=texture2D(uMask,clamp(vWp.xz/640.,0.,1.)).r; float deep=smoothstep(.5,.95,mk); diffuseColor.rgb=mix(uW0,uW1,deep); float fo=smoothstep(.045,0.,abs(mk-(.565+sin(uTime*.7+vWp.x*.05+vWp.z*.04)*.018)))*step(.45,wn(vWp.xz*.5+uTime*.2)); diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.9,.96,.97),fo*.55); diffuseColor.a=mix(.72,.96,deep); float sw=fract((mk-.52)*9.+uTime*.11+wn(vWp.xz*.03)*.8); float wash=smoothstep(.86,.97,sw)*(1.-smoothstep(.97,1.,sw))*smoothstep(.74,.56,mk)*step(.5,mk)*(.35+.65*wn(vWp.xz*.6)); float cap=smoothstep(.76-.03*uWind,.86-.03*uWind,wv(vWp.xz*vec2(.7,1.7)+3.))*smoothstep(.6,.9,wn(vWp.xz*.9+uTime*.4))*.8*smoothstep(1.1,2.6,uWind)*(1.-smoothstep(200.,900.,length(vViewPosition))); diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.86,.93,.95),clamp(wash*.6+cap*.75,0.,.9)); if(uMono>0.){ float l=dot(diffuseColor.rgb,vec3(.33)); diffuseColor.rgb=mix(diffuseColor.rgb,vec3(l*.6+.22),uMono*.8); }`); };
    const g = new THREE.PlaneGeometry(6400, 6400); g.rotateX(-Math.PI / 2); this.water = new THREE.Mesh(g, m); this.water.position.set(320, -1.7, 320); this.water.receiveShadow = true; this.scene.add(this.water);
  }

  // ------------------------------------------------------------------ ağaclar
  /** Foto teksturalar və ağac modelləri: bir dəfə, oyundan əvvəl */
  static assets(v, size) { return Promise.all([loadSurfaces(v, size), loadTrees(v), loadPeople(v), loadProps(v), loadAutos(v)]); }

  setTrees(list) {
    const key = list.length + ':' + list.reduce((a, b) => (a * 31 + b) | 0, 7); if (key === this.treeKey) return; this.treeKey = key; this.treeSet = new Set(list); const items = [];
    for (const t of list) { const x = (t % N) * T, z = ((t / N) | 0) * T; for (let k = 0; k < 2; k++) { const px = x + 2 + hash(t, k) * 6, pz = z + 2 + hash(k + 3, t) * 6, r = hash(t, k + 9); if (this.old29?.near(px, pz, 4.6)) continue; const kind = this.th.trees.palm && this.mask(px, pz) > 0.1 ? 'palm' : pick(this.th.trees, r); items.push([px, this.height(px, pz), pz, 1 + hash(t * 3, k) * 0.6, kind]); } }
    this.forest.set('in', items);
  }

  _outerTrees() {
    const items = [], want = Math.round(QUALITY[this.quality].outer * (this.th?.outer ?? 1)); let s = 1; for (let i = 0; i < want * 5 && items.length < want; i++) { const a = hash(s++, 1) * 6.283, r = 340 + Math.pow(hash(s++, 2), 1.5) * 1100, x = 320 + Math.cos(a) * r * 1.1, z = 320 + Math.sin(a) * r * 1.1; if (x > -6 && x < SIZE + 6 && z > -6 && z < SIZE + 6) continue; if (this.mask(x, z) > 0.2 || fbm(x * 0.008 + 3, z * 0.008) < 0.46) continue; if (Math.abs(z - 305) < 14 && x < 0) continue; const h = this.height(x, z); if (h > Math.min(105 * (this.th?.hills ?? 1), this.th.snow * 0.8)) continue; items.push([x, h - 0.2, z, 1.05 + hash(i, 5) * 0.75, pick(this.th.out, hash(i, 8))]); }
    this.forest.set('out', items);
  }

  // ------------------------------------------------------------------ yüklənmə
  load(state, catalog) {
    const th = themeOf(state.map); if (this.th !== th) { this.th = th; th.id = state.map; setTheme(th); if (LEAN) forget(); for (const [, g] of this.groups) { this.scene.remove(g); g.geometry.dispose(); g.dispose(); } this.groups.clear(); for (const k of ['planeM', 'shipM']) if (this[k]) { this.scene.remove(this[k]); this[k] = null; } this.sky.theme = th; if (this.terr) { this.scene.remove(this.water); this.water.geometry.dispose(); this.water = null; } }
    this.portraitTarget=null; this.state = state; this.catalog = catalog; this.life.reset(); this.birth.clear(); this.treeKey = null; this.roadKey = null; this.known = null;
    this._terrain(state.water); this._outerTrees(); this.setLayout(state.layout); this.setStatus(state.status, true); this.life.setData(state.agents, state.status.traffic); this.sky.set(state.status.weather, state.status.season, true); this._highway();
    if (!this.noMarkers) prewarm(state.status.unlocked || [], 2);
  }

  _highway() { if (this.hw) return; const g = new Geo(), n = 60; for (let i = 0; i < n; i++) { const x = -5 - i * T; g.flat(x, 1.25, 305, 10, 12, 0x454a50); for (const s of [-1, 1]) { g.flat(x, 1.27, 305 + s * 2.6, 4, 0.14, 0xf2f0e8); g.flat(x, 1.27, 305 + s * 5.6, 10, 0.14, 0xf0c04a); g.box(x, 0, 305 + s * 6.6, 10, 1.5, 1, 0xb9b1a2); } g.box(x, 1.2, 305, 10, 0.3, 0.7, 0xe4ddd0); if (i % 3 === 1) { g.cyl(x, 1.2, 305, 0.1, 0.07, 8, 0x39434a, 6); for (const s of [-1, 1]) g.box(x, 9, 305 + s * 1.3, 0.4, 0.14, 1.4, 0xffd89a, FX.GLOW); } } this.hw = new THREE.Mesh(g.build(), this.mat); this.hw.receiveShadow = true; this.scene.add(this.hw); for (let i = 0; i < this.terr.geometry.attributes.position.count; i++) { const p = this.terr.geometry.attributes.position, x = p.getX(i), z = p.getZ(i), d = Math.abs(z - 305); if (x < -2 && d < 60) p.setY(i, THREE.MathUtils.lerp(-0.1, p.getY(i), smooth(d, 16, 60))); } this.terr.geometry.computeVertexNormals(); this.hw.position.y = -1.2; }

  setLayout(l) {
    this.oldT = oldTiles(l); const roads = new Map(l.roads), rk = l.roads.map((r) => r.join()).join(';') + '|' + [...this.oldT].join() + '|' + (ERA.on ? ERA.i : ''); this.setTrees(l.trees);
    if (rk !== this.roadKey) { this.roadKey = rk; this.roads = roads; const { geo, lamps, plants, props } = buildRoads(roads, this.state.water, this.oldT); release(geo); wall29(this, roads); this.forest.set('road', plants); this.props.set(props); if (this.roadMesh) { this.roadMesh.geometry.dispose(); this.roadMesh.geometry = geo; } else { this.roadMesh = new THREE.Mesh(geo, this.mat); this.roadMesh.castShadow = this.roadMesh.receiveShadow = true; this.roadMesh.frustumCulled = false; this.scene.add(this.roadMesh); } this._lampPools(lamps); this.life.setNetwork(roads, this.state.water); }
    this.districts = l.districts; this.dmap = new Map(l.dmap); if (this.list.length) this._buildings();
  }

  _lampPools(lamps) {
    if (!this.poolTex) { const c = document.createElement('canvas'); c.width = c.height = 64; const x = c.getContext('2d'), g = x.createRadialGradient(32, 32, 1, 32, 32, 32); g.addColorStop(0, 'rgba(255,205,130,.85)'); g.addColorStop(0.45, 'rgba(255,190,110,.28)'); g.addColorStop(1, 'rgba(255,180,100,0)'); x.fillStyle = g; x.fillRect(0, 0, 64, 64); this.poolTex = new THREE.CanvasTexture(c); this.poolMat = new THREE.MeshBasicMaterial({ map: this.poolTex, color: 0xffcf94, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, opacity: 0, fog: false }); }
    if (this.pools) { this.scene.remove(this.pools); this.pools.geometry.dispose(); this.pools.dispose(); } const q = new THREE.PlaneGeometry(17, 17); q.rotateX(-Math.PI / 2); this.pools = new THREE.InstancedMesh(q, this.poolMat, Math.max(1, lamps.length)); this.pools.count = lamps.length; this.pools.frustumCulled = false; this.pools.renderOrder = 2; lamps.forEach(([x, z], i) => { O.position.set(x, 0.3, z); O.rotation.set(0, 0, 0); O.scale.setScalar(1); O.updateMatrix(); this.pools.setMatrixAt(i, O.matrix); }); this.scene.add(this.pools);
  }

  setStatus(st, first) { this.st22 = st; this.sky.moonDay = st.day || 0;
    this.v25 = st.v25 || {}; this.v26 = st.v26 || {}; this.v27 = st.v27 || {}; this.v28 = st.v28 || {}; this.floodS = new Set(this.v25.flood || []); this.metro=st.metro11; this.protest = !!st.protest; this.campaign = !!st.campaign; this.trash = !!st.trash; if (st.roads22) { const r = st.roads22; this.roads22 = { worn: r.worn, fix: r.fix, wornS: new Set(r.worn), fixS: new Set(r.fix) }; } this.sky.storm = !!st.storm;
    if (st.festival !== this.festival) { this.festival = st.festival; if (this.list && this.ruins) this._buildings(); }
    this.ruins = (st.ruins || []).map(([id, type, x, z, rot, size, cause, cost, clear, age]) => ({ id: -id, rid: id, type: 'ruin', ruinOf: type, level: size, v: cause === 'fire' ? 1 : 0, x, z, rot, size, cause, cost, clear, age, flags: 0, res: 0, work: 0 })); const cat = this.catalog.buildings; this.list = st.buildings.map(([id, type, x, z, rot, level, flags, res, work, eff, built, e]) => ({ id, type, x, z, rot, level, flags, res, work, eff, built, e, size: cat[type].size })); const ids = new Set(this.list.map((b) => b.id));
    if (!first && this.known) for (const b of this.list) { const o = this.known.get(b.id); if (!o || o.level !== b.level) { this.birth.set(b.id, U.uTime.value); this.life.dust((b.x + b.size / 2) * T, (b.z + b.size / 2) * T, b.size); } if (o && b.flags & 16 && !(o.flags & 16)) this.life.fireTruck(b.id); }
    if (!first && this.known) for (const [id, o] of this.known) if (!ids.has(id)) this.life.dust((o.x + o.size / 2) * T, (o.z + o.size / 2) * T, o.size * 1.4);
    this.byId = new Map(this.list.map((b) => [b.id, b])); this.known = this.byId; this.occ.clear(); for (const b of [...this.list, ...this.ruins]) for (let i = 0; i < b.size; i++) for (let j = 0; j < b.size; j++) this.occ.set((b.z + j) * N + b.x + i, b.id); this._buildings(); urban(this,st.metro11); (this.old29 ||= new Shore29(this)).build(); this.sky.set(st.weather, st.season); this.life.setData(null, st.traffic);
  }

  tint(b) { if (this.oldT?.has((b.z + (b.size >> 1)) * N + b.x + (b.size >> 1)) && this.metro?.colors?.[b.id] == null) return STYLE.stone[(b.id * 5 + (b.id >> 2)) % 4]; if(this.metro?.colors?.[b.id]!=null)return paints[this.metro.colors[b.id]]; const c = ((b.z + (b.size >> 1)) * N + b.x + (b.size >> 1)), d = this.districts.find((q) => q.id === this.dmap.get(c)), p = STYLE[d?.style || this.th.style] || STYLE.mixed; return p[(b.id * 5 + (b.id >> 2)) % p.length]; }

  /** Hava limanından qalxan təyyarə və kruiz limanına gələn gəmi */
  _traffic(dt) {
    const ap = this.list.find((b) => b.type === 'airport'), cr = this.list.find((b) => b.type === 'cruise');
    const one = (k, type, on) => { let m = this[k]; if (!on) { if (m) m.visible = false; return null; } if (!m) { m = this[k] = instanced(model(type, 1, 0).geo, this.mat, 1, this.depth); m.count = 1; m.castShadow = true; m.frustumCulled = false; m.geometry.attributes.iTint.setXYZ(0, 1, 1, 1); m.geometry.attributes.iData.setXYZ(0, 0.5, 1, 1); this.scene.add(m); } m.visible = true; return m; };
    this.tt = (this.tt || 0) + dt;
    const pm = one('planeM', 'jet', !!ap); if (pm) { const R = 520, th = (this.tt / 70) * Math.PI * 2, cx = ap.cx, cz = ap.cz - 10 + R, y = 4 + 140 * Math.pow(Math.sin(th / 2), 1.6);   // zolaqdan qalxıb böyük dairə vurur və geri enir
      const x = cx + Math.sin(th) * R * 1.3, z = cz - Math.cos(th) * R, dx = Math.cos(th) * R * 1.3, dz = Math.sin(th) * R; O.position.set(x, y, z); O.rotation.set(0, Math.atan2(dx, dz), 0); O.rotateZ(-0.35 * Math.sin(th) ** 2); O.rotateX(-0.12 * Math.cos(th / 2)); O.scale.setScalar(1); O.updateMatrix(); pm.setMatrixAt(0, O.matrix); pm.instanceMatrix.needsUpdate = true; }
    const sm = one('shipM', 'liner', !!cr); if (sm) {
      if (!cr.sea || cr.seaFor !== cr.id) { let best = null; for (let a = 0; a < 16; a++) { const an = a / 16 * Math.PI * 2, w = this.mask(cr.cx + Math.sin(an) * 70, cr.cz + Math.cos(an) * 70); if (!best || w > best[1]) best = [an, w]; } cr.sea = best[0]; cr.seaFor = cr.id; }
      const p = (this.tt % 140) / 140, k = p < 0.3 ? 1 - p / 0.3 : p < 0.7 ? 0 : (p - 0.7) / 0.3, e = k * k * (3 - 2 * k), d = 40 + e * 380, an = cr.sea;   // gəlir, 40% dayanır, gedir
      O.position.set(cr.cx + Math.sin(an) * d + Math.cos(an) * 14, -0.3, cr.cz + Math.cos(an) * d - Math.sin(an) * 14); O.rotation.set(0, an + (p < 0.3 ? Math.PI : 0), 0); O.scale.setScalar(1); O.updateMatrix(); sm.setMatrixAt(0, O.matrix); sm.instanceMatrix.needsUpdate = true; }
  }
  variant(b) { if (ERA.on && b.e != null && b.e < 3) { const v = eraVariant(b); if (v != null) return v; }
    const c = (b.z + (b.size >> 1)) * N + b.x + (b.size >> 1); return this.oldT?.has(c) && old29(b.type) >= 0 ? 200 + (b.id * 5 + (b.id >> 2)) % old29(b.type) : variantOf(b.type, b.id); }   // V29: İçərişəhər rayonunda evlər daş memarlıqdadır
  models(b) { return b.type === 'ruin' ? null : model(b.type, b.level, this.variant(b)); }
  _buildings() {
    const by = new Map(), c = new THREE.Color(), green = []; this.emitters = [];
    for (const b of (this.film == null ? [...this.list, ...this.ruins] : this.list.filter((q) => (q.built ?? 0) <= this.film))) { const v = b.type === 'ruin' ? b.v : this.variant(b), k = `${b.type}|${b.level}|${v}`; if (b.type === 'ruin' && b.v && b.age < 12) this.emitters.push({ x: (b.x + b.size / 2) * T, y: 1.5, z: (b.z + b.size / 2) * T, s: 0.5 + b.size * 0.3 }); b.key = k; b.cx = (b.x + b.size / 2) * T; b.cz = (b.z + b.size / 2) * T; const md = model(b.type, b.level, v); b.h = md.h; (by.get(k) || by.set(k, []).get(k)).push(b);
      { const a = b.rot * Math.PI / 2, cs = Math.cos(a), sn = Math.sin(a); for (const [x, y, z, s, q] of md.plants) green.push([b.cx + x * cs + z * sn, y, b.cz - x * sn + z * cs, s, q]); }
      if (!(b.flags & 49)) for (const [x, y, z, s] of md.smoke) { const a = b.rot * Math.PI / 2, cs = Math.cos(a), sn = Math.sin(a); this.emitters.push({ x: b.cx + x * cs + z * sn, y, z: b.cz - x * sn + z * cs, s, steam: b.type === 'powerplant' }); } if (b.flags & 16) this.emitters.push({ fire: true, x: b.cx, y: Math.min(b.h, 30), z: b.cz, r: b.size * 8 }); if (this.festival === 'novruz' && (b.type === 'novruz' || b.type === 'park' || b.type === 'bigpark')) this.emitters.push({ fire: true, x: b.cx + 3, y: 0.5, z: b.cz + 3, r: 2.5 }); }
    this.forest.set('bld', green); for (const [k, g] of this.groups) if (!by.has(k)) g.count = 0;
    for (const [k, l] of by) {
      let m = this.groups.get(k); if (!m || m.instanceMatrix.count < l.length) { if (m) { this.scene.remove(m); m.geometry.dispose(); m.dispose(); } const [t, lv, v] = k.split('|'); m = instanced(model(t, +lv, +v).geo, this.mat, Math.ceil(l.length * 1.5) + 2, this.depth); m.castShadow = m.receiveShadow = true; this.groups.set(k, m); this.scene.add(m); }
      m.count = l.length; m.items = l; const T3 = m.geometry.attributes.iTint, D = m.geometry.attributes.iData; l.forEach((b, i) => { this._mat(b, 1); m.setMatrixAt(i, O.matrix); c.set(b.type === 'ruin' ? 0xffffff : this.tint(b)); T3.setXYZ(i, c.r, c.g, c.b); const occ = b.type === 'ruin' ? 0 : b.res + b.work > 0 || !['housing', 'commerce', 'industry'].includes(this.catalog.buildings[b.type].cat) ? 1 : 0.12; D.setXYZ(i, hash(b.id, 3), 1, b.flags & 51 ? 0 : occ); }); m.instanceMatrix.needsUpdate = T3.needsUpdate = D.needsUpdate = true;
    }
    signs(this);
    // Fasad işıqlarını bir çağırışla səkiyə yayırıq.
    const shops=this.list.filter(b=>labels[b.type] && !(b.flags&34));
    if(this.poolMat && shops.length && (!this.entryGlow || this.entryGlow.instanceMatrix.count<shops.length)){
      if(this.entryGlow){this.scene.remove(this.entryGlow);this.entryGlow.geometry.dispose();this.entryGlow.dispose();}
      const plane=new THREE.PlaneGeometry(8.4,5.6).rotateX(-Math.PI/2);
      this.entryGlow=new THREE.InstancedMesh(plane,this.poolMat,shops.length*2);
      this.entryGlow.frustumCulled=false;
      this.scene.add(this.entryGlow);
    }
    if(this.entryGlow){
      this.entryGlow.count=shops.length;
      shops.forEach((b,i)=>{
        const a=b.rot*Math.PI/2;
        O.position.set(b.cx+4.25*Math.sin(a),b.type==='wedding'?.62:.28,b.cz+4.25*Math.cos(a));
        O.rotation.set(0,a,0);O.scale.setScalar(1);O.updateMatrix();
        this.entryGlow.setMatrixAt(i,O.matrix);
      });
      this.entryGlow.instanceMatrix.needsUpdate=true;
    }
    this._placeMarkers();
  }

  _mat(b, k) { O.position.set(b.cx, 0, b.cz); O.rotation.set(0, b.rot * Math.PI / 2, 0); O.scale.set(1, k, 1); O.updateMatrix(); }

  _births() {
    if(this.cranes)this.cranes.count=0; if(this.scaf)this.scaf.count=0;
    if(!this.birth.size)return;
    const t=U.uTime.value;
    for(const [id,start] of this.birth){
      const b=this.byId.get(id);
      if(!b){this.birth.delete(id);continue;}
      const heavy=b.size>1||b.h>8;
      const site=this.metro?.sites?.[id],now=Date.now()/1000-this.clock11;
      const k=site?Math.min(1,Math.max(0,(now-site[0])/Math.max(.1,site[1]-site[0]))):Math.min(1,(t-start)/(heavy?4.8:2.6));
      const m=this.groups.get(b.key),i=m?.items?.indexOf(b);
      if(i>=0){
        const floors=Math.max(3,Math.ceil(b.h/3));
        const step=k*floors,base=Math.floor(step);
        const progress=(base+Math.min(1,(step-base)*1.46))/floors;
        const D=m.geometry.attributes.iData;D.setY(i,k>=1?1:-Math.max(.4,progress*(b.h+.5)));D.needsUpdate=true;   // V29: bina uzanmır, mərtəbələr üst-üstə tikilir
        if(k<1&&b.h>5){ const sc=this.scaf||=scaffold28(this); if(sc.count<24){ const e=b.size*9.7,hh=Math.min(b.h,progress*b.h+2.6); O.position.set(b.cx,0,b.cz);O.rotation.set(0,b.rot*Math.PI/2,0);O.scale.set(e,hh,e);O.updateMatrix();sc.setMatrixAt(sc.count++,O.matrix);sc.instanceMatrix.needsUpdate=true; } }
      }
      if(k>=1){this.birth.delete(id);continue;}
      if(heavy||site){
        const crane=this.cranes ||= scaffold(this);
        if(crane.count>=16)continue;
        const side=b.size*4.57;
        O.position.set(b.cx-side,0,b.cz+side);
        O.rotation.set(0,.62+.35*Math.sin(k*5),0);
        O.scale.set(b.size*.78,Math.max(1,(b.h*k+5)/10),1);
        O.updateMatrix();crane.setMatrixAt(crane.count++,O.matrix);crane.instanceMatrix.needsUpdate=true;
      }
    }
    signs(this);
  }


  // ------------------------------------------------------------------ işarələr
  _markers() { this.mk = []; this.mkTex = {}; }
  async icon(name, color) { const key = name + color; if (!this.mkTex[key]) { const s = document.getElementById('i-' + name), t = new THREE.Texture(); this.mkTex[key] = t; t.colorSpace = THREE.SRGBColorSpace; const im = new Image(); im.onload = () => { const c = document.createElement('canvas'); c.width = c.height = 96; const x = c.getContext('2d'); x.fillStyle = 'rgba(0,0,0,.25)'; x.beginPath(); x.arc(48, 51, 40, 0, 7); x.fill(); x.fillStyle = color; x.beginPath(); x.arc(48, 46, 40, 0, 7); x.fill(); x.lineWidth = 5; x.strokeStyle = '#fff'; x.stroke(); x.drawImage(im, 24, 22, 48, 48); t.image = c; t.needsUpdate = true; }; im.src = 'data:image/svg+xml,' + encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round">${s ? s.innerHTML : ''}</svg>`); } return this.mkTex[key]; }
  async _placeMarkers() {
    const want = []; for (const b of this.list) { const f = b.flags; const i = f & 16 ? ['flame', '#e2402c'] : f & 1 ? ['route', '#e07b1f'] : f & 2 ? ['zap', '#d9a012'] : f & 4 ? ['droplet', '#2b8fd0'] : f & 32 ? ['power-off', '#6b767c'] : null; if (i) want.push([b, i]); } if (this.noMarkers) want.length = 0; const l = want.slice(0, 70), run = (this.mkRun = (this.mkRun || 0) + 1), tex = await Promise.all(l.map(([, i]) => this.icon(...i))); if (run !== this.mkRun) return;
    for (let i = 0; i < Math.max(l.length, this.mk.length); i++) { let s = this.mk[i]; if (!s) { s = this.mk[i] = new THREE.Sprite(new THREE.SpriteMaterial({ depthTest: false, sizeAttenuation: false, transparent: true, fog: false, toneMapped: false })); s.renderOrder = 20; this.scene.add(s); } s.visible = i < l.length; if (!s.visible) continue; s.material.map = tex[i]; s.material.needsUpdate = true; s.base = l[i][0].h + 5; s.position.set(l[i][0].cx, s.base, l[i][0].cz); }
  }

  // ------------------------------------------------------------------ xəritə qatları, seçim, önizləmə
  _overlay() { this.ovData = new Uint8Array(N * N * 4); this.ovTex = new THREE.DataTexture(this.ovData, N, N); this.ovTex.colorSpace = THREE.SRGBColorSpace; this.ovTex.magFilter = THREE.LinearFilter; this.ovTex.minFilter = THREE.LinearFilter; const g = new THREE.PlaneGeometry(SIZE, SIZE); g.rotateX(-Math.PI / 2); const uv = g.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setY(i, 1 - uv.getY(i)); this.ov = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ map: this.ovTex, transparent: true, depthWrite: false, opacity: 0.9, fog: false, toneMapped: false })); this.ov.position.set(SIZE / 2, 0.42, SIZE / 2); this.ov.visible = false; this.ov.renderOrder = 4; this.scene.add(this.ov); this.monoGoal = 0; }
  _pads() { const mk = (c, o) => { const g = new THREE.PlaneGeometry(1, 1); g.rotateX(-Math.PI / 2); const m = new THREE.InstancedMesh(g, new THREE.MeshBasicMaterial({ color: c, transparent: true, opacity: o, depthWrite: false, fog: false, toneMapped: false }), 1700); m.count = 0; m.frustumCulled = false; m.renderOrder = 6; this.scene.add(m); return m; }; this.padOk = mk(0x46d38a, 0.5); this.padBad = mk(0xf0503c, 0.55); const g = new THREE.RingGeometry(0.955, 1, 72); g.rotateX(-Math.PI / 2); this.ring = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.85, depthWrite: false, fog: false, toneMapped: false })); const d = new THREE.CircleGeometry(1, 72); d.rotateX(-Math.PI / 2); this.disc = new THREE.Mesh(d, new THREE.MeshBasicMaterial({ color: 0x49c4d6, transparent: true, opacity: 0.16, depthWrite: false, fog: false })); this.ring.visible = this.disc.visible = false; this.ring.renderOrder = this.disc.renderOrder = 5; this.scene.add(this.ring, this.disc); const sg = new Geo(); for (const [a, b, r] of [[-1, -1, 0], [1, -1, 0], [1, 1, 0], [-1, 1, 0]]) { sg.box(a * 0.5 - a * 0.11, 0, b * 0.5, 0.22, 0.02, 0.03, 0xffffff); sg.box(a * 0.5, 0, b * 0.5 - b * 0.11, 0.03, 0.02, 0.22, 0xffffff); } this.sel = new THREE.Mesh(sg.build(), new THREE.MeshBasicMaterial({ color: 0xffffff, fog: false, toneMapped: false, depthTest: false, transparent: true })); this.sel.visible = false; this.sel.renderOrder = 8; this.scene.add(this.sel); }

  setOverlay(values, ramp, sharp) { if (!values) { this.ov.visible = false; this.monoGoal = 0; return; } const c = new THREE.Color(); for (let i = 0; i < N * N; i++) { const v = values[i]; if (v === -1 || v === undefined) { this.ovData[i * 4 + 3] = 0; continue; } const s = typeof ramp === 'function' ? ramp(v) : mix(ramp, v / 100, c); c.set(s); this.ovData.set([Math.round(Math.pow(c.r, 1 / 2.2) * 255), Math.round(Math.pow(c.g, 1 / 2.2) * 255), Math.round(Math.pow(c.b, 1 / 2.2) * 255), 205], i * 4); } this.ovTex.magFilter = sharp ? THREE.NearestFilter : THREE.LinearFilter; this.ovTex.needsUpdate = true; this.ov.visible = true; this.monoGoal = 1; }

  pads(ok, bad = []) { for (const [m, l] of [[this.padOk, ok], [this.padBad, bad]]) { m.count = Math.min(1700, l.length); for (let i = 0; i < m.count; i++) { const [x, z] = l[i]; O.position.set(x * T + 5, 0.5, z * T + 5); O.rotation.set(0, 0, 0); O.scale.set(9.4, 1, 9.4); O.updateMatrix(); m.setMatrixAt(i, O.matrix); } m.instanceMatrix.needsUpdate = true; } }
  setGhost(type, x, z, rot, ok, radius) {
    if (!type) { if (this.ghost) this.ghost.visible = false; this.ring.visible = this.disc.visible = false; return; }
    const s = this.catalog.buildings[type].size; if (!this.ghost || this.ghost.kind !== type) { if (this.ghost) { this.scene.remove(this.ghost); this.ghost.geometry.dispose(); this.ghost.dispose(); } if (!this.ghostMat) { this.ghostMat = makeMaterial({ transparent: true, opacity: 0.82 }, { key: 'ghost', uniforms: { uGh: (this.ghU = { value: new THREE.Color() }) }, head: 'uniform vec3 uGh;', emissive: 'totalEmissiveRadiance=glow*.4+uGh*.34;', color: 'diffuseColor.rgb=mix(diffuseColor.rgb,uGh,.28);' }); } this.ghost = instanced(model(type, 1, 0).geo, this.ghostMat, 1); this.ghost.kind = type; this.ghost.geometry.attributes.iTint.setXYZ(0, 0.92, 0.88, 0.78); this.scene.add(this.ghost); }
    this.ghost.visible = true; this.ghU.value.set(ok ? 0x54d08a : 0xf0432f); O.position.set((x + s / 2) * T, 0.15, (z + s / 2) * T); O.rotation.set(0, rot * Math.PI / 2, 0); O.scale.setScalar(1); O.updateMatrix(); this.ghost.setMatrixAt(0, O.matrix); this.ghost.instanceMatrix.needsUpdate = true;
    this.ring.visible = this.disc.visible = radius > 0; if (radius) for (const m of [this.ring, this.disc]) { m.position.set((x + s / 2) * T, m === this.ring ? 0.62 : 0.56, (z + s / 2) * T); m.scale.set(radius * T, 1, radius * T); }
  }
  select(b, radius) { this.selected = b?.id || null; this.sel.visible = !!b; if (b) { this.sel.position.set(b.cx, 0.6, b.cz); this.sel.base = b.size * T + 1.5; } this.ring.visible = this.disc.visible = !!b && radius > 0; if (b && radius) for (const m of [this.ring, this.disc]) { m.position.set(b.cx, m === this.ring ? 0.62 : 0.56, b.cz); m.scale.set(radius * T, 1, radius * T); } }

  tileAt(px, py) { this.ray.setFromCamera(new THREE.Vector2((px / this.w) * 2 - 1, 1 - (py / this.h) * 2), this.camera); const p = new THREE.Vector3(); if (!this.ray.ray.intersectPlane(this.ground, p)) return null; return { x: Math.floor(p.x / T), z: Math.floor(p.z / T), p }; }
  pick(px, py) {
    const v = new THREE.Vector3(); let best = null, bd = 17; if (this.cam.dist < 420) for (const l of [this.life.walkers, this.life.cars]) for (const q of l) { if (q.x === undefined) continue; v.set(q.x, 1.4, q.z).project(this.camera); if (v.z > 1) continue; const d = Math.hypot((v.x + 1) / 2 * this.w - px, (1 - v.y) / 2 * this.h - py); if (d < bd) { bd = d; best = q; } } if (best) return { kind: 'mover', mover: best };
    const t = this.tileAt(px, py), box = new THREE.Box3(), hit = new THREE.Vector3(); let bb = null, dd = 1e9; for (const b of this.list) { const h = b.size * T / 2 - 0.8; box.min.set(b.cx - h, 0, b.cz - h); box.max.set(b.cx + h, Math.max(2, b.h * 0.94), b.cz + h); if (this.ray.ray.intersectBox(box, hit)) { const d = hit.distanceTo(this.camera.position); if (d < dd) { dd = d; bb = b; } } }
    if (!bb && t) { const r = this.ruins.find((q) => t.x >= q.x && t.x < q.x + q.size && t.z >= q.z && t.z < q.z + q.size); if (r) return { kind: 'ruin', ruin: r }; }
    return bb ? { kind: 'building', building: bb } : t ? { kind: 'tile', ...t } : null;
  }

  // ------------------------------------------------------------------ kamera
  frontage(b) {
    const a=b.rot*Math.PI/2, span=b.size*T;
    const half=Math.tan(this.camera.fov*Math.PI/360);
    const dist=Math.max(16,span*.35+Math.max(b.h*.62,span*.31,span*.6/this.camera.aspect)/half);
    this.focus(b.cx+Math.sin(a)*span*.15,b.cz+Math.cos(a)*span*.15,dist);
    const g=this.goal;
    g.yaw+=Math.atan2(Math.sin(a+.21-g.yaw),Math.cos(a+.21-g.yaw));
    g.pitch=b.h>18?.36:.248;
    this.portraitTarget={x:g.x,z:g.z,h:b.h*.49,dist};
  }
  focus(x, z, dist) { this.portraitTarget=null; this.goal.x = x; this.goal.z = z; if (dist) this.goal.dist = dist; this.life.follow = null; }
  pan(dx, dy) { const k = this.cam.dist * 2 * Math.tan(this.camera.fov * Math.PI / 360) / this.h, c = Math.cos(this.cam.yaw), s = Math.sin(this.cam.yaw), f = 1 / Math.max(0.45, Math.sin(this.cam.pitch)); this.goal.x -= (dx * c + dy * f * s) * k; this.goal.z -= (-dx * s + dy * f * c) * k; this.life.follow = null; this._lim(); }
  orbit(dx, dy) { this.goal.yaw -= dx * 0.0055; this.goal.pitch = clamp(this.goal.pitch + dy * 0.0042, 0.13, 1.45); }
  zoom(f) { this.goal.dist = clamp(this.goal.dist * f, 16, 900); }
  _lim() { this.goal.x = clamp(this.goal.x, -40, SIZE + 40); this.goal.z = clamp(this.goal.z, -40, SIZE + 40); }
  _camera(dt) {
    if(this.street)return this.street(dt);
    const g = this.goal, c = this.cam, f = this.life.follow; if (f && f.x !== undefined) { g.x = f.x; g.z = f.z; }
    const walk = this.walk && f && f.x !== undefined;                                     // göz səviyyəsində gəzinti: izlənən sakinin arxasından
    if (walk) { const lx = this._wx ?? f.x, lz = this._wz ?? f.z, dx = f.x - lx, dz = f.z - lz; if (dx * dx + dz * dz > 0.0004) g.yaw = Math.atan2(-dx, -dz); this._wx = f.x; this._wz = f.z; g.pitch = 0.12; g.dist = 6; if (this.camera.near !== 0.3) { this.camera.near = 0.3; this.camera.updateProjectionMatrix(); } }
    else if (this.camera.near !== 2 && !this.cockpit) { this.camera.near = 2; this.camera.updateProjectionMatrix(); this._wx = this._wz = null; if (this.walkWas) { g.pitch = 0.72; g.dist = 62; } }
    this.walkWas = walk; const k = 1 - Math.exp(-dt * (f ? 12 : 8)); c.target.x += (g.x - c.target.x) * k; c.target.z += (g.z - c.target.z) * k; c.yaw += (g.yaw - c.yaw) * k; c.pitch += (g.pitch - c.pitch) * k; c.dist += (g.dist - c.dist) * k; const pt=this.portraitTarget;
    if(pt && (f || Math.hypot(pt.x-g.x,pt.z-g.z)>.15 || g.dist>pt.dist*1.6))this.portraitTarget=null;
    const targetY=walk ? 1.7 : (this.portraitTarget?.h ?? clamp(c.dist*.03,1,12));
    c.target.y+=(targetY-c.target.y)*k;
    const p = this.camera.position; p.set(c.target.x + Math.sin(c.yaw) * Math.cos(c.pitch) * c.dist, c.target.y + Math.sin(c.pitch) * c.dist, c.target.z + Math.cos(c.yaw) * Math.cos(c.pitch) * c.dist); if (this.blur) p.y = Math.max(p.y, this.height(p.x, p.z) + 4); let need = 0; for (const [a, b] of [[0, 0], [4, 0], [-4, 0], [0, 4], [0, -4]]) { const q = this.byId.get(this.occ.get(Math.floor((p.z + b) / T) * N + Math.floor((p.x + a) / T))); if (q && !walk) need = Math.max(need, q.h + 5 - p.y); } this.lift = (this.lift || 0) + (need - (this.lift || 0)) * (1 - Math.exp(-dt * 6)); p.y += this.lift; this.camera.lookAt(c.target); if (this.cockpit && f && f.x !== undefined) { const lx = this._cx ?? f.x, lz = this._cz ?? f.z, dx = f.x - lx, dz = f.z - lz; if (dx * dx + dz * dz > 0.0004) this._cr = Math.atan2(dx, dz); this._cx = f.x; this._cz = f.z; const r = this._cr ?? 0, sx = Math.sin(r), sz = Math.cos(r), hi = f.kind === 'bus' || f.kind === 'truck' || f.kind === 'tram' ? 2.9 : f.r === undefined ? 1.65 : 1.45; p.set(f.x + sx * 1.0, hi, f.z + sz * 1.0); if (this.camera.near !== 0.2) { this.camera.near = 0.2; this.camera.updateProjectionMatrix(); } this.camera.lookAt(f.x + sx * 30, hi - 0.8, f.z + sz * 30); }
  }

  frame(dt, simDt) {
    dt = Math.min(dt, 0.1); U.uTime.value += dt; this.sky.hour = (this.sky.hour + simDt * this.hourSpeed) % 24; this._camera(dt); this.sky.update(dt, this.cam); const n = U.uNight.value; this.poolMat && (this.poolMat.opacity = n * 0.8); if (this.bloom) { this.bloom.strength = 0.1 + n * 0.2; this.bloom.threshold = 0.95 - n * 0.12; }
    this.renderer.toneMappingExposure = 1.12 + n * 0.2; U.uMono.value += (this.monoGoal - U.uMono.value) * (1 - Math.exp(-dt * 7)); if (this.gridU) this.gridU.value += ((this.gridOn ? 1 : 0) - this.gridU.value) * (1 - Math.exp(-dt * 8)); this._births();motion(this,U.uTime.value);
    if (this.state) { this._traffic(dt); this.old29?.update(Math.min(simDt, 0.25)); } if (this.festival && U.uNight.value > 0.55 && (this.fw = (this.fw || 0) - dt) < 0) { this.fw = 22 + Math.random() * 10; const b = (this.festival === 'graduation' && this.list.find((q) => q.type === 'university')) || this.list.find((q) => q.type === 'novruz' || q.type === 'boulevard' || q.type === 'cityhall'); if (b) this.life.fireworks(b.cx, b.cz, this.festival === 'newyear' ? 24 : 14); } this.life.update(Math.min(this.pedestrian?dt:simDt, 0.12), dt, this.sky.hour, this.cam, QUALITY[this.quality].post ? 1 : 0.55); const a = U.uTime.value, photo=document.body.classList.contains("photo"); for (const s of this.mk) if (s.visible) { s.material.opacity=photo?0:1; const k = 0.031 * (this.w < 700 ? 1.25 : 1) * (this.cam.dist > 500 ? 0.7 : 1); s.scale.set(k, k, 1); s.position.y = s.base + Math.sin(a * 2.4 + s.position.x) * 0.8; } if (this.sel.visible) this.sel.scale.set(this.sel.base + Math.sin(a * 4) * 0.5, 12, this.sel.base + Math.sin(a * 4) * 0.5);
    this.forest.update(this.cam); this._near(); this.render();
  }
  _near() { const n = clamp(this.cam.dist * 0.04, 0.6, 12); if (Math.abs(n - this.camera.near) > n * 0.1) { this.camera.near = n; this.camera.updateProjectionMatrix(); } }
  /** V38: boş instans qrupları çəkilişə getmir, kölgə xəritəsi hər ikinci kadrda yenilənir */
  _cull() { this.scene.traverse((o) => { if (o.isInstancedMesh) { if (o.count === 0) { if (o.layers.mask) { o.userData.lm = o.layers.mask; o.layers.mask = 0; } } else if (!o.layers.mask) o.layers.mask = o.userData.lm || 1; } }); const sm = this.renderer.shadowMap; sm.autoUpdate = false; if ((this.fno = (this.fno || 0) + 1) % 2) sm.needsUpdate = true; }
  render() { this._cull(); if (this.focus28) this.focus28.enabled = !!this.dof; if (this.composer) this.composer.render(); else this.renderer.render(this.scene, this.camera); }

  // ------------------------------------------------------------------ tikinti menyusu üçün real model şəkilləri
  thumbs(types) {
    const r = new THREE.WebGLRenderer({ antialias: true, alpha: true, preserveDrawingBuffer: true }); r.setSize(232, 168); r.toneMapping = THREE.ACESFilmicToneMapping; r.toneMappingExposure = 1.02; const s = new THREE.Scene(), c = new THREE.PerspectiveCamera(26, 232 / 168, 1, 2000), l = new THREE.DirectionalLight(0xfff0d8, 3.4); l.position.set(4, 6, 5); s.add(l, new THREE.HemisphereLight(0xd8ecff, 0xa79c7c, 2.1)); const out = {}, sv = [U.uNight.value, U.uSnow.value, U.uCloud.value, U.uWet.value, U.uMono.value]; [U.uNight, U.uSnow, U.uCloud, U.uWet, U.uMono].forEach((u) => { u.value = 0; }); const g0 = U.uGrass.value.clone(), l0 = U.uLeaf.value.clone(), l1 = U.uLeaf2.value.clone(); U.uGrass.value.set(1, 1, 1); U.uLeaf.value.set(0x6ba445); U.uLeaf2.value.set(0x7bb04f); const mat = makeMaterial({}, { key: 'thumb' });
    for (const t of types) { const md = t === 'tree' ? { geo: new Geo().box(0, -0.2, 0, 5, 0.2, 5, 0x5d8a4a, FX.GRASS).build(), plants: [[0, 0, 0, 1, 'leaf']], h: 6 } : t === 'road' || t === 'avenue' ? { geo: buildRoads(new Map([-1, 0, 1].map((i) => [32 * N + 32 + i, t])), '0'.repeat(N * N)).geo.translate(-325, 0, -325), h: 5 } : model(t, 1, 0), m = instanced(md.geo, mat, 1); m.geometry.attributes.iTint.setXYZ(0, 0.9, 0.79, 0.62); m.setMatrixAt(0, new THREE.Matrix4()); s.add(m); const gr = Forest.group(md.plants || []); s.add(gr); const box = t === 'tree' ? new THREE.Box3().setFromObject(gr) : new THREE.Box3().setFromBufferAttribute(md.geo.attributes.position), sz = box.getSize(new THREE.Vector3()), k = box.getCenter(new THREE.Vector3()), R = Math.max(sz.x, sz.z) * 0.62 + sz.y * 0.42; c.position.set(k.x + R * 1.7, k.y + R * 1.5, k.z + R * 2.5); c.lookAt(k.x, k.y - sz.y * 0.02, k.z); r.render(s, c); out[t] = r.domElement.toDataURL('image/webp', 0.9); s.remove(m, gr); m.geometry.dispose(); m.dispose(); if (LEAN && types.indexOf(t) % 8 === 7) forget(); }
    if (LEAN) forget();
    [U.uNight, U.uSnow, U.uCloud, U.uWet, U.uMono].forEach((u, i) => { u.value = sv[i]; }); U.uGrass.value.copy(g0); U.uLeaf.value.copy(l0); U.uLeaf2.value.copy(l1); mat.dispose(); r.dispose(); r.forceContextLoss(); return out;
  }
}
function mix(ramp, k, c) { k = clamp(k, 0, 1) * (ramp.length - 1); const i = Math.min(ramp.length - 2, Math.floor(k)); return c.set(ramp[i]).lerp(new THREE.Color(ramp[i + 1]), k - i); }
