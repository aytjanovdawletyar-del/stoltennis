'use strict';
(function () {
  const $ = id => document.getElementById(id);
  const tg = window.Telegram && window.Telegram.WebApp;
  if (tg) { tg.ready(); tg.expand(); try { tg.disableVerticalSwipes(); } catch (e) {} }

  const q = new URLSearchParams(location.search).get('daraja');
  const level = TT.AI[q] ? q : 'orta';
  $('foe').textContent = 'Bot · ' + TT.AI[level].name;

  const view = new TT.View($('c'));
  let paused = false, game;

  const hud = {
    score(a, b) { $('s0').textContent = a; $('s1').textContent = b; },
    msg(t) { const m = $('msg'); m.textContent = t; m.style.whiteSpace = 'pre-line'; m.classList.toggle('show', !!t); },
    result(win, a, b) {
      $('ovTitle').textContent = win ? 'G‘alaba! 🏆' : 'Bu safar yutqazdingiz';
      $('ovSub').textContent = a + ' : ' + b;
      $('resume').style.display = 'none';
      $('ov').classList.add('show');
    }
  };
  game = new TT.Game(view, level, hud);

  function setPaused(p) {
    if (game.over) return;
    paused = p;
    $('ovTitle').textContent = 'To‘xtatildi'; $('ovSub').textContent = '';
    $('resume').style.display = ''; $('ov').classList.toggle('show', p);
  }
  $('pause').addEventListener('click', () => setPaused(true));
  $('resume').addEventListener('click', () => setPaused(false));
  $('restart').addEventListener('click', () => {
    $('ov').classList.remove('show'); paused = false; game.restart();
  });
  document.addEventListener('visibilitychange', () => { if (document.hidden) setPaused(true); });

  // Sensorli boshqaruv: barmoq raketkani siljitadi
  const cv = $('c');
  function move(e) {
    const r = cv.getBoundingClientRect();
    const fx = (e.clientX - r.left) / r.width, fy = (e.clientY - r.top) / r.height;
    game.pl.tx = TT.clamp((fx - 0.5) * 2.1, -1.1, 1.1);
    game.pl.tz = 1.0 + TT.clamp((fy - 0.3) / 0.6, 0, 1) * 1.4;
  }
  cv.addEventListener('pointermove', move);
  cv.addEventListener('pointerdown', e => { move(e); if (!paused) game.pressServe(); });
  $('hint').textContent = 'Barmoqni suring — raketka ergashadi';

  // Klaviatura: strelkalar yoki WASD, probel — servis
  const keys = {};
  addEventListener('keydown', e => {
    keys[e.code] = true;
    if (e.code === 'Space') { e.preventDefault(); if (!paused) game.pressServe(); }
    if (e.code === 'Escape') setPaused(!paused);
  });
  addEventListener('keyup', e => { keys[e.code] = false; });
  function kb(dt) {
    const dx = (keys.ArrowRight || keys.KeyD ? 1 : 0) - (keys.ArrowLeft || keys.KeyA ? 1 : 0);
    const dz = (keys.ArrowDown || keys.KeyS ? 1 : 0) - (keys.ArrowUp || keys.KeyW ? 1 : 0);
    if (dx) game.pl.tx = TT.clamp(game.pl.tx + dx * 2.2 * dt, -1.1, 1.1);
    if (dz) game.pl.tz = TT.clamp(game.pl.tz + dz * 2.2 * dt, 0.7, 2.4);
  }

  let last = performance.now();
  (function frame(t) {
    requestAnimationFrame(frame);
    const dt = Math.min((t - last) / 1000, 1 / 30); last = t;
    if (!paused) { kb(dt); game.update(dt); }
    view.render(game, dt);
  })(last);
})();
