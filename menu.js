'use strict';
// Menyu: rejimlar, profil, raketka va arena, sozlamalar
(function () {
  const app = TT.app;
  const files = ['store.js', 'audio.js', 'skins.js', 'hooks.js', 'tour.js'];
  const optional = ['serverurl.js', 'online.js', 'fx.js'];

  const st = document.createElement('style');
  st.textContent = `
  #menu{position:fixed;inset:0;display:none;flex-direction:column;gap:10px;overflow:auto;
    padding:calc(env(safe-area-inset-top,0px) + 20px) 18px 24px;background:rgba(8,13,26,.94)}
  #menu.home{justify-content:flex-start;gap:12px;
    background:linear-gradient(180deg,rgba(7,11,24,.9) 0%,rgba(7,11,24,.1) 30%,rgba(7,11,24,.08) 46%,rgba(7,11,24,.93) 100%)}
  #menu.home>:first-child{margin-top:0}
  #menu.home>:last-child{margin-bottom:0}
  .brand{text-align:center;flex:none}
  .brand h1{font-size:40px;letter-spacing:4px;margin:0;background:linear-gradient(90deg,#ffb703,#ff6b35);
    -webkit-background-clip:text;background-clip:text;color:transparent;filter:drop-shadow(0 3px 0 rgba(0,0,0,.35))}
  .brand p{margin:2px 0 0}
  .fill{flex:1 0 70px}
  .pill{padding:9px 14px;border-radius:999px;max-width:360px;background:rgba(22,34,61,.85)}
  .pill .ic{font-size:24px;width:30px}
  .pill b{font-size:16px}
  .tiles{display:grid;grid-template-columns:1fr 1fr;gap:10px;max-width:420px;width:100%;margin:0 auto;flex:none}
  .tile{display:flex;flex-direction:column;gap:2px;text-align:left;border:0;border-radius:18px;padding:12px 14px;min-height:88px;
    color:#fff;font:inherit;box-shadow:0 6px 16px rgba(0,0,0,.4),inset 0 1px 0 rgba(255,255,255,.25)}
  .tile:active{transform:scale(.97)}
  .tile[disabled]{opacity:.5}
  .tile .ic{font-size:28px;line-height:1.1}
  .tile b{font-size:17px}
  .tile small{opacity:.85;font-size:12px}
  .t1{background:linear-gradient(135deg,#1e78ee,#4a3fd8)}
  .t2{background:linear-gradient(135deg,#17b26a,#0b7a63)}
  .t3{background:linear-gradient(135deg,#ff8a1f,#e5442f)}
  .t4{background:linear-gradient(135deg,#f6c027,#c98a0a)}
  .t5{grid-column:1/3;background:linear-gradient(135deg,#a24bf0,#5b3bd0)}
  body.inmenu #hud,body.inmenu #hint,body.inmenu #msg{display:none}
  #board{background:linear-gradient(180deg,rgba(26,40,72,.93),rgba(12,20,40,.93));border-radius:18px;box-shadow:0 6px 16px rgba(0,0,0,.4)}
  .side span{text-shadow:0 2px 0 rgba(0,0,0,.4)}
  #pause{border-radius:14px;background:linear-gradient(180deg,rgba(26,40,72,.93),rgba(12,20,40,.93))}
  #msg{border-radius:16px;background:rgba(10,18,38,.9);box-shadow:0 8px 24px rgba(0,0,0,.45)}
  .card{border-radius:24px;box-shadow:0 20px 60px rgba(0,0,0,.55)}
  .btn{box-shadow:0 4px 0 rgba(0,0,0,.25)}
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
  .code{font-size:58px;letter-spacing:10px;text-align:center;font-weight:800;color:var(--accent);flex:none;margin:4px 0 8px 10px}
  .mi.back{justify-content:center;background:transparent}
  .two{display:flex;gap:10px;max-width:420px;width:100%;margin:0 auto;flex:none}
  .two .mi{justify-content:center;padding:12px 8px;font-size:15px;font-weight:600;flex:1;width:auto;min-width:0}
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
  function clear(peek, isHome) { menu.innerHTML = ''; menu.classList.toggle('peek', !!peek); menu.classList.toggle('home', !!isHome); menu.scrollTop = 0; }

  // ---------- Bosh menyu ----------
  function tile(parent, cls, icon, title, sub, fn) {
    const b = el('button', 'tile ' + cls);
    b.innerHTML = '<span class="ic"></span><b></b><small></small>';
    b.querySelector('.ic').textContent = icon;
    b.querySelector('b').textContent = title;
    b.querySelector('small').textContent = sub;
    if (fn) b.addEventListener('click', fn); else b.disabled = true;
    parent.appendChild(b);
  }
  function home() {
    clear(false, true);
    const S = TT.Store, P = S.get().profile, T = TT.Tour.current();
    const br = el('div', 'brand'); br.append(el('h1', '', 'STOL TENNIS'), el('p', '', 'Qaysi rejimda o‘ynaymiz?'));
    menu.appendChild(br);
    item(P.avatar, S.name(), S.title() + ' · ' + S.get().stats.bot.w + ' g‘alaba', profile, 'on pill');
    menu.appendChild(el('div', 'fill'));
    const g = el('div', 'tiles');
    tile(g, 't1', '🤖', 'Botga qarshi', '4 ta daraja', levels);
    tile(g, 't2', '👥', 'Ikki kishilik', 'Bitta telefonda', () => app.start('local'));
    tile(g, 't3', '🎯', 'Mashq', 'Ketma-ket qaytaring', () => app.start('practice'));
    tile(g, 't4', '🏆', 'Turnir', T && T.state === 'play' ? 'Davom: ' + TT.Tour.roundName(T.r) : '8 o‘yinchi', tourScreen);
    tile(g, 't5', '🌐', 'Onlayn o‘yin', TT.Online ? 'Do‘st bilan internet orqali' : 'Tez orada', TT.Online ? onlineScreen : null);
    menu.appendChild(g);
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

  // ---------- Onlayn ----------
  function onlineScreen() {
    const O = TT.Online; O.leave();
    clear(); head('Onlayn o‘yin', 'Do‘st bilan internet orqali');
    item('🆕', 'Xona yaratish', 'Kod olasiz, do‘stingiz qo‘shiladi', () => { O.create(); lobby(); });
    item('🔑', 'Kod bilan qo‘shilish', 'Do‘stingiz bergan 4 ta belgi', joinScreen);
    back(home);
  }
  function lobby() {
    const O = TT.Online;
    O.ui = function () {
      clear(); head(O.code ? 'Xona kodi' : 'Onlayn o‘yin', O.status || '');
      if (O.error) menu.firstChild.style.color = '#ff8a80';
      if (O.code) {
        menu.appendChild(el('div', 'code', O.code));
        item('📨', 'Do‘stni taklif qilish', 'Havolani Telegram orqali yuborish', () => O.invite());
      }
      back(onlineScreen);
    };
    O.ui();
  }
  function joinScreen() {
    clear(); head('Qo‘shilish', 'Xona kodini kiriting');
    const inp = el('input', 'inp'); inp.maxLength = 4; inp.placeholder = 'ABCD'; inp.autocapitalize = 'characters';
    inp.addEventListener('input', () => { inp.value = inp.value.toUpperCase().replace(/[^A-Z0-9]/g, ''); });
    menu.appendChild(inp);
    item('▶️', 'Qo‘shilish', 'Xonaga kirish', () => { if (inp.value.length === 4) { TT.Online.join(inp.value); lobby(); } }, 'on');
    back(onlineScreen);
  }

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
      const on = /^online/.test(h.mode), who = h.mode === 'bot' ? 'Bot · ' + (TT.AI[h.lv] ? TT.AI[h.lv].name : '') : on ? 'Onlayn · ' + h.lv : 'Ikki kishilik';
      const res = (h.mode === 'bot' || on) ? (h.w ? '✅ ' : '❌ ') + h.a + ':' + h.b : h.a + ':' + h.b;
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

  // Menyu orqasida stol sekin tebranadigan kamera bilan ko'rinib turadi
  const R0 = TT.View.prototype.render;
  let t0 = 0, wasMenu = false;
  TT.View.prototype.render = function (g, dt) {
    if (app.menuOpen !== wasMenu) {
      document.body.classList.toggle('inmenu', app.menuOpen);
      if (wasMenu) this.resize();                      // o'yinga qaytganda kamerani tiklash
      wasMenu = app.menuOpen;
    }
    if (!app.menuOpen) return R0.call(this, g, dt);
    t0 += dt;
    g.ball.p.set(0, TT.C.TH + 0.2 + 0.24 * Math.abs(Math.sin(t0 * 2.6)), 0.25 * Math.sin(t0 * 0.9));
    const draw = this.r.render;
    this.r.render = function () {};
    R0.call(this, g, dt);                              // jismlarni yangilaydi, chizmaydi
    this.r.render = draw;
    this.cam.position.set(Math.sin(t0 * 0.35) * 1.5, this.camY + 0.3 + 0.1 * Math.sin(t0 * 0.5), this.camZ - 0.2);
    this.cam.lookAt(0, 0.7, -0.3);
    this.r.render(this.scene, this.cam);
  };

  app.showMenu = function () { app.menuOpen = true; app.paused = true; home(); menu.classList.add('show'); };

  function init() {
    app.applySettings();
    app.game = TT.makeGame('practice', app.view, 'oson', app.hudFor('practice'));  // fon uchun
    TT.Skins.apply(app.view);
    app.showMenu();
    const room = TT.Online && TT.Online.pendingRoom();
    if (room) { TT.Online.join(room); lobby(); }
  }

  // Qo'shimcha fayllarni ketma-ket yuklash
  const miss = [], all = files.concat(optional);
  (function load(i) {
    if (i >= all.length) {
      if (!miss.length) return init();
      app.paused = true; clear(); head('Fayl topilmadi', 'GitHub’ga yuklang:');
      miss.forEach(f => menu.appendChild(el('div', 'mi', f)));
      menu.classList.add('show'); return;
    }
    const s = document.createElement('script'); s.src = all[i];
    s.onload = () => load(i + 1);
    s.onerror = () => { if (files.indexOf(all[i]) >= 0) miss.push(all[i]); load(i + 1); };
    document.body.appendChild(s);
  })(0);
})();
