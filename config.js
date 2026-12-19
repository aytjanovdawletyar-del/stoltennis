'use strict';
const TT = {};
// O'lchamlar metrda (haqiqiy stol tennis stoli)
TT.C = { g: 9.81, R: 0.02, TW: 1.525, TL: 2.74, TH: 0.76, NET: 0.1525, e: 0.9, drag: 0.12, magnus: 0.0011, WIN: 11 };
// Bot darajalari: reaksiya (s), tezlik (m/s), xato (m), kuch oralig'i, aylanish, strategiya
TT.AI = {
  oson:         { name: 'Oson',         react: 0.45, speed: 1.8, err: 0.20,  pw: [0.25, 0.5],  spin: 0,   strat: 'safe' },
  orta:         { name: 'O‘rta',        react: 0.30, speed: 2.6, err: 0.10,  pw: [0.35, 0.65], spin: 60,  strat: 'random' },
  qiyin:        { name: 'Qiyin',        react: 0.18, speed: 3.6, err: 0.05,  pw: [0.45, 0.8],  spin: 120, strat: 'away' },
  professional: { name: 'Professional', react: 0.08, speed: 5.0, err: 0.015, pw: [0.55, 1],   spin: 220, strat: 'corner' }
};
TT.clamp = (x, a, b) => Math.max(a, Math.min(b, x));
TT.rnd = (a, b) => a + Math.random() * (b - a);
TT.gauss = () => { let u = 0, v = 0; while (!u) u = Math.random(); while (!v) v = Math.random();
  return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v); };
