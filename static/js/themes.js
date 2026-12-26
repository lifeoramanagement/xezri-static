// Hər xəritənin öz görünüşü: torpaq, su, dağlar, ağaclar, divar və dam rəngləri.
// swap: modeldəki standart rəngi bu xəritənin rənginə çevirir (fakturası qalır).
const C = { terra: 0xb9583a, terra2: 0xa34a33, roofA: 0x8c4a3a, roofB: 0x5c6b70, roofC: 0x3f7f7c, roofD: 0xc47a45, lawn: 0x86ad58, pave: 0xc9c1b2, stone: 0xe3d3b4, cream: 0xf2e8d5 };
export const THEMES = {
  bay: {                       // Abşeron sahili: quru qızılı çəmən, əhəng daşı, firuzəyi dəniz
    g: [0xa99f62, 0xbdaa72, 0x8f9156], sand: 0xead7a6, rock: 0xb3a083, bed: 0x6f9a86, flowers: 0,
    water: [[0.07, 0.30, 0.31], [0.012, 0.10, 0.15]], hills: 0.55, snow: 999, outer: 0.7,
    trees: { palm: 0.18, cypress: 0.22, leaf: 0.38, conifer: 0.22 }, out: { leaf: 0.45, conifer: 0.55 },
    style: 'stone', leaf: [0.92, 0.95, 0.78], grass: [1.08, 0.98, 0.8],
    swap: { [C.terra]: 0xc98a5a, [C.terra2]: 0xb87648, [C.roofB]: 0xd9c9a8, [C.roofC]: 0xc9b08a, [C.lawn]: 0x9fa35e },
  },
  river: {                     // Şəki, Qəbələ: sıx meşə, hündür dağlar, kərpic və qırmızı kirəmit
    g: [0x4f7a38, 0x62893f, 0x3d6630], sand: 0xc9b98a, rock: 0x7f8076, bed: 0x5a7a60, flowers: 0.12,
    water: [[0.06, 0.22, 0.20], [0.02, 0.07, 0.08]], hills: 1.7, snow: 175, outer: 1.8,
    trees: { leaf: 0.72, conifer: 0.2, bush: 0.08 }, out: { leaf: 0.62, conifer: 0.38 },
    style: 'brick', leaf: [0.9, 1.04, 0.9], grass: [0.94, 1.02, 0.9],
    swap: { [C.roofB]: 0xa34a33, [C.roofC]: 0x8c4a3a, [C.pave]: 0xb8ad98, [C.lawn]: 0x6f9a48 },
  },
  lakes: {                     // göl ölkəsi: açıq yaşıl çəmənlik, çiçəklər, pastel evlər, şifer damlar
    g: [0x8db55a, 0xa2c264, 0x76a14b], sand: 0xd8cca0, rock: 0x8f9488, bed: 0x5a8a84, flowers: 0.45,
    water: [[0.05, 0.20, 0.30], [0.01, 0.06, 0.14]], hills: 0.8, snow: 999, outer: 1.1,
    trees: { aspen: 0.4, conifer: 0.35, leaf: 0.17, bush: 0.08 }, out: { leaf: 0.4, conifer: 0.6 },
    style: 'color', leaf: [1, 1.06, 0.92], grass: [1, 1.06, 0.9],
    swap: { [C.terra]: 0x4f6470, [C.terra2]: 0x3f5560, [C.roofA]: 0x5f5a6a, [C.roofD]: 0x6b7f8a },
  },
  mountain: {                  // dağ ətəyi: soyuq yaşıl, qarlı zirvələr, şam meşəsi, daş evlər
    g: [0x6f8250, 0x7f8a5a, 0x5c7046], sand: 0xb9ae90, rock: 0x7b7a74, bed: 0x4f6f6c, flowers: 0.06,
    water: [[0.08, 0.24, 0.28], [0.02, 0.08, 0.12]], hills: 2.6, snow: 120, outer: 1.6,
    trees: { conifer: 0.72, leaf: 0.18, aspen: 0.1 }, out: { conifer: 0.85, leaf: 0.15 },
    style: 'stone', leaf: [0.88, 0.98, 0.92], grass: [0.92, 0.98, 0.94],
    swap: { [C.terra]: 0x46505a, [C.terra2]: 0x3c444d, [C.roofA]: 0x55524e, [C.roofD]: 0x6a5a4a, [C.stone]: 0xc9c0ae, [C.cream]: 0xe2dccd },
  },
  island: {                    // ağ ada: ağ divarlar, mavi və kirəmit damlar, palmalar, ağ qum
    g: [0x93a35a, 0xa8b066, 0x7e9450], sand: 0xf1e4bf, rock: 0xc2b39a, bed: 0x8fc4b6, flowers: 0.2,
    water: [[0.04, 0.36, 0.42], [0.008, 0.11, 0.24]], hills: 0.4, snow: 999, outer: 0.5,
    trees: { palm: 0.45, cypress: 0.2, leaf: 0.25, bush: 0.1 }, out: { leaf: 0.5, conifer: 0.5 },
    style: 'modern', leaf: [0.95, 1.05, 0.85], grass: [1.04, 1.04, 0.86],
    swap: { [C.terra]: 0x2f6fa8, [C.roofB]: 0xf2f0ea, [C.roofC]: 0x2f6fa8, [C.roofA]: 0xc46a42, [C.stone]: 0xf3f1ea, [C.cream]: 0xf7f5ef },
  },
};
export const themeOf = (map) => THEMES[map] || THEMES.river;
/** Ağac növü: xəritənin nisbətlərinə görə */
export const pick = (mix, r) => { let a = 0; for (const k in mix) { a += mix[k]; if (r < a) return k; } return Object.keys(mix)[0]; };
