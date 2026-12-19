'use strict';
// 3D sahna: stol, to'r, raketkalar, to'p, yoritish, kamera
TT.View = class {
  constructor(canvas) {
    const C = TT.C;
    this.r = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
    this.r.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    this.r.shadowMap.enabled = true;
    this.r.shadowMap.type = THREE.PCFShadowMap;
    this.scene = new THREE.Scene();
    this.scene.background = new THREE.Color(0x0e1628);
    this.scene.fog = new THREE.Fog(0x0e1628, 9, 20);
    this.cam = new THREE.PerspectiveCamera(62, 1, 0.05, 50);
    this.pulse = 0; this.axis = new THREE.Vector3();

    this.scene.add(new THREE.HemisphereLight(0xdfe9ff, 0x2a3350, 0.75));
    const sun = new THREE.DirectionalLight(0xffffff, 0.85);
    sun.position.set(2, 5, 3); sun.castShadow = true;
    sun.shadow.mapSize.set(1024, 1024);
    Object.assign(sun.shadow.camera, { left: -3, right: 3, top: 4, bottom: -4, near: 1, far: 12 });
    this.scene.add(sun);

    const mat = (c, o) => new THREE.MeshStandardMaterial(Object.assign({ color: c, roughness: 0.6, metalness: 0.05 }, o));
    const box = (w, h, d, m, x, y, z, cast) => {
      const e = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m); e.position.set(x, y, z);
      e.castShadow = !!cast; e.receiveShadow = true; this.scene.add(e); return e;
    };

    // Stol usti (chiziqlar bilan)
    const tc = document.createElement('canvas'); tc.width = 512; tc.height = 1024;
    const g = tc.getContext('2d');
    g.fillStyle = '#1a5fa8'; g.fillRect(0, 0, 512, 1024);
    g.strokeStyle = '#ffffff'; g.lineWidth = 10; g.strokeRect(5, 5, 502, 1014);
    g.lineWidth = 5; g.beginPath(); g.moveTo(256, 0); g.lineTo(256, 1024); g.stroke();
    const tt = new THREE.CanvasTexture(tc); tt.anisotropy = 4;
    const side = mat(0x10151f), topM = mat(0xffffff, { map: tt, roughness: 0.35 });
    box(C.TW, 0.04, C.TL, [side, side, topM, side, side, side], 0, C.TH - 0.02, 0, true);
    const leg = mat(0x2b3140);
    [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(([sx, sz]) =>
      box(0.06, C.TH - 0.04, 0.06, leg, sx * (C.TW / 2 - 0.12), (C.TH - 0.04) / 2, sz * (C.TL / 2 - 0.25), true));

    // To'r
    const nc = document.createElement('canvas'); nc.width = 256; nc.height = 32;
    const n = nc.getContext('2d');
    n.fillStyle = 'rgba(0,0,0,0)'; n.clearRect(0, 0, 256, 32);
    n.strokeStyle = 'rgba(20,20,20,0.85)'; n.lineWidth = 1;
    for (let i = 0; i <= 256; i += 6) { n.beginPath(); n.moveTo(i, 0); n.lineTo(i, 32); n.stroke(); }
    for (let j = 0; j <= 32; j += 6) { n.beginPath(); n.moveTo(0, j); n.lineTo(256, j); n.stroke(); }
    n.fillStyle = '#ffffff'; n.fillRect(0, 0, 256, 5);
    const net = new THREE.Mesh(new THREE.PlaneGeometry(C.TW + 0.3, C.NET),
      new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(nc), transparent: true, side: THREE.DoubleSide }));
    net.position.set(0, C.TH + C.NET / 2, 0); this.scene.add(net);
    const post = mat(0x222831);
    [-1, 1].forEach(s => box(0.03, C.NET + 0.02, 0.03, post, s * (C.TW / 2 + 0.15), C.TH + C.NET / 2, 0, true));

    // Xona: pol, devorlar, reklama lentasi
    const floor = new THREE.Mesh(new THREE.PlaneGeometry(30, 30), mat(0x2f6b5e, { roughness: 0.9 }));
    floor.rotation.x = -Math.PI / 2; floor.receiveShadow = true; this.scene.add(floor);
    const room = new THREE.Mesh(new THREE.BoxGeometry(16, 6, 16), mat(0x17233f, { side: THREE.BackSide }));
    room.position.y = 2.9; this.scene.add(room);
    const bc = document.createElement('canvas'); bc.width = 1024; bc.height = 192;
    const b2 = bc.getContext('2d');
    b2.fillStyle = '#ffb703'; b2.fillRect(0, 0, 1024, 192);
    b2.fillStyle = '#0e1628'; b2.font = 'bold 120px Arial'; b2.textAlign = 'center'; b2.textBaseline = 'middle';
    b2.fillText('STOL TENNIS', 512, 100);
    const ban = new THREE.Mesh(new THREE.PlaneGeometry(6, 1.125), new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(bc) }));
    ban.position.set(0, 1.5, -7.9); this.scene.add(ban);

    // To'p (ko'rinishi 2.2x kattaroq — telefonda ko'rinsin)
    this.ballM = new THREE.Mesh(new THREE.SphereGeometry(C.R * 2.2, 16, 12), mat(0xff8a00, { roughness: 0.4 }));
    const dot = new THREE.Mesh(new THREE.SphereGeometry(C.R * 0.8, 8, 6), new THREE.MeshBasicMaterial({ color: 0x111111 }));
    dot.position.set(0, 0, C.R * 2.1); this.ballM.add(dot);
    this.ballM.castShadow = true; this.scene.add(this.ballM);
    this.blob = new THREE.Mesh(new THREE.CircleGeometry(C.R * 2.4, 16),
      new THREE.MeshBasicMaterial({ color: 0x000000, transparent: true, opacity: 0.4, depthWrite: false }));
    this.blob.rotation.x = -Math.PI / 2; this.scene.add(this.blob);

    // Raketkalar
    const wood = mat(0xdeb887), red = mat(0xd62828, { roughness: 0.9 }), blk = mat(0x1b1b1b, { roughness: 0.9 });
    this.pM = [this.mkPaddle(wood, red), this.mkPaddle(wood, blk)];

    this.resize();
    window.addEventListener('resize', () => this.resize());
  }

  mkPaddle(wood, rubber) {
    const g = new THREE.Group(), s = 1.6;
    const blade = new THREE.Mesh(new THREE.CylinderGeometry(0.085 * s, 0.085 * s, 0.014, 24), [wood, rubber, rubber]);
    blade.rotation.x = Math.PI / 2; blade.castShadow = true;
    const handle = new THREE.Mesh(new THREE.BoxGeometry(0.035, 0.11 * s, 0.022), wood);
    handle.position.y = -0.14 * s; handle.castShadow = true;
    g.add(blade, handle); this.scene.add(g); return g;
  }

  resize() {
    const w = window.innerWidth, h = window.innerHeight, a = w / h;
    this.r.setSize(w, h, false);
    this.cam.aspect = a;
    const vh = Math.tan(this.cam.fov * Math.PI / 360);
    this.camZ = Math.max(3.1, 1.4 + 0.95 / (vh * a));  // stol butunlay ko'rinsin
    this.camY = 1.7 + (this.camZ - 3) * 0.28;
    this.cam.position.set(0, this.camY, this.camZ);
    this.cam.updateProjectionMatrix();
  }

  onHit(h, power) {
    this.pulse = 1;
    const tg = window.Telegram && window.Telegram.WebApp;
    if (tg && tg.HapticFeedback) tg.HapticFeedback.impactOccurred(power > 0.7 ? 'medium' : 'light');
  }

  render(g, dt) {
    const C = TT.C, b = g.ball;
    this.ballM.position.copy(b.p);
    const wl = b.w.length();
    if (wl > 1) { this.axis.copy(b.w).normalize(); this.ballM.rotateOnWorldAxis(this.axis, wl * dt * 0.25); }
    this.pulse = Math.max(0, this.pulse - dt * 6);
    this.ballM.scale.setScalar(1 + 0.4 * this.pulse);

    const over = Math.abs(b.p.x) <= C.TW / 2 && Math.abs(b.p.z) <= C.TL / 2 && b.p.y > C.TH;
    this.blob.visible = over;
    this.blob.position.set(b.p.x, C.TH + 0.003, b.p.z);
    this.blob.material.opacity = Math.max(0.12, 0.5 - (b.p.y - C.TH) * 0.3);

    this.pM[0].position.copy(g.pl.pos);
    this.pM[0].rotation.set(-0.25, 0, -g.pl.vel.x * 0.08);
    this.pM[1].position.copy(g.ai.pos);
    this.pM[1].rotation.set(0.25, 0, 0);

    const cx = this.cam.position.x + (b.p.x * 0.2 - this.cam.position.x) * Math.min(1, dt * 3);
    this.cam.position.x = cx;
    this.cam.lookAt(cx * 0.5, 0.72, -0.3);
    this.r.render(this.scene, this.cam);
  }
};
