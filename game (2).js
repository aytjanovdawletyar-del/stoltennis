'use strict';
// O'yin qoidalari: servis, zarba, ochko, g'alaba
TT.Game = class {
  constructor(view, level, hud) {
    const C = TT.C;
    this.view = view; this.hud = hud; this.level = level;
    this.ball = new TT.Ball();
    this.ai = new TT.AIPlayer(level);
    this.pl = { pos: new THREE.Vector3(0, C.TH + 0.2, 1.5), vel: new THREE.Vector3(), tx: 0, tz: 1.5 };
    this.ev = { table: s => this.onTable(s), net: () => this.onNet(), floor: () => this.onFloor() };
    this.restart();
  }

  restart() {
    this.score = [0, 0]; this.first = 0; this.over = false;
    this.hud.score(0, 0);
    this.nextServe();
  }

  serverNow() {
    const C = TT.C, p = this.score[0] + this.score[1];
    const deuce = this.score[0] >= C.WIN - 1 && this.score[1] >= C.WIN - 1;
    return (this.first + (deuce ? p : Math.floor(p / 2))) % 2;
  }

  nextServe() {
    const C = TT.C;
    this.server = this.serverNow();
    this.state = 'serve'; this.lastHitter = -1; this.oppB = 0; this.t = 0; this.toss = false;
    const b = this.ball;
    b.v.set(0, 0, 0); b.w.set(0, 0, 0);
    b.p.set(this.server === 0 ? this.pl.pos.x : 0, C.TH + 0.3, this.server === 0 ? 0.85 : -0.85);
    this.hud.msg(this.server === 0 ? 'Servis sizda — ekranga bosing' : 'Raqib servis qiladi');
  }

  pressServe() { if (this.state === 'serve' && this.server === 0) this.startToss(); }

  startToss() {
    this.state = 'rally'; this.toss = true;
    this.ball.v.set(0, 2.6, 0);
    this.hud.msg('');
  }

  // Zarba: to'pni maqsad nuqtaga yo'naltirish
  strike(h, aimX, power, top, side) {
    const C = TT.C, b = this.ball, dir = h === 0 ? -1 : 1;
    const T = new THREE.Vector3(aimX, C.TH + C.R, dir * (0.55 + 0.7 * power));
    const W = new THREE.Vector3(dir * top, side, 0);
    b.v.copy(TT.solveHit(b.p, T, W, 0.62 - 0.28 * power));
    b.w.copy(W);
    this.lastHitter = h; this.oppB = 0; this.toss = false;
    if (h === 0) this.ai.onPlayerHit();
    this.view.onHit(h, power);
  }

  checkHits() {
    const C = TT.C, b = this.ball;
    if (this.toss) {
      if (b.v.y < 0 && b.p.y <= C.TH + 0.3) {
        if (this.server === 0) this.strike(0, TT.clamp(this.pl.tx * 0.6, -0.6, 0.6), 0.5, 40, 0);
        else { const s = this.ai.pickShot(this.pl.pos.x); this.strike(1, s.aimX, Math.min(s.power, 0.6), s.top, s.side); }
      }
      return;
    }
    for (let h = 0; h < 2; h++) {
      if (this.lastHitter !== 1 - h || this.oppB < 1) continue;
      const q = h === 0 ? this.pl.pos : this.ai.pos, dx = b.p.x - q.x, dz = b.p.z - q.z, rad = h === 0 ? 0.26 : 0.17;
      if (dx * dx + dz * dz < rad * rad && b.p.y > C.TH + 0.03 && b.p.y < C.TH + 0.8 && b.v.y < 0.8 &&
          b.v.z * (h === 0 ? 1 : -1) > 0) {
        if (h === 0) {
          const pv = this.pl.vel, power = TT.clamp(0.45 + Math.abs(pv.x) * 0.18, 0.4, 1);
          const aimX = TT.clamp(b.p.x * 0.45 + dx * 4 + pv.x * 0.3, -0.65, 0.65);
          this.strike(0, aimX, power, 60, TT.clamp(pv.x * 60, -150, 150));
        } else {
          const s = this.ai.pickShot(this.pl.pos.x);
          this.strike(1, s.aimX, s.power, s.top, s.side);
        }
        return;
      }
    }
  }

  onTable(side) {
    if (this.state !== 'rally') return;
    if (this.lastHitter < 0) return this.endPoint(1 - this.server, 'Servis xato');
    if (side === this.lastHitter) return this.endPoint(1 - this.lastHitter, 'To‘p o‘z tomoniga tushdi');
    if (++this.oppB >= 2) this.endPoint(this.lastHitter, 'To‘p qaytarilmadi');
  }
  onNet() {
    if (this.state !== 'rally') return;
    this.endPoint(this.lastHitter < 0 ? 1 - this.server : 1 - this.lastHitter, 'To‘rga tegdi');
  }
  onFloor() {
    if (this.state !== 'rally') return;
    if (this.lastHitter < 0) return this.endPoint(1 - this.server, 'Servis xato');
    if (this.oppB >= 1) this.endPoint(this.lastHitter, 'To‘p qaytarilmadi');
    else this.endPoint(1 - this.lastHitter, 'To‘p stolga tushmadi');
  }

  endPoint(w, why) {
    const C = TT.C;
    this.state = 'point'; this.t = 0; this.toss = false;
    this.score[w]++;
    this.hud.score(this.score[0], this.score[1]);
    const a = this.score[0], b = this.score[1];
    if ((a >= C.WIN || b >= C.WIN) && Math.abs(a - b) >= 2) {
      this.over = true; this.hud.msg(''); this.hud.result(a > b, a, b); return;
    }
    const mp = Math.max(a, b) >= C.WIN - 1 && Math.abs(a - b) >= 1 ? '\nMatch point!' : '';
    this.hud.msg((w === 0 ? 'Nuqta sizga! 🔥' : 'Nuqta raqibga') + '\n' + why + mp);
  }

  movePlayer(dt) {
    const C = TT.C, p = this.pl, q = p.pos, b = this.ball, ox = q.x, oz = q.z;
    p.tz = (this.state === 'rally' && this.lastHitter === 1 && this.oppB >= 1) ? TT.clamp(b.p.z, 0.9, 2.2) : 1.5;
    const mx = p.tx - q.x, mz = p.tz - q.z, d = Math.hypot(mx, mz), s = Math.min(d, 9 * dt);
    if (d > 1e-6) { q.x += mx / d * s; q.z += mz / d * s; }
    q.x = TT.clamp(q.x, -1.1, 1.1); q.z = TT.clamp(q.z, 0.7, 2.4);
    const near = this.state === 'rally' && Math.abs(b.p.z - q.z) < 0.6;
    const ty = near ? TT.clamp(b.p.y, C.TH + 0.08, C.TH + 0.6) : C.TH + 0.2;
    q.y += (ty - q.y) * Math.min(1, dt * 12);
    const k = Math.min(1, dt * 20);
    p.vel.x += ((q.x - ox) / dt - p.vel.x) * k;
    p.vel.z += ((q.z - oz) / dt - p.vel.z) * k;
  }

  update(dt) {
    if (dt <= 0) return;
    this.movePlayer(dt);
    if (this.state === 'serve') {
      if (this.server === 0) this.ball.p.x = this.pl.pos.x;
      else if ((this.t += dt) > 1.0) this.startToss();
    } else {
      if (this.state === 'rally') { this.ai.update(dt, this); this.checkHits(); }
      this.ball.step(dt, this.ev);
      if (this.state === 'point' && !this.over && (this.t += dt) > 1.6) this.nextServe();
    }
  }
};
