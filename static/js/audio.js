// Bütün səslər brauzerdə sintez olunur – fayl yüklənmir.
export class Sound {
  constructor(on, music) { this.on = on; this.music = music; this.ctx = null; }
  start() {
    if (this.ctx || !(window.AudioContext || window.webkitAudioContext)) return;
    const c = this.ctx = new (window.AudioContext || window.webkitAudioContext)(); this.out = c.createGain(); this.out.gain.value = this.on ? 0.55 : 0; this.out.connect(c.destination);
    const b = c.createBuffer(1, c.sampleRate * 3, c.sampleRate), d = b.getChannelData(0); let l = 0; for (let i = 0; i < d.length; i++) { const w = Math.random() * 2 - 1; l = (l + 0.04 * w) / 1.04; d[i] = l * 3.2; } this.noise = b;
    const loop = (type, f, q) => { const s = c.createBufferSource(); s.buffer = b; s.loop = true; const fl = c.createBiquadFilter(); fl.type = type; fl.frequency.value = f; fl.Q.value = q; const g = c.createGain(); g.gain.value = 0; s.connect(fl).connect(g).connect(this.out); s.start(0, Math.random() * 2); return g; };
    this.hum = loop('lowpass', 240, 0.4); this.surf = loop('lowpass', 520, 0.6); this.road = loop('bandpass', 160, 0.9); this.rain = loop('highpass', 1400, 0.2); this.wind = loop('bandpass', 420, 1.4); this.mus = c.createGain(); this.mus.gain.value = 0.5; const dl = c.createDelay(1); dl.delayTime.value = 0.46; const fb = c.createGain(); fb.gain.value = 0.42; dl.connect(fb).connect(dl); this.mus.connect(this.out); this.mus.connect(dl); dl.connect(this.out); this.next = c.currentTime + 1; this.step = 0;
  }
  toggle(v) { this.on = v; if (this.ctx) this.out.gain.setTargetAtTime(v ? 0.55 : 0, this.ctx.currentTime, 0.1); }
  tone(f, t = 0, d = 0.12, v = 0.18, type = 'sine', to = null, dest = null) { const c = this.ctx; if (!c || !this.on) return; const o = c.createOscillator(), g = c.createGain(), s = c.currentTime + t; o.type = type; o.frequency.setValueAtTime(f, s); if (to) o.frequency.exponentialRampToValueAtTime(to, s + d); g.gain.setValueAtTime(0, s); g.gain.linearRampToValueAtTime(v, s + 0.008); g.gain.exponentialRampToValueAtTime(0.0008, s + d); o.connect(g).connect(dest || this.out); o.start(s); o.stop(s + d + 0.05); }
  burst(d, f, v, t = 0) { const c = this.ctx; if (!c || !this.on) return; const s = c.createBufferSource(), g = c.createGain(), fl = c.createBiquadFilter(), n = c.currentTime + t; s.buffer = this.noise; fl.type = 'lowpass'; fl.frequency.setValueAtTime(f, n); fl.frequency.exponentialRampToValueAtTime(60, n + d); g.gain.setValueAtTime(v, n); g.gain.exponentialRampToValueAtTime(0.001, n + d); s.connect(fl).connect(g).connect(this.out); s.start(n, Math.random()); s.stop(n + d); }
  play(n) {
    const P = { click: () => this.tone(620, 0, 0.05, 0.09, 'triangle', 880), build: () => { this.burst(0.28, 900, 0.9); this.tone(150, 0, 0.2, 0.3, 'sine', 70); this.tone(523, 0.14, 0.16, 0.1, 'triangle'); this.tone(784, 0.22, 0.2, 0.1, 'triangle'); }, road: () => { this.burst(0.2, 500, 0.6); this.tone(392, 0.06, 0.1, 0.08, 'triangle'); }, demolish: () => { this.burst(0.6, 1300, 1.1); this.tone(90, 0, 0.4, 0.3, 'sawtooth', 40); }, error: () => { this.tone(220, 0, 0.12, 0.14, 'square', 180); this.tone(170, 0.1, 0.16, 0.12, 'square', 130); }, cash: () => [880, 1175, 1568].forEach((f, i) => this.tone(f, i * 0.07, 0.22, 0.12, 'triangle')), event: () => [392, 466, 587].forEach((f, i) => this.tone(f, i * 0.12, 0.5, 0.15, 'triangle')), win: () => [523, 659, 784, 1047, 1319].forEach((f, i) => this.tone(f, i * 0.13, 0.6, 0.16, 'triangle')), news: () => { this.tone(660, 0, 0.12, 0.07); this.tone(880, 0.08, 0.18, 0.07); }, boom: () => { this.burst(0.9, 420, 0.6); }, thunder: () => { this.burst(2.4, 260, 1.8, 0.4); } }; P[n]?.();
  }
  /** Siren: iki tonlu, uzaqlaşdıqca səsi azalır */
  /** Toy karvanının siqnalı: iki qısa "bip" */
  honk(d) { const v = 0.06 * Math.max(0, 1 - d / 160); if (v < 0.004) return; for (const k of [0, 0.22]) { this.tone(415, k, 0.16, v, 'square', 400); this.tone(523, k, 0.16, v * 0.7, 'square', 505); } }
  /** Helikopter pəri: alçaq tezlikli döyüntülər */
  chop(d) { const v = 0.5 * Math.max(0, 1 - d / 220); if (v < 0.02) return; for (let i = 0; i < 4; i++) this.burst(0.07, 160, v, i * 0.11); }
  /** Qəza: metal zərbəsi və şüşə */
  crash(d) { const v = Math.max(0, 1 - d / 250); if (v < 0.05) return; this.burst(0.5, 900, 0.9 * v); this.tone(90, 0, 0.3, 0.2 * v, 'sawtooth', 45); for (let i = 0; i < 5; i++) this.tone(3000 + Math.random() * 2000, 0.05 + i * 0.03, 0.05, 0.03 * v, 'sine'); }
  /** Stadiondan gələn azarkeş səsi: uzun, yumşaq küy */
  cheer(d) { const v = Math.max(0, 1 - d / 220); if (v < 0.05) return; this.burst(1.6, 700, 0.22 * v); this.burst(1.1, 1500, 0.1 * v); }
  /** Fəvvarə şousunun melodiyası və ya konsertin ritmi: məsafəyə görə səs */
  music2(d, k) { const v = Math.max(0, 1 - d / 170); if (v < 0.05) return; this.mstep = (this.mstep || 0) + 1; const sc = [0, 2, 4, 7, 9, 12, 14], root = k === 'concert' ? 196 : 293.7;
    if (k === 'concert') { if (this.mstep % 2 === 0) this.burst(0.12, 140, 0.5 * v); if (this.mstep % 4 === 2) this.burst(0.08, 2600, 0.18 * v); if (this.mstep % 2) this.tone(root / 2 * 2 ** (sc[(this.mstep >> 2) % 4] / 12), 0, 0.25, 0.05 * v, 'sawtooth'); this.tone(root * 2 ** (sc[(this.mstep * 3) % 7] / 12), 0.05, 0.22, 0.03 * v, 'square'); }
    else if (k === 'street') { this.tone(392 * 2 ** (sc[(this.mstep * 3 + (this.mstep >> 3)) % 7] / 12), 0, 0.5, 0.03 * v, 'triangle'); if (this.mstep % 4 === 0) this.tone(196 * 2 ** (sc[(this.mstep >> 2) % 3] / 12), 0, 0.9, 0.02 * v, 'triangle'); }
    else this.tone(root * 2 ** (sc[(this.mstep * 5) % 7] / 12), 0, 0.6, 0.035 * v, 'sine'); }
  siren(d) { const v = 0.05 * Math.max(0, 1 - d / 170); if (v < 0.004) return; this.tone(760, 0, 0.45, v, 'triangle', 980); this.tone(980, 0.47, 0.45, v, 'triangle', 760); }
  ambient(dist, night, rain, wind, pop, active, env) {
    const c = this.ctx; if (!c) return; const t = c.currentTime, near = Math.max(0, 1 - dist / 700); this.hum.gain.setTargetAtTime(active ? 0.05 + near * Math.min(0.24, pop / 4000) : 0, t, 0.6); this.rain.gain.setTargetAtTime(rain * 0.1, t, 0.8); this.wind.gain.setTargetAtTime(Math.max(0, wind - 1.2) * 0.2 + 0.02, t, 0.8);
    const E = env || { sea: 0, green: 0, traffic: 0, near: 0 }, wave = 0.5 + 0.5 * Math.sin(t * 0.55) * Math.sin(t * 0.23 + 1);   // dəniz dalğası, yol səs-küyü, quşlar, qağayılar
    this.surf.gain.setTargetAtTime(active ? E.sea * E.near * (0.05 + 0.11 * wave) : 0, t, 0.5); this.road.gain.setTargetAtTime(active ? E.traffic * E.near * 0.16 : 0, t, 0.6);
    if (active && E.sea > 0.25 && E.near > 0.3 && night < 0.5 && Math.random() < 0.012 * E.sea) { const f = 1500 + Math.random() * 500; this.tone(f, 0, 0.32, 0.016, 'sawtooth', f * 0.62); this.tone(f * 0.9, 0.38, 0.28, 0.012, 'sawtooth', f * 0.55); }
    if (active && E.green > 0 && night < 0.3 && rain < 0.2 && E.near > 0.3 && Math.random() < 0.02 * E.green) { const f = 3000 + Math.random() * 1500; for (let i = 0; i < 3 + Math.random() * 4; i++) this.tone(f + Math.random() * 600, i * 0.09, 0.06, 0.015, 'sine', f * 1.3); }
    if (active && night < 0.3 && rain < 0.2 && near > 0.35 && Math.random() < 0.006) { const f = 2300 + Math.random() * 1400; for (let i = 0; i < 2 + Math.random() * 3; i++) this.tone(f + Math.random() * 300, i * 0.11, 0.07, 0.018, 'sine', f * 1.25); }
    if (this.music && this.on && t > this.next - 0.1) { // sakit, muğam ladına yaxın (şüştər) pərdələrdən qurulan generativ melodiya
      const E = this.era ?? 3, q = this.step++, at = this.next - t;
      if (E === 0) { // V36 · XV əsr: tar kimi dartılan simlər, segah ladı, dəf ritmi
        const sc = [0, 1, 3, 5, 7, 8, 10, 12], root = [146.8, 164.8, 146.8, 130.8][(q >> 4) % 4]; if (q % 8 === 0) this.tone(root / 2, at, 4, 0.03, 'triangle', null, this.mus); if (q % 4 === 0) this.burst(0.06, 420, 0.12, at); if (Math.random() < 0.7) { const f = root * 2 * 2 ** (sc[(Math.random() * sc.length) | 0] / 12); this.tone(f, at, 0.45, 0.04, 'sawtooth', f * 0.995, this.mus); this.tone(f * 2, at, 0.25, 0.012, 'triangle', null, this.mus); } this.next += 0.38; }
      else if (E === 1) { // 1900-cü illər: qrammofon valsı (3/4), yumşaq akkordlar
        const ch = [[0, 4, 7], [5, 9, 12], [7, 11, 14], [0, 4, 7]][(q / 3 | 0) % 4], root = 196; if (q % 3 === 0) this.tone(root / 2 * 2 ** (ch[0] / 12), at, 0.5, 0.04, 'triangle', null, this.mus); else for (const k of ch.slice(1)) this.tone(root * 2 ** (k / 12), at, 0.3, 0.018, 'triangle', null, this.mus); if (q % 3 === 1 && Math.random() < 0.6) this.tone(root * 2 * 2 ** (ch[(Math.random() * 3) | 0] / 12), at, 0.9, 0.025, 'sine', null, this.mus); this.next += 0.42; }
      else if (E === 2) { // Sovet estradası: radio səsi, major lad, ölçülü ritm
        const sc = [0, 2, 4, 5, 7, 9, 11, 12], root = [220, 196, 174.6, 196][(q >> 3) % 4]; if (q % 4 === 0) this.tone(root / 2, at, 0.6, 0.035, 'square', null, this.mus); if (q % 2 === 1) this.burst(0.04, 3200, 0.05, at); if (Math.random() < 0.6) this.tone(root * 2 * 2 ** (sc[(q * 3 + (q >> 2)) % 8] / 12), at, 0.4, 0.02, 'square', null, this.mus); this.next += 0.33; }
      else { const sc = [0, 1, 4, 5, 7, 8, 11, 12], root = [146.8, 130.8, 164.8, 146.8][(q >> 4) % 4]; if (q % 8 === 0) for (const k of [0, 7, 12]) this.tone(root / 2 * 2 ** (k / 12), at, 5.5, 0.035, 'triangle', null, this.mus); if (Math.random() < 0.55) this.tone(root * 2 * 2 ** (sc[(Math.random() * sc.length) | 0] / 12), at, 1.6, 0.03, 'sine', null, this.mus); this.next += 0.62; } }
  }
}
