// V29 · Kino işığı: dəniz və yaş küçədə şəhərin əksi, günəş şüaları, hava dərinliyi, rəng işlənməsi, foto fokusu.
// Tikinti iskeləsi və dron uçuşu da buradadır. world.js və main.js çağırır.
import * as THREE from 'three';
import { Pass, FullScreenQuad } from 'three/addons/postprocessing/Pass.js';
import { Geo, FX, U, instanced } from './geo.js';

const O = new THREE.Object3D(), clamp = THREE.MathUtils.clamp;
const VS = 'varying vec2 vUv; void main(){ vUv=uv; gl_Position=vec4(position.xy,0.,1.); }';
const NOISE = `
float h12(vec2 p){ vec3 q=fract(vec3(p.xyx)*.1031); q+=dot(q,q.yzx+33.33); return fract((q.x+q.y)*q.z); }
float vn(vec2 p){ vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f); return mix(mix(h12(i),h12(i+vec2(1,0)),f.x),mix(h12(i+vec2(0,1)),h12(i+vec2(1,1)),f.x),f.y); }`;

const FS = `
varying vec2 vUv; uniform sampler2D tC; uniform highp sampler2D tD; uniform mat4 uInv,uVP; uniform vec3 uCam,uSun,uSunC,uHor,uTop; uniform vec2 uSunUv,uRes;
uniform float uNear,uFar,uTime,uNight,uWet,uWind,uRay,uHaze,uMist,uGrade,uMono,uKeep,uSnow;
${NOISE}
vec3 wpos(vec2 uv,float d){ vec4 q=uInv*vec4(uv*2.-1.,d*2.-1.,1.); return q.xyz/q.w; }
float lin(float d){ return uNear*uFar/(uFar-(uFar-uNear)*d); }
float wv(vec2 p){ float t=uTime*.55; return vn(p*.16+vec2(t*.5,t*.2))*.55+vn(p*.43-vec2(t*.4,-t*.6))*.3+vn(p*1.05+vec2(-t,t*.8))*.15; }
void main(){
  vec3 c=texture2D(tC,vUv).rgb; float d=texture2D(tD,vUv).r; vec3 P=wpos(vUv,d); vec3 V=P-uCam; float dist=length(V); V/=max(dist,1e-4); float ld=lin(d);
  // ---- əks: dəniz və yaş səth
  if(d<1.&&uMono<.4){
    float px=dist*.0012; bool sea=abs(P.y+1.7)<.12+px; vec3 N=vec3(0.,1.,0.); float k=0.,rough=0.;
    if(sea&&V.y<-.004){
      float fd=1.-smoothstep(250.,1500.,dist); vec2 e=vec2(.6,0.); float h0=wv(P.xz); float a=(.32+.12*uWind)*fd;
      N=normalize(vec3((h0-wv(P.xz+e.xy))*a,1.,(h0-wv(P.xz+e.yx))*a)); float fr=pow(1.-max(0.,-dot(V,N)),4.); k=(.10+.9*fr)*(.8+.5*uNight); rough=.5;
    } else if(uWet>.04&&P.y>-.6&&P.y<1.1&&V.y<-.02&&dist<420.){
      vec3 q=normalize(cross(dFdx(P),dFdy(P)));
      if(abs(q.y)>.93){ float pud=smoothstep(.36,.6,vn(P.xz*.33)+.12*vn(P.xz*1.9)); float rip=uWet*.012; N=normalize(vec3((vn(P.xz*5.+uTime*3.)-.5)*rip,1.,(vn(P.xz*5.+9.-uTime*3.)-.5)*rip)); float fr=pow(1.-max(0.,-V.y),3.); k=uWet*(.16+.84*fr)*mix(.34,1.,pud)*(1.-smoothstep(250.,420.,dist))*(1.-uSnow*.8); rough=mix(1.,.15,pud); }
    }
    if(k>.012){
      vec3 R=reflect(V,N); R.y=max(R.y,.004); float j=h12(gl_FragCoord.xy+fract(uTime)*61.); float t=.6+dist*.004,st=t; bool hit=false; vec2 hu=vec2(0.); float tp=0.;
      for(int i=0;i<STEPS;i++){
        float tt=t+st*j; vec3 Q=P+R*tt; vec4 h=uVP*vec4(Q,1.); if(h.w<=0.) break; vec2 u=h.xy/h.w*.5+.5; if(u.x<0.||u.x>1.||u.y>1.||u.y<0.) break;
        float sd=texture2D(tD,u).r; float df=h.w-lin(sd);
        if(sd<1.&&df>0.&&df<st*2.2+2.5){ float a=tp,b=tt; for(int m=0;m<5;m++){ float mi=.5*(a+b); vec4 g=uVP*vec4(P+R*mi,1.); vec2 w=g.xy/g.w*.5+.5; if(g.w-lin(texture2D(tD,w).r)>0.){ b=mi; hu=w; } else a=mi; } if(hu==vec2(0.)) hu=u; hit=true; break; }
        tp=tt; t+=st; st*=GROW;
      }
      if(hit){ vec2 bl=vec2(1.2,3.2)*rough/uRes; vec3 r=vec3(0.); for(int i=-1;i<=1;i++) r+=min(texture2D(tC,hu+bl*float(i)).rgb,vec3(5.))*(i==0?.5:.25);
        vec2 ed=smoothstep(vec2(0.),vec2(.08),hu)*smoothstep(vec2(0.),vec2(.08),1.-hu); float w=clamp(k*(sea?1.15:1.),0.,.92)*ed.x*ed.y;
        c=mix(c,r*(sea?mix(vec3(.80,.92,.96),vec3(1.),uNight):vec3(.9)),w); }
      else if(!sea){ vec3 sk=mix(uHor,uTop,pow(smoothstep(0.,.62,R.y),.62)); c=mix(c,sk*.8,k*.42); }
    }
  }
  if(d<1.) c=min(c,vec3(mix(2.6,5.,uNight)));
  // ---- hava dərinliyi və səhər dumanı
  float sd0=max(dot(V,uSun),0.); vec3 air=mix(uHor,uHor*.55+uSunC*.42,pow(sd0,6.)*.75);
  if(d<1.){ float ha=(1.-exp(-max(dist-140.,0.)*.00042))*exp(-max(P.y-10.,0.)*.006)*uHaze; c=mix(c,air,clamp(ha,0.,.75));
    if(uMist>.01){ float m=(1.-exp(-dist*.0032))*smoothstep(26.,-2.,P.y+(vn(P.xz*.012+uTime*.03)-.5)*26.)*uMist; c=mix(c,uHor*.96+.02,clamp(m,0.,.85)); } }
  // ---- günəş şüaları
  if(uRay>.01){ vec2 dl=(uSunUv-vUv)/float(RAYS); vec2 u=vUv+dl*h12(gl_FragCoord.xy); float s=0.,dc=1.; for(int i=0;i<RAYS;i++){ if(u.x>=0.&&u.x<=1.&&u.y>=0.&&u.y<=1.) s+=step(1.,texture2D(tD,u).r)*dc; dc*=.965; u+=dl; } s/=float(RAYS); c+=uSunC*s*uRay*pow(sd0,7.); }
  // ---- rəng: kölgələr sərin, işıqlar isti
  float l=dot(c,vec3(.2126,.7152,.0722)); float g=uGrade*(1.-uMono);
  c=mix(c,c*mix(vec3(.90,.99,1.10),vec3(1.05,1.005,.94),smoothstep(.02,.65,l)),g); c=max(mix(vec3(l),c,1.+.10*g),0.); c*=mix(1.,pow(max(l,1e-4)/.18,.07),g);
  vec2 q=vUv-.5; c*=1.-dot(q,q)*.46*g; c*=1.+(h12(gl_FragCoord.xy+fract(uTime*7.)*91.)-.5)*.022*g;
  gl_FragColor=vec4(c,uKeep>.5?ld:1.);
}`;

const DOF = `varying vec2 vUv; uniform sampler2D tC; uniform float uF,uA; uniform vec2 uRes;
float coc(float z){ return clamp(abs(z-uF)/max(z,1.)*uA,0.,1.); }
void main(){ vec4 o=texture2D(tC,vUv); float r0=coc(o.a); float R=uRes.y*.012; float jt=fract(sin(dot(gl_FragCoord.xy,vec2(12.9898,78.233)))*43758.5453)*6.283; vec3 s=o.rgb; float w=1.;
  for(int i=1;i<44;i++){ float f=float(i),a=f*2.39996+jt,r=sqrt(f/44.)*R; vec4 q=texture2D(tC,vUv+vec2(cos(a),sin(a))*r/uRes); float c=q.a<o.a?coc(q.a):min(coc(q.a),max(r0,.02)); float k=smoothstep(r-1.5,r+1.5,c*R); float hl=1.+min(dot(q.rgb,vec3(.33)),4.)*1.4; s+=q.rgb*k*hl; w+=k*hl; }
  gl_FragColor=vec4(s/w,1.); }`;

/** RenderPass-dan dərhal sonra: rəng + dərinlik oxuyur */
export class Kino extends Pass {
  constructor(world, ultra) {
    super(); this.w = world; const v3 = () => ({ value: new THREE.Vector3() }), f = (x = 0) => ({ value: x });
    this.u = { tC: f(null), tD: f(null), uInv: { value: new THREE.Matrix4() }, uVP: { value: new THREE.Matrix4() }, uCam: v3(), uSun: v3(), uSunC: v3(), uHor: v3(), uTop: v3(), uSunUv: { value: new THREE.Vector2() }, uRes: { value: new THREE.Vector2(1, 1) }, uNear: f(1), uFar: f(6000), uTime: U.uTime, uNight: U.uNight, uWet: U.uWet, uWind: U.uWind, uMono: U.uMono, uSnow: U.uSnow, uRay: f(), uHaze: f(), uMist: f(), uGrade: f(1), uKeep: f() };
    this.m = new THREE.ShaderMaterial({ uniforms: this.u, defines: { STEPS: ultra ? 64 : 30, GROW: ultra ? '1.07' : '1.16', RAYS: ultra ? 36 : 18 }, vertexShader: VS, fragmentShader: FS, depthTest: false, depthWrite: false }); this.q = new FullScreenQuad(this.m);
  }
  setSize(w, h) { this.u.uRes.value.set(w, h); }
  render(r, write, read) {
    const u = this.u, w = this.w, c = w.camera, s = w.sky, n = U.uNight.value, x = s.wx;
    u.tC.value = read.texture; u.tD.value = read.depthTexture; u.uVP.value.multiplyMatrices(c.projectionMatrix, c.matrixWorldInverse); u.uInv.value.copy(u.uVP.value).invert(); u.uCam.value.setFromMatrixPosition(c.matrixWorld); u.uNear.value = c.near; u.uFar.value = c.far;
    const V = (a, q) => a.set(q.r, q.g, q.b); V(u.uHor.value, s.u.uHor.value); V(u.uTop.value, s.u.uTop.value); V(u.uSunC.value, s.u.uSunC.value); u.uSun.value.copy(s.dir || s.u.uSun.value).normalize();
    const p = u.uSun.value.clone().multiplyScalar(4000).add(u.uCam.value).project(c), fwd = c.getWorldDirection(new THREE.Vector3()).dot(u.uSun.value); u.uSunUv.value.set(p.x * .5 + .5, p.y * .5 + .5);
    const low = 1 - THREE.MathUtils.smoothstep(u.uSun.value.y, .15, .75), h = s.hour;
    u.uRay.value = (w.street ? .6 : 1) * (.16 + .5 * low) * (1 - n) * (1 - Math.min(1, x.cover * 1.05)) * clamp(fwd * 3, 0, 1);
    u.uHaze.value = (.2 + .8 * low) * (1 - n * .55) * (w.gridOn ? .4 : 1); u.uMist.value = ((s.weather === 'fog' ? .95 : 0) + (x.rain > .2 ? .2 : 0) + .6 * Math.max(0, 1 - Math.abs(h - 6.6) / 1.5) * (1 - x.wind * .12)) * (w.gridOn ? 0 : 1);
    u.uGrade.value = U.uLook.value > 1.5 ? 1 : U.uLook.value > .5 ? .55 : .5; u.uKeep.value = w.dof ? 1 : 0;
    r.setRenderTarget(this.renderToScreen ? null : write); this.q.render(r);
  }
  dispose() { this.m.dispose(); this.q.dispose(); }
}
/** Foto rejimində fokus: önü və ya arxanı bulanıqlaşdırır */
export class Focus extends Pass {
  constructor(world) { super(); this.w = world; this.u = { tC: { value: null }, uF: { value: 100 }, uA: { value: 3 }, uRes: { value: new THREE.Vector2(1, 1) } }; this.m = new THREE.ShaderMaterial({ uniforms: this.u, vertexShader: VS, fragmentShader: DOF, depthTest: false, depthWrite: false }); this.q = new FullScreenQuad(this.m); this.enabled = false; }
  setSize(w, h) { this.u.uRes.value.set(w, h); }
  render(r, write, read) { const d = this.w.dof || {}; this.u.tC.value = read.texture; this.u.uF.value = this.w.cam.dist * (d.k ?? 1); this.u.uA.value = d.a ?? 3; r.setRenderTarget(this.renderToScreen ? null : write); this.q.render(r); }
  dispose() { this.m.dispose(); this.q.dispose(); }
}

/** Canlı əks xəritəsi: şüşə və metal səmanın indiki halını (qürub, bulud, gecə) əks etdirir */
export class LiveEnv {
  constructor(sky, renderer) {
    this.sky = sky; this.p = new THREE.PMREMGenerator(renderer); this.s = new THREE.Scene(); this.rt = null; this.key = null; this.t = 9;
    this.s.add(new THREE.Mesh(new THREE.SphereGeometry(50, 32, 20), sky.dome.material));
    this.gm = new THREE.MeshBasicMaterial({ color: 0x777777, fog: false }); const g = new THREE.CircleGeometry(49, 32); g.rotateX(-Math.PI / 2); g.translate(0, -2, 0); this.s.add(new THREE.Mesh(g, this.gm));
    this.cm = new THREE.MeshBasicMaterial({ color: 0x555555, fog: false }); this.lm = new THREE.MeshBasicMaterial({ color: 0, fog: false }); const b = new THREE.BoxGeometry(1, 1, 1), n = 46; this.c1 = new THREE.InstancedMesh(b, this.cm, n); this.c2 = new THREE.InstancedMesh(b, this.lm, n * 3);
    for (let i = 0; i < n; i++) { const a = i / n * 6.283, r = 30 + 9 * Math.sin(i * 7.7), h = 3 + 6.5 * Math.abs(Math.sin(i * 12.9)), W = 2 + 1.6 * Math.abs(Math.sin(i * 4.1)); O.position.set(Math.sin(a) * r, h / 2 - 2, Math.cos(a) * r); O.rotation.set(0, a, 0); O.scale.set(W, h, W); O.updateMatrix(); this.c1.setMatrixAt(i, O.matrix); for (let j = 0; j < 3; j++) { O.position.set(Math.sin(a) * (r - W * .6), -1.4 + h * (.2 + .27 * j), Math.cos(a) * (r - W * .6)); O.scale.set(W * .7, .4, .1); O.updateMatrix(); this.c2.setMatrixAt(i * 3 + j, O.matrix); } }
    this.s.add(this.c1, this.c2);
  }
  update(dt, every) {
    this.t += dt; const s = this.sky, n = U.uNight.value, k = [s.hour * 5 | 0, s.wx.cover * 8 | 0, n * 8 | 0, U.uSnow.value * 4 | 0].join(); if (k === this.key || this.t < every) return; this.key = k; this.t = 0;
    const H = s.u.uHor.value, hg = s.hemi.groundColor; this.gm.color.setRGB(hg.r * (.25 + H.r * .75), hg.g * (.25 + H.g * .75), hg.b * (.25 + H.b * .75)); this.cm.color.copy(H).multiplyScalar(.5); this.lm.color.setRGB(1.6, 1.05, .6).multiplyScalar(n); this.c2.visible = n > .05;
    const o = this.rt, f = s.u.uFlash.value; s.u.uFlash.value = 0; this.rt = this.p.fromScene(this.s, .025, .1, 100); s.u.uFlash.value = f; s.scene.environment = this.rt.texture; o?.dispose();
  }
}

/** Tikinti iskeləsi: vahid qəfəs, bina ölçüsünə uzadılır */
export function scaffold28(w) {
  const g = new Geo(), pole = 0x8f979c, plank = 0x9a6a3f, net = 0x3f7d5c;
  for (const s of [-.5, .5]) for (let i = 0; i <= 5; i++) { const u = -.5 + i / 5; g.box(s, 0, u, .008, 1, .008, pole, FX.METAL); if (i && i < 5) g.box(u, 0, s, .008, 1, .008, pole, FX.METAL); }
  for (let j = 1; j <= 7; j++) for (const s of [-.5, .5]) { g.box(s, j / 7, 0, .045, .004, 1, plank); g.box(0, j / 7, s, 1, .004, .045, plank); g.box(s, j / 7 - .06, 0, .006, .0035, 1, pole, FX.METAL); g.box(0, j / 7 - .06, s, 1, .0035, .006, pole, FX.METAL); }
  for (const [x, z] of [[-.505, 0], [.505, 0]]) g.box(x, .72, z, .002, .27, .98, net); 
  const geo = g.build(), m = instanced(geo, w.mat, 24, w.depth); geo.dispose(); m.castShadow = true; m.count = 0; w.scene.add(m); return m;
}

/** Dron uçuşu: şəhərin özündən marşrut qurur (dəniz → siluet → məşhur bina → küçə → qürub) */
export function droneKeys(w) {
  const L = w.list; if (!L.length) return null; const cx = L.reduce((a, b) => a + b.cx, 0) / L.length, cz = L.reduce((a, b) => a + b.cz, 0) / L.length, sp = clamp(Math.sqrt(L.reduce((a, b) => a + (b.cx - cx) ** 2 + (b.cz - cz) ** 2, 0) / L.length), 40, 240);
  let sea = .7, best = -1; for (let i = 0; i < 24; i++) { const a = i / 24 * 6.283; let m = 0; for (const r of [1.2, 1.8, 2.4]) m += w.mask(clamp(cx + Math.sin(a) * sp * r, 0, 640), clamp(cz + Math.cos(a) * sp * r, 0, 640)); if (m > best) { best = m; sea = a; } }
  const tall = [...L].sort((a, b) => b.h - a.h)[0], STAR = ['landmark', 'wheel', 'opera', 'museum', 'stadium', 'funpark', 'cityhall', 'boulevard', 'bigpark', 'park'], star = STAR.map((t) => L.find((b) => b.type === t)).find(Boolean) || L[L.length >> 1];
  return [
    { x: cx + Math.sin(sea) * sp * 1.1, z: cz + Math.cos(sea) * sp * 1.1, yaw: sea, pitch: .14, dist: 260 }, { x: cx, z: cz, yaw: sea + .5, pitch: .2, dist: sp * 1.9 + 60 },
    { x: tall.cx, z: tall.cz, yaw: sea + 1.3, pitch: .34, dist: Math.max(90, tall.h * 1.7) }, { x: tall.cx, z: tall.cz, yaw: sea + 2.6, pitch: .5, dist: Math.max(110, tall.h * 1.9) },
    { x: star.cx, z: star.cz, yaw: sea + 3.4, pitch: .52, dist: 120 + star.size * 16 }, { x: star.cx, z: star.cz, yaw: sea + 4.7, pitch: .46, dist: 100 + star.size * 14 },
    { x: cx, z: cz, yaw: sea + 5.8, pitch: .55, dist: sp * 2.6 + 120 }, { x: cx, z: cz, yaw: sea + 6.6, pitch: .16, dist: sp * 2.4 + 160 }];
}
const cr = (a, b, c, d, t) => .5 * (2 * b + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t * t + (3 * b - a - 3 * c + d) * t * t * t);
export function drone(g, ic) {
  const w = g.world, K = droneKeys(w); if (!K) return g.ui.toast('Dron uçuşu üçün əvvəlcə bir neçə bina tikin.', 'plane'); const keep = { ...w.goal }, sp = g.speed; g.setSpeed(1); w.life.follow = null; document.body.classList.add('photo');
  const bar = document.createElement('div'); bar.id = 'photobar'; bar.innerHTML = `<div class="two"><button class="btn soft" data-x>${ic('x')} Bitir</button><button class="btn go" data-rec>${ic('video')} Videonu çək</button></div>`; bar.style.opacity = '.88'; document.body.append(bar); let t = 0, last = performance.now(), on = true; const SEG = 6;
  const at = (q) => { const n = K.length, i = Math.min(n - 2, Math.floor(q)), u = q - i, k = (j) => K[clamp(j, 0, n - 1)], f = (p) => cr(k(i - 1)[p], k(i)[p], k(i + 1)[p], k(i + 2)[p], u); return { x: f('x'), z: f('z'), yaw: f('yaw'), pitch: clamp(f('pitch'), .1, 1.2), dist: Math.max(45, f('dist')) }; };
  const stop = () => { if (!on) return; on = false; document.body.classList.remove('photo'); bar.remove(); Object.assign(w.goal, keep); g.setSpeed(sp); }, step = (now) => { if (!on) return; t += Math.min(.1, (now - last) / 1000); last = now; const q = t / SEG; if (q >= K.length - 1) return stop(); Object.assign(w.goal, at(q)); requestAnimationFrame(step); };
  Object.assign(w.goal, K[0]); requestAnimationFrame(step); bar.onclick = async (e) => { const b = e.target.closest('button'); if (!b) return; if (b.matches('[data-x]')) return stop(); on = false; await g.record(K, '169', bar); on = true; stop(); };
}
/** Küçədən evə: kamera binanın qapısına enir, ekran qaralır, sonra otaq açılır */
export async function enter28(g, bid) {
  const w = g.world, b = g.state && w.byId.get(bid), k = document.body.classList; if (!b || w.street || k.contains('cas-open') || k.contains('home-open') || document.hidden || matchMedia('(prefers-reduced-motion:reduce)').matches) return;
  const keep = { ...w.goal }, a = b.rot * Math.PI / 2, s = b.size * 5, f = document.createElement('div'); f.style.cssText = 'position:fixed;inset:0;background:#0b1114;opacity:0;pointer-events:none;z-index:60;transition:opacity .38s ease-in'; document.body.append(f); w.life.follow = null; w.portraitTarget = null;
  const yaw = a + Math.atan2(Math.sin(0), 1), cur = w.cam.yaw, to = cur + Math.atan2(Math.sin(yaw - cur), Math.cos(yaw - cur)), from = { ...w.goal, yaw: cur, dist: w.cam.dist, pitch: w.cam.pitch, x: w.cam.target.x, z: w.cam.target.z }, end = { x: b.cx + Math.sin(a) * s, z: b.cz + Math.cos(a) * s, yaw: to, pitch: .13, dist: 16 }, T0 = performance.now(), D = 1050;
  await new Promise((ok) => { const bail = setTimeout(ok, D + 700), step = () => { const t = Math.min(1, (performance.now() - T0) / D), e = t * t * (3 - 2 * t); for (const q in end) w.goal[q] = from[q] + (end[q] - from[q]) * e; if (t > .62) f.style.opacity = 1; if (t < 1) requestAnimationFrame(step); else { clearTimeout(bail); ok(); } }; requestAnimationFrame(step); });
  setTimeout(() => { Object.assign(w.goal, keep); f.style.transition = 'opacity .4s'; f.style.opacity = 0; setTimeout(() => f.remove(), 450); }, 160);
}
