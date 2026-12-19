'use strict';
// Tezlanish: tortishish + havo qarshiligi + Magnus (aylanish) kuchi
TT.accel = function (v, w, out) {
  const C = TT.C, s = v.length(), k = C.magnus;
  out.set(0, -C.g, 0).addScaledVector(v, -C.drag * s);
  out.x += k * (w.y * v.z - w.z * v.y);
  out.y += k * (w.z * v.x - w.x * v.z);
  out.z += k * (w.x * v.y - w.y * v.x);
  return out;
};

TT.Ball = class {
  constructor() {
    this.p = new THREE.Vector3(0, 1, 0);
    this.v = new THREE.Vector3();
    this.w = new THREE.Vector3();
    this.a = new THREE.Vector3();
  }
  step(dt, ev) {
    const n = Math.max(1, Math.ceil(dt * 240)), h = dt / n;
    for (let i = 0; i < n; i++) {
      TT.accel(this.v, this.w, this.a);
      this.v.addScaledVector(this.a, h);
      const pz = this.p.z, py = this.p.y;
      this.p.addScaledVector(this.v, h);
      this.collide(pz, py, ev);
    }
  }
  collide(pz, py, ev) {
    const C = TT.C, R = C.R, top = C.TH + R, b = this;
    // To'r
    if ((pz > 0) !== (b.p.z > 0) && b.p.y < C.TH + C.NET + R && b.p.y > C.TH && Math.abs(b.p.x) < C.TW / 2 + 0.15) {
      b.p.z = (pz > 0 ? 1 : -1) * (R + 0.005);
      b.v.z *= -0.15; b.v.x *= 0.4;
      ev.net();
    }
    // Stol
    if (b.v.y < 0 && py >= top && b.p.y < top && Math.abs(b.p.x) <= C.TW / 2 && Math.abs(b.p.z) <= C.TL / 2) {
      b.p.y = top; b.v.y *= -C.e;
      const sx = b.v.x + b.w.z * R, sz = b.v.z - b.w.x * R;  // sirpanish tezligi
      const dx = -0.25 * sx, dz = -0.25 * sz;                  // ishqalanish
      b.v.x += dx; b.v.z += dz;
      b.w.x += -1.5 * dz / R; b.w.z += 1.5 * dx / R;
      ev.table(b.p.z > 0 ? 0 : 1);
    }
    // Pol
    if (b.p.y <= R) {
      b.p.y = R; b.v.y = Math.abs(b.v.y) * 0.5; b.v.x *= 0.8; b.v.z *= 0.8;
      ev.floor();
    }
  }
};

// Zarbadan keyin to'p qayerga tushishini hisoblash
TT.sim = function (P, V, W) {
  const top = TT.C.TH + TT.C.R, p = P.clone(), v = V.clone(), a = new THREE.Vector3(), h = 1 / 120;
  let netY = null;
  for (let i = 0; i < 400; i++) {
    TT.accel(v, W, a); v.addScaledVector(a, h);
    const pz = p.z; p.addScaledVector(v, h);
    if (netY === null && (pz > 0) !== (p.z > 0)) netY = p.y;
    if (v.y < 0 && p.y <= top) return { x: p.x, z: p.z, netY: netY };
  }
  return null;
};

// Maqsad nuqta T ga tushadigan, to'rdan oshadigan boshlang'ich tezlikni topish
TT.solveHit = function (P, T, W, tMin) {
  const C = TT.C, g = C.g, top = C.TH + C.R, need = C.TH + C.NET + C.R + 0.03;
  let best = null;
  for (let t = tMin; t <= tMin + 0.5; t += 0.04) {
    const A = { x: T.x, z: T.z };
    let v = null, L = null;
    for (let k = 0; k < 3; k++) {
      v = new THREE.Vector3((A.x - P.x) / t, (top - P.y + 0.5 * g * t * t) / t, (A.z - P.z) / t);
      L = TT.sim(P, v, W);
      if (!L) break;
      A.x += T.x - L.x; A.z += T.z - L.z;
    }
    if (!L) continue;
    best = v;
    if (L.netY !== null && L.netY >= need) return v;
  }
  return best || new THREE.Vector3(0, 3, (T.z - P.z) / 0.7);
};
