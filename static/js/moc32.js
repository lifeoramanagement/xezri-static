// V32 · Möcüzələr kitabı: modulları yükləyir və menyuya düymə əlavə edir. main.js yalnız installM32 çağırır.
import { M32, LIST } from './core32.js';
import './uc32.js';
import { initHadise } from './hadise32.js';
import './oyun32.js';
import { tur } from './dunya32.js';
import './sahne32.js';
import { initHayat } from './hayat32.js';
import { ic } from './ui.js';
export function installM32(g) {
  const m = g.m32 = new M32(g), menu = g.pauseMenu.bind(g); m.LIST = LIST; m.tur = tur; initHadise(g); initHayat(g);
  g.pauseMenu = (...a) => { const r = menu(...a), q = document.querySelector('#modal [data-k="set"]'); if (q && m.live) { const b = document.createElement('button'); b.className = 'ch'; b.innerHTML = `${ic('sparkles')}<span><b>Möcüzələr kitabı</b></span>`; b.onclick = (e) => { e.stopPropagation(); g.sound.play('click'); m.book(); }; q.before(b); } return r; };
}
