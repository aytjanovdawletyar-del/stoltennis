'use strict';
TT.AIPlayer = class {
  constructor(level) {
    this.L = TT.AI[level] || TT.AI.orta;
    this.pos = new THREE.Vector3(0, TT.C.TH + 0.2, -1.35);
    this.tx = 0; this.tz = -1.35; this.timer = 0; this.planned = true;
  }
  onPlayerHit() { this.timer = this.L.react; this.planned = false; }

  // To'p bot tomonda sakrab, zarba balandligiga tushganda qayerda bo'lishini taxmin qilish
  predict(ball) {
    const C = TT.C, b = new TT.Ball();
    b.p.copy(ball.p); b.v.copy(ball.v); b.w.copy(ball.w);
    let bounced = false;
    const ev = { table: s => { if (s === 1) bounced = true; }, net: () => {}, floor: () => {} };
    for (let i = 0; i < 360; i++) {
      b.step(1 / 120, ev);
      if (b.p.z < -2.6 || b.p.y < 0.1) break;
      if (bounced && b.v.y < 0 && b.p.y <= C.TH + 0.22) return { x: b.p.x, z: b.p.z };
    }
    return null;
  }

  pickShot(plx) {
    const L = this.L; let ax;
    switch (L.strat) {
      case 'safe': ax = TT.rnd(-0.2, 0.2); break;
      case 'random': ax = TT.rnd(-0.55, 0.55); break;
      case 'away': ax = (plx > 0 ? -1 : 1) * TT.rnd(0.25, 0.6); break;
      default: ax = (plx > 0 ? -1 : 1) * TT.rnd(0.5, 0.66);
    }
    ax = TT.clamp(ax + TT.gauss() * L.err * 0.5, -0.68, 0.68);
    return { aimX: ax, power: TT.rnd(L.pw[0], L.pw[1]), top: L.spin * TT.rnd(0.3, 1), side: TT.rnd(-1, 1) * L.spin * 0.5 };
  }

  update(dt, g) {
    const L = this.L, C = TT.C, b = g.ball, q = this.pos;
    if (g.lastHitter === 0 && !this.planned) {
      this.timer -= dt;
      if (this.timer <= 0) {
        this.planned = true;
        const pr = this.predict(b);
        if (pr) {
          this.tx = TT.clamp(pr.x + TT.gauss() * L.err, -1.1, 1.1);
          this.tz = TT.clamp(pr.z + TT.gauss() * L.err * 0.5, -2.3, -0.8);
        } else { this.tx = 0; this.tz = -1.35; }
      }
    } else if (g.lastHitter !== 0) {
      if (g.toss && g.server === 1) { this.tx = b.p.x; this.tz = b.p.z; }
      else { this.tx = 0; this.tz = -1.35; }
    }
    const dx = this.tx - q.x, dz = this.tz - q.z, d = Math.hypot(dx, dz), s = Math.min(d, L.speed * dt);
    if (d > 1e-6) { q.x += dx / d * s; q.z += dz / d * s; }
    const near = Math.abs(b.p.z - q.z) < 0.6;
    const ty = near ? TT.clamp(b.p.y, C.TH + 0.08, C.TH + 0.6) : C.TH + 0.2;
    q.y += (ty - q.y) * Math.min(1, dt * 12);
  }
};
