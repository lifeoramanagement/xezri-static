// Dil seçimi: Azərbaycan (əsas), rus və ingilis.
// Oyunun mətnləri Azərbaycan dilində yazılıb. Başqa dil seçiləndə ekrandakı hər mətn
// (menyu, panel, xəbər, server cavabı) lüğətdən tapılıb yerində dəyişdirilir.
// Dəyişən hissəli cümlələr (rəqəm, ad) nümunə ilə tutulur: lüğətdə həmin yer ¤ ilə yazılıb.

export const LANGS = [['az', 'Azərbaycan'], ['ru', 'Русский'], ['en', 'English']];
const saved = (() => { try { return localStorage.getItem('xezri.lang'); } catch { return null; } })();
export const LANG = LANGS.some(([k]) => k === saved) ? saved : 'az';
export function setLang(l) { try { localStorage.setItem('xezri.lang', l); } catch { /* yaddaş bağlıdır */ } location.reload(); }

let dict = null, pats = [], byWord = new Map(), rest = [];
const memo = new Map(), MONTH = /\b(yanvar|fevral|mart|aprel|may|iyun|iyul|avqust|sentyabr|oktyabr|noyabr|dekabr)\b/g;
const esc = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
const words = (s) => s.toLocaleLowerCase('az').match(/[\p{L}]{3,}/gu) || [];

if (LANG !== 'az') {
  try {
    const r = await fetch(`${self.CDN||''}/static/i18n/${LANG}.json?v=${document.documentElement.dataset.v || ''}`);
    dict = new Map(Object.entries(await r.json()));
    for (const [k, v] of dict) {
      if (!k.includes('¤')) continue;
      const fixed = k.split('¤').map((x) => x.trim()).filter(Boolean).sort((a, b) => b.length - a.length)[0] || '';
      if (fixed.replace(/[^\p{L}]/gu, '').length < 2) continue;                // "¤ ¤" kimi boş nümunələr hər şeyə uyardı
      const re = new RegExp('^' + k.split('¤').map(esc).join('(.+?)') + '$', 's'), w = words(fixed)[0];
      const p = { re, v, n: fixed.length }; pats.push(p); if (!w) rest.push(p); else { if (!byWord.has(w)) byWord.set(w, []); byWord.get(w).push(p); }
    }
    for (const l of byWord.values()) l.sort((a, b) => b.n - a.n);
    document.documentElement.lang = LANG;
  } catch (e) { console.warn('Tərcümə yüklənmədi', e); dict = null; }
}

const fill = (v, g) => { let i = 0; return v.replace(/¤(\d)?/g, (_, n) => T(g[n ? +n - 1 : i++] ?? '')); };
function exact(s) {
  let v = dict.get(s); if (v !== undefined) return v;
  const lo = s[0].toLocaleLowerCase('az') + s.slice(1); v = dict.get(lo);          // cümlə əvvəlində böyük hərf
  if (v !== undefined) return v[0].toLocaleUpperCase(LANG) + v.slice(1);
  return undefined;
}
function pattern(s) {
  const seen = new Set();
  for (const w of words(s)) { const l = byWord.get(w); if (!l || seen.has(w)) continue; seen.add(w); for (const p of l) { const m = p.re.exec(s); if (m) return fill(p.v, m.slice(1)); } }
  for (const p of rest) { const m = p.re.exec(s); if (m) return fill(p.v, m.slice(1)); }
  return undefined;
}
function core(s) {
  let v = exact(s) ?? pattern(s); if (v !== undefined) return v;
  const parts = s.split(/(?<=[.!?:])\s+(?=\S)/);                                  // bir neçə cümlə yan-yana
  if (parts.length > 1) { const t = parts.map((p) => exact(p) ?? pattern(p)); if (t.some((x) => x !== undefined)) return parts.map((p, i) => t[i] ?? core2(p)).join(' '); }
  return core2(s);
}
function core2(s) {
  for (const sep of [', ', ': ', ' · ']) if (s.includes(sep)) { const p = s.split(sep), t = p.map((x) => exact(x) ?? pattern(x)); if (t.some((x) => x !== undefined)) return p.map((x, i) => t[i] ?? x).join(sep); }
  if (MONTH.test(s)) { MONTH.lastIndex = 0; return s.replace(MONTH, (m) => dict.get(m) || m); }
  return s;
}
/** Bir mətni seçilmiş dilə çevirir (Azərbaycan dilində olduğu kimi qaytarır) */
export function T(text) {
  if (!dict || typeof text !== 'string') return text;
  const m = /^(\s*)([\s\S]*?)(\s*)$/.exec(text), s = m[2];
  if (!s || !/\p{L}/u.test(s)) return text;
  let r = memo.get(s); if (r === undefined) { r = core(s); if (memo.size > 20000) memo.clear(); memo.set(s, r); }
  return m[1] + r + m[3];
}

// ---------------------------------------------------------------- ekranın avtomatik tərcüməsi
const done = new WeakMap(), ATTR = ['placeholder', 'title', 'aria-label', 'alt'];
const skip = (el) => !el || el.closest?.('script,style,textarea,[data-noi18n],[contenteditable]');
function text(n) { if (done.get(n) === n.data) return; if (skip(n.parentElement)) return; const t = T(n.data); if (t !== n.data) n.data = t; done.set(n, n.data); }
function attrs(el) { for (const a of ATTR) { const v = el.getAttribute?.(a); if (v && el.dataset['i18n' + a.replace('-', '')] !== v) { const t = T(v); el.dataset['i18n' + a.replace('-', '')] = t; if (t !== v) el.setAttribute(a, t); } } }
function walk(root) {
  if (root.nodeType === 3) return text(root);
  if (root.nodeType !== 1 || skip(root)) return;
  attrs(root); for (const el of root.querySelectorAll('[placeholder],[title],[aria-label],[alt]')) attrs(el);
  const it = document.createTreeWalker(root, NodeFilter.SHOW_TEXT); let n; while ((n = it.nextNode())) text(n);
}
if (dict) {
  const start = () => {
    walk(document.body); document.title = T(document.title);
    new MutationObserver((ms) => { for (const m of ms) { if (m.type === 'characterData') text(m.target); else if (m.type === 'attributes') attrs(m.target); else for (const n of m.addedNodes) walk(n); } })
      .observe(document.body, { subtree: true, childList: true, characterData: true, attributes: true, attributeFilter: ATTR });
  };
  if (document.body) start(); else addEventListener('DOMContentLoaded', start);
}
