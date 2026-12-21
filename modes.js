'use strict';
// O'yin rejimlari: mashq (to'p mashinasi), ikki kishilik (2-o'yinchi raketkasi)

// Mashq: to'p yuboradigan "mashina" — o'zi qaytarmaydi
TT.Machine = class {
  constructor() { this.pos = new THREE.Vector3(6, TT.C.TH + 0.2, -1.35); }
  onPlayerHit() {}
  update(dt, g) {
    if (g.toss && g.server === 1) this.pos.set(g.ball.p.x, TT.C.TH + 0.2, g.ball.p.z - 0.1);
    else this.pos.x = 6;                       // servisdan keyin ko'rinmas joyga ketadi
  }
  pickShot() { return { aimX: TT.rnd(-0.55, 0.55), power: TT.rnd(0.3, 0.5), top: 0, side: 0 }; }
};

// 2-o'yinchi: ekranning tepa yarmida barmoq bilan boshqariladi
TT.HumanP2 = class {
  constructor() {
    this.pos = new THREE.Vector3(0, TT.C.TH + 0.2, -1.5);
    this.vel = new THREE.Vector3(); this.tx = 0; this.g = null;
  }
  onPlayerHit() {}
  update(dt, g) {
    this.g = g;
    const C = TT.C, b = g.ball, q = this.pos, ox = q.x;
    const chase = g.state === 'rally' && g.lastHitter === 0 && g.oppB >= 1;
    const tz = chase ? TT.clamp(b.p.z, -2.2, -0.9) : -1.5;
    q.x += TT.clamp(this.tx - q.x, -9 * dt, 9 * dt);
    q.z += TT.clamp(tz - q.z, -9 * dt, 9 * dt);
    this.vel.x += ((q.x - ox) / dt - this.vel.x) * Math.min(1, dt * 20);
    if (chase && Math.abs(b.p.x - q.x) < 0.3) q.x += (b.p.x - q.x) * Math.min(1, dt * 12);  // yordam
    q.x = TT.clamp(q.x, -1.1, 1.1);
    const near = g.state === 'rally' && Math.abs(b.p.z - q.z) < 0.6;
    const ty = near ? TT.clamp(b.p.y, C.TH + 0.08, C.TH + 0.6) : C.TH + 0.2;
    q.y += (ty - q.y) * Math.min(1, dt * 12);
  }
  pickShot() {
    const b = this.g.ball, q = this.pos, dx = b.p.x - q.x, vx = this.vel.x;
    return {
      aimX: TT.clamp(b.p.x * 0.45 + dx * 4 + vx * 0.3, -0.65, 0.65),
      power: TT.clamp(0.45 + Math.abs(vx) * 0.18, 0.4, 1),
      top: 60, side: TT.clamp(vx * 60, -150, 150)
    };
  }
};

TT.PracticeGame = class extends TT.Game {
  constructor(view, level, hud) { super(view, level, hud); this.ai = new TT.Machine(); }
  restart() {
    this.streak = 0; this.best = this.best || 0;
    super.restart();
    this.hud.score(0, this.best);
  }
  serverNow() { return 1; }
  nextServe() { super.nextServe(); this.hud.msg('To‘p yuboriladi — tayyor turing'); }
  endPoint(w, why) {
    this.state = 'point'; this.t = 0; this.toss = false;
    if (w === 0 && why === 'To‘p qaytarilmadi') {
      this.streak++; this.best = Math.max(this.best, this.streak);
      this.hud.msg('Zo‘r! 🔥 ' + this.streak + ' ta');
    } else if (w === 0) {
      this.hud.msg('Servis xato — qayta yuboramiz');
    } else {
      const s = this.streak; this.streak = 0;
      this.hud.msg((s ? 'Ketma-ket ' + s + ' ta bo‘ldi\n' : '') + why);
    }
    this.hud.score(this.streak, this.best);
  }
};

TT.LocalGame = class extends TT.Game {
  constructor(view, level, hud) { super(view, level, hud); this.ai = new TT.HumanP2(); }
  update(dt) {
    if (dt > 0 && this.state !== 'rally') this.ai.update(dt, this);
    super.update(dt);
  }
};

TT.makeGame = function (mode, view, level, hud) {
  let g;
  if (mode === 'practice') g = new TT.PracticeGame(view, 'oson', hud);
  else if (mode === 'local') g = new TT.LocalGame(view, 'orta', hud);
  else g = new TT.Game(view, level, hud);
  g.mode = mode;
  return g;
};
