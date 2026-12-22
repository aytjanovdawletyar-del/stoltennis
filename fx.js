'use strict';
// Dizayn 2.0: shrift, ikonalar, tugma/sahifa animatsiyalari va o'yin ichidagi effektlar
(function () {
  const app = TT.app, $ = id => document.getElementById(id), menu = $('menu');
  const lk = document.createElement('link');
  lk.rel = 'stylesheet'; lk.href = 'https://fonts.googleapis.com/css2?family=Rajdhani:wght@500;600;700&display=swap';
  document.head.appendChild(lk);
  const st = document.createElement('style');
  st.textContent = `
  body,button,input{font-family:'Rajdhani','Segoe UI',Roboto,system-ui,sans-serif}
  body{font-weight:600;letter-spacing:.2px}
  .brand h1{font-weight:700;letter-spacing:5px;animation:glow 3s ease-in-out infinite}
  #menu h1{font-weight:700}
  @keyframes glow{50%{filter:drop-shadow(0 0 14px rgba(255,160,40,.65)) drop-shadow(0 3px 0 rgba(0,0,0,.35))}}
  @keyframes up{from{opacity:0;transform:translateY(20px) scale(.95)}to{opacity:1;transform:none}}
  @keyframes shine{0%,60%{left:-70%}100%{left:140%}}
  @keyframes pop{40%{transform:scale(1.5);color:#ffb703}}
  @keyframes msgin{from{opacity:0;transform:translate(-50%,16px) scale(.8)}to{opacity:1;transform:translate(-50%,0) scale(1)}}
  #menu>*{animation:up .5s cubic-bezier(.2,.9,.3,1) both}
  #menu>:nth-child(2){animation-delay:.05s}#menu>:nth-child(3){animation-delay:.1s}#menu>:nth-child(4){animation-delay:.15s}
  #menu>:nth-child(5){animation-delay:.2s}#menu>:nth-child(6){animation-delay:.25s}#menu>:nth-child(n+7){animation-delay:.3s}
  .tiles .tile:nth-child(1){animation:up .5s .15s both}.tiles .tile:nth-child(2){animation:up .5s .22s both}
  .tiles .tile:nth-child(3){animation:up .5s .29s both}.tiles .tile:nth-child(4){animation:up .5s .36s both}
  .tiles .tile:nth-child(5){animation:up .5s .43s both}
  .tile{position:relative;overflow:hidden;transition:transform .14s,filter .14s;min-height:96px}
  .tile::after{content:'';position:absolute;top:0;left:-70%;width:38%;height:100%;
    background:linear-gradient(100deg,transparent,rgba(255,255,255,.28),transparent);transform:skewX(-20deg);animation:shine 5s infinite}
  .tile:nth-child(2)::after{animation-delay:.6s}.tile:nth-child(3)::after{animation-delay:1.2s}.tile:nth-child(4)::after{animation-delay:1.8s}
  .tile:active,.mi:active,.btn:active{transform:scale(.95);filter:brightness(1.15)}
  .tile b{font-size:21px;letter-spacing:.5px;text-transform:uppercase}
  .tile small{font-size:14px}
  .tile .ic svg,.two .mi svg{width:34px;height:34px;stroke:#fff;fill:none;stroke-width:1.8;stroke-linecap:round;stroke-linejoin:round}
  .two .mi{gap:8px;font-size:17px;text-transform:uppercase;letter-spacing:.5px}
  .two .mi svg{width:22px;height:22px}
  .mi{transition:transform .14s,filter .14s,border-color .2s}
  .mi b{font-size:19px}.mi small{font-size:14px}
  .pop{animation:pop .4s ease-out}
  .side span{display:inline-block}
  #msg.show{animation:msgin .35s cubic-bezier(.2,1.5,.4,1)}
  #msg{font-weight:700;text-transform:uppercase;letter-spacing:.8px}
  .btn{font-size:19px;letter-spacing:.6px;text-transform:uppercase;transition:transform .14s,filter .14s}`;
  document.head.appendChild(st);

  // Chiziqli (SVG) ikonalar: emoji o'rniga
  const S = d => '<svg viewBox="0 0 24 24">' + d + '</svg>';
  const ICON = {
    '🤖': S('<rect x="5" y="8" width="14" height="11" rx="3"/><circle cx="9.5" cy="13" r="1.2"/><circle cx="14.5" cy="13" r="1.2"/><path d="M12 8V5M3 13v2M21 13v2M9 17h6"/>'),
    '👥': S('<circle cx="9" cy="8" r="3"/><path d="M3 20c0-3.3 2.7-6 6-6s6 2.7 6 6"/><circle cx="17" cy="9" r="2.5"/><path d="M16 14.2c2.9.4 5 2.9 5 5.8"/>'),
    '🎯': S('<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1.3"/><path d="M12 12l7-7"/>'),
    '🏆': S('<path d="M8 4h8v5a4 4 0 0 1-8 0V4zM8 6H4v1a4 4 0 0 0 4 4M16 6h4v1a4 4 0 0 1-4 4M12 13v4M8 20h8M10 17h4"/>'),
    '🌐': S('<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c3 3.2 3 14.8 0 18M12 3c-3 3.2-3 14.8 0 18"/>'),
    '🎨': S('<circle cx="10" cy="10" r="6.5"/><path d="M14.7 14.7L20 20"/>'),
    '⚙️': S('<circle cx="12" cy="12" r="3"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3M5 5l2 2M17 17l2 2M19 5l-2 2M7 17l-2 2"/>')
  };
  function decorate() {
    if (!menu.querySelectorAll) return;
    menu.querySelectorAll('.tile .ic').forEach(e => { const k = e.textContent; if (ICON[k]) e.innerHTML = ICON[k]; });
    menu.querySelectorAll('.two .mi').forEach(b => {
      if (b.dataset.d) return;
      const t = b.textContent, k = t.split(' ')[0];
      if (ICON[k]) { b.dataset.d = 1; b.innerHTML = ICON[k] + '<span>' + t.slice(k.length).trim() + '</span>'; }
    });
  }
  if (typeof MutationObserver !== 'undefined') {
    new MutationObserver(decorate).observe(menu, { childList: true, subtree: true });
    ['s0', 's1'].forEach(id => {                           // ochko o'zgarganda "pop" animatsiyasi
      const e = $(id);
      new MutationObserver(() => { e.classList.remove('pop'); void e.offsetWidth; e.classList.add('pop'); })
        .observe(e, { childList: true, characterData: true, subtree: true });
    });
  }
  decorate();

  // ---------- O'yin ichidagi effektlar ----------
  let fx = null;
  const R1 = TT.View.prototype.render, O1 = TT.View.prototype.onHit, G = TT.Game.prototype, oT = G.onTable;
  function init(v) {
    const mk = (g, o) => new THREE.Mesh(g, new THREE.MeshBasicMaterial(Object.assign({ transparent: true, depthWrite: false }, o)));
    fx = { trail: [], rings: [], swing: [0, 0], shake: 0, acc: 0, lx: 0, ly: 0, lz: 0 };
    for (let i = 0; i < 12; i++) { const m = mk(new THREE.SphereGeometry(0.03, 8, 6), { color: 0xffd27a, opacity: 0 }); m.visible = false; v.scene.add(m); fx.trail.push({ m: m, l: 0 }); }
    for (let i = 0; i < 6; i++) { const m = mk(new THREE.RingGeometry(0.06, 0.085, 24), { color: 0xffffff, opacity: 0, side: THREE.DoubleSide }); m.visible = false; v.scene.add(m); fx.rings.push({ m: m, l: 0, flat: false }); }
  }
  function ring(pos, flat, color) {
    if (!fx) return;
    const r = fx.rings.filter(x => x.l <= 0)[0] || fx.rings[0];
    r.l = 1; r.flat = flat; r.m.visible = true; r.m.material.color.setHex(color); r.m.position.copy(pos);
    if (flat) { r.m.rotation.set(-Math.PI / 2, 0, 0); r.m.position.y = TT.C.TH + 0.004; }
  }
  TT.View.prototype.onHit = function (h, power) {
    O1.call(this, h, power);
    const g = app.game;
    if (fx && g && g.ball) { ring(g.ball.p, false, 0xffffff); fx.swing[h ? 1 : 0] = 1; if (power > 0.8) fx.shake = 0.035; }
  };
  G.onTable = function (s) { const live = this.state === 'rally'; oT.call(this, s); if (live) ring(this.ball.p, true, 0xbfe3ff); };

  function update(v, g, dt) {
    const b = g.ball, dx = b.p.x - fx.lx, dy = b.p.y - fx.ly, dz = b.p.z - fx.lz;
    fx.lx = b.p.x; fx.ly = b.p.y; fx.lz = b.p.z;
    const sp = Math.sqrt(dx * dx + dy * dy + dz * dz) / Math.max(dt, 0.001);
    fx.acc += dt;
    if (fx.acc > 0.02 && sp > 2.5 && sp < 40) {
      fx.acc = 0;
      const t = fx.trail.filter(x => x.l <= 0)[0];
      if (t) { t.l = 1; t.m.position.copy(b.p); t.m.visible = true; }
    }
    fx.trail.forEach(t => {
      if (t.l <= 0) return;
      t.l -= dt * 4.5; const s = Math.max(t.l, 0);
      t.m.material.opacity = 0.55 * s; t.m.scale.setScalar(0.4 + s);
      if (t.l <= 0) t.m.visible = false;
    });
    fx.rings.forEach(r => {
      if (r.l <= 0) return;
      r.l -= dt * 3.5; const k = 1 - Math.max(r.l, 0);
      r.m.scale.setScalar(0.6 + k * (r.flat ? 5 : 4)); r.m.material.opacity = 0.7 * Math.max(r.l, 0);
      if (!r.flat) r.m.lookAt(v.cam.position);
      if (r.l <= 0) r.m.visible = false;
    });
    [0, 1].forEach(h => {                                  // raketka zarbasi
      const s = fx.swing[h]; if (s <= 0) return;
      fx.swing[h] = Math.max(0, s - dt * 5);
      const p = v.pM[h], k = Math.sin(s * Math.PI), dir = h === 0 ? -1 : 1;
      p.rotation.x += dir * 0.9 * k; p.position.z += dir * 0.1 * k;
    });
  }
  TT.View.prototype.render = function (g, dt) {
    if (app.menuOpen) return R1.call(this, g, dt);
    if (!fx) init(this);
    const rr = this.r.render;
    this.r.render = function () {};
    R1.call(this, g, dt);                                  // jismlarni yangilaydi, chizmaydi
    this.r.render = rr;
    update(this, g, dt);
    const x0 = this.cam.position.x, y0 = this.cam.position.y;
    if (fx.shake > 0) {                                    // kuchli zarbada kamera titraydi
      fx.shake = Math.max(0, fx.shake - dt * 0.25);
      this.cam.position.x += (Math.random() - 0.5) * fx.shake; this.cam.position.y += (Math.random() - 0.5) * fx.shake;
    }
    rr.call(this.r, this.scene, this.cam);
    this.cam.position.x = x0; this.cam.position.y = y0;
  };
})();
