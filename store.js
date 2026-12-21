'use strict';
// Profil, sozlamalar, statistika va o'yinlar tarixi (telefon xotirasida saqlanadi)
TT.Store = (function () {
  const KEY = 'stoltennis.v1';
  const def = () => ({
    profile: { name: '', avatar: '🏓', paddle: 0, arena: 0 },
    settings: { sfx: true, music: true, vol: 0.7, haptic: true, hq: true },
    stats: { bot: { m: 0, w: 0, pf: 0, pa: 0, lv: {} }, local: { m: 0 }, best: 0 },
    hist: []
  });
  function merge(a, b) {
    Object.keys(b || {}).forEach(k => {
      if (b[k] && typeof b[k] === 'object' && !Array.isArray(b[k]) && a[k] && typeof a[k] === 'object') merge(a[k], b[k]);
      else a[k] = b[k];
    });
    return a;
  }
  let d = def();
  try { merge(d, JSON.parse(localStorage.getItem(KEY))); } catch (e) {}
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(d)); } catch (e) {} };
  const tg = window.Telegram && window.Telegram.WebApp;
  return {
    get: () => d, save,
    name() {
      const u = tg && tg.initDataUnsafe && tg.initDataUnsafe.user;
      return d.profile.name || (u && u.first_name) || 'O‘yinchi';
    },
    title() {
      const w = d.stats.bot.w;
      return w >= 50 ? 'Chempion' : w >= 25 ? 'Usta' : w >= 10 ? 'Tajribali' : w >= 3 ? 'Havaskor' : 'Yangi o‘yinchi';
    },
    recordMatch(mode, lv, a, b, win) {
      const s = d.stats;
      if (mode === 'bot') {
        s.bot.m++; if (win) s.bot.w++; s.bot.pf += a; s.bot.pa += b;
        const L = s.bot.lv[lv] = s.bot.lv[lv] || { m: 0, w: 0 };
        L.m++; if (win) L.w++;
      } else if (mode === 'local') s.local.m++;
      d.hist.unshift({ t: Date.now(), mode: mode, lv: lv || '', a: a, b: b, w: win ? 1 : 0 });
      d.hist.length = Math.min(d.hist.length, 30);
      save();
    },
    recordStreak(n) { if (n > d.stats.best) { d.stats.best = n; save(); } },
    reset() { const p = d.profile, s = d.settings; d = def(); d.profile = p; d.settings = s; save(); }
  };
})();
