// Rahat idarəetmə (V29): kamera düymələri (fırlat, əy, yaxınlaşdır, şimala qaytar), qısayollar köməyi,
// kompüterdə ilk dəfə idarəetmə ipucu, tikililərdə axtarış.
import { $, esc, ic, man } from './ui.js';

const KEYS = [
  ['Sol düymə ilə sürüşdür', 'Xəritəni hərəkət etdir'], ['Sağ düymə ilə sürüşdür', 'Fırlat və əy'], ['Shift + sol düymə ilə sürüşdür', 'Fırlat və əy (trackpad üçün)'],
  ['Təkər / iki barmaqla yuxarı-aşağı', 'Yaxınlaşdır, uzaqlaşdır'], ['Trackpadda iki barmaqla sağa-sola', 'Fırlat'], ['İki dəfə klik', 'O yerə yaxınlaş'],
  ['W A S D və ya oxlar', 'Xəritəni hərəkət etdir'], ['Q / E', 'Sola / sağa fırlat'], ['Z / X', 'Yuxarıdan bax / yana əy'], ['+ / −', 'Yaxınlaşdır / uzaqlaşdır'], ['N', 'Şimala qaytar'],
  ['R', 'Tikilini döndər'], ['B', 'Sökmə aləti'], ['/ (slash)', 'Tikili axtar'], ['Boşluq', 'Pauza / davam'], ['1 2 3', 'Sürət'], ['Esc', 'Aləti, paneli bağla'], ['?', 'Bu kömək'],
];

export function installUX(g) {
  const w = g.world, fine = matchMedia('(hover:hover) and (pointer:fine)').matches;
  // --- kamera düymələri: basılı saxladıqca davam edir
  const box = document.createElement('div'); box.id = 'camw';
  box.innerHTML = [['rl', 'rotate-ccw', 'Sola fırlat (Q)'], ['rr', 'rotate-cw', 'Sağa fırlat (E)'], ['tu', 'chevron-up', 'Yuxarıdan bax (Z)'], ['td', 'chevron-down', 'Yana əy (X)'], ['zi', 'zoom-in', 'Yaxınlaşdır (+)'], ['zo', 'zoom-out', 'Uzaqlaşdır (−)'], ['n', 'compass', 'Şimala qaytar (N)'], ['h', 'keyboard', 'İdarəetmə və qısayollar (?)']]
    .map(([k, i, t]) => `<button data-cw="${k}" title="${t}" aria-label="${t}">${ic(i)}</button>`).join('');
  document.body.append(box);
  const step = (k, f = 1) => { const G = w.goal; if (k === 'rl') G.yaw += 0.045 * f; else if (k === 'rr') G.yaw -= 0.045 * f; else if (k === 'tu') G.pitch = Math.min(1.45, G.pitch + 0.03 * f); else if (k === 'td') G.pitch = Math.max(0.13, G.pitch - 0.03 * f); else if (k === 'zi') w.zoom(Math.pow(0.97, f)); else if (k === 'zo') w.zoom(Math.pow(1.03, f)); };
  let hold = null;
  for (const b of box.querySelectorAll('[data-cw]')) {
    const k = b.dataset.cw;
    if (k === 'n') { b.onclick = () => north(); continue; } if (k === 'h') { b.onclick = () => help(); continue; }
    b.onpointerdown = (e) => { e.preventDefault(); step(k); hold = k; };
  }
  const stop = () => { hold = null; }; addEventListener('pointerup', stop); addEventListener('pointercancel', stop); addEventListener('blur', stop);
  const north = () => { const G = w.goal; G.yaw = Math.round(G.yaw / (Math.PI * 2)) * Math.PI * 2; G.pitch = 0.72; };
  const help = () => { const m = g.ui.modal(`<div class="hd">${ic('keyboard')}<div><h2>İdarəetmə</h2><p>Kompüterdə və telefonda kamerani idarə etmək</p></div></div><div class="ct">${KEYS.map(([a, b]) => `<div class="kv"><span>${esc(a)}</span><b>${esc(b)}</b></div>`).join('')}<p style="margin:10px 0 0">Telefonda: iki barmaqla sıxıb-açmaq yaxınlaşdırır, iki barmağı fırlatmaq kameranı fırladır. Sol tərəfdəki düymələr hər yerdə işləyir.</p><button class="btn go wide" data-k="x" style="margin-top:10px">Aydındır</button></div>`); m.querySelector('[data-k=x]').onclick = () => g.ui.close(); };
  g.cameraHelp = help;

  // --- klaviatura: kamera əyilməsi, zoom, şimal, kömək, axtarış
  const held = new Set();
  addEventListener('keydown', (e) => { if (!g.state || ['INPUT', 'SELECT', 'TEXTAREA'].includes(e.target.tagName) || e.ctrlKey || e.metaKey || g.endMini || g.endWalk) return; const k = e.key;
    if (k === '?' || (k === 'h' && !e.shiftKey && false)) { e.preventDefault(); help(); }
    else if (k === '/') { e.preventDefault(); search(); }
    else if (k === 'n' || k === 'N') north();
    else if (['z', 'x', '+', '=', '-', '_'].includes(k.toLowerCase())) held.add(k.toLowerCase()); });
  addEventListener('keyup', (e) => held.delete(e.key.toLowerCase())); addEventListener('blur', () => held.clear());
  let last = performance.now(); const tick = (now) => { const f = Math.min(4, (now - last) / 30); last = now; if (hold) step(hold, f); for (const k of held) step({ z: 'tu', x: 'td', '+': 'zi', '=': 'zi', '-': 'zo', '_': 'zo' }[k], f); requestAnimationFrame(tick); }; requestAnimationFrame(tick);

  // --- tikili axtarışı: ad və təsvirə görə
  const search = () => { if (!g.state) return; const c = g.catalog, un = new Set(g.status.unlocked), all = [...Object.entries(c.buildings).filter(([, d]) => !d.hidden), ...Object.entries(c.tiles)];
    const m = g.ui.modal(`<div class="hd">${ic('search')}<div><h2>Tikili axtar</h2><p>Adını və ya nə üçün lazım olduğunu yazın</p></div></div><div class="ct"><input data-q placeholder="məsələn: məktəb, su, park, elektrik" style="width:100%;padding:12px;border-radius:10px;border:1px solid #c9ced4;font-size:16px"><div data-r style="margin-top:8px;max-height:55vh;overflow:auto"></div><button class="btn soft wide" data-k="x" style="margin-top:8px">Bağla</button></div>`);
    const q = m.querySelector('[data-q]'), R = m.querySelector('[data-r]'), norm = (s) => String(s || '').toLocaleLowerCase('az');
    const draw = () => { const v = norm(q.value).trim(), list = all.filter(([k, d]) => !v || norm(d.name).includes(v) || norm(d.desc).includes(v)).sort((a, b) => (un.has(b[0]) - un.has(a[0])) || norm(a[1].name).localeCompare(norm(b[1].name))).slice(0, 40);
      R.innerHTML = list.length ? list.map(([k, d]) => `<button class="btn soft wide" data-it="${k}" ${un.has(k) ? '' : 'disabled'} style="margin:3px 0;justify-content:space-between;text-align:left"><span><b>${esc(d.name)}</b>${un.has(k) ? '' : ' · bağlıdır'}</span><span>${man(g.ui.cost(d.cost))}</span></button>`).join('') : '<p>Heç nə tapılmadı.</p>';
      R.querySelectorAll('[data-it]').forEach((b) => { b.onclick = () => { g.ui.close(); g.pickItem(b.dataset.it); g.ui.toast('Yer seçin: tikilinin yerinə toxunun.', 'search'); }; }); };
    q.oninput = draw; draw(); setTimeout(() => q.focus(), 50); m.querySelector('[data-k=x]').onclick = () => g.ui.close(); };
  g.searchBuild = search;

  // --- kompüterdə ilk dəfə: idarəetmə ipucu
  g.uxHint = () => { if (!fine) return; try { if (localStorage.getItem('xezri.camhint')) return; localStorage.setItem('xezri.camhint', '1'); } catch { return; }
    const t = document.createElement('div'); t.id = 'camhint'; t.innerHTML = `<b>${ic('mouse')} Kamera</b><span>Sağ düymə və ya <b>Shift</b> + sürüşdür — fırlat. Təkər — yaxınlaşdır. Q / E — fırlat. Sol tərəfdəki düymələr də işləyir.</span><button data-x>Aydındır</button><button data-more>Bütün qısayollar</button>`; document.body.append(t);
    t.querySelector('[data-x]').onclick = () => t.remove(); t.querySelector('[data-more]').onclick = () => { t.remove(); help(); }; setTimeout(() => t.remove(), 20000); };
}
