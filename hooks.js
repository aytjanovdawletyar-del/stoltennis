'use strict';
// Ovoz, statistika va sozlamalarni o'yinga ulash (eski fayllarni o'zgartirmasdan)
(function () {
  const app = TT.app, S = TT.Store, A = TT.Audio, G = TT.Game.prototype, PG = TT.PracticeGame.prototype;
  const live = g => g.state === 'rally';

  const oT = G.onTable; G.onTable = function (s) { const r = live(this); oT.call(this, s); if (r) A.bounce(); };
  const oN = G.onNet;   G.onNet = function () { const r = live(this); oN.call(this); if (r) A.net(); };
  const oE = G.endPoint; G.endPoint = function (w, why) { oE.call(this, w, why); A.point(w === 0); };
  const oP = PG.endPoint;
  PG.endPoint = function (w, why) {
    oP.call(this, w, why); S.recordStreak(this.best); A.point(w === 0 && why === 'To‘p qaytarilmadi');
  };
  const oR = PG.restart;
  PG.restart = function () { this.best = this.best || S.get().stats.best; oR.call(this); };

  TT.View.prototype.onHit = function (h, power) {
    this.pulse = 1; A.hit(power);
    const tg = window.Telegram && window.Telegram.WebApp;
    if (S.get().settings.haptic && tg && tg.HapticFeedback) tg.HapticFeedback.impactOccurred(power > 0.7 ? 'medium' : 'light');
  };

  // O'yin tugaganda statistikani yozish va g'alaba/mag'lubiyat ovozi
  const oh = app.hudFor;
  app.hudFor = function (mode) {
    const h = oh(mode), r = h.result;
    h.result = function (w, a, b) {
      if (mode !== 'practice') {
        S.recordMatch(mode, (app.cur || {}).level, a, b, w);
        if (w || mode === 'local') A.win(); else A.lose();
      }
      r(w, a, b);
    };
    return h;
  };

  const os = app.start;
  app.start = function (mode, level) {
    app.cur = { mode: mode, level: level };
    os.call(app, mode, level);
    TT.Skins.apply(app.view);
    if (mode === 'bot') document.querySelector('#board .side small').textContent = S.name().slice(0, 10);
  };

  app.applySettings = function () {
    const st = S.get().settings;
    A.setVol(); A.music();
    app.view.r.setPixelRatio(st.hq ? Math.min(window.devicePixelRatio || 1, 2) : 1);
    app.view.resize();
  };

  document.addEventListener('pointerdown', () => A.unlock());
})();
