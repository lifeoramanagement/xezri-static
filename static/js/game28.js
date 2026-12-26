// Mini-oyunlar (V28): taksi sür (sərnişini götür və apar), vertolyotla yanğını söndür.
import * as THREE from 'three';
import { Geo, FX, T, instanced } from './geo.js';
import { esc, ic } from './ui.js';

const N = 64;
/** Ekranda basılı saxlanan düymələr + klaviatura oxları. keys: up, down, left, right, act */
function controls(extra = '') {
  const keys = new Set(), pad = document.createElement('div');
  pad.style.cssText = 'position:fixed;left:0;right:0;bottom:calc(16px + env(safe-area-inset-bottom));display:flex;justify-content:space-between;align-items:flex-end;padding:0 14px;z-index:60;pointer-events:none';
  const b = (k, icon, label) => `<button data-g="${k}" aria-label="${label}" style="pointer-events:auto;width:62px;height:62px;border-radius:31px;border:0;background:#1d2b36cc;color:#fff;margin:4px;touch-action:none">${ic(icon)}</button>`;
  pad.innerHTML = `<div>${b('left', 'arrow-left', 'Sola')}${b('right', 'arrow-right', 'Sağa')}</div><div style="display:flex;flex-direction:column;align-items:center">${extra}${b('up', 'arrow-up', 'İrəli')}${b('down', 'arrow-down', 'Geri')}</div>`;
  document.body.append(pad);
  for (const x of pad.querySelectorAll('[data-g]')) { x.onpointerdown = (e) => { x.setPointerCapture(e.pointerId); keys.add(x.dataset.g); }; x.onlostpointercapture = () => keys.delete(x.dataset.g); }
  const map = { arrowup: 'up', w: 'up', arrowdown: 'down', s: 'down', arrowleft: 'left', a: 'left', arrowright: 'right', d: 'right', ' ': 'act' };
  const kd = (e) => { const k = map[e.key.toLowerCase()]; if (!k) return; keys.add(k); e.preventDefault(); e.stopImmediatePropagation(); };
  const ku = (e) => { const k = map[e.key.toLowerCase()]; if (!k) return; keys.delete(k); e.stopImmediatePropagation(); };
  addEventListener('keydown', kd, true); addEventListener('keyup', ku, true);
  return { keys, pad, dispose() { removeEventListener('keydown', kd, true); removeEventListener('keyup', ku, true); pad.remove(); } };
}

function hud(html) { const h = document.createElement('div'); h.style.cssText = 'position:fixed;top:calc(70px + env(safe-area-inset-top));left:50%;transform:translateX(-50%);background:#1d2b36e6;color:#fff;padding:10px 14px;border-radius:14px;z-index:60;font-size:14px;text-align:center;max-width:90vw'; h.innerHTML = html; document.body.append(h); return h; }

/** Hündür işıqlı sütun: götürmə və çatdırma nöqtəsi */
function beacon(w, color) { const m = new THREE.Mesh(new THREE.CylinderGeometry(1.6, 1.6, 30, 16, 1, true), new THREE.MeshBasicMaterial({ color, transparent: true, opacity: 0.35, depthWrite: false, side: THREE.DoubleSide })); m.position.y = 15; w.scene.add(m); return m; }

export function startTaxi(g) {
  const w = g.world, L = w.life; if (!L.roads?.size) return g.ui.toast('Taksi üçün əvvəlcə yol çəkin.', 'car');
  if (g.endMini) g.endMini(); g.panels.close?.(); g.setToolOff?.(); const sp = g.speed; g.setSpeed(1);
  const R = [...L.roads.keys()], tile = (x, z) => ((z / T) | 0) * N + ((x / T) | 0), road = (x, z) => L.roads.has(tile(x, z));
  const start = R[(Math.random() * R.length) | 0], P = { x: (start % N) * T + 5, z: ((start / N) | 0) * T + 5, r: 0, v: 0, name: 'Sizin taksiniz', why: 'Taksi sürürsünüz', long: 4.4, kind: 'car' };
  const g0 = new Geo(); g0.box(0, 0.3, 0, 1.8, 0.7, 4.2, 0xffcc1a, FX.PAINT); g0.box(0, 0.95, -0.2, 1.6, 0.55, 2.2, 0x2a3a48, FX.GLASS); g0.box(0, 1.52, -0.2, 0.7, 0.2, 0.32, 0xfff4c4, FX.GLOW); for (const z of [-1.3, 1.3]) for (const x of [-0.86, 0.86]) g0.cyl(x, 0.32, z, 0.34, 0.34, 0.25, 0x1c1d1f, 10); g0.box(0, 0.55, 2.11, 1.4, 0.18, 0.02, 0xfff8e0, FX.GLOW);
  const car = instanced(g0.build(), w.mat, 1, w.depth); car.count = 1; car.castShadow = true; car.geometry.attributes.iTint.setXYZ(0, 1, 1, 1); w.scene.add(car);
  const O = new THREE.Object3D(); let stage = 'pick', from = null, to = null, fare = 0, total = 0, trips = 0, done = false;
  const far = (min, max) => { for (let i = 0; i < 60; i++) { const t = R[(Math.random() * R.length) | 0], d = Math.abs((t % N) - Math.floor(P.x / T)) + Math.abs(((t / N) | 0) - Math.floor(P.z / T)); if (d >= min && d <= max) return t; } return R[(Math.random() * R.length) | 0]; };
  const pickB = beacon(w, 0x3aff7a), dropB = beacon(w, 0xff8a1a); dropB.visible = false;
  const place = (m, t) => { m.position.x = (t % N) * T + 5; m.position.z = ((t / N) | 0) * T + 5; };
  const next = () => { from = far(3, 9); place(pickB, from); pickB.visible = true; dropB.visible = false; stage = 'pick'; };
  next();
  const top = hud(''), ctl = controls(`<button data-x style="pointer-events:auto;border:0;border-radius:12px;background:#f0604d;color:#fff;padding:8px 14px;margin-bottom:6px">${ic('x')} Bitir</button>`);
  w.life.follow = P; w.walk = false; w.cockpit = false; document.body.classList.add('photo');
  const loop = setInterval(() => { if (done) return; const dt = 0.05, K = ctl.keys;
    const acc = K.has('up') ? 9 : K.has('down') ? -12 : 0; P.v += acc * dt; P.v *= K.has('up') || K.has('down') ? 0.995 : 0.97; P.v = Math.max(-5, Math.min(18, P.v));
    if (K.has('left')) P.r += 1.6 * dt * Math.sign(P.v || 1) * Math.min(1, Math.abs(P.v) / 4 + 0.2); if (K.has('right')) P.r -= 1.6 * dt * Math.sign(P.v || 1) * Math.min(1, Math.abs(P.v) / 4 + 0.2);
    const nx = P.x + Math.sin(P.r) * P.v * dt, nz = P.z + Math.cos(P.r) * P.v * dt; if (road(nx, nz)) { P.x = nx; P.z = nz; } else P.v *= -0.3;
    O.position.set(P.x, 0.05, P.z); O.rotation.set(0, P.r, 0); O.updateMatrix(); car.setMatrixAt(0, O.matrix); car.instanceMatrix.needsUpdate = true; Object.assign(w.goal, { yaw: P.r + Math.PI, pitch: 0.3, dist: 20 });
    const tgt = stage === 'pick' ? from : to, tx = (tgt % N) * T + 5, tz = ((tgt / N) | 0) * T + 5, d = Math.hypot(tx - P.x, tz - P.z), ang = Math.atan2(tx - P.x, tz - P.z) - P.r, arrow = ['⬆️', '↖️', '⬅️', '↙️', '⬇️', '↘️', '➡️', '↗️'][((Math.round(ang / (Math.PI / 4)) % 8) + 8) % 8];
    top.innerHTML = `${stage === 'pick' ? 'Sərnişin gözləyir (yaşıl işıq)' : 'Sərnişini aparın (narıncı işıq)'} · ${arrow} ${Math.round(d)} m<br><small>Gediş: ${trips} · Qazanc: ${total} ₼</small>`;
    if (d < 7 && Math.abs(P.v) < 4) { if (stage === 'pick') { to = far(8, 22); fare = (Math.abs((to % N) - (from % N)) + Math.abs(((to / N) | 0) - ((from / N) | 0))) * T; place(dropB, to); dropB.visible = true; pickB.visible = false; stage = 'drop'; g.sound?.play?.('click'); }
      else { stage = 'wait'; dropB.visible = false; g.act({ action: 'taxi', dist: fare }, 'click').then((r) => { if (r) { total += r.fare || 0; trips++; g.ui.toast(`Sərnişin çatdırıldı: +${r.fare} ₼`, 'car'); } }).catch((e) => g.ui.error(e)).finally(() => setTimeout(() => !done && next(), 2500)); } } }, 50);
  const end = () => { if (done) return; done = true; clearInterval(loop); ctl.dispose(); top.remove(); w.scene.remove(car, pickB, dropB); car.geometry.dispose(); w.life.follow = null; w.walk = false; document.body.classList.remove('photo'); Object.assign(w.goal, { pitch: 0.6, dist: 70 }); g.endMini = null; g.setSpeed(sp); if (trips) g.ui.toast(`Taksi növbəsi bitdi: ${trips} gediş, ${total} ₼`, 'car'); };
  ctl.pad.querySelector('[data-x]').onclick = end; g.endMini = end;
}

export function startHeli(g, b) {
  const w = g.world; if (g.endMini) g.endMini(); g.panels.close?.(); g.setToolOff?.(); const sp = g.speed; g.setSpeed(1);
  const H = { x: b.cx - 70, z: b.cz - 70, r: Math.atan2(70, 70), v: 0, y: 14, name: 'Yanğınsöndürən vertolyot', why: 'Suyu yanğının üstünə atın' };
  const g0 = new Geo(); g0.ball(0, 0, 0, 1.2, 1.1, 2.4, 0xd8343f, 1, FX.PAINT); g0.ball(0, 0.2, 1.3, 0.9, 0.7, 0.9, 0x2a3a48, 1, FX.GLASS); g0.beam(0, 0.3, -2, 0, 0.6, -6, 0.3, 0xd8343f, FX.PAINT); g0.box(0, 1.2, 0, 0.2, 0.5, 0.2, 0x3a3f44); g0.box(0, 1.5, 0, 9, 0.06, 0.4, 0x2a2d30); g0.box(0, 1.5, 0, 0.4, 0.06, 9, 0x2a2d30); for (const s of [-1, 1]) g0.box(s * 0.9, -1.3, 0, 0.12, 0.12, 3, 0x3a3f44); g0.beam(0, -1, 0, 0, -3, 0, 0.04, 0x8f9aa2); g0.box(0, -3.4, 0, 1.2, 0.8, 1.2, 0xf2b233, FX.PAINT);
  const heli = instanced(g0.build(), w.mat, 1, w.depth); heli.count = 1; heli.castShadow = true; heli.geometry.attributes.iTint.setXYZ(0, 1, 1, 1); w.scene.add(heli);
  const O = new THREE.Object3D(), WATER = new THREE.Color(0.75, 0.88, 1); let hits = 0, load = 1, done = false, drop = 0;
  const top = hud(''), ctl = controls(`<button data-w style="pointer-events:auto;width:76px;height:76px;border-radius:38px;border:0;background:#2f8fd8;color:#fff;margin-bottom:6px;touch-action:none">${ic('droplets')}<br><small>Su at</small></button><button data-x style="pointer-events:auto;border:0;border-radius:12px;background:#f0604d;color:#fff;padding:8px 14px;margin-bottom:6px">${ic('x')} Bitir</button>`);
  const wb = ctl.pad.querySelector('[data-w]'); wb.onpointerdown = (e) => { e.preventDefault(); ctl.keys.add('act'); }; wb.onpointerup = wb.onpointerleave = () => ctl.keys.delete('act');
  w.life.follow = H; w.walk = false; document.body.classList.add('photo'); Object.assign(w.goal, { dist: 70, pitch: 1.05 });
  const loop = setInterval(() => { if (done) return; const dt = 0.05, K = ctl.keys, L = w.life;
    if (K.has('up')) H.v = Math.min(16, H.v + 14 * dt); else if (K.has('down')) H.v = Math.max(-6, H.v - 14 * dt); else H.v *= 0.95;
    if (K.has('left')) H.r += 1.8 * dt; if (K.has('right')) H.r -= 1.8 * dt; H.x += Math.sin(H.r) * H.v * dt; H.z += Math.cos(H.r) * H.v * dt;
    O.position.set(H.x, H.y + Math.sin(Date.now() / 400) * 0.3, H.z); O.rotation.set(H.v * 0.01, H.r, 0); O.updateMatrix(); heli.setMatrixAt(0, O.matrix); heli.instanceMatrix.needsUpdate = true;
    const d = Math.hypot(H.x - b.cx, H.z - b.cz), over = d < b.size * 5 + 4;
    if (K.has('act') && load > 0) { drop += dt; load = Math.max(0, load - dt * 0.5); for (let k = 0; k < 6; k++) L.fx.emit(H.x + (Math.random() - 0.5), H.y - 3.5, H.z + (Math.random() - 0.5), (Math.random() - 0.5) * 2, -12, (Math.random() - 0.5) * 2, 1.5, 0.35, 0.6, WATER, 0.8); if (over && drop > 0.6) { drop = 0; hits++; for (let k = 0; k < 20; k++) L.smoke.emit(b.cx + (Math.random() - 0.5) * 6, 3, b.cz + (Math.random() - 0.5) * 6, 0, 2, 0, 3, 1, 3, new THREE.Color(0.9, 0.9, 0.9), 0.6); } }
    else drop = 0;
    if (load <= 0 && !K.has('act')) load = Math.min(1, load + 0);
    top.innerHTML = hits >= 3 ? 'Yanğın söndürülür…' : `${esc(g.catalog.buildings[b.type]?.name || '')}: alovun üstünə uçun və suyu atın · ${over ? '<b style="color:#7fe0ff">İndi atın!</b>' : Math.round(d) + ' m'}<br><small>Zərbə: ${hits}/3 · Su: ${Math.round(load * 100)}%${load < 0.3 ? ' — dənizin, gölün üstündə tez dolur' : ''}</small>`;
    if (load <= 0) { const t = ((H.z / T) | 0) * N + ((H.x / T) | 0); if (w.state?.water?.[t] === '1') { load = 1; g.ui.toast('Su çəni doldu.', 'droplets'); } }
    if (hits >= 3 && !done) { done = true; g.act({ action: 'heli', bid: b.id }, 'click').then((r) => { H.ok = !!r; }).catch((e) => g.ui.error(e)).finally(() => setTimeout(end2, 1800)); } }, 50);
  const end2 = () => { clearInterval(loop); ctl.dispose(); top.remove(); w.scene.remove(heli); heli.geometry.dispose(); w.life.follow = null; document.body.classList.remove('photo'); g.endMini = null; g.setSpeed(sp); if (H.ok) g.ui.toast('Yanğını özünüz söndürdünüz!', 'flame'); };
  const end = () => { done = true; end2(); };
  ctl.pad.querySelector('[data-x]').onclick = end; g.endMini = end;
}
