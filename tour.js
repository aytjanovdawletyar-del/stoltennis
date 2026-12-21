'use strict';
// Turnir: 8 o'yinchi, 3 raund (chorak final, yarim final, final), reyting jadvali
TT.Tour = (function () {
  const KEY = 'stoltennis.tour.v1';
  const BOTS = [
    { id: 1, name: 'Jasur', lv: 'oson' }, { id: 2, name: 'Bobur', lv: 'oson' },
    { id: 3, name: 'Sardor', lv: 'orta' }, { id: 4, name: 'Aziz', lv: 'orta' },
    { id: 5, name: 'Otabek', lv: 'qiyin' }, { id: 6, name: 'Dilshod', lv: 'qiyin' },
    { id: 7, name: 'Rustam', lv: 'professional' }
  ];
  const STR = { oson: 1, orta: 2, qiyin: 3, professional: 4 };
  const ROUNDS = ['Chorak final', 'Yarim final', 'Final'];
  const LOST = ['Chorak finalda', 'Yarim finalda', 'Finalda'];
  const PTS = [0, 1, 3, 6, 10];
  const WIN_TOUR = 7;

  let D = { cur: null, lb: {}, me: { pts: 0, played: 0, won: 0, best: 0 } };
  try { const s = JSON.parse(localStorage.getItem(KEY)); if (s) D = Object.assign(D, s); } catch (e) {}
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(D)); } catch (e) {} };
  const bot = id => BOTS.filter(b => b.id === id)[0];
  const shuffle = a => { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); const t = a[i]; a[i] = a[j]; a[j] = t; } return a; };

  function sim(a, b) {                       // ikki botning o'yini natijasi
    const sa = STR[bot(a).lv], sb = STR[bot(b).lv];
    return Math.random() < sa * sa / (sa * sa + sb * sb) ? a : b;
  }
  function fill(T, r) {                      // r-raundda o'yinchidan boshqa juftliklarni hisoblash
    const L = T.list[r];
    for (let p = 1; p < L.length / 2; p++) T.list[r + 1][p] = sim(L[2 * p], L[2 * p + 1]);
  }
  function finalize(T) {                     // reyting ochkolarini berish
    const ids = [0].concat(BOTS.map(b => b.id));
    ids.forEach(id => {
      let n = 0; T.list.forEach(L => { if (L.indexOf(id) >= 0) n++; });
      const pts = PTS[n];
      if (id === 0) { T.pts = pts; D.me.pts += pts; D.me.played++; D.me.best = Math.max(D.me.best, pts); if (T.state === 'champ') D.me.won++; }
      else D.lb[id] = (D.lb[id] || 0) + pts;
    });
  }

  const api = {
    wins: WIN_TOUR,
    current: () => D.cur,
    me: () => D.me,
    pending: false,
    roundName: r => ROUNDS[r],
    label: id => id == null ? '?' : id === 0 ? 'Siz' : bot(id).name,
    opponent() { const T = D.cur; return bot(T.list[T.r][1]); },
    stageText(T) { return T.state === 'champ' ? 'Chempion' : LOST[T.r] + ' to‘xtadingiz'; },
    create() {
      const weak = BOTS.filter(b => STR[b.lv] <= 2).map(b => b.id);
      const s1 = weak[Math.floor(Math.random() * weak.length)];
      const rest = shuffle(BOTS.map(b => b.id).filter(i => i !== s1));
      const T = { list: [[0, s1].concat(rest), [null, null, null, null], [null, null], [null]], r: 0, state: 'play', pts: 0 };
      fill(T, 0); D.cur = T; save(); return T;
    },
    play() {
      const T = D.cur; if (!T || T.state !== 'play') return;
      const opp = api.opponent();
      TT.app.tourOpp = opp; TT.app.start('tour', opp.lv);
    },
    finishMatch(win, a, b, forfeit) {
      const T = D.cur; if (!T || T.state !== 'play') return T;
      const opp = T.list[T.r][1];
      T.list[T.r + 1][0] = win ? 0 : opp;
      if (win) {
        if (T.r < 2) { T.r++; fill(T, T.r); } else { T.state = 'champ'; finalize(T); }
      } else {
        T.state = 'out';
        for (let r = T.r + 1; r < 3; r++) {
          const L = T.list[r];
          for (let p = 0; p < L.length / 2; p++) if (T.list[r + 1][p] == null) T.list[r + 1][p] = sim(L[2 * p], L[2 * p + 1]);
        }
        finalize(T);
      }
      api.pending = true; save(); return T;
    },
    leaderboard() {
      const rows = BOTS.map(b => ({ id: b.id, name: b.name, pts: D.lb[b.id] || 0 }));
      rows.push({ id: 0, name: TT.Store.name(), pts: D.me.pts, me: true });
      return rows.sort((x, y) => y.pts - x.pts || (x.me ? -1 : y.me ? 1 : 0));
    }
  };

  // ---------- O'yin oqimiga ulash ----------
  const app = TT.app, S = TT.Store, $ = id => document.getElementById(id);
  const menuBtn = () => document.querySelector('#ov .card').lastElementChild;

  const oR = S.recordMatch;                  // turnir o'yinlari oddiy tarixga yozilmaydi
  S.recordMatch = function (mode) { if (mode === 'tour') return; return oR.apply(S, arguments); };

  const oh = app.hudFor;
  app.hudFor = function (mode) {
    const h = oh(mode);
    if (mode !== 'tour') return h;
    const inner = h.result;
    h.result = function (w, a, b) {
      const T = api.finishMatch(w, a, b, false);
      inner(w, a, b);
      $('ovTitle').textContent = T.state === 'champ' ? 'Siz chempionsiz! 🏆' : w ? 'Raund yutildi! 🔥' : 'Turnirdan chiqdingiz';
      $('ovSub').style.whiteSpace = 'pre-line';
      $('ovSub').textContent = a + ' : ' + b + (T.state !== 'play' ? '\n+' + T.pts + ' reyting ochkosi' : '');
      menuBtn().textContent = 'Turnir jadvaliga';
    };
    return h;
  };

  const os = app.start;
  app.start = function (mode, level) {
    TT.C.WIN = mode === 'tour' ? WIN_TOUR : 11;
    os.call(app, mode, level);
    const rs = $('restart'), mb = menuBtn();
    if (mode === 'tour') {
      const T = D.cur, o = app.tourOpp;
      rs.style.display = 'none'; mb.textContent = 'Chiqish (mag‘lubiyat hisoblanadi)';
      document.querySelector('#board .side small').textContent = S.name().slice(0, 10);
      $('foe').textContent = o.name + ' · ' + TT.AI[o.lv].name;
      $('hint').textContent = ROUNDS[T.r] + ' · ' + WIN_TOUR + ' ochkogacha';
    } else { rs.style.display = ''; mb.textContent = 'Menyuga qaytish'; }
  };

  const osm = app.showMenu;                  // o'yin o'rtasida chiqib ketish = mag'lubiyat
  app.showMenu = function () {
    const g = app.game;
    if (app.mode === 'tour' && g && g.mode === 'tour' && !g.over && !app.menuOpen)
      api.finishMatch(false, g.score[0], g.score[1], true);
    osm.call(app);
    if (api.pending) { api.pending = false; app.tourScreen(); }
  };

  return api;
})();
