// server.js
const express = require("express");
const bodyParser = require("body-parser");
const cors = require("cors");

const app = express();
const PORT = process.env.PORT || 3000;

app.use(cors());
app.use(bodyParser.json());
app.use(bodyParser.urlencoded({ extended: true }));

// 暫存房間資料（代碼 -> { ip, port }）
let rooms = {};

// 測試首頁
app.get("/", (req, res) => {
  res.send("✅ Server is running!");
});

// 建立房間
app.post("/create-room", (req, res) => {
  const { code, ip, port } = req.body;
  if (!code) {
    return res.status(400).json({ error: "房間代碼是必填的" });
  }

  rooms[code] = {
    ip: ip || req.headers["x-forwarded-for"] || req.socket.remoteAddress,
    port: parseInt(port) || 7777,
  };

  console.log("📌 房間建立:", code, rooms[code]);
  res.json({ success: true, code });
});

// 加入房間
app.get("/join-room/:code", (req, res) => {
  const code = req.params.code;
  if (!rooms[code]) {
    return res.status(404).json({ error: "房間不存在" });
  }
  res.json(rooms[code]);
});

// 啟動伺服器
app.listen(PORT, () => {
  console.log(`🚀 Server running on port ${PORT}`);
});
