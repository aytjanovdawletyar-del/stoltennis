'use strict';
// Bosh menyu: rejim va qiyinlik tanlash
(function () {
  const app = TT.app;
  const st = document.createElement('style');
  st.textContent = `
  #menu{position:fixed;inset:0;display:none;flex-direction:column;justify-content:center;gap:10px;
    padding:calc(env(safe-area-inset-top,0px) + 20px) 18px 24px;background:rgba(8,13,26,.93);overflow:auto}
  #menu.show{display:flex}
  #menu h1{margin:0;font-size:36px;text-align:center}
  #menu p{margin:0 0 10px;text-align:center;opacity:.65}
  .mi{display:flex;align-items:center;gap:14px;width:100%;max-width:420px;margin:0 auto;padding:14px 16px;
    border-radius:16px;border:1px solid var(--line);background:var(--card);color:var(--ink);text-align:left;font:inherit}
  .mi:active{transform:scale(.98)}
  .mi[disabled]{opacity:.45}
  .mi .ic{font-size:28px;width:34px;text-align:center}
  .mi b{display:block;font-size:18px}
  .mi small{opacity:.65;font-size:13px}
  .mi.back{justify-content:center;background:transparent}`;
  document.head.appendChild(st);

  const menu = document.createElement('div');
  menu.id = 'menu';
  document.body.appendChild(menu);

  function head(t, s) {
    const h = document.createElement('h1'); h.textContent = t;
    const p = document.createElement('p'); p.textContent = s;
    menu.append(h, p);
  }
  function item(icon, title, sub, fn) {
    const b = document.createElement('button'); b.className = 'mi';
    b.innerHTML = '<span class="ic"></span><span><b></b><small></small></span>';
    b.querySelector('.ic').textContent = icon;
    b.querySelector('b').textContent = title;
    b.querySelector('small').textContent = sub;
    if (fn) b.addEventListener('click', fn); else b.disabled = true;
    menu.appendChild(b);
  }

  function home() {
    menu.innerHTML = '';
    head('Stol tennis', 'Qaysi rejimda o‘ynaymiz?');
    item('🤖', 'Botga qarshi', '4 ta qiyinlik darajasi', levels);
    item('👥', 'Ikki kishilik', 'Bitta telefonda do‘st bilan', () => app.start('local'));
    item('🎯', 'Mashq', 'To‘pni ketma-ket qaytaring', () => app.start('practice'));
    item('🏆', 'Turnir', 'Tez orada', null);
    item('🌐', 'Onlayn o‘yin', 'Tez orada', null);
  }
  function levels() {
    menu.innerHTML = '';
    head('Qiyinlik', 'Botni tanlang');
    const d = { oson: ['🟢', 'Sekin, xato qiladi'], orta: ['🟡', 'Boshlovchilar uchun'],
                qiyin: ['🟠', 'Tez va aniq zarbalar'], professional: ['🔴', 'Deyarli xato qilmaydi'] };
    Object.keys(d).forEach(k => item(d[k][0], TT.AI[k].name, d[k][1], () => app.start('bot', k)));
    const b = document.createElement('button'); b.className = 'mi back'; b.textContent = '← Orqaga';
    b.addEventListener('click', home); menu.appendChild(b);
  }

  app.showMenu = function () {
    app.menuOpen = true; app.paused = true;
    home(); menu.classList.add('show');
  };

  app.game = TT.makeGame('practice', app.view, 'oson', app.hudFor('practice'));  // fon uchun
  app.showMenu();
})();
