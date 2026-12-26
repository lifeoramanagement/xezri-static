// Personajın təsviri (spec) və kataloq aktivlərinin ona tətbiqi. Redaktor, şəhər və kataloq renderləri eyni qaydaları işlədir.
export const SEXN = { f: 0, m: 1 };
export const FIT_SLOTS = ['top', 'bottom', 'full', 'outer', 'shoes', 'socks', 'bag', 'earring', 'necklace', 'bracelet', 'ring', 'watch', 'glasses', 'hat', 'neckwear', 'belt', 'gloves', 'ears'];
const M0 = { f: { gender: 0, muscle: 0.45, weight: 0.42, height: 0.5, prop: 0.9, cup: 0.45, firm: 0.7, af: 0, as: 0, ca: 1 }, m: { gender: 1, muscle: 0.55, weight: 0.45, height: 0.5, prop: 0.9, cup: 0.5, firm: 0.5, af: 0, as: 0, ca: 1 } };
const MF = { 'eyes/eye-scale': 0.3, 'chin/chin-width': -0.35, 'nose/nose-scale-horiz': -0.3, 'eyebrows/eyebrows-angle': 0.45, 'eyebrows/eyebrows-trans': 0.15, 'torso/torso-scale-horiz': -0.6, 'armslegs/upperarm-fat': -0.25, 'mouth/mouth-angles': 0.35, 'mouth/mouth-upperlip-volume': 0.2, 'mouth/mouth-lowerlip-volume': 0.25 };
const MM = { 'torso/torso-scale-horiz': -0.35, 'armslegs/upperarm-fat': -0.1, 'eyebrows/eyebrows-angle': 0.35, 'mouth/mouth-angles': 0.25, 'chin/chin-bones': 0.15 };
export function fresh(sex = 'f', age = 26) {
  const f = sex === 'f', kid = age < 18;
  return { v: 1, sex, age, macro: { ...M0[sex] }, m: { ...(f ? MF : MM) }, skin: { tone: f ? '#e0ae8e' : '#cd9a78', freckles: 0.15, shine: 0.35, alt: f ? 1 : 0 }, eyes: { color: '#5c3820', bright: 1, limbal: 0.6 }, brow: { id: f ? 'brow05' : 'brow02', color: '#2f1f17' }, lash: { id: f ? 'lash02' : 'lash01', color: '#120c0a' },
    hair: { id: f ? 'long01' : 'short04', color: '#3a2318', tip: null, om: 1, streak: null, sa: 0.45, len: 0, vol: 0 }, beard: { id: null, stub: f || kid ? 0 : 0.35, color: '#2f1f17' }, makeup: f && !kid ? { lip: { color: '#b5656a', a: 0.45, fin: 'cream' }, shadow: { color: '#8f6a58', a: 0.35, style: 'soft' }, shadow2: null, liner: { color: '#2a1c16', a: 0.7, style: 'thin' }, blush: { color: '#cf7079', a: 0.3 }, nails: null, highlight: 0.25, contour: 0, foundation: 0.3 } : { lip: null, shadow: null, shadow2: null, liner: null, blush: null, nails: null, highlight: 0, contour: 0, foundation: 0 },
    outfits: [{ name: 'Gündəlik', items: kid ? { top: { id: 'p_tee', c: '#2f6f8c', p: 'stripe', c2: '#eeeae2' }, bottom: { id: 'p_chino', c: '#22304e' }, shoes: { id: 'shoes05' } } : f ? { top: { id: 'p_tee', c: '#eeeae2' }, bottom: { id: 'c_tightjeans' }, shoes: { id: 'shoes05' } } : { top: { id: 't_male_casualsuit06', c: '#eeeae2' }, bottom: { id: 'b_male_casualsuit02' }, shoes: { id: 'shoes05' } } }], cur: 0 };
}
export const worn = (v) => { const o = {}; for (const k of ['c', 'c2', 'p', 'f', 'sc', 'lc']) if (v?.[k] !== undefined) o[k] = v[k]; return o; };
export function dress(items, a, v) {                  // slot uyğunluğu: don üst+alt geyimi əvəz edir, çanta və papaq tək olur
  const s = a.slot, w = { id: a.item, ...worn(v || a.vars?.[0]) }; if (s === 'full') { delete items.top; delete items.bottom; } if (s === 'top' || s === 'bottom') delete items.full; if (s === 'ears') delete items.hat; if (s === 'hat') delete items.ears; items[s] = w; return items;
}
// Bir kataloq aktivini spec-ə tətbiq edir. reset: eyni kateqoriyanın əvvəlki morfları sıfırlanır (redaktorda).
export function apply(s, a, v, cat) {
  if (a.m && a.cat !== 'BOD') { if (cat && ['FAC', 'EYS', 'NOS', 'LIP'].includes(a.cat)) for (const q of cat) if (q.cat === a.cat && q.m) for (const k in q.m) delete s.m[k]; for (const [k, w] of Object.entries(a.m)) if (w) s.m[k] = w; else delete s.m[k]; }
  switch (a.cat) {
    case 'EYC': s.eyes = { ...s.eyes, color: a.color, limbal: a.limbal }; break;
    case 'BRW': s.brow.id = a.brow; if (s.face) s.face.b = 0; break;
    case 'SKN': s.skin.tone = a.color; break;
    case 'DET': if (a.freckles !== undefined) s.skin.freckles = a.freckles; if (a.shine !== undefined) s.skin.shine = a.shine; if (a.skin) Object.assign(s.skin, a.skin); break;
    case 'HAR': s.hair.id = a.item; break;
    case 'HCL': Object.assign(s.hair, { color: a.color, tip: a.tip, om: 1, streak: a.streak, sa: a.sa ?? 0.45 }); break;
    case 'BRD': if (a.item) { s.beard.id = a.item; s.beard.stub = 0.5; } else { s.beard.id = null; s.beard.stub = a.stub; } break;
    case 'BOD': Object.assign(s.macro, a.macro, { gender: SEXN[a.sex] }); s.sex = a.sex; if (cat) for (const q of cat) if (q.cat === 'BOD') for (const k in q.m) delete s.m[k]; Object.assign(s.m, a.m); break;
    case 'MKE': if (a.shadow) s.makeup.shadow = { ...a.shadow }; if (a.liner) s.makeup.liner = { ...a.liner }; if (a.lash) s.lash.id = a.lash; break;
    case 'MKL': s.makeup.lip = { ...a.lip }; break;
    case 'MKC': if (a.blush) s.makeup.blush = { ...a.blush }; if (a.nails) s.makeup.nails = { ...a.nails }; if (a.mk) Object.assign(s.makeup, a.mk); if (a.look) s.makeup = { nails: s.makeup.nails, shadow2: null, contour: 0, highlight: 0, foundation: 0, ...structuredClone(a.look) }; break;
    default: if (a.slot) dress(s.outfits[s.cur].items, a, v);
  }
  return s;
}
export const VIEW = { FAC: 'face', EYS: 'eyes', EYC: 'iris', BRW: 'eyes', NOS: 'nose', LIP: 'lips', SKN: 'face', DET: 'face', HAR: 'bust', HCL: 'bust', BRD: 'face', BOD: 'body', MKE: 'eyes', MKL: 'lips', MKC: 'face', TOP: 'top', BOT: 'legs', DRS: 'body', SHO: 'feet', BAG: 'body', JWL: 'bust', GLS: 'face', HAT: 'bust', ACC: 'top' };
export const SLOTVIEW = { bracelet: 'hand', ring: 'hand', watch: 'hand', gloves: 'hand', earring: 'ear', ears: 'face', socks: 'legs', outer: 'body' };
