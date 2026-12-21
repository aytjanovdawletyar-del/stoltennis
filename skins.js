'use strict';
// Raketka ranglari va arenalar (sahna ranglari)
TT.Skins = (function () {
  const paddles = [
    { n: 'Klassik', r: 0xd62828, h: 0xdeb887 }, { n: 'Okean', r: 0x1d6fe0, h: 0xdeb887 },
    { n: 'Zumrad', r: 0x1f9d55, h: 0x2b2b2b },  { n: 'Oltin', r: 0xf2b705, h: 0x1b1b1b },
    { n: 'Neon', r: 0xe83fd0, h: 0x2b2b2b },    { n: 'Qora', r: 0x1b1b1b, h: 0xb0b6c0 }
  ];
  const arenas = [
    { n: 'Klassik zal', bg: 0x0e1628, wall: 0x17233f, floor: 0x2f6b5e, table: '#1a5fa8', ban: '#ffb703', bt: '#0e1628', txt: 'STOL TENNIS' },
    { n: 'Kechki stadion', bg: 0x120a1f, wall: 0x241437, floor: 0x2a2a38, table: '#1f7a4d', ban: '#ff4d8d', bt: '#ffffff', txt: 'FINAL' },
    { n: 'Plyaj', bg: 0x8fd3f4, wall: 0x8fd3f4, floor: 0xe2c188, table: '#e0782c', ban: '#ffffff', bt: '#0a6c9c', txt: 'PLYAJ KUBOGI' },
    { n: 'Neon klub', bg: 0x07040f, wall: 0x120a2a, floor: 0x0b0b1e, table: '#0f8c8c', ban: '#a020f0', bt: '#00ffd5', txt: 'NEON CUP' }
  ];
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
  function tableTex(c) {
    const cv = document.createElement('canvas'); cv.width = 512; cv.height = 1024;
    const g = cv.getContext('2d');
    g.fillStyle = c; g.fillRect(0, 0, 512, 1024);
    g.strokeStyle = '#fff'; g.lineWidth = 10; g.strokeRect(5, 5, 502, 1014);
    g.lineWidth = 5; g.beginPath(); g.moveTo(256, 0); g.lineTo(256, 1024); g.stroke();
    const t = new THREE.CanvasTexture(cv); t.anisotropy = 4; return t;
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
    const P = TT.Store.get().profile, a = arenas[P.arena] || arenas[0], pd = paddles[P.paddle] || paddles[0], p = parts(v);
    v.scene.background.setHex(a.bg); v.scene.fog.color.setHex(a.bg);
    if (p.room) p.room.material.color.setHex(a.wall);
    if (p.floor) p.floor.material.color.setHex(a.floor);
    if (p.table) { p.table.material[2].map = tableTex(a.table); p.table.material[2].needsUpdate = true; }
    if (p.ban) { p.ban.material.map = banTex(a); p.ban.material.needsUpdate = true; }
    setPaddle(v.pM[0], pd.r, pd.h);
    setPaddle(v.pM[1], (pd.r === 0x1b1b1b || pd.r === 0x1f9d55) ? 0xd62828 : 0x1b1b1b, 0xdeb887);
  }
  return { paddles: paddles, arenas: arenas, apply: apply, hex: hex };
})();
