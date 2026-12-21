'use strict';
// Ishga tushirish: HUD, boshqaruv, asosiy sikl. Rejimlar va menyu alohida fayllarda.
(function () {
  const $ = id => document.getElementById(id);
  const tg = window.Telegram && window.Telegram.WebApp;
  if (tg) { tg.ready(); tg.expand(); try { tg.disableVerticalSwipes(); } catch (e) {} }

  const view = new TT.View($('c'));
  const app = TT.app = { view: view, game: null, paused: true, menuOpen: true, mode: 'bot' };

  const hud = {
    score(a, b) { $('s0').textContent = a; $('s1').textContent = b; },
    msg(t) { const m = $('msg'); m.textContent = t; m.style.whiteSpace = 'pre-line'; m.classList.toggle('show', !!t); },
    resultText(title, sub) {
      $('ovTitle').textContent = title; $('ovSub').textContent = sub;
      $('resume').style.display = 'none'; $('ov').classList.add('show');
    },
    labels(a, b, hint) {
      document.querySelector('#board .side small').textContent = a;
      $('foe').textContent = b; $('hint').textContent = hint;
    }
  };

  const loc = t => t.replace('Servis sizda — ekranga bosing', '1-o‘yinchi servis qiladi — pastki yarmini bosing')
    .replace('Raqib servis qiladi', '2-o‘yinchi servis qiladi')
    .replace('Nuqta sizga! 🔥', 'Nuqta 1-o‘yinchiga! 🔥')
    .replace('Nuqta raqibga', 'Nuqta 2-o‘yinchiga');
  app.hudFor = function (mode) {
    if (mode === 'local') return { score: hud.score, msg: t => hud.msg(loc(t)),
      result: (w, a, b) => hud.resultText(w ? '1-o‘yinchi yutdi! 🏆' : '2-o‘yinchi yutdi! 🏆', a + ' : ' + b) };
    if (mode === 'practice') return { score: hud.score, msg: hud.msg, result: () => {} };
    return { score: hud.score, msg: hud.msg,
      result: (w, a, b) => hud.resultText(w ? 'G‘alaba! 🏆' : 'Bu safar yutqazdingiz', a + ' : ' + b) };
  };

  app.start = function (mode, level) {
    app.mode = mode;
    app.game = TT.makeGame(mode, view, level, app.hudFor(mode));
    if (mode === 'local') hud.labels('1-o‘yinchi', '2-o‘yinchi', 'Pastda 1-o‘yinchi, tepada 2-o‘yinchi barmoq suradi');
    else if (mode === 'practice') hud.labels('Ketma-ket', 'Rekord', 'Mashq: to‘pni ketma-ket qaytaring');
    else hud.labels('Siz', 'Bot · ' + TT.AI[level].name, 'Barmoqni chapga-o‘ngga suring');
    $('menu').classList.remove('show'); $('ov').classList.remove('show');
    app.menuOpen = false; app.paused = false;
  };

  // To'xtatish oynasi
  const mb = document.createElement('button');
  mb.className = 'btn alt'; mb.textContent = 'Menyuga qaytish';
  document.querySelector('#ov .card').appendChild(mb);
  function setPaused(p) {
    const g = app.game;
    if (!g || g.over || app.menuOpen) return;
    app.paused = p;
    $('ovTitle').textContent = 'To‘xtatildi'; $('ovSub').textContent = '';
    $('resume').style.display = ''; $('ov').classList.toggle('show', p);
  }
  $('pause').addEventListener('click', () => setPaused(true));
  $('resume').addEventListener('click', () => setPaused(false));
  $('restart').addEventListener('click', () => {
    $('ov').classList.remove('show'); app.paused = false; if (app.game) app.game.restart();
  });
  mb.addEventListener('click', () => { $('ov').classList.remove('show'); app.showMenu(); });
  document.addEventListener('visibilitychange', () => { if (document.hidden) setPaused(true); });

  // Sensorli boshqaruv. Ikki kishilik rejimda tepa yarmi — 2-o'yinchi
  const cv = $('c');
  function pos(e) {
    const r = cv.getBoundingClientRect();
    return { x: TT.clamp(((e.clientX - r.left) / r.width - 0.5) * 2.1, -1.1, 1.1), top: (e.clientY - r.top) / r.height < 0.5 };
  }
  function move(e) {
    const g = app.game; if (!g || app.paused) return;
    const p = pos(e);
    if (app.mode === 'local' && p.top) g.ai.tx = p.x; else g.pl.tx = p.x;
  }
  cv.addEventListener('pointermove', move);
  cv.addEventListener('pointerdown', e => {
    move(e);
    const g = app.game; if (!g || app.paused) return;
    if (app.mode === 'local' && pos(e).top) return;
    g.pressServe();
  });

  // Klaviatura: strelkalar — 1-o'yinchi (ikki kishilikda A/D — 2-o'yinchi), probel — servis
  const keys = {};
  addEventListener('keydown', e => {
    keys[e.code] = true;
    if (e.code === 'Space') { e.preventDefault(); if (app.game && !app.paused) app.game.pressServe(); }
    if (e.code === 'Escape') setPaused(!app.paused);
  });
  addEventListener('keyup', e => { keys[e.code] = false; });
  function kb(dt, g) {
    const local = app.mode === 'local';
    const d1 = (keys.ArrowRight || (!local && keys.KeyD) ? 1 : 0) - (keys.ArrowLeft || (!local && keys.KeyA) ? 1 : 0);
    if (d1) g.pl.tx = TT.clamp(g.pl.tx + d1 * 2.2 * dt, -1.1, 1.1);
    if (local) {
      const d2 = (keys.KeyD ? 1 : 0) - (keys.KeyA ? 1 : 0);
      if (d2) g.ai.tx = TT.clamp(g.ai.tx + d2 * 2.2 * dt, -1.1, 1.1);
    }
  }

  let last = performance.now();
  (function frame(t) {
    requestAnimationFrame(frame);
    const dt = Math.min((t - last) / 1000, 1 / 30); last = t;
    const g = app.game; if (!g) return;
    if (!app.paused) { kb(dt, g); g.update(dt); }
    view.render(g, dt);
  })(last);

  ['modes.js', 'menu.js'].forEach(src => {
    const s = document.createElement('script'); s.src = src; s.async = false; document.body.appendChild(s);
  });
})();
