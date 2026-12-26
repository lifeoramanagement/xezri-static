// V36 · «Bakı əsrlər boyu»: dövr nişanı, məqsədlər pəncərəsi, yeni dövrə keçid bayramı, köhnə dövrlərdə bina adları.
// Görüntü dəyişiklikləri (binalar, yollar, at arabaları, musiqi) eraflag.js-dəki ERA bayrağına baxır.
import { ERA } from './eraflag.js';
import { esc, ic, num } from './ui.js';

const LOOK = [
  { c: '#8a5a2b', bg: 'linear-gradient(160deg,#3b2614,#7a4b22 55%,#c99a4b)', icon: 'landmark' },
  { c: '#5b4a3a', bg: 'linear-gradient(160deg,#1e1a16,#4a3a2a 55%,#b08850)', icon: 'factory' },
  { c: '#8d2430', bg: 'linear-gradient(160deg,#2a1214,#6b1f26 55%,#c9a14a)', icon: 'star' },
  { c: '#1f6f8b', bg: 'linear-gradient(160deg,#0e2533,#14506a 55%,#4fb3c9)', icon: 'building-2' },
];
const $ = (s, r = document) => r.querySelector(s);

export function installEra(g) {
  let last = null, names0 = null, readySeen = -1;
  const css = document.createElement('style');
  css.textContent = `#erachip{position:fixed;left:50%;transform:translateX(-50%);top:calc(env(safe-area-inset-top) + 86px);z-index:30;display:flex;align-items:center;gap:8px;border:0;border-radius:14px;padding:8px 12px;background:#12242ee8;color:#fff;font:600 13px/1.2 Onest,sans-serif;box-shadow:0 4px 14px #0003;cursor:pointer;max-width:62vw}
#erachip .ec{width:26px;height:26px;border-radius:9px;display:grid;place-items:center;flex:none}#erachip small{display:block;opacity:.75;font-weight:500;font-size:11px}
@media (max-width:760px){#erachip{top:auto;bottom:calc(env(safe-area-inset-bottom) + 96px)}body.tray #erachip,body.drawer #erachip{display:none}}
#erachip.ready{animation:erap 1.4s ease-in-out infinite}@keyframes erap{50%{box-shadow:0 0 0 6px #f0c04a66,0 4px 14px #0003}}
body.photo #erachip,body.home-open #erachip,body.cas-open #erachip,body.strolling #erachip{display:none}
.eragl{list-style:none;padding:0;margin:10px 0}.eragl li{display:flex;gap:10px;align-items:center;padding:9px 0;border-bottom:1px solid #0001}.eragl .bar{flex:1;height:6px;border-radius:3px;background:#0001;overflow:hidden;margin-top:5px}.eragl .bar i{display:block;height:100%;border-radius:3px}
.eratl{display:flex;gap:4px;margin:6px 0 12px}.eratl div{flex:1;text-align:center;font:600 11px/1.25 Onest,sans-serif;padding:7px 2px;border-radius:9px;background:#0000000d;color:#0008}.eratl div.on{color:#fff}.eratl div.done{background:#0000001a;color:#000a}
#eracel{position:fixed;inset:0;z-index:9000;display:grid;place-items:center;color:#fff;text-align:center;padding:24px;opacity:0;transition:opacity .8s}#eracel.in{opacity:1}#eracel h1{font:800 clamp(30px,8vw,56px)/1.05 Onest,sans-serif;margin:6px 0}#eracel p{max-width:520px;margin:10px auto;font:500 16px/1.5 Onest,sans-serif;opacity:.92}
#eracel .yr{font:700 15px/1 Onest,sans-serif;letter-spacing:.2em;opacity:.8}#eracel .nw{font-size:13px;opacity:.85}#eracel button{margin-top:18px;border:0;border-radius:14px;padding:14px 26px;font:700 16px Onest,sans-serif;background:#fff;color:#222}#eracel canvas{position:absolute;inset:0;pointer-events:none}`;
  document.head.append(css);

  const names = (era) => {
    const B = g.catalog?.buildings; if (!B) return;
    if (!names0) { names0 = {}; for (const k in B) names0[k] = B[k].name; }
    for (const k in B) B[k].name = names0[k];
    if (era) for (const [k, v] of Object.entries(era.names || {})) if (B[k]) B[k].name = v;
  };

  const chip = (era) => {
    let b = $('#erachip');
    if (!era || !g.state || g.guest) { b?.remove(); return; }
    if (!b) { b = document.createElement('button'); b.id = 'erachip'; b.onclick = () => { g.sound.play('click'); panel(); }; document.body.append(b); }
    const ok = era.goals.filter((q) => q.ok).length, L = LOOK[era.i];
    b.className = era.ready ? 'ready' : '';
    b.innerHTML = `<span class="ec" style="background:${L.c}">${ic(L.icon)}</span><span>${esc(era.name)}<small>${era.fin ? 'Yol tamamlandı' : era.ready ? 'Yeni dövrə keçmək olar!' : `Məqsədlər ${ok}/${era.goals.length}`}</small></span>`;
  };

  const panel = () => {
    const era = g.status?.era; if (!era) return; const L = LOOK[era.i];
    const tl = era.all.map((e, i) => `<div class="${i === era.i ? 'on' : i < era.i ? 'done' : ''}" style="${i === era.i ? `background:${L.c}` : ''}">${esc(e.short)}</div>`).join('');
    const gl = era.goals.map((q) => { const p = Math.min(100, Math.round(q.value / q.target * 100)); return `<li>${ic(q.ok ? 'check' : 'target')}<div style="flex:1"><b>${esc(q.name)}</b> <small style="opacity:.7">${num(Math.min(q.value, q.target))} / ${num(q.target)}</small><div class="bar"><i style="width:${p}%;background:${q.ok ? '#3c9a52' : L.c}"></i></div></div></li>`; }).join('');
    const nx = era.next ? `<p style="margin:4px 0 10px"><b>Növbəti:</b> ${esc(era.next.name)} (${esc(era.next.short)}). ${esc(era.next.desc)}</p>` : '';
    const btn = era.fin ? `<p><b>Təbriklər!</b> Şəhər dörd dövrün hamısından keçib. İndi istədiyiniz kimi böyüdə bilərsiniz.</p>` : `<button class="btn go wide" data-era ${era.ready ? '' : 'disabled'}>${ic('sparkles')} ${era.next ? 'Yeni dövrə keç' : 'Yolu tamamla'} · +${num(era.reward)} ₼</button>`;
    const m = g.ui.modal(`<div class="hd" style="--c:${L.c}">${ic(L.icon)}<div><p>Bakı əsrlər boyu · ${esc(era.short)} · ${era.year}</p><h2>${esc(era.name)}</h2></div></div><div class="ct"><div class="eratl">${tl}</div><p>${esc(era.desc)}</p><ul class="eragl">${gl}</ul>${nx}${btn}<button class="btn soft wide" data-x style="margin-top:8px">Bağla</button></div>`);
    m.querySelector('[data-x]').onclick = () => g.ui.close();
    const go = m.querySelector('[data-era]'); if (go) go.onclick = async () => { go.disabled = true; const before = new Set(g.status.unlocked || []); const r = await g.act({ action: 'era' }); g.ui.close(); if (r?.era) celebrate(r.era, before); };
  };

  const fanfare = () => { const s = g.sound; if (!s?.ctx) return; [[392, 0], [523, 0.18], [659, 0.36], [784, 0.54], [1046, 0.8]].forEach(([f, t]) => { s.tone(f, t, 0.5, 0.12, 'triangle'); s.tone(f / 2, t, 0.6, 0.06, 'sine'); }); s.burst(0.6, 1800, 0.25, 0.8); };
  const confetti = (el) => {
    const c = document.createElement('canvas'), x = c.getContext('2d'); el.append(c); const R = () => { c.width = innerWidth; c.height = innerHeight; }; R();
    const P = Array.from({ length: 140 }, () => ({ x: Math.random() * c.width, y: -Math.random() * c.height, v: 1.5 + Math.random() * 3, w: 5 + Math.random() * 6, a: Math.random() * 6, s: (Math.random() - 0.5) * 0.2, c: ['#f0c04a', '#ffffff', '#e9543f', '#4fb3c9', '#3c9a52'][(Math.random() * 5) | 0] }));
    let t0 = performance.now(); const f = (t) => { if (!c.isConnected) return; x.clearRect(0, 0, c.width, c.height); for (const p of P) { p.y += p.v; p.x += Math.sin(p.a) * 0.8; p.a += p.s; if (p.y > c.height + 10 && t - t0 < 4000) p.y = -10; x.save(); x.translate(p.x, p.y); x.rotate(p.a); x.fillStyle = p.c; x.fillRect(-p.w / 2, -p.w / 4, p.w, p.w / 2); x.restore(); } requestAnimationFrame(f); }; requestAnimationFrame(f);
  };
  const celebrate = (res, before) => {
    const era = g.status?.era; if (!era) return; const fin = res.fin, L = LOOK[era.i];
    const fresh = (g.status.unlocked || []).filter((k) => !before.has(k) && g.catalog.buildings[k]).map((k) => g.catalog.buildings[k].name).slice(0, 10);
    const d = document.createElement('div'); d.id = 'eracel'; d.style.background = fin ? LOOK[3].bg : L.bg;
    d.innerHTML = fin ? `<div><div class="yr">BAKI ƏSRLƏR BOYU</div><h1>Yol tamamlandı!</h1><p>Kiçik qala qəsəbəsindən müasir paytaxta. Şəhərinizin hər küçəsində dörd dövrün izi qalıb.</p><p class="nw">Mükafat: +${num(res.reward)} ₼</p><button>Davam et</button></div>`
      : `<div><div class="yr">YENİ DÖVR · ${esc(era.short)}</div><h1>${esc(era.name)}</h1><p>${esc(era.desc)}</p>${fresh.length ? `<p class="nw"><b>Yeni tikililər:</b> ${fresh.map(esc).join(', ')}${(g.status.unlocked || []).length - before.size > fresh.length ? '…' : ''}</p>` : ''}<p class="nw">Köhnə binalar öz dövrünün üslubunda qalır. Mükafat: +${num(res.reward)} ₼</p><button>Başla</button></div>`;
    document.body.append(d); confetti(d); requestAnimationFrame(() => d.classList.add('in')); fanfare();
    d.querySelector('button').onclick = () => { d.classList.remove('in'); setTimeout(() => d.remove(), 800); };
  };

  const setEra = (era) => { const i = era ? era.i : 3, on = !!era; if (on !== ERA.on || i !== ERA.i) { ERA.on = on; ERA.i = i; if (g.world) g.world.roadKey = null; } if (g.sound) g.sound.era = ERA.on ? ERA.i : 3; names(era); };
  const enter0 = g.enter.bind(g);
  g.enter = (r, ...a) => { setEra(r?.status?.era || null); readySeen = r?.status?.era?.ready ? r.status.era.i : -1; const o = enter0(r, ...a); Promise.resolve(o).then(() => chip(g.status?.era || null)); return o; };
  const apply0 = g.apply.bind(g);
  g.apply = (r, agents) => {
    const era = r?.status?.era || null; setEra(era);
    const out = apply0(r, agents);
    chip(era);
    if (era && era.ready && readySeen !== era.i && g.ui?.toast) { readySeen = era.i; g.ui.toast(`${era.name}: bütün məqsədlər yerinə yetirildi! Yeni dövrə keçmək olar.`, 'sparkles', LOOK[era.i].c, () => panel()); }
    last = era; return out;
  };
  const hud0 = g.ui.hud.bind(g.ui);
  g.ui.hud = (...a) => { const o = hud0(...a); const era = g.status?.era, el = $('#city-date'); if (era && el) { const sp = el.querySelector('.num'); if (sp) sp.textContent = `İl: ${era.year}`; el.title = `${era.name} (${era.short})`; } return o; };
  g.era36 = { panel, celebrate, get last() { return last; } };
}
