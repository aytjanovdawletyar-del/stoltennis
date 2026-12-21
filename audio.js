'use strict';
// Ovoz effektlari va fon musiqasi (Web Audio orqali, tashqi fayl kerak emas)
TT.Audio = (function () {
  let ctx = null, master = null, timer = null, step = 0, next = 0;
  const S = () => TT.Store.get().settings;
  function ensure() {
    if (!ctx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return null;
      ctx = new AC(); master = ctx.createGain(); master.connect(ctx.destination); setVol();
    }
    if (ctx.state === 'suspended') ctx.resume();
    return ctx;
  }
  function setVol() { if (master) master.gain.value = S().vol; }
  function tone(f, t, d, type, v, f2) {
    const o = ctx.createOscillator(), g = ctx.createGain();
    o.type = type; o.frequency.setValueAtTime(f, t);
    if (f2) o.frequency.exponentialRampToValueAtTime(f2, t + d);
    g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(0.0001, t + d);
    o.connect(g); g.connect(master); o.start(t); o.stop(t + d + 0.02);
  }
  function noise(t, d, v, freq, type) {
    const n = Math.floor(ctx.sampleRate * d), buf = ctx.createBuffer(1, n, ctx.sampleRate), a = buf.getChannelData(0);
    for (let i = 0; i < n; i++) a[i] = (Math.random() * 2 - 1) * (1 - i / n);
    const s = ctx.createBufferSource(); s.buffer = buf;
    const f = ctx.createBiquadFilter(); f.type = type || 'bandpass'; f.frequency.value = freq;
    const g = ctx.createGain(); g.gain.value = v;
    s.connect(f); f.connect(g); g.connect(master); s.start(t);
  }
  const sfx = fn => function () {
    if (!S().sfx || !ensure()) return;
    fn.apply(null, [ctx.currentTime].concat([].slice.call(arguments)));
  };
  const ROOT = [110, 87.31, 130.81, 98], THIRD = [1.2, 1.25, 1.25, 1.25];
  function sched() {
    while (next < ctx.currentTime + 0.4) {
      const i = step % 16, c = Math.floor(i / 4), root = ROOT[c];
      if (i % 2 === 0) tone(root, next, 0.4, 'triangle', 0.07);
      tone(root * 2 * [1, THIRD[c], 1.5, 2][i % 4], next, 0.22, 'sine', 0.04);
      step++; next += 0.25;
    }
  }
  const api = {
    setVol: setVol,
    unlock() { ensure(); api.music(); },
    music() {
      if (!S().music) { if (timer) { clearInterval(timer); timer = null; } return; }
      if (timer || !ensure()) return;
      next = ctx.currentTime + 0.1; step = 0; timer = setInterval(sched, 120);
    },
    hit: sfx((t, p) => { noise(t, 0.05, 0.5, 2500); tone(700 + (p || 0.5) * 500, t, 0.06, 'triangle', 0.25, 400); }),
    bounce: sfx(t => tone(380, t, 0.05, 'sine', 0.3, 260)),
    net: sfx(t => noise(t, 0.15, 0.5, 300, 'lowpass')),
    point: sfx((t, win) => {
      if (win) { tone(660, t, 0.15, 'sine', 0.25); tone(880, t + 0.12, 0.25, 'sine', 0.25); }
      else tone(300, t, 0.2, 'sine', 0.25, 200);
    }),
    win: sfx(t => [523, 659, 784, 1047].forEach((f, i) => tone(f, t + i * 0.14, 0.3, 'triangle', 0.28))),
    lose: sfx(t => [392, 330, 262].forEach((f, i) => tone(f, t + i * 0.2, 0.35, 'triangle', 0.25)))
  };
  document.addEventListener('visibilitychange', () => {
    if (ctx) { if (document.hidden) ctx.suspend(); else ctx.resume(); }
  });
  return api;
})();
