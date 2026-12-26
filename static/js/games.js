/** Evdə stolüstü oyunlar: şahmat və qısa nərd. Qaydalar tamdır, rəqib personajdır (kompüter düşünür). */
import { $, esc, ic } from './ui.js';

// ================================================================ ŞAHMAT
const VAL = { p: 100, n: 320, b: 330, r: 500, q: 900, k: 0 };
const N8 = [-17, -15, -10, -6, 6, 10, 15, 17], K8 = [-9, -8, -7, -1, 1, 7, 8, 9];
const fileOf = (s) => s & 7, rankOf = (s) => s >> 3;      // 0 = a8 sırası (yuxarı), 63 = h1
const white = (p) => p && p === p.toUpperCase();
const colorOf = (p) => (p ? (white(p) ? 'w' : 'b') : null);
const GLYPH = { K: '♔', Q: '♕', R: '♖', B: '♗', N: '♘', P: '♙', k: '♚', q: '♛', r: '♜', b: '♝', n: '♞', p: '♟' };

function chessStart() {
  const r = 'rnbqkbnr'.split(''); const b = [...r, ...Array(8).fill('p'), ...Array(32).fill(null), ...Array(8).fill('P'), ...r.map((c) => c.toUpperCase())];
  return { b, turn: 'w', cs: { K: 1, Q: 1, k: 1, q: 1 }, ep: -1, half: 0 };
}
function attacked(S, sq, by) {
  const b = S.b, up = by === 'w' ? 1 : -1, P = by === 'w' ? 'P' : 'p', Nn = by === 'w' ? 'N' : 'n', Kk = by === 'w' ? 'K' : 'k';
  for (const df of [-1, 1]) { const f = fileOf(sq) + df, r = rankOf(sq) + up; if (f >= 0 && f < 8 && r >= 0 && r < 8 && b[r * 8 + f] === P) return true; }
  for (const d of N8) { const t = sq + d; if (t < 0 || t > 63 || Math.abs(fileOf(t) - fileOf(sq)) > 2) continue; if (b[t] === Nn) return true; }
  for (const d of K8) { const t = sq + d; if (t < 0 || t > 63 || Math.abs(fileOf(t) - fileOf(sq)) > 1) continue; if (b[t] === Kk) return true; }
  const ray = (dirs, kinds) => { for (const [df, dr] of dirs) { let f = fileOf(sq) + df, r = rankOf(sq) + dr; while (f >= 0 && f < 8 && r >= 0 && r < 8) { const p = b[r * 8 + f]; if (p) { if (colorOf(p) === by && kinds.includes(p.toLowerCase())) return true; break; } f += df; r += dr; } } return false; };
  return ray([[1, 0], [-1, 0], [0, 1], [0, -1]], 'rq') || ray([[1, 1], [1, -1], [-1, 1], [-1, -1]], 'bq');
}
function pseudo(S) {
  const b = S.b, me = S.turn, M = [], add = (f, t, x = {}) => M.push({ f, t, ...x });
  for (let s = 0; s < 64; s++) {
    const p = b[s]; if (!p || colorOf(p) !== me) continue; const k = p.toLowerCase(), f0 = fileOf(s);
    if (k === 'p') {
      const dir = me === 'w' ? -8 : 8, start = me === 'w' ? 6 : 1, last = me === 'w' ? 0 : 7, one = s + dir;
      if (one >= 0 && one < 64 && !b[one]) { add(s, one, rankOf(one) === last ? { pr: 1 } : {}); if (rankOf(s) === start && !b[one + dir]) add(s, one + dir, { dbl: 1 }); }
      for (const df of [-1, 1]) { const f = f0 + df; if (f < 0 || f > 7) continue; const t = s + dir + df; if (t < 0 || t > 63) continue; if (b[t] && colorOf(b[t]) !== me) add(s, t, rankOf(t) === last ? { pr: 1 } : {}); else if (t === S.ep) add(s, t, { ep: 1 }); }
    } else if (k === 'n' || k === 'k') {
      for (const d of k === 'n' ? N8 : K8) { const t = s + d; if (t < 0 || t > 63 || Math.abs(fileOf(t) - f0) > (k === 'n' ? 2 : 1)) continue; if (!b[t] || colorOf(b[t]) !== me) add(s, t); }
      if (k === 'k') {
        const opp = me === 'w' ? 'b' : 'w', home = me === 'w' ? 60 : 4, [KS, QS] = me === 'w' ? ['K', 'Q'] : ['k', 'q'];
        if (s === home && !attacked(S, home, opp)) {
          if (S.cs[KS] && !b[home + 1] && !b[home + 2] && !attacked(S, home + 1, opp) && !attacked(S, home + 2, opp)) add(s, home + 2, { cas: 1 });
          if (S.cs[QS] && !b[home - 1] && !b[home - 2] && !b[home - 3] && !attacked(S, home - 1, opp) && !attacked(S, home - 2, opp)) add(s, home - 2, { cas: -1 });
        }
      }
    } else {
      const dirs = { b: [[1, 1], [1, -1], [-1, 1], [-1, -1]], r: [[1, 0], [-1, 0], [0, 1], [0, -1]], q: [[1, 1], [1, -1], [-1, 1], [-1, -1], [1, 0], [-1, 0], [0, 1], [0, -1]] }[k];
      for (const [df, dr] of dirs) { let f = f0 + df, r = rankOf(s) + dr; while (f >= 0 && f < 8 && r >= 0 && r < 8) { const t = r * 8 + f; if (b[t]) { if (colorOf(b[t]) !== me) add(s, t); break; } add(s, t); f += df; r += dr; } }
    }
  }
  return M;
}
function play(S, m) {
  const b = S.b.slice(), p = b[m.f], me = S.turn, cs = { ...S.cs }; let ep = -1;
  b[m.t] = m.pr ? (me === 'w' ? 'Q' : 'q') : p; b[m.f] = null;
  if (m.ep) b[m.t + (me === 'w' ? 8 : -8)] = null;
  if (m.dbl) ep = (m.f + m.t) / 2;
  if (m.cas) { const home = me === 'w' ? 60 : 4; if (m.cas > 0) { b[home + 1] = b[home + 3]; b[home + 3] = null; } else { b[home - 1] = b[home - 4]; b[home - 4] = null; } }
  if (p === 'K') cs.K = cs.Q = 0; if (p === 'k') cs.k = cs.q = 0;
  for (const [sq, k] of [[63, 'K'], [56, 'Q'], [7, 'k'], [0, 'q']]) if (m.f === sq || m.t === sq) cs[k] = 0;
  return { b, turn: me === 'w' ? 'b' : 'w', cs, ep, half: S.half + 1 };
}
function legal(S) { const me = S.turn, opp = me === 'w' ? 'b' : 'w'; return pseudo(S).filter((m) => { const n = play(S, m), k = n.b.indexOf(me === 'w' ? 'K' : 'k'); return !attacked(n, k, opp); }); }
function inCheck(S) { const k = S.b.indexOf(S.turn === 'w' ? 'K' : 'k'); return attacked(S, k, S.turn === 'w' ? 'b' : 'w'); }
function evalBoard(S) {                                    // qara üçün müsbət
  let v = 0; for (let s = 0; s < 64; s++) { const p = S.b[s]; if (!p) continue; const k = p.toLowerCase(), c = fileOf(s), r = rankOf(s), center = 3.5 - Math.max(Math.abs(c - 3.5), Math.abs(r - 3.5));
    let x = VAL[k] + (k === 'n' || k === 'b' ? center * 6 : k === 'p' ? (white(p) ? 6 - r : r - 1) * 5 + (c > 1 && c < 6 ? 4 : 0) : k === 'k' ? -center * 4 : center * 2); v += white(p) ? -x : x; }
  return v;
}
function search(S, d, a, b) {
  const L = legal(S); if (!L.length) return inCheck(S) ? (S.turn === 'b' ? -99999 - d : 99999 + d) : 0; if (!d) return evalBoard(S);
  L.sort((x, y) => (S.b[y.t] ? VAL[S.b[y.t].toLowerCase()] : 0) - (S.b[x.t] ? VAL[S.b[x.t].toLowerCase()] : 0));
  if (S.turn === 'b') { let best = -Infinity; for (const m of L) { best = Math.max(best, search(play(S, m), d - 1, a, b)); a = Math.max(a, best); if (a >= b) break; } return best; }
  let best = Infinity; for (const m of L) { best = Math.min(best, search(play(S, m), d - 1, a, b)); b = Math.min(b, best); if (a >= b) break; } return best;
}
function bestBlack(S) { let best = null, bv = -Infinity; const L = legal(S).sort(() => Math.random() - 0.5); for (const m of L) { const v = search(play(S, m), 2, -Infinity, Infinity) + Math.random() * 6; if (v > bv) { bv = v; best = m; } } return best; }

// ================================================================ QISA NƏRD
// board[i] > 0 ağ (siz), < 0 qara (personaj). Ağ 23 → 0 gedir, evi 0..5; qara 0 → 23, evi 18..23.
function nardStart() { const b = Array(24).fill(0); b[23] = 2; b[12] = 5; b[7] = 3; b[5] = 5; b[0] = -2; b[11] = -5; b[16] = -3; b[18] = -5; return { b, barW: 0, barB: 0, offW: 0, offB: 0 }; }
const mirror = (S) => ({ b: S.b.map((_, i) => -S.b[23 - i]), barW: S.barB, barB: S.barW, offW: S.offB, offB: S.offW });
const allHome = (S) => !S.barW && S.b.every((v, i) => i < 6 || v <= 0);
function single(S, d) {                                    // ağ üçün bir zərin gedişləri
  const out = [], b = S.b;
  if (S.barW) { const j = 24 - d; if (b[j] >= -1) out.push({ f: 'bar', t: j, d }); return out; }
  const home = allHome(S); let hi = -1; for (let i = 23; i >= 0; i--) if (b[i] > 0) { hi = i; break; }
  for (let i = 0; i < 24; i++) { if (b[i] <= 0) continue; const j = i - d; if (j >= 0) { if (b[j] >= -1) out.push({ f: i, t: j, d }); } else if (home && (j === -1 || i === hi)) out.push({ f: i, t: 'off', d }); }
  return out;
}
function nmove(S, m) {
  const n = { b: S.b.slice(), barW: S.barW, barB: S.barB, offW: S.offW, offB: S.offB };
  if (m.f === 'bar') n.barW--; else n.b[m.f]--;
  if (m.t === 'off') n.offW++; else { if (n.b[m.t] === -1) { n.b[m.t] = 0; n.barB++; } n.b[m.t]++; }
  return n;
}
function sequences(S, dice) {                              // bütün tam gediş ardıcıllıqları (maksimum zər istifadəsi qaydası ilə)
  const out = [], rec = (s, left, seq) => { let any = false; for (const d of [...new Set(left)]) for (const m of single(s, d)) { any = true; const i = left.indexOf(d); rec(nmove(s, m), [...left.slice(0, i), ...left.slice(i + 1)], [...seq, m]); } if (!any) out.push({ seq, s }); };
  rec(S, dice, []); const mx = Math.max(...out.map((q) => q.seq.length)); let r = out.filter((q) => q.seq.length === mx);
  if (mx === 1 && dice.length === 2 && dice[0] !== dice[1]) { const hi = Math.max(...dice); if (r.some((q) => q.seq[0].d === hi)) r = r.filter((q) => q.seq[0].d === hi); }
  return r;
}
function judge(S) {                                        // ağ üçün yaxşılıq
  let pipW = S.barW * 25, pipB = S.barB * 25; S.b.forEach((v, i) => { if (v > 0) pipW += v * (i + 1); else if (v < 0) pipB += -v * (24 - i); });
  let v = pipB - pipW + S.offW * 6 + S.barB * 14 - S.barW * 14;
  for (let i = 0; i < 24; i++) { if (S.b[i] === 1) { let risk = 0; for (let k = i + 1; k < Math.min(24, i + 12); k++) if (S.b[k] < 0) risk++; if (S.barB) risk += 2; v -= Math.min(risk, 4) * 3 * (i < 12 ? 1.4 : 1); } if (S.b[i] >= 2) v += i < 6 ? 5 : i < 12 ? 2 : 1; }
  return v;
}

// ================================================================ ekran
export class BoardGame {
  constructor(home, kind, me, rival) { this.h = home; this.kind = kind; this.me = me; this.rival = rival; this.sel = null; this.over = false; this.busy = false; }
  open() {
    const name = this.kind === 'chess' ? 'Şahmat' : 'Qısa nərd', m = this.h.g.ui.modal(`<div class="mg"><h2>${name}: ${esc(this.me.p.first)} – ${esc(this.rival.p.first)}</h2><canvas width="840" height="${this.kind === 'chess' ? 840 : 640}"></canvas><div class="st" aria-live="polite"></div><div class="row">${this.kind === 'nard' ? `<button class="btn go" data-roll>${ic('dices')} Zər at</button>` : ''}<button class="btn soft" data-give>Təslim ol</button><button class="btn soft" data-x>Bağla</button></div><small style="color:var(--mute)">${this.kind === 'chess' ? 'Siz ağlarla oynayırsınız. Fiquru, sonra gedəcəyi xananı toxunun.' : 'Siz ağlarla oynayırsınız, evdən çıxarmaq 0–5 xanalardır. Daşı, sonra işıqlanan yeri toxunun.'}</small></div>`, false);
    this.el = m; this.cv = $('canvas', m); this.ctx = this.cv.getContext('2d'); this.st = $('.st', m);
    $('[data-x]', m).onclick = () => this.close(); $('[data-give]', m).onclick = () => this.end(false, 'Təslim oldunuz.');
    this.cv.onclick = (e) => { const r = this.cv.getBoundingClientRect(); this.tap((e.clientX - r.left) * this.cv.width / r.width, (e.clientY - r.top) * this.cv.height / r.height); };
    if (this.kind === 'chess') { this.S = chessStart(); this.say('Sizin növbəniz.'); } else { this.S = nardStart(); this.dice = []; this.seqs = null; this.played = []; $('[data-roll]', m).onclick = () => this.roll(); this.say('Zər atın.'); }
    this.draw();
  }
  say(t) { this.st.textContent = t; }
  close() { this.h.g.ui.close(); this.h.gameDone?.(this, null); }
  end(win, text) { if (this.over) return; this.over = true; this.say(text); const r = $('[data-roll]', this.el); if (r) r.disabled = true; $('[data-give]', this.el).disabled = true; this.h.gameDone?.(this, win); this.draw(); }

  // ---------------- şahmat
  tap(x, y) {
    if (this.over || this.busy) return; if (this.kind === 'nard') return this.ntap(x, y);
    const sq = Math.floor(y / 105) * 8 + Math.floor(x / 105), S = this.S; if (S.turn !== 'w') return;
    if (this.sel != null) { const m = this.moves.find((q) => q.t === sq); if (m) { this.S = play(S, m); this.sel = null; this.draw(); return this.after(); } }
    if (S.b[sq] && white(S.b[sq])) { this.sel = sq; this.moves = legal(S).filter((q) => q.f === sq); } else this.sel = null; this.draw();
  }
  after() {
    const L = legal(this.S), who = this.S.turn === 'w' ? 'Siz' : this.rival.p.first;
    if (!L.length) return this.end(this.S.turn === 'b' && inCheck(this.S), inCheck(this.S) ? (this.S.turn === 'b' ? 'Mat! Siz qalib gəldiniz.' : `Mat! ${this.rival.p.first} qalib gəldi.`) : 'Pat: heç-heçə.');
    if (this.S.b.filter(Boolean).length === 2) return this.end(null, 'Yalnız krallar qaldı: heç-heçə.');
    if (this.S.turn === 'b') { this.busy = true; this.say(`${this.rival.p.first} düşünür…`); setTimeout(() => { const m = bestBlack(this.S); this.last = m; this.S = play(this.S, m); this.busy = false; this.draw(); this.after(); }, 60); }
    else this.say(inCheck(this.S) ? 'Şah! Kralınızı qoruyun.' : `${who === 'Siz' ? 'Sizin' : who} növbəniz.`);
  }
  // ---------------- nərd
  roll() {
    if (this.over || this.busy || this.dice.length) return; const a = 1 + (Math.random() * 6 | 0), b = 1 + (Math.random() * 6 | 0); this.dice = a === b ? [a, a, a, a] : [a, b];
    this.seqs = sequences(this.S, this.dice); this.played = []; this.start = this.S; this.h.g.sound?.play('click');
    if (!this.seqs[0].seq.length) { this.say(`Zər: ${a}–${b}. Gediş yoxdur, növbə ${this.rival.p.first}-dədir.`); this.dice = []; this.draw(); return setTimeout(() => this.bot(), 900); }
    this.say(`Zər: ${a}–${b}. Daşı seçin.`); this.draw();
  }
  nextMoves() { const k = this.played.length; return this.seqs.filter((q) => this.played.every((m, i) => q.seq[i].f === m.f && q.seq[i].t === m.t && q.seq[i].d === m.d)).map((q) => q.seq[k]).filter(Boolean); }
  ntap(x, y) {
    if (!this.dice.length) return; const p = this.pointAt(x, y), nx = this.nextMoves();
    if (this.sel != null) { const m = nx.find((q) => q.f === this.sel && q.t === p); if (m) { this.S = nmove(this.S, m); this.played.push(m); this.dice.splice(this.dice.indexOf(m.d), 1); this.sel = null; if (!this.nextMoves().length) { this.dice = []; if (this.S.offW === 15) return this.end(true, 'Bütün daşlar çıxdı: qalib gəldiniz!'); this.draw(); this.say(`${this.rival.p.first} oynayır…`); return setTimeout(() => this.bot(), 700); } this.draw(); return; } }
    this.sel = nx.some((q) => q.f === p) ? p : null; this.draw();
  }
  bot() {
    if (this.over) return; const a = 1 + (Math.random() * 6 | 0), b = 1 + (Math.random() * 6 | 0), dice = a === b ? [a, a, a, a] : [a, b], M = mirror(this.S), all = sequences(M, dice);
    let best = all[0], bv = -Infinity; for (const q of all) { const v = judge(q.s) + Math.random(); if (v > bv) { bv = v; best = q; } }
    this.S = mirror(best.s); this.botDice = [a, b]; this.draw();
    if (this.S.offB === 15) return this.end(false, `${this.rival.p.first} bütün daşları çıxardı və qalib gəldi.`);
    this.say(`${this.rival.p.first}: ${a}–${b}${best.seq.length ? '' : ', gediş olmadı'}. İndi siz zər atın.`);
  }
  // nərd taxtası: yuxarı sıra 12..23 soldan sağa, aşağı sıra 11..0 soldan sağa; ortada bar, sağda çıxış
  colX(c) { return 30 + c * 56 + (c >= 6 ? 56 : 0); }
  pointAt(x, y) {
    if (x > 760) return 'off'; if (x > 366 && x < 422) return 'bar'; const c = Math.floor(((x - 30) - (x > 422 ? 56 : 0)) / 56); if (c < 0 || c > 11) return null;
    return y < 320 ? 12 + c : 11 - c;
  }
  draw() {
    const g = this.ctx, W = this.cv.width, H = this.cv.height; g.clearRect(0, 0, W, H);
    if (this.kind === 'chess') {
      const S = this.S; for (let s = 0; s < 64; s++) { const x = fileOf(s) * 105, y = rankOf(s) * 105; g.fillStyle = (fileOf(s) + rankOf(s)) % 2 ? '#8b6a4a' : '#ecdcc0'; g.fillRect(x, y, 105, 105);
        if (this.last && (s === this.last.f || s === this.last.t)) { g.fillStyle = 'rgba(240,200,60,.35)'; g.fillRect(x, y, 105, 105); }
        if (s === this.sel) { g.fillStyle = 'rgba(232,110,80,.45)'; g.fillRect(x, y, 105, 105); }
        const p = S.b[s]; if (p) { g.font = '84px serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = white(p) ? '#fbf7ee' : '#1e1a17'; g.strokeStyle = white(p) ? '#2a2420' : '#d9cdb8'; g.lineWidth = 2; g.fillText(GLYPH[p.toLowerCase()], x + 52, y + 58); g.strokeText(GLYPH[p.toLowerCase()], x + 52, y + 58); } }
      if (this.sel != null) for (const m of this.moves) { g.beginPath(); g.arc(fileOf(m.t) * 105 + 52, rankOf(m.t) * 105 + 52, S.b[m.t] ? 46 : 14, 0, 7); g.fillStyle = 'rgba(40,120,90,.45)'; g.fill(); }
      return;
    }
    const S = this.S, nx = this.dice.length ? this.nextMoves() : [], tgt = new Set(this.sel != null ? nx.filter((q) => q.f === this.sel).map((q) => q.t) : []), src = new Set(nx.map((q) => q.f));
    g.fillStyle = '#5a3b26'; g.fillRect(0, 0, W, H); g.fillStyle = '#d9c19a'; g.fillRect(20, 20, 732, 600); g.fillStyle = '#5a3b26'; g.fillRect(366, 20, 56, 600); g.fillStyle = '#3e2a1c'; g.fillRect(770, 20, 60, 600);
    for (let c = 0; c < 12; c++) for (const top of [true, false]) { const x = this.colX(c), i = top ? 12 + c : 11 - c; g.beginPath(); g.moveTo(x, top ? 20 : 620); g.lineTo(x + 56, top ? 20 : 620); g.lineTo(x + 28, top ? 270 : 370); g.closePath(); g.fillStyle = tgt.has(i) ? '#3c9a6e' : c % 2 ? '#a23a2a' : '#2f2a26'; g.fill();
      const n = S.b[i], k = Math.abs(n); for (let j = 0; j < Math.min(k, 6); j++) { const cy = top ? 46 + j * 44 : 594 - j * 44; this.stone(x + 28, cy, n > 0, i === this.sel); } if (k > 6) { g.fillStyle = n > 0 ? '#222' : '#fff'; g.font = 'bold 20px sans-serif'; g.textAlign = 'center'; g.fillText(k, x + 28, top ? 46 + 5 * 44 + 7 : 594 - 5 * 44 + 7); }
      if (src.has(i) && this.sel == null) { g.fillStyle = 'rgba(240,200,60,.9)'; g.fillRect(x + 18, top ? 22 : 612, 20, 6); }
      g.fillStyle = '#6b5440'; g.font = '13px sans-serif'; g.textAlign = 'center'; g.fillText(top ? i + 1 : i + 1, x + 28, top ? 288 : 362); }
    for (let j = 0; j < S.barB; j++) this.stone(394, 250 - j * 40, false); for (let j = 0; j < S.barW; j++) this.stone(394, 390 + j * 40, true, this.sel === 'bar');
    if (src.has('bar') && this.sel == null) { g.fillStyle = 'rgba(240,200,60,.9)'; g.fillRect(384, 600, 20, 6); }
    g.fillStyle = tgt.has('off') ? '#3c9a6e' : '#3e2a1c'; g.fillRect(770, 330, 60, 290); for (let j = 0; j < S.offW; j++) { g.fillStyle = '#f2ead8'; g.fillRect(776, 606 - j * 18, 48, 14); } for (let j = 0; j < S.offB; j++) { g.fillStyle = '#1d1916'; g.fillRect(776, 26 + j * 18, 48, 14); }
    const dd = this.dice.length ? this.dice : this.botDice || []; dd.forEach((d, k) => { const x = 470 + k * 62, y = 296; g.fillStyle = this.dice.length ? '#fff' : '#c9b9a0'; g.fillRect(x, y, 48, 48); g.fillStyle = '#222'; const P = { 1: [[24, 24]], 2: [[12, 12], [36, 36]], 3: [[12, 12], [24, 24], [36, 36]], 4: [[12, 12], [36, 12], [12, 36], [36, 36]], 5: [[12, 12], [36, 12], [24, 24], [12, 36], [36, 36]], 6: [[12, 12], [36, 12], [12, 24], [36, 24], [12, 36], [36, 36]] }[d]; for (const [px, py] of P) { g.beginPath(); g.arc(x + px, y + py, 5, 0, 7); g.fill(); } });
  }
  stone(x, y, w, sel) { const g = this.ctx; g.beginPath(); g.arc(x, y, 21, 0, 7); g.fillStyle = w ? '#f2ead8' : '#1d1916'; g.fill(); g.lineWidth = sel ? 5 : 2; g.strokeStyle = sel ? '#e86e50' : w ? '#8a7a60' : '#6a5a48'; g.stroke(); g.beginPath(); g.arc(x, y, 12, 0, 7); g.strokeStyle = w ? 'rgba(0,0,0,.15)' : 'rgba(255,255,255,.15)'; g.lineWidth = 2; g.stroke(); }
}
// testlər üçün
export const _t = { chessStart, legal, play, inCheck, nardStart, sequences, nmove, mirror };
