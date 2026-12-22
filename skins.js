'use strict';
// Raketka ranglari va arenalar (sahna ranglari)
TT.Skins = (function () {
  const paddles = [
    { n: 'Klassik', r: 0xd62828, h: 0xdeb887 }, { n: 'Okean', r: 0x1d6fe0, h: 0xdeb887 },
    { n: 'Zumrad', r: 0x1f9d55, h: 0x2b2b2b },  { n: 'Oltin', r: 0xf2b705, h: 0x1b1b1b },
    { n: 'Neon', r: 0xe83fd0, h: 0x2b2b2b },    { n: 'Qora', r: 0x1b1b1b, h: 0xb0b6c0 }
  ];
  const arenas = [
    { n: 'Klassik zal', bg: 0x050b1e, wall: 0x0b1a40, floor: 0x1a5a3a, table: '#1558a6', hue: 0, photo: true, backdrop: true,
      ban: '#ffb703', bt: '#0e1628', txt: 'STOL TENNIS' },
    { n: 'Kechki stadion', bg: 0x120a1f, wall: 0x241437, floor: 0x2a2a38, table: '#1f7a4d', hue: -85, photo: true,
      ban: '#ff4d8d', bt: '#ffffff', txt: 'FINAL' },
    { n: 'Plyaj', bg: 0x8fd3f4, wall: 0x8fd3f4, floor: 0xe2c188, table: '#e0782c', hue: 165, photo: true,
      ban: '#ffffff', bt: '#0a6c9c', txt: 'PLYAJ KUBOGI' },
    { n: 'Neon klub', bg: 0x07040f, wall: 0x120a2a, floor: 0x0b0b1e, table: '#0f8c8c', hue: -45, photo: true,
      ban: '#a020f0', bt: '#00ffd5', txt: 'NEON CUP' }
  ];
  // Rasmlar (GitHub'ga yuklangan): stol usti, zal foni, pol
  const IMG = {}, TEX = {};
  let curView = null;
  function loadImages() {
    ['table.jpg', 'arena.jpg', 'floor.jpg'].forEach(n => {
      const im = new Image(); IMG[n] = im;
      im.onload = () => { im._ok = true; if (curView) apply(curView); };
      im.src = n;
    });
  }
  const ok = n => IMG[n] && IMG[n]._ok;
  const hex = n => '#' + ('000000' + n.toString(16)).slice(-6);

  function parts(v) {
    if (v._parts) return v._parts;
    const p = {};
    v.scene.children.forEach(o => {
      const g = o.geometry, q = g && g.parameters;
      if (!q) return;
      if (g.type === 'PlaneGeometry' && q.width === 30) p.floor = o;
      else if (g.type === 'BoxGeometry' && q.width === 16) p.room = o;
      else if (g.type === 'PlaneGeometry' && q.width === 6) p.ban = o;
      else if (g.type === 'BoxGeometry' && Math.abs(q.width - TT.C.TW) < 1e-6 && q.height === 0.04) p.table = o;
    });
    return (v._parts = p);
  }
  function shade(hex, f) {                       // '#rrggbb' ni yorqinroq (+) yoki to'qroq (-) qilish
    const n = parseInt(hex.slice(1), 16);
    let r = n >> 16, g = (n >> 8) & 255, b = n & 255;
    const t = f < 0 ? 0 : 255, p = Math.abs(f);
    r = Math.round((t - r) * p + r); g = Math.round((t - g) * p + g); b = Math.round((t - b) * p + b);
    return 'rgb(' + r + ',' + g + ',' + b + ')';
  }
  function tableTex(a) {                          // rasm (yoki gradient) + oq chiziqlar + yozuv
    const c = a.table, W = 512, H = 1024, cv = document.createElement('canvas'); cv.width = W; cv.height = H;
    const g = cv.getContext('2d');
    const canTint = !a.hue || ('filter' in g);
    if (a.photo && ok('table.jpg') && canTint) {
      if (a.hue) g.filter = 'hue-rotate(' + a.hue + 'deg)';
      g.drawImage(IMG['table.jpg'], 0, 0, W, H);
      g.filter = 'none';
    } else {
      const gr = g.createLinearGradient(0, 0, 0, H);
      gr.addColorStop(0, shade(c, -0.14)); gr.addColorStop(0.5, shade(c, 0.1)); gr.addColorStop(1, shade(c, -0.14));
      g.fillStyle = gr; g.fillRect(0, 0, W, H);
    }
    g.strokeStyle = '#ffffff'; g.lineWidth = 14; g.strokeRect(7, 7, W - 14, H - 14);
    g.lineWidth = 6; g.beginPath(); g.moveTo(W / 2, 14); g.lineTo(W / 2, H - 14); g.stroke();
    g.fillStyle = 'rgba(255,255,255,0.28)'; g.font = 'bold 30px Arial'; g.textAlign = 'center'; g.textBaseline = 'middle';
    g.fillText('STOL TENNIS', W * 0.26, H * 0.8);
    g.save(); g.translate(W * 0.74, H * 0.2); g.rotate(Math.PI); g.fillText('STOL TENNIS', 0, 0); g.restore();
    const t = new THREE.CanvasTexture(cv); t.anisotropy = 4; return t;
  }
  function imgTex(name, repeat) {                 // rasmdan tekstura (bir marta yasaladi)
    if (TEX[name]) return TEX[name];
    const t = new THREE.Texture(IMG[name]);
    if (repeat) { t.wrapS = t.wrapT = THREE.MirroredRepeatWrapping; t.repeat.set(repeat, repeat); t.anisotropy = 4; }
    else { t.minFilter = THREE.LinearFilter; t.generateMipmaps = false; }
    t.needsUpdate = true; return (TEX[name] = t);
  }
  function backdrop(v) {                          // orqa devordagi stadion rasmi
    if (v._bd) return v._bd;
    const m = new THREE.Mesh(new THREE.PlaneGeometry(15.8, 4.54), new THREE.MeshBasicMaterial({ color: 0xffffff }));
    m.position.set(0, 2.55, -7.94); m.visible = false; v.scene.add(m);
    return (v._bd = m);
  }
  // Stol oyoqlari, ramka va g'ildiraklar (eski oddiy oyoqlar yashiriladi)
  function upgradeTable(v) {
    if (v._tbl) return; v._tbl = true;
    const C = TT.C, sc = v.scene;
    sc.children.forEach(o => {
      const g = o.geometry, q = g && g.parameters;
      if (q && g.type === 'BoxGeometry' && q.width === 0.06 && Math.abs(q.height - (C.TH - 0.04)) < 1e-6) o.visible = false;
    });
    const metal = new THREE.MeshStandardMaterial({ color: 0x2b303d, roughness: 0.45, metalness: 0.5 });
    const dark = new THREE.MeshStandardMaterial({ color: 0x151a26, roughness: 0.7 });
    const add = (w, h, d, m, x, y, z) => {
      const e = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m);
      e.position.set(x, y, z); e.castShadow = true; e.receiveShadow = true; sc.add(e); return e;
    };
    const hw = C.TW / 2 - 0.18, hl = C.TL / 2 - 0.32;
    add(C.TW - 0.12, 0.07, C.TL - 0.2, dark, 0, C.TH - 0.075, 0);
    [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(p => {
      add(0.05, C.TH - 0.1, 0.05, metal, p[0] * hw, (C.TH - 0.1) / 2 + 0.02, p[1] * hl);
      const w = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, 0.03, 12), dark);
      w.rotation.z = Math.PI / 2; w.position.set(p[0] * hw, 0.035, p[1] * hl); sc.add(w);
    });
    add(2 * hw, 0.035, 0.035, metal, 0, 0.28, -hl); add(2 * hw, 0.035, 0.035, metal, 0, 0.28, hl);
    add(0.035, 0.035, 2 * hl, metal, -hw, 0.28, 0); add(0.035, 0.035, 2 * hl, metal, hw, 0.28, 0);
  }
  function banTex(a) {
    const cv = document.createElement('canvas'); cv.width = 1024; cv.height = 192;
    const g = cv.getContext('2d');
    g.fillStyle = a.ban; g.fillRect(0, 0, 1024, 192);
    g.fillStyle = a.bt; g.textAlign = 'center'; g.textBaseline = 'middle';
    let s = 120; g.font = 'bold ' + s + 'px Arial';
    while (g.measureText(a.txt).width > 940 && s > 30) { s -= 6; g.font = 'bold ' + s + 'px Arial'; }
    g.fillText(a.txt, 512, 100);
    return new THREE.CanvasTexture(cv);
  }
  function setPaddle(m, rubber, handle) {
    const wood = new THREE.MeshStandardMaterial({ color: handle, roughness: 0.6 });
    const rub = new THREE.MeshStandardMaterial({ color: rubber, roughness: 0.9 });
    m.children[0].material = [wood, rub, rub];
    m.children[1].material = wood;
  }
  function apply(v) {
    curView = v;
    const P = TT.Store.get().profile, a = arenas[P.arena] || arenas[0], pd = paddles[P.paddle] || paddles[0], p = parts(v);
    upgradeTable(v);
    v.scene.background.setHex(a.bg); v.scene.fog.color.setHex(a.bg);
    if (p.room) p.room.material.color.setHex(a.wall);
    if (p.floor) {
      const fm = p.floor.material;
      if (a.backdrop && ok('floor.jpg')) { fm.map = imgTex('floor.jpg', 7); fm.color.setHex(0xffffff); }
      else { fm.map = null; fm.color.setHex(a.floor); }
      fm.needsUpdate = true;
    }
    const bd = backdrop(v), useBd = !!(a.backdrop && ok('arena.jpg'));
    if (useBd) { bd.material.map = imgTex('arena.jpg'); bd.material.needsUpdate = true; }
    bd.visible = useBd;
    if (p.table) {
      const m = p.table.material[2], old = m.map;
      m.map = tableTex(a); m.roughness = 0.28; m.needsUpdate = true;
      if (old && old.dispose) old.dispose();
    }
    if (p.ban) { p.ban.visible = !useBd; p.ban.material.map = banTex(a); p.ban.material.needsUpdate = true; }
    setPaddle(v.pM[0], pd.r, pd.h);
    setPaddle(v.pM[1], (pd.r === 0x1b1b1b || pd.r === 0x1f9d55) ? 0xd62828 : 0x1b1b1b, 0xdeb887);
  }
  loadImages();
  return { paddles: paddles, arenas: arenas, apply: apply, hex: hex };
})();
