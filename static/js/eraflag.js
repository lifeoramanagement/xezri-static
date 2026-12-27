// V36 · «Bakı əsrlər boyu»: indiki dövr (0 Şirvanşahlar, 1 Neft bumu, 2 Sovet, 3 Müasir). Dövr rejimi deyilsə on=false, i=3.
// V37 · telefon rejimi: modellər əvvəlcədən yığılmır, GPU-ya gedən həndəsənin yaddaş nüsxəsi saxlanılmır
export const LEAN = (() => { try { return matchMedia('(hover: none)').matches; } catch { return false; } })();
export const ERA = { on: false, i: 3 };
