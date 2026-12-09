const express = require("express");
const session = require("express-session");
const multer = require("multer");
const path = require("path");
const fs = require("fs");

const app = express();
const PORT = process.env.PORT || 3000;
const CHAT_PASSWORD = process.env.CHAT_PASSWORD || "blue-heart-2026";
const uploadDir = path.join(__dirname, "public", "uploads");
fs.mkdirSync(uploadDir, { recursive: true });

app.use(express.json({ limit: "1mb" }));
app.use(session({
  secret: process.env.SESSION_SECRET || "change-this-session-secret",
  resave: false, saveUninitialized: false,
  cookie: { httpOnly: true, sameSite: "lax", secure: process.env.NODE_ENV === "production", maxAge: 12 * 60 * 60 * 1000 }
}));
app.use(express.static(path.join(__dirname, "public")));

const messages = []; // In-memory only: chat history disappears when server restarts.
let nextId = 1;
const storage = multer.diskStorage({
  destination: (_, __, cb) => cb(null, uploadDir),
  filename: (_, file, cb) => cb(null, Date.now() + "-" + Math.random().toString(16).slice(2) + path.extname(file.originalname).toLowerCase())
});
const upload = multer({
  storage,
  limits: { fileSize: 5 * 1024 * 1024 },
  fileFilter: (_, file, cb) => cb(null, /^image\/(png|jpeg|gif|webp)$/.test(file.mimetype))
});
function auth(req, res, next) { if (!req.session.unlocked) return res.status(401).json({ error: "Please unlock the chat first." }); next(); }

app.post("/api/unlock", (req, res) => {
  if (req.body.password !== CHAT_PASSWORD) return res.status(403).json({ error: "パスワードが違うみたい…もう一度試してね ♡" });
  req.session.unlocked = true;
  res.json({ ok: true });
});
app.post("/api/lock", (req, res) => { req.session.destroy(() => res.json({ ok: true })); });
app.get("/api/messages", auth, (_, res) => res.json(messages));
app.post("/api/messages", auth, (req, res) => {
  const text = String(req.body.text || "").trim().slice(0, 1000);
  if (!text) return res.status(400).json({ error: "メッセージを入力してね。" });
  const msg = { id: nextId++, text, time: new Date().toISOString(), type: "text" };
  messages.push(msg); res.json(msg);
});
app.post("/api/upload", auth, upload.single("image"), (req, res) => {
  if (!req.file) return res.status(400).json({ error: "PNG/JPG/GIF/WEBP画像を選んでね（5MBまで）。" });
  const msg = { id: nextId++, image: "/uploads/" + req.file.filename, name: req.file.originalname.slice(0, 100), time: new Date().toISOString(), type: "image" };
  messages.push(msg); res.json(msg);
});
app.get("/api/status", (req, res) => res.json({ unlocked: !!req.session.unlocked }));
app.listen(PORT, () => console.log(`secret chat running on ${PORT}`));
