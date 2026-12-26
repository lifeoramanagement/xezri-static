// Səma, günəş/ay, duman, yağış, qar, şimşək və mövsüm rəngləri.
import * as THREE from 'three';
import { U } from './geo.js';
import { LiveEnv } from './kino29.js';

const C = (h) => new THREE.Color(h);
const lerpStops = (stops, h, out) => {
  let i = 0;
  while (i < stops.length - 2 && h >= stops[i + 1][0]) i++;
  const [a, ca] = stops[i], [b, cb] = stops[i + 1], k = THREE.MathUtils.smoothstep(h, a, b);
  return out.copy(ca).lerp(cb, k);
};
const stops = (o) => Object.entries(o).map(([h, c]) => [parseFloat(h), C(c)]).sort((a, b) => a[0] - b[0]);
const TOP = stops({ 0: 0x0a1530, 4.8: 0x14254a, 6: 0x47679c, 7.5: 0x3f83c4, 12: 0x2f7dcb, 17.5: 0x3f7fbd, 19.2: 0x4a5d94, 20.6: 0x17284f, 24: 0x0a1530 });
const HOR = stops({ 0: 0x1b2b4a, 4.8: 0x37456e, 6: 0xf0a988, 7.5: 0xd9e3e6, 12: 0xc4dfec, 17.5: 0xf0dcc0, 19.2: 0xf59a68, 20.6: 0x46496b, 21.8: 0x22355a, 24: 0x182947 });
const SUN = stops({ 0: 0x7f9fdc, 5.2: 0x7f9fdc, 6: 0xff9d66, 8: 0xffe2b8, 12: 0xfff3dc, 17: 0xffe0ac, 19: 0xff9657, 20.2: 0x8a8fd0, 21: 0x7f9fdc, 24: 0x7f9fdc });

const SEASON = [
  { leaf: 0x8e8468, leaf2: 0x7d7a5f, grass: [0.92, 0.86, 0.8] },                // qış
  { leaf: 0x84a84c, leaf2: 0xa3b55a, grass: [0.96, 1.08, 0.84] },               // yaz
  { leaf: 0x5f8a3c, leaf2: 0x7d9c4c, grass: [1.04, 1.0, 0.84] },                // yay
  { leaf: 0xd18a30, leaf2: 0xb4542c, grass: [1.05, 0.97, 0.8] },               // payız
];
const WX = {
  sunny: { cover: 0.18, dim: 1, fog: 1 }, cloudy: { cover: 0.72, dim: 0.62, fog: 0.85 }, rain: { cover: 0.95, dim: 0.42, fog: 0.6, rain: 1 },
  storm: { cover: 1, dim: 0.3, fog: 0.5, rain: 1.6, bolt: 1 }, snow: { cover: 0.85, dim: 0.6, fog: 0.55, snow: 1 }, fog: { cover: 0.6, dim: 0.6, fog: 0.2 },
  wind: { cover: 0.45, dim: 0.9, fog: 0.9, wind: 3.4 }, heat: { cover: 0.05, dim: 1.08, fog: 0.8 }, hail: { cover: 1, dim: 0.38, fog: 0.55, rain: 0.7 },
};

export class Sky {
  constructor(scene, renderer) {
    this.scene = scene;
    this.hour = 9; this.wx = { cover: 0.2, dim: 1, fog: 1, rain: 0, snow: 0, wind: 1 }; this.flash = 0; this.season = 1; this.weather = 'sunny'; this.snowAmt = 0; this.wet = 0;
    this.sun = new THREE.DirectionalLight(0xffffff, 3);
    this.sun.castShadow = true;
    this.sun.shadow.mapSize.set(2048, 2048);
    this.sun.shadow.bias = -0.00009; this.sun.shadow.normalBias = 0.092;
    this.hemi = new THREE.HemisphereLight(0xbfd9f0, 0x8d8262, 1.1);
    scene.add(this.sun, this.sun.target, this.hemi);
    this.fog = scene.fog = new THREE.Fog(0xcfe0ea, 700, 2700);
    this.u = { uTop: { value: new THREE.Color() }, uHor: { value: new THREE.Color() }, uSun: { value: new THREE.Vector3() }, uSunC: { value: new THREE.Color() }, uCover: { value: 0.2 }, uNight: U.uNight, uTime: U.uTime, uFlash: { value: 0 }, uMoon: { value: new THREE.Vector3(0, 1, 0) }, uPhase: { value: 0.5 }, uBow: { value: 0 } };
    this.dome = new THREE.Mesh(new THREE.SphereGeometry(3600, 32, 20), new THREE.ShaderMaterial({
      uniforms: this.u, side: THREE.BackSide, depthWrite: false, fog: false,
      vertexShader: 'varying vec3 vD; void main(){ vD=normalize(position); gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }',
      fragmentShader: `varying vec3 vD; uniform vec3 uTop,uHor,uSun,uSunC,uMoon; uniform float uCover,uNight,uTime,uFlash,uPhase,uBow;
        float h2(vec2 p){ return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453); }
        float vn(vec2 p){ vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f); return mix(mix(h2(i),h2(i+vec2(1,0)),f.x),mix(h2(i+vec2(0,1)),h2(i+vec2(1,1)),f.x),f.y); }
        float fb(vec2 p){ float a=.5,s=0.; for(int i=0;i<5;i++){ s+=a*vn(p); p=p*2.03+17.; a*=.5; } return s; }
        void main(){ vec3 d=normalize(vD); float e=max(d.y,0.); vec3 c=mix(uHor,uTop,pow(smoothstep(0.,.62,e),.62));
          float s=max(dot(d,normalize(uSun)),0.); c+=uSunC*(pow(s,900.)*6.+pow(s,24.)*.28+pow(s,5.)*.1)*(1.-uCover*.75);
          vec2 q=floor(d.xz/(d.y+.25)*190.); float st=step(.993,h2(q))*smoothstep(.05,.3,d.y)*uNight*(1.-uCover); c+=st*(.35+.65*h2(q+9.))*(.6+.4*sin(uTime*2.+h2(q+3.)*40.))*mix(vec3(1.,.86,.7),vec3(.75,.85,1.),h2(q+5.)); vec3 mD=normalize(uMoon); float mc=dot(d,mD); if(mc>.995&&uNight>.05){ vec3 rt=normalize(cross(mD,vec3(0.,1.,0.))),up=cross(rt,mD); vec2 mp=vec2(dot(d,rt),dot(d,up))/.024; float r2=dot(mp,mp); float pa=uPhase*6.2832; vec3 nrm=vec3(mp,sqrt(max(0.,1.-r2))); float lit=smoothstep(-.06,.06,dot(nrm,vec3(sin(pa),0.,-cos(pa)))); float cr=.82+.18*vn(mp*5.+3.)-.12*smoothstep(.55,.75,vn(mp*2.3+7.)); vec3 mcol=vec3(.96,.94,.86)*(.07+.95*lit)*cr; float k=(1.-smoothstep(.96,1.,r2))*uNight*(1.-uCover*.85); c=mix(c,mcol*1.05,k); c+=vec3(.6,.65,.75)*pow(max(mc,0.),2600.)*.35*uNight*(1.-uCover)*(.3+.7*abs(sin(pa*.5))); }
          if(d.y>.02){ vec2 p=d.xz/(d.y+.12)*1.5+uTime*.004; float n=fb(p); float m=smoothstep(.62-uCover*.45,.95-uCover*.35,n); vec3 cl=mix(uHor*1.05+.08,vec3(1.),.45*(1.-uNight)); cl=mix(cl,uHor*.62,uCover*.55*smoothstep(.3,.9,fb(p+.35))); c=mix(c,cl,m*smoothstep(.02,.2,d.y)*.92); }
          if(uBow>.01){ float ang=acos(clamp(dot(d,-normalize(uSun)),-1.,1.)); float bt=(ang-.69)/.065; if(bt>0.&&bt<1.){ float hh=(1.-bt)*.78; vec3 sp=clamp(vec3(abs(hh*6.-3.)-1.,2.-abs(hh*6.-2.),2.-abs(hh*6.-4.)),0.,1.); sp=mix(sp,vec3(1.),.15); c+=sp*.5*uBow*sin(bt*3.1416)*smoothstep(0.,.06,d.y)*(1.-uNight); } }   // göy qurşağı: günəşin əks tərəfində 42°
          c+=uFlash*.6; gl_FragColor=vec4(c,1.); #include <colorspace_fragment> }`.replace('#include', '\n#include').replace('fragment> }', 'fragment>\n}'),
    }));
    this.dome.renderOrder = -10; this.dome.frustumCulled = false;
    scene.add(this.dome);
    this._env(renderer); this.live = new LiveEnv(this, renderer);
    this._precip();
    this._top = new THREE.Color(); this._hor = new THREE.Color(); this._g = new THREE.Color(); this._t = new THREE.Color();
    this.leaf = C(SEASON[1].leaf); this.leaf2 = C(SEASON[1].leaf2); this.grass = new THREE.Color(1, 1, 1);
  }

  _env(renderer) {
    const s = new THREE.Scene(), g = new THREE.SphereGeometry(50, 24, 12);
    const m = new THREE.Mesh(g, new THREE.ShaderMaterial({ side: THREE.BackSide, vertexShader: 'varying vec3 d; void main(){ d=normalize(position); gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }', fragmentShader: 'varying vec3 d; void main(){ float e=normalize(d).y; vec3 c=e>0.?mix(vec3(.86,.9,.92),vec3(.34,.45,.6),pow(e,.55)):mix(vec3(.5,.48,.42),vec3(.2,.2,.17),-e); c+=vec3(1.,.9,.7)*pow(max(dot(normalize(d),normalize(vec3(.5,.5,.3))),0.),40.)*4.; gl_FragColor=vec4(c,1.); }' }));
    s.add(m);
    const p = new THREE.PMREMGenerator(renderer);
    this.scene.environment = p.fromScene(s, 0.02).texture;
    p.dispose(); g.dispose(); m.material.dispose();
  }

  _precip() {
    const n = 5000, pos = new Float32Array(n * 6), k = new Float32Array(n * 2), sn = new Float32Array(n * 3);
    for (let i = 0; i < n; i++) { const a = [Math.random(), Math.random(), Math.random()]; pos.set([...a, ...a], i * 6); k.set([0, 1], i * 2); sn.set(a, i * 3); }
    const mk = (geo, line, frag) => new (line ? THREE.LineSegments : THREE.Points)(geo, new THREE.ShaderMaterial({
      transparent: true, depthWrite: false, fog: false, uniforms: { uTime: U.uTime, uC: { value: new THREE.Vector3() }, uA: { value: 0 }, uS: { value: 200 }, uWind: U.uWind },
      vertexShader: `${line ? 'attribute float k;' : ''} uniform float uTime,uS,uWind; uniform vec3 uC; varying float vA;
        void main(){ vec3 p=position*uS; p.y-=uTime*${line ? '95.' : '9.'}; p.x+=uTime*uWind*${line ? '6.' : '3.'}${line ? '' : '+sin(uTime*.8+position.y*40.)*2.'}; p=mod(p-uC+uS*.5,uS)-uS*.5+uC; ${line ? 'p.y+=k*uS*.011; p.x-=k*uWind*uS*.0008;' : ''}
        vec4 m=viewMatrix*vec4(p,1.); gl_Position=projectionMatrix*m; vA=smoothstep(0.,.15,1.-abs(p.y-uC.y)/uS*2.); ${line ? '' : 'gl_PointSize=clamp(uS*3.2/-m.z,1.5,7.);'} }`,
      fragmentShader: `uniform float uA; varying float vA; void main(){ ${frag} }`,
    }));
    const g1 = new THREE.BufferGeometry(); g1.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g1.setAttribute('k', new THREE.BufferAttribute(k, 1));
    const g2 = new THREE.BufferGeometry(); g2.setAttribute('position', new THREE.BufferAttribute(sn, 3));
    this.rain = mk(g1, true, 'gl_FragColor=vec4(.75,.84,.92,uA*vA*.34);');
    this.snow = mk(g2, false, 'float d=length(gl_PointCoord-.5); gl_FragColor=vec4(1.,1.,1.,uA*vA*smoothstep(.5,.15,d)*.9);');
    for (const m of [this.rain, this.snow]) { m.frustumCulled = false; m.visible = false; this.scene.add(m); }
  }

  set(weather, season, instant) {
    this.weather = weather; this.season = season;
    if (instant) this.update(60, null, true);
  }

  update(dt, cam, warm) {
    const h = this.hour, w = WX[this.weather] || WX.sunny, k = 1 - Math.exp(-dt * 0.5), t = this.wx;
    for (const q of ['cover', 'dim', 'fog', 'rain', 'snow']) t[q] += ((w[q] || 0) - t[q]) * k;
    t.wind += ((this.storm ? 4.2 : w.wind || (w.rain ? 1.8 : 1)) - t.wind) * k;   // güclü Xəzri: ağaclar daha çox əyilir
    U.uWind.value = t.wind;
    const S = SEASON[this.season], ks = 1 - Math.exp(-dt * 0.25);
    const tl = this.theme?.leaf || [1, 1, 1], tg = this.theme?.grass || [1, 1, 1]; this.leaf.lerp(this._g.set(S.leaf).multiply(this._t.setRGB(...tl)), ks); this.leaf2.lerp(this._g.set(S.leaf2).multiply(this._t.setRGB(...tl)), ks); this.grass.lerp(this._g.setRGB(...S.grass), ks);
    U.uLeaf.value.copy(this.leaf); U.uLeaf2.value.copy(this.leaf2); U.uGrass.value.copy(this.grass);
    const snowT = this.season === 0 ? (this.weather === 'snow' ? 0.9 : 0.4) : 0;
    this.snowAmt += (snowT - this.snowAmt) * (warm ? 1 : 1 - Math.exp(-dt * 0.07)); U.uSnow.value = this.snowAmt;
    this.wet += ((w.rain ? 1 : 0) - this.wet) * (1 - Math.exp(-dt * 0.2)); U.uWet.value = this.wet;
    // günəş
    const long = [0.8, 0, -0.5, 0.3][this.season], rise = 5.6 + long, set = 19.8 - long, day = h > rise && h < set;
    const f = day ? (h - rise) / (set - rise) : ((h - set + 24) % 24) / (24 - set + rise), a = f * Math.PI;
    const el = Math.sin(a) * (day ? 0.95 : 0.7) * [0.62, 0.85, 1, 0.75][this.season];
    this.dir = new THREE.Vector3(-Math.cos(a), Math.max(0.1, el), day ? 0.42 : -0.3).normalize();
    { const mf = ((h - set + 24) % 24) / (24 - set + rise), ma = Math.min(1, Math.max(0, mf)) * Math.PI; this.u.uMoon.value.set(Math.cos(ma) * 0.8, Math.max(0.1, Math.sin(ma) * 0.3), -0.5).normalize(); this.u.uPhase.value = ((this.moonDay || 0) % 29.5) / 29.5; }   // ay: gecə səmada, fazası oyun gününə görə
    const night = 1 - THREE.MathUtils.smoothstep(h, rise - 0.7, rise + 1) * (1 - THREE.MathUtils.smoothstep(h, set - 1, set + 0.6));
    U.uNight.value = Math.min(1, night + (1 - t.dim) * 0.15 * (night < 0.5));
    U.uLit.value = h < 5 ? 0.16 : h < 7 ? 0.4 : h > 23 ? 0.34 : h > 21.5 ? 0.42 : 0.52;
    U.uCloud.value = (0.25 + t.cover * 0.5) * (1 - night) * (t.cover < 0.8 ? 1 : 0.25);
    lerpStops(TOP, h, this._top); lerpStops(HOR, h, this._hor);
    const gray = this._g.setRGB(0.5, 0.55, 0.6).multiplyScalar(1 - night * 0.86);
    this._top.lerp(gray, Math.max(0, t.cover - 0.35) * 0.95); this._hor.lerp(gray.multiplyScalar(1.28), Math.max(0, t.cover - 0.35) * 0.95);
    this.u.uTop.value.copy(this._top); this.u.uHor.value.copy(this._hor); this.u.uSun.value.copy(this.dir); this.u.uCover.value = t.cover;
    lerpStops(SUN, h, this.sun.color); this.u.uSunC.value.copy(this.sun.color).multiplyScalar(night > 0.5 ? 0.35 : 1);
    if (t.rain > 0.5) this.rained = true; if (this.rained && t.rain < 0.12 && h > 7 && h < 18) { this.rained = false; this.bow = 1; } this.bow = Math.max(0, (this.bow || 0) - dt / 150); this.u.uBow.value = Math.min(1, this.bow * 4) * (1 - t.cover * 0.6);   // yağışdan sonra göy qurşağı
    if (w.bolt && Math.random() < dt * 0.14) { this.flash = 1; this.onThunder?.(); }
    this.flash *= Math.exp(-dt * 7); this.u.uFlash.value = this.flash;
    const edge = THREE.MathUtils.smoothstep(el, 0.02, 0.3);
    const od = Math.pow(t.dim, 2.4); this.sun.intensity = (night > 0.5 ? 1.25 : 4.3 * (0.35 + 0.65 * edge)) * (t.dim >= 1 ? 1 : 0.1 + 0.9 * od) * (night > 0.5 ? 1 : 1 - night * 0.9) + this.flash * 4; this.sun.shadow.intensity = Math.min(1, 0.3 + 0.7 * od);   // buludlu havada kölgələr yumşalır, işıq yayılır
    this.hemi.color.copy(this._top).lerp(this._hor, 0.62); { const c = this.hemi.color, l = (c.r + c.g + c.b) / 3; c.lerp(this._g.setRGB(l, l, l), 0.35 * (1 - night)); } this.hemi.groundColor.setRGB(0.42, 0.37, 0.28).multiplyScalar(1 - night * 0.55);
    this.hemi.intensity = (1.06 * (0.75 + 0.35 * t.dim) + 0.55 * Math.max(0, 1 - t.dim)) * (1 + night * 1.5) * (1 - 0.3 * this.snowAmt) + this.flash * 2; this.sun.intensity *= 1 - 0.25 * this.snowAmt;   // qarda işıq əks olunur: kadr ağappaq olmasın
    this.scene.environmentIntensity = 0.74 * (1 - night * 0.45) * (0.6 + 0.4 * t.dim) + 0.22 * Math.max(0, 1 - t.dim) * (1 - night);
    this.fog.color.copy(this._hor); this.fog.near = 290 * t.fog + 52; this.fog.far = 500 + 1680 * t.fog;
    this.live.update(dt, this.liveEvery || 1.6);
    if (!cam) return;
    this.dome.position.copy(cam.position);
    const size = THREE.MathUtils.clamp(cam.dist * 1.5, 90, 520);
    for (const [m, v] of [[this.rain, t.rain], [this.snow, t.snow]]) { m.visible = v > 0.03; m.material.uniforms.uA.value = Math.min(1, v); m.material.uniforms.uC.value.copy(cam.position).lerp(cam.target, 0.45); m.material.uniforms.uS.value = size; }
    const r = THREE.MathUtils.clamp(cam.dist * 1.03, 33, 460), sc = this.sun.shadow.camera;
    // kölgə xəritəsi teksel şəbəkəsinə yapışdırılır ki, hərəkətdə titrəməsin
    const step = (r * 2) / this.sun.shadow.mapSize.x * 4, tx = Math.round(cam.target.x / step) * step, tz = Math.round(cam.target.z / step) * step;
    this.sun.target.position.set(tx, 0, tz); this.sun.position.set(tx, 0, tz).addScaledVector(this.dir, 700);
    if (Math.abs(sc.right - r) > r * 0.06 || warm) { sc.left = sc.bottom = -r; sc.right = sc.top = r; sc.near = 50; sc.far = 1500; sc.updateProjectionMatrix(); }
  }
}
