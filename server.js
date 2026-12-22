'use strict';
// Stol tennis — onlayn xonalar serveri (WebSocket)
// Server faqat xonalarni boshqaradi va o'yinchilar orasida xabarlarni uzatadi.
const http = require('http');
const { WebSocketServer } = require('ws');

const PORT = process.env.PORT || 8080;
const rooms = new Map();                       // kod -> { host, guest, t }
const ALPHA = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';

const server = http.createServer((req, res) => {
  res.writeHead(200, { 'Content-Type': 'text/plain; charset=utf-8' });
  res.end('Stol tennis serveri ishlayapti. Xonalar: ' + rooms.size);
});
const wss = new WebSocketServer({ server, maxPayload: 4096 });

const clean = s => String(s == null ? '' : s).replace(/[<>]/g, '').trim().slice(0, 14);
const send = (ws, o) => { if (ws && ws.readyState === 1) ws.send(JSON.stringify(o)); };
function newCode() {
  let c;
  do { c = ''; for (let i = 0; i < 4; i++) c += ALPHA[Math.floor(Math.random() * ALPHA.length)]; } while (rooms.has(c));
  return c;
}
function leave(ws) {
  const c = ws.room; if (!c) return;
  ws.room = null;
  const r = rooms.get(c); if (!r) return;
  const other = r.host === ws ? r.guest : r.host;
  if (other) { send(other, { t: 'left' }); other.room = null; }
  rooms.delete(c);
}

wss.on('connection', ws => {
  ws.alive = true; ws.room = null; ws.info = { name: 'O‘yinchi', avatar: '🏓' };
  ws.on('pong', () => { ws.alive = true; });
  ws.on('message', raw => {
    let m; try { m = JSON.parse(raw); } catch (e) { return; }
    if (!m || typeof m.t !== 'string') return;
    ws.alive = true;
    if (m.t === 'hi') {
      ws.info = { name: clean(m.name) || 'O‘yinchi', avatar: clean(m.avatar) || '🏓' };
    } else if (m.t === 'ping') {
      send(ws, { t: 'pong' });
    } else if (m.t === 'create') {
      leave(ws);
      const code = newCode();
      rooms.set(code, { host: ws, guest: null, t: Date.now() });
      ws.room = code;
      send(ws, { t: 'created', code });
    } else if (m.t === 'join') {
      leave(ws);
      const code = String(m.code || '').toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 4);
      const r = rooms.get(code);
      if (!r) return send(ws, { t: 'err', m: 'Xona topilmadi' });
      if (r.guest) return send(ws, { t: 'err', m: 'Xona to‘lgan' });
      r.guest = ws; ws.room = code;
      send(r.host, { t: 'start', role: 'host', peer: ws.info });
      send(ws, { t: 'start', role: 'guest', peer: r.host.info });
    } else if (m.t === 'rel') {
      const r = rooms.get(ws.room); if (!r) return;
      const other = r.host === ws ? r.guest : r.host;
      if (other) send(other, { t: 'rel', d: m.d });
    }
  });
  ws.on('close', () => leave(ws));
  ws.on('error', () => {});
});

// Uzilgan ulanishlarni tozalash va eskirgan xonalarni o'chirish
setInterval(() => {
  wss.clients.forEach(ws => { if (!ws.alive) return ws.terminate(); ws.alive = false; ws.ping(); });
  const now = Date.now();
  rooms.forEach((r, c) => { if (!r.guest && now - r.t > 15 * 60 * 1000) { send(r.host, { t: 'left' }); if (r.host) r.host.room = null; rooms.delete(c); } });
}, 30000);

server.listen(PORT, () => console.log('Server ishga tushdi: ' + PORT));
