'use strict';
// Menyu: rejimlar, profil, raketka va arena, sozlamalar
(function () {
  const app = TT.app;
  const files = ['store.js', 'audio.js', 'skins.js', 'hooks.js', 'tour.js'];

  const st = document.createElement('style');
  st.textContent = `
  #menu{position:fixed;inset:0;display:none;flex-direction:column;gap:10px;overflow:auto;
    padding:calc(env(safe-area-inset-top,0px) + 20px) 18px 24px;background:rgba(8,13,26,.94)}
  #menu.show{display:flex}
  #menu.peek{background:rgba(8,13,26,.35)}
  #menu>:first-child{margin-top:auto}
  #menu>:last-child{margin-bottom:auto}
  #menu h1{margin:0;font-size:34px;text-align:center}
  #menu p{margin:0 0 8px;text-align:center;opacity:.65}
  .mi{display:flex;align-items:center;gap:14px;width:100%;max-width:420px;margin:0 auto;padding:13px 16px;flex:none;
    border-radius:16px;border:1px solid var(--line);background:var(--card);color:var(--ink);text-align:left;font:inherit}
  .mi:active{transform:scale(.98)}
  .mi[disabled]{opacity:.45}
  .mi.on{border-color:var(--accent)}
  .mi .ic{font-size:28px;width:34px;text-align:center}
  .mi b{display:block;font-size:17px}
  .mi small{opacity:.65;font-size:13px}
  .mi.back{justify-content:center;background:transparent}
  .two{display:flex;gap:10px;max-width:420px;width:100%;margin:0 auto;flex:none}
  .two .mi{justify-content:center;padding:12px 8px;font-size:15px;font-weight:600}
  .sec{max-width:420px;width:100%;margin:6px auto 0;opacity:.6;font-size:12px;letter-spacing:.08em;text-transform:uppercase;flex:none}
  .avs{display:flex;gap:8px;justify-content:center;flex-wrap:wrap;flex:none}
  .av{width:46px;height:46px;border-radius:14px;border:1px solid var(--line);background:var(--card);font-size:24px}
  .av.on{border-color:var(--accent)}
  .inp{width:100%;max-width:420px;margin:0 auto;padding:13px 14px;border-radius:14px;border:1px solid var(--line);
    background:var(--card);color:var(--ink);font:inherit;font-size:17px;text-align:center;flex:none}
  .grid{display:grid;grid-template-columns:1fr 1fr;gap:8px;max-width:420px;width:100%;margin:0 auto;flex:none}
  .stb{background:var(--card);border:1px solid var(--line);border-radius:14px;padding:10px;text-align:center}
  .stb b{display:block;font-size:24px}
  .stb small{opacity:.65;font-size:12px}
  .hr.me{color:var(--accent);font-weight:600}
  .hr{display:flex;justify-content:space-between;max-width:420px;width:100%;margin:0 auto;padding:7px 4px;
    border-bottom:1px solid var(--line);font-size:14px;flex:none}
  .pd{background:var(--card);border:1px solid var(--line);border-radius:14px;padding:10px 6px;color:var(--ink);font:inherit;font-size:13px}
  .pd.on{border-color:var(--accent)}
  .sw{width:34px;height:34px;border-radius:50%;margin:0 auto 6px;border:4px solid}
  input[type=range]{width:100%;accent-color:var(--accent)}`;
  document.head.appendChild(st);

  const menu = document.createElement('div');
  menu.id = 'menu';
  document.body.appendChild(menu);

  const el = (tag, cls, txt) => { const e = document.createElement(tag); if (cls) e.className = cls; if (txt != null) e.textContent = txt; return e; };
  const head = (t, s) => menu.append(el('h1', '', t), el('p', '', s));
  const sec = t => menu.appendChild(el('div', 'sec', t));
  function item(icon, title, sub, fn, cls) {
    const b = el('button', 'mi' + (cls ? ' ' + cls : ''));
    b.innerHTML = '<span class="ic"></span><span><b></b><small></small></span>';
    b.querySelector('.ic').textContent = icon;
    b.querySelector('b').textContent = title;
    b.querySelector('small').textContent = sub;
    if (fn) b.addEventListener('click', fn); else b.disabled = true;
    menu.appendChild(b); return b;
  }
  function back(fn) { const b = el('button', 'mi back', '← Orqaga'); b.addEventListener('click', fn); menu.appendChild(b); }
  function clear(peek) { menu.innerHTML = ''; menu.classList.toggle('peek', !!peek); menu.scrollTop = 0; }

  // ---------- Bosh menyu ----------
  function home() {
    clear();
    const S = TT.Store, P = S.get().profile;
    head('Stol tennis', 'Qaysi rejimda o‘ynaymiz?');
    item(P.avatar, S.name(), S.title() + ' · ' + S.get().stats.bot.w + ' g‘alaba', profile, 'on');
    item('🤖', 'Botga qarshi', '4 ta qiyinlik darajasi', levels);
    item('👥', 'Ikki kishilik', 'Bitta telefonda do‘st bilan', () => app.start('local'));
    item('🎯', 'Mashq', 'To‘pni ketma-ket qaytaring', () => app.start('practice'));
    const T = TT.Tour.current();
    item('🏆', 'Turnir', T && T.state === 'play' ? 'Davom etmoqda: ' + TT.Tour.roundName(T.r) : '8 o‘yinchi, chorak finaldan finalgacha', tourScreen);
    item('🌐', 'Onlayn o‘yin', 'Tez orada', null);
    const row = el('div', 'two');
    const a = el('button', 'mi', '🎨 Raketka'), b = el('button', 'mi', '⚙️ Sozlamalar');
    a.addEventListener('click', skins); b.addEventListener('click', settings);
    row.append(a, b); menu.appendChild(row);
  }

  function levels() {
    clear(); head('Qiyinlik', 'Botni tanlang');
    const d = { oson: ['🟢', 'Sekin, xato qiladi'], orta: ['🟡', 'Boshlovchilar uchun'],
                qiyin: ['🟠', 'Tez va aniq zarbalar'], professional: ['🔴', 'Deyarli xato qilmaydi'] };
    Object.keys(d).forEach(k => item(d[k][0], TT.AI[k].name, d[k][1], () => app.start('bot', k)));
    back(home);
  }

  // ---------- Turnir ----------
  function bracket(T) {
    const Tr = TT.Tour;
    for (let r = 0; r < 3; r++) {
      sec(Tr.roundName(r));
      const L = T.list[r];
      for (let p = 0; p < L.length / 2; p++) {
        const w = T.list[r + 1][p], row = el('div', 'hr' + (p === 0 ? ' me' : ''));
        row.append(el('span', '', Tr.label(L[2 * p]) + ' — ' + Tr.label(L[2 * p + 1])), el('span', '', w == null ? '⏳' : '✅ ' + Tr.label(w)));
        menu.appendChild(row);
      }
    }
  }
  function tourScreen() {
    clear();
    const Tr = TT.Tour, T = Tr.current(), me = Tr.me();
    head('Turnir', '8 o‘yinchi · ' + Tr.wins + ' ochkogacha');
    if (T && T.state === 'play') {
      const o = Tr.opponent();
      item('▶️', 'Keyingi o‘yin: ' + Tr.roundName(T.r), 'Raqib: ' + o.name + ' (' + TT.AI[o.lv].name + ')', () => Tr.play(), 'on');
    } else {
      if (T) item(T.state === 'champ' ? '🏆' : '😔', T.state === 'champ' ? 'Siz chempionsiz!' : 'Turnir tugadi', Tr.stageText(T) + ' · +' + T.pts + ' ochko', () => {}, 'on');
      item('🆕', 'Yangi turnir', 'Chorak finaldan boshlanadi', () => { Tr.create(); tourScreen(); }, T ? '' : 'on');
    }
    item('📊', 'Reyting jadvali', 'Eng yaxshi o‘yinchilar', board);
    if (T) bracket(T);
    sec('Sizning natijangiz');
    [['Turnirlar', me.played], ['Chempionlik', me.won], ['Reyting ochkosi', me.pts], ['Eng yaxshi natija', me.best + ' ochko']].forEach(x => {
      const r = el('div', 'hr'); r.append(el('span', '', x[0]), el('span', '', x[1])); menu.appendChild(r);
    });
    back(home);
  }
  function board() {
    clear(); head('Reyting', 'Turnir ochkolari');
    TT.Tour.leaderboard().forEach((x, i) => {
      const r = el('div', 'hr' + (x.me ? ' me' : ''));
      r.append(el('span', '', (i + 1) + '. ' + x.name + (x.me ? ' (siz)' : '')), el('span', '', x.pts + ' ochko')); menu.appendChild(r);
    });
    menu.appendChild(el('div', 'sec', 'Chempion 10, finalchi 6, yarim finalchi 3, chorak finalchi 1 ochko'));
    back(tourScreen);
  }
  app.tourScreen = tourScreen;

  // ---------- Profil ----------
  function pad(n) { return (n < 10 ? '0' : '') + n; }
  function profile() {
    clear();
    const S = TT.Store, P = S.get().profile, T = S.get().stats, B = T.bot;
    head('Profil', S.title());
    const av = el('div', 'avs');
    ['🏓', '🦊', '🐯', '🐼', '🦁', '🐲', '⚡', '🔥'].forEach(a => {
      const b = el('button', 'av' + (a === P.avatar ? ' on' : ''), a);
      b.addEventListener('click', () => { P.avatar = a; S.save(); profile(); });
      av.appendChild(b);
    });
    menu.appendChild(av);
    const inp = el('input', 'inp'); inp.maxLength = 14; inp.placeholder = 'Ismingiz'; inp.value = P.name;
    inp.addEventListener('input', () => { P.name = inp.value.trim(); S.save(); });
    menu.appendChild(inp);

    sec('Statistika');
    const g = el('div', 'grid');
    [[B.m, 'Botga qarshi o‘yin'], [B.w, 'G‘alaba'], [(B.m ? Math.round(B.w * 100 / B.m) : 0) + '%', 'G‘alaba foizi'],
     [B.pf, 'Yutilgan ochko'], [T.best, 'Mashq rekordi'], [T.local.m, 'Ikki kishilik o‘yin']].forEach(x => {
      const c = el('div', 'stb'); c.append(el('b', '', x[0]), el('small', '', x[1])); g.appendChild(c);
    });
    menu.appendChild(g);

    sec('Darajalar bo‘yicha');
    Object.keys(TT.AI).forEach(k => {
      const L = B.lv[k] || { m: 0, w: 0 }, r = el('div', 'hr');
      r.append(el('span', '', TT.AI[k].name), el('span', '', L.w + ' / ' + L.m + ' g‘alaba')); menu.appendChild(r);
    });

    sec('Oxirgi o‘yinlar');
    const H = S.get().hist.slice(0, 8);
    if (!H.length) menu.appendChild(el('div', 'hr', 'Hali o‘yin yo‘q'));
    H.forEach(h => {
      const d = new Date(h.t), r = el('div', 'hr');
      const who = h.mode === 'bot' ? 'Bot · ' + (TT.AI[h.lv] ? TT.AI[h.lv].name : '') : 'Ikki kishilik';
      const res = h.mode === 'bot' ? (h.w ? '✅ ' : '❌ ') + h.a + ':' + h.b : h.a + ':' + h.b;
      r.append(el('span', '', d.getDate() + '.' + pad(d.getMonth() + 1) + ' ' + pad(d.getHours()) + ':' + pad(d.getMinutes()) + ' · ' + who), el('span', '', res));
      menu.appendChild(r);
    });
    back(home);
  }

  // ---------- Raketka va arena ----------
  function skins() {
    clear(true);
    const S = TT.Store, P = S.get().profile, K = TT.Skins;
    head('Raketka va arena', 'Orqa fonda ko‘rinadi');
    sec('Raketka');
    const g = el('div', 'grid');
    K.paddles.forEach((p, i) => {
      const b = el('button', 'pd' + (i === P.paddle ? ' on' : ''));
      const sw = el('div', 'sw'); sw.style.background = K.hex(p.r); sw.style.borderColor = K.hex(p.h);
      b.append(sw, document.createTextNode(p.n));
      b.addEventListener('click', () => { P.paddle = i; S.save(); K.apply(app.view); skins(); });
      g.appendChild(b);
    });
    menu.appendChild(g);
    sec('Arena');
    K.arenas.forEach((a, i) => item('🏟️', a.n, i === P.arena ? 'Tanlangan' : 'Tanlash uchun bosing',
      () => { P.arena = i; S.save(); K.apply(app.view); skins(); }, i === P.arena ? 'on' : ''));
    back(home);
  }

  // ---------- Sozlamalar ----------
  let sure = false;
  function settings() {
    clear();
    const S = TT.Store, s = S.get().settings;
    head('Sozlamalar', 'Ovoz va grafika');
    const tog = (icon, label, key) => item(icon, label, s[key] ? 'Yoqilgan' : 'O‘chirilgan', () => {
      s[key] = !s[key]; S.save(); app.applySettings(); settings();
    }, s[key] ? 'on' : '');
    tog('🔊', 'Ovoz effektlari', 'sfx');
    tog('🎵', 'Fon musiqasi', 'music');
    tog('📳', 'Tebranish (vibratsiya)', 'haptic');
    tog('✨', 'Yuqori sifatli grafika', 'hq');
    const v = el('div', 'mi'); v.append(el('span', 'ic', '🔈'));
    const box = el('span'); box.style.flex = '1'; box.append(el('b', '', 'Ovoz balandligi'));
    const r = el('input'); r.type = 'range'; r.min = 0; r.max = 1; r.step = 0.05; r.value = s.vol;
    r.addEventListener('input', () => { s.vol = +r.value; TT.Audio.setVol(); });
    r.addEventListener('change', () => S.save());
    box.appendChild(r); v.appendChild(box); menu.appendChild(v);
    item('🗑️', 'Statistikani tozalash', sure ? 'Aniqmi? Yana bir marta bosing' : 'Profil va sozlamalar saqlanadi', () => {
      if (!sure) { sure = true; settings(); } else { S.reset(); sure = false; settings(); }
    });
    sure = false;
    back(home);
  }

  app.showMenu = function () { app.menuOpen = true; app.paused = true; home(); menu.classList.add('show'); };

  function init() {
    app.applySettings();
    app.game = TT.makeGame('practice', app.view, 'oson', app.hudFor('practice'));  // fon uchun
    TT.Skins.apply(app.view);
    app.showMenu();
  }

  // Qo'shimcha fayllarni ketma-ket yuklash
  const miss = [];
  (function load(i) {
    if (i >= files.length) {
      if (!miss.length) return init();
      app.paused = true; clear(); head('Fayl topilmadi', 'GitHub’ga yuklang:');
      miss.forEach(f => menu.appendChild(el('div', 'mi', f)));
      menu.classList.add('show'); return;
    }
    const s = document.createElement('script'); s.src = files[i];
    s.onload = () => load(i + 1);
    s.onerror = () => { miss.push(files[i]); load(i + 1); };
    document.body.appendChild(s);
  })(0);
})();
