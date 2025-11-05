const express = require('express');
const cors = require('cors');
const app = express();
app.use(cors());
app.use(express.json());

// 房間代碼 -> { ip, port, ts }
const rooms = new Map();

// 健康檢查：用來測試服務是否活著
app.get('/health', (req, res) => res.json({ ok: true }));

// 註冊房間：Host 呼叫
app.post('/rooms', (req, res) => {
  const { code, ip, port } = req.body || {};
  if (!code || !ip || !port) return res.status(400).json({ error: 'missing' });
  rooms.set(code, { ip, port, ts: Date.now() });
  res.json({ ok: true });
});

// 查詢房間：Client 用代碼找 IP/Port
app.get('/rooms/:code', (req, res) => {
  const r = rooms.get(req.params.code);
  if (!r) return res.status(404).json({ error: 'not_found' });
  res.json({ ip: r.ip, port: r.port });
});

// 移除房間：Host 關房
app.delete('/rooms/:code', (req, res) => {
  rooms.delete(req.params.code);
  res.json({ ok: true });
});

// 過期清理（可選）
setInterval(() => {
  const now = Date.now();
  for (const [c, r] of rooms) if (now - r.ts > 3600_000) rooms.delete(c);
}, 60_000);

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log('room dir up on', PORT));
