// server.mjs (หรือ index.mjs)
import express from "express";
import cors from "cors";
import path from "path";
import { fileURLToPath } from "url";
import fs from "fs";

// ===== Bootstrap & Middleware =====
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
app.use(cors());
app.use(express.json({ limit: "10mb" }));

// Serve static files (covers/pages)
app.use(express.static(path.join(__dirname, "public")));

// ===== Config & FS helpers =====
const BASE_URL = process.env.PUBLIC_BASE_URL || "http://localhost:4000"; // ใช้ทำ URL แบบเต็ม
const PAGES_DIR = path.join(__dirname, "public", "pages");

// \u2b50 UPDATED: robust detector — scan directory, allow gaps, sort numerically
// คืนลิสต์หน้า (URL) ของตอนมังงะตามไฟล์จริงในโฟลเดอร์ public/pages
function detectMangaPages(slug, number) {
  const exts = new Set([".jpg", ".jpeg", ".png", ".webp"]);
  const files = fs.existsSync(PAGES_DIR) ? fs.readdirSync(PAGES_DIR) : [];
  const re = new RegExp(`^${slug}-${number}-([0-9]+)(\\.[a-zA-Z0-9]+)$`, "i");

  const found = [];

  for (const name of files) {
    const m = name.match(re);
    if (!m) continue;
    const ext = m[2].toLowerCase();
    if (!exts.has(ext)) continue;
    const idx = Number(m[1]);
    if (!Number.isFinite(idx) || idx <= 0) continue;
    found.push({ idx, name, ext });
  }

  // เรียงตามเลขหน้า
  found.sort((a, b) => a.idx - b.idx);

  // map เป็น URL เต็ม
  const urls = found.map(f => `${BASE_URL}/pages/${f.name}`);

  // กันพลาด: ถ้าไม่มีรูปเลย คงหน้าแรกไว้เพื่อกัน front-end พัง
  if (urls.length === 0) {
    urls.push(`${BASE_URL}/pages/${slug}-${number}-1.jpg`);
  }
  return urls;
}

// ===== In-memory stores (prototype) =====
const users = [];           // { id, username, password, role }
const sessions = new Map(); // token -> { userId }

// ===== Series seed (ตามที่ผู้ใช้ให้มา) =====
let series = [
  // --- Manga ---
  {
    id: 1,
    type: "manga",
    category: "มังงะ",
    title: "One Piece",
    author: "Oda Eiichiro",
    coverUrl: `${BASE_URL}/covers/onepiece.jpg`,
    description: "โจรสลัดหมวกฟางผู้มุ่งสู่แกรนด์ไลน์เพื่อค้นหา One Piece",
    tags: ["Action", "Adventure", "Manga"],
    updatedAt: new Date().toISOString()
  },
  {
    id: 2,
    type: "manga",
    category: "มังงะ",
    title: "The White Mage",
    author: "Kirie",
    coverUrl: `${BASE_URL}/covers/The-White-Mage.jpg`,
    description: "เรื่องราวต่างโลกของผู้กล้าโชตะกับสาวจอมเวทย์สีขาวสุดเซ็กซี่แสนปั่นป่วนได้เริ่มต้นขึ้นแล้ว",
    tags: ["Action", "Advance", "Manga"],
    updatedAt: new Date(Date.now() - 1000 * 60 * 60 * 24).toISOString() // ย้อน 1 วัน
  },
  {
    id: 5,
    type: "manga",
    category: "มังงะ",
    title: "Attack on Titan",
    author: "Hajime Isayama",
    coverUrl: `${BASE_URL}/covers/attack-on-titan.jpg`,
    description: "มนุษยชาติต่อสู้เพื่อเอาชีวิตรอดภายในกำแพงกับไททันยักษ์",
    tags: ["Action", "Dark Fantasy", "Manga"],
    updatedAt: new Date(Date.now() - 1000 * 60 * 90).toISOString() // ย้อน 1 ชม.ครึ่ง
  },
  {
    id: 7,
    type: "manga",
    category: "มังงะ",
    title: "Date A Live",
    author: "Koushi Tachibana",
    coverUrl: `${BASE_URL}/covers/Date_A_Live_.jpg`,
    description: "คือเรื่องราวของชิโดะ อิตสึกะ เด็กหนุ่มที่ค้นพบว่าตนเองสามารถผนึกพลังของเซเลย์(Spirit)ที่ปรากฏตัวบนโลกและทำให้เกิดภัยพิบัติ",
    tags: ["Action", "Fantasy", "Manga","Love comedy"],
    updatedAt: new Date(Date.now() - 1000 * 60 * 90).toISOString() // ย้อน 1 ชม.ครึ่ง
  },
  {
    id: 8,
    type: "manga",
    category: "มังงะ",
    title: "Maria Children",
    author: "Dormicum",
    coverUrl: `${BASE_URL}/covers/MariaChildren.jpg`,
    description: "เรื่องราวของเหล่าเด็กสาวที่ถูกเรียกว่า เมอร์ซี ผู้ซึ่งเป็นอาวุธสุดท้ายไว้ต่อกรกับสัตว์ประหลาดนามว่ารีเจี้ยนนี่คือเรื่องราวที่น่าเศร้าใจของเหล่าเด็กสาว",
    tags: ["Action", "Fantasy", "Manga","Drama"],
    updatedAt: new Date(Date.now() - 1000 * 60 * 90).toISOString() // ย้อน 1 ชม.ครึ่ง
  },
  {
    id: 9,
    type: "manga",
    category: "มังงะ",
    title: "Bestia",
    author: "Makoto Mita",
    coverUrl: `${BASE_URL}/covers/Bestia.jpg`,
    description: "ซึคาสะ อาซึกะ ได้ไปเรียนต่อต่างประเทศในบ้านเกิดของเขาที่ลอนดอนด้วยความหวังที่ว่าที่จะพบกับแม่ที่หายไปและเพื่อพบกับผู้หญิงในความทรงจำแต่เขากับพบว่าตัวเองจะถูกทำร้ายจากสัตว์มายา",
    tags: ["Action", "Fantasy", "Manga"],
    updatedAt: new Date(Date.now() - 1000 * 60 * 90).toISOString() // ย้อน 1 ชม.ครึ่ง
  },

  // --- Novels ---
  {
    id: 3,
    type: "novel",
    category: "นิยาย",
    title: "Classroom of the Elite (Novel)",
    author: "Syougo Kinugasa",
    coverUrl: `${BASE_URL}/covers/classroom-elite-novel.jpg`,
    description: "โรงเรียนชั้นนำที่คัดคนด้วยการแข่งขันอันเข้มข้น",
    tags: ["Novel", "School", "Psychological"],
    updatedAt: new Date(Date.now() - 1000 * 60 * 30).toISOString() // ย้อน 30 นาที
  },
  {
    id: 4,
    type: "novel",
    category: "นิยาย",
    title: "Mushoku Tensei (Novel)",
    author: "Rifujin na Magonote",
    coverUrl: `${BASE_URL}/covers/mushoku-tensei-novel.jpg`,
    description: "หนุ่มตกงานไปเกิดใหม่ในต่างโลก เริ่มต้นชีวิตอีกครั้ง",
    tags: ["Novel", "Fantasy", "Isekai"],
    updatedAt: new Date(Date.now() - 1000 * 60 * 60 * 2).toISOString() // ย้อน 2 ชม.
  },
  {
    id: 6,
    type: "novel",
    category: "นิยาย",
    title: "Re:Zero (Novel)",
    author: "Tappei Nagatsuki",
    coverUrl: `${BASE_URL}/covers/rezero-novel.jpg`,
    description: "หนุ่มผู้ถูกอัญเชิญไปต่างโลกและค้นพบความสามารถย้อนเวลาเมื่อสิ้นชีพ",
    tags: ["Novel", "Fantasy", "Isekai"],
    updatedAt: new Date(Date.now() - 1000 * 60 * 5).toISOString() // ย้อน 5 นาที
  },
  {
    id: 10,
    type: "novel",
    category: "นิยาย",
    title: "Mugen Gacha(Novel)",
    author: "Shisui Meikyou",
    coverUrl: `${BASE_URL}/covers/MugenGacha.jpg`,
    description: "ผมถูกเพื่อนที่เชื่อใจหลอกไปฆ่า เลยใช้กิฟต์สุ่มกาชาพาพวกพ้องเลเวล 9999 กลับมาล้างแค้น",
    tags: ["Novel", "Fantasy", "Isekai"],
    updatedAt: new Date(Date.now() - 1000 * 60 * 5).toISOString() // ย้อน 5 นาที
  },
  {
    id: 11,
    type: "novel",
    category: "นิยาย",
    title: "Destiny Unchain Online(Novel)",
    author: "resn",
    coverUrl: `${BASE_URL}/covers/DestinyUnchainOnline.jpg`,
    description: "เมื่อผมกลายเป็นแวมไพร์สาว แล้วถูกเรียกว่าจอมมารโลหิตสีชาด",
    tags: ["Novel", "Fantasy", "Isekai"],
    updatedAt: new Date(Date.now() - 1000 * 60 * 5).toISOString() // ย้อน 5 นาที
  },
  {
    id: 12,
    type: "novel",
    category: "นิยาย",
    title: "I'm Just a Mob Priest, but Since I Realized This World Is an Otome Game(Novel)",
    author: "Leonar D",
    coverUrl: `${BASE_URL}/covers/ImJustaMobPriest.jpg`,
    description: "นางเอกผู้โชคร้ายได้ปรากฏตัวขึ้นตรงหน้าของผม ดูเหมือนว่าโลกใบนี้จะเป็นเกมจีบหนุ่ม และตัวผมก็เป็นเพียงนักบวชตัวประกอบไร้นามที่โผล่มาแค่ช่วงต้นเกมเท่านั้น",
    tags: ["Novel", "Fantasy", "Isekai"],
    updatedAt: new Date(Date.now() - 1000 * 60 * 5).toISOString() // ย้อน 5 นาที
  }
];

// ===== Chapter seeding (auto-generate) =====
function slugify(str) {
  return String(str)
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)+/g, "");
}

// ---------- Novel content generator (unique & deterministic) ----------
function hashStringToInt(str) {
  let h = 0;
  for (let i = 0; i < str.length; i++) {
    h = Math.imul(31, h) + str.charCodeAt(i) | 0;
  }
  return h >>> 0;
}
function mulberry32(a) {
  return function () {
    let t = a += 0x6D2B79F5;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
// banks
const SCENES = [
  "ยามเช้าหน้าห้องเรียนที่เงียบสงัด", "ตรอกแคบหลังอาคารเรียน", "ดาดฟ้าที่ลมพัดแรง",
  "รถเมล์รอบดึกที่แทบว่างเปล่า", "ป่าหมอกหนาทึบ", "ท่าเรือริมแม่น้ำที่มีเพียงไฟสลัว",
  "ห้องสมุดชั้นใต้ดิน", "ถนนคนเดินที่เต็มไปด้วยเสียงหัวเราะ", "ซากอาคารร้างกลางเมือง",
  "คาเฟ่เล็กๆ ที่เปิดเพลงแจ๊สเบาๆ"
];
const MOTIFS = [
  "จดหมายที่ไร้ผู้ส่ง", "สมุดบันทึกที่หายไป", "นาฬิกาทรายที่ไม่ยอมหยุด",
  "รอยเท้าปริศนาบนพื้นเปียก", "กุญแจดอกเล็กไร้รูแม่กุญแจ", "เสียงระฆังยามวิกาล",
  "รูปถ่ายที่สีเลอะเลือน", "เงาที่ไม่ตรงกับเจ้าของ", "ป้ายเตือนเก่าที่ไม่มีใครสนใจ",
  "รหัสตัวเลขซ้ำๆ"
];
const ACTIONS = [
  "ตัดสินใจบอกความจริง", "ซ่อนความลับไว้ชั่วคราว", "เลือกเชื่อในสัญชาตญาณ",
  "ทำเป็นไม่สนใจแล้วเดินผ่านไป", "ยอมรับข้อเสนอที่เสี่ยง", "เผชิญหน้ากับอดีต",
  "ลองเชื่อมโยงเหตุการณ์เข้าหากัน", "ตะโกนเรียกชื่อที่คุ้นหู", "เปิดประตูที่ไม่ควรเปิด",
  "เขียนข้อความสั้นๆ ลงบนกระดาษโน้ต"
];
const TURNS = [
  "แต่สิ่งที่เห็นกลับไม่ใช่อย่างที่คิด", "ทว่าบทสนทนาถูกขัดจังหวะด้วยเสียงฝีเท้า",
  "ทว่าเบาะแสใหม่กลับชี้ไปยังคนที่ไว้ใจที่สุด", "แต่แล้วไฟก็ดับลงอย่างกะทันหัน",
  "ทว่ารอยยิ้มของเขามีบางอย่างผิดปกติ", "แต่ข้อมูลในโทรศัพท์ถูกลบไปหมดแล้ว",
  "ทว่าเงื่อนงำทำให้ทุกอย่างย้อนกลับไปจุดเริ่มต้น", "แต่ความทรงจำปะติดปะต่อกันอย่างประหลาด"
];
const CLOSERS = [
  "คืนวันนั้นจึงกลายเป็นจุดเริ่มต้นของความจริงบทถัดไป",
  "แม้คำตอบยังพร่าเลือน แต่เส้นทางก็ชัดเจนขึ้น",
  "สิ่งเดียวที่รู้แน่คือ พรุ่งนี้จะไม่เหมือนเดิม",
  "เขาเงยหน้ามองท้องฟ้า—และยอมรับว่าต้องเดินหน้าต่อ",
  "ยังเหลือคำถามอีกมาก…แต่หัวใจกลับสงบลงอย่างประหลาด"
];

function pickN(rng, arr, n) {
  const used = new Set();
  const out = [];
  while (out.length < n && used.size < arr.length) {
    const idx = Math.floor(rng() * arr.length);
    if (!used.has(idx)) {
      used.add(idx);
      out.push(arr[idx]);
    }
  }
  return out;
}

// สร้างย่อหน้าไม่ซ้ำแบบ deterministic ต่อเรื่อง/ตอน
function generateUniqueNovelContent({ seriesTitle, author, chapterNumber }) {
  const seedStr = `${seriesTitle}::${author}::ch#${chapterNumber}`;
  const rng = mulberry32(hashStringToInt(seedStr));

  const scene = pickN(rng, SCENES, 1)[0];
  const motifs = pickN(rng, MOTIFS, 2);
  const actions = pickN(rng, ACTIONS, 2);
  const turn = pickN(rng, TURNS, 1)[0];
  const closer = pickN(rng, CLOSERS, 1)[0];

  // 5 ย่อหน้า—มีชื่อเรื่อง/ผู้แต่ง/ตอนปนเพื่อความเป็นเอกลักษณ์ข้ามเรื่อง
  const paras = [
    `บทนำของตอนที่ ${chapterNumber} ใน “${seriesTitle}” โดย ${author} เริ่มต้นที่ ${scene}—บรรยากาศเย็นเฉียบและเงียบผิดปกติ`,
    `สิ่งที่สะดุดตาที่สุดคือ ${motifs[0]} ก่อนปริศนาจะโยงไปหา ${motifs[1]} ราวกับมีใครตั้งใจทิ้งร่องรอยไว้`,
    `ตัวละครหลักตัดสินใจ ${actions[0]} แต่ ${turn}`,
    `เพื่อคลี่คลายสถานการณ์ เขาจึงต้อง ${actions[1]} พร้อมทบทวนเหตุการณ์ทั้งหมดตั้งแต่ต้นเรื่อง`,
    `${closer}`
  ];
  return paras;
}

// ---------- Builders ----------
function makeNovelChapter({ id, seriesObj, number, title }) {
  return {
    id,
    seriesId: seriesObj.id,
    number,
    title,
    format: "text",
    content: generateUniqueNovelContent({
      seriesTitle: seriesObj.title,
      author: seriesObj.author,
      chapterNumber: number
    })
  };
}

function makeMangaChapter({ id, seriesId, number, title, slug, pages }) {
  // ถ้าไม่ได้ส่ง pages มา จะตรวจจากไฟล์จริงใน public/pages
  const resolvedPages = Array.isArray(pages) && pages.length > 0
    ? pages
    : detectMangaPages(slug, number);

  return {
    id,
    seriesId,
    number,
    title,
    format: "images",
    pages: resolvedPages
  };
}

function seedChapters(seriesList) {
  const out = [];
  let nextId = 1;
  for (const s of seriesList) {
    if (s.type === "manga") {
      const slug = slugify(s.title);
      for (let i = 1; i <= 5; i++) {
        out.push(
          makeMangaChapter({
            id: nextId++,
            seriesId: s.id,
            number: i,
            title: `ตอนที่ ${i} — ${s.title}`,
            slug
          })
        );
      }
    } else if (s.type === "novel") {
      // อย่างน้อย 3 ตอน และเนื้อหาไม่ซ้ำกันแน่นอน
      for (let i = 1; i <= 3; i++) {
        out.push(
          makeNovelChapter({
            id: nextId++,
            seriesObj: s,
            number: i,
            title: `บทที่ ${i} — ${s.title}`
          })
        );
      }
    }
  }
  return out;
}

// สร้าง chapters อัตโนมัติจาก series
let chapters = seedChapters(series);

// ===== Utilities =====
function authRequired(req, res, next) {
  const token = req.header("x-token");
  if (!token || !sessions.has(token)) return res.status(401).json({ message: "Unauthorized" });
  req.session = sessions.get(token);
  req.user = users.find(u => u.id === req.session.userId);
  next();
}
function adminRequired(req, res, next) {
  if (req.user?.role !== "admin") return res.status(403).json({ message: "Forbidden" });
  next();
}

// ===== Auth APIs =====
app.post("/api/auth/register", (req, res) => {
  const { username, password, role } = req.body;
  if (!username || !password) return res.status(400).json({ message: "กรอก username/password" });
  if (users.some(u => u.username === username)) return res.status(409).json({ message: "มีผู้ใช้งานนี้แล้ว" });
  const user = { id: users.length + 1, username, password, role: role === "admin" ? "admin" : "user" };
  users.push(user);
  res.json({ ok: true });
});
app.post("/api/auth/login", (req, res) => {
  const { username, password } = req.body;
  const user = users.find(u => u.username === username && u.password === password);
  if (!user) return res.status(401).json({ message: "บัญชีหรือรหัสผ่านไม่ถูกต้อง" });
  const token = "tok_" + Math.random().toString(36).slice(2);
  sessions.set(token, { userId: user.id });
  res.json({ token, user: { id: user.id, username: user.username, role: user.role } });
});
app.get("/api/auth/me", authRequired, (req, res) => {
  res.json({ user: { id: req.user.id, username: req.user.username, role: req.user.role } });
});

// ===== Series/Chapters public APIs =====
app.get("/api/series", (req, res) => res.json(series));
app.get("/api/series/:id", (req, res) => {
  const s = series.find((x) => x.id === Number(req.params.id));
  if (!s) return res.status(404).json({ message: "Series not found" });
  res.json(s);
});
app.get("/api/series/:id/chapters", (req, res) => {
  const list = chapters.filter((c) => c.seriesId === Number(req.params.id));
  res.json(list);
});
app.get("/api/chapters/:id", (req, res) => {
  const c = chapters.find((x) => x.id === Number(req.params.id));
  if (!c) return res.status(404).json({ message: "Chapter not found" });
  res.json(c);
});

// ===== Search =====
app.get("/api/search", (req, res) => {
  const q = (req.query.q || "").toString().toLowerCase().trim();
  if (!q) return res.json([]);
  const result = series.filter(s =>
    s.title.toLowerCase().includes(q) ||
    s.author.toLowerCase().includes(q) ||
    (s.tags || []).some(t => t.toLowerCase().includes(q))
  );
  res.json(result);
});

// ===== Admin upload (prototype) =====
// Create series
app.post("/api/series", authRequired, adminRequired, (req, res) => {
  const { title, author, description, tags, coverUrl, type, category } = req.body;
  if (!title || !author || !coverUrl) return res.status(400).json({ message: "ต้องมี title/author/coverUrl" });

  const s = {
    id: series.length ? Math.max(...series.map(x => x.id)) + 1 : 1,
    title,
    author,
    description: description || "",
    tags: tags || [],
    coverUrl,
    type: type || "manga",
    category: category || (type === "novel" ? "นิยาย" : "มังงะ"),
    updatedAt: new Date().toISOString()
  };
  series.push(s);

  // สร้างตอนเริ่มต้นให้สอดคล้องตามประเภท
  const nextChapIdBase = chapters.length ? Math.max(...chapters.map(x => x.id)) + 1 : 1;
  let nextChapId = nextChapIdBase;

  if (s.type === "manga") {
    const slug = slugify(s.title);
    for (let i = 1; i <= 5; i++) {
      chapters.push(makeMangaChapter({
        id: nextChapId++,
        seriesId: s.id,
        number: i,
        title: `ตอนที่ ${i} — ${s.title}`,
        slug
      }));
    }
  } else {
    // นิยาย: อย่างน้อย 3 ตอน เนื้อหา unique เสมอ
    for (let i = 1; i <= 3; i++) {
      chapters.push(makeNovelChapter({
        id: nextChapId++,
        seriesObj: s,
        number: i,
        title: `บทที่ ${i} — ${s.title}`
      }));
    }
  }

  res.json(s);
});

// Create chapter with page URLs (เพิ่มเองภายหลัง)
app.post("/api/series/:id/chapters", authRequired, adminRequired, (req, res) => {
  const sid = Number(req.params.id);
  const { number, title, pages, format, content } = req.body;
  const s = series.find(x => x.id === sid);
  if (!s) return res.status(404).json({ message: "Series not found" });

  if (format === "images") {
    if (!number || !title) {
      return res.status(400).json({ message: "ต้องมี number/title สำหรับ format=images" });
    }

    let finalPages = pages;
    if (!Array.isArray(finalPages) || finalPages.length === 0) {
      // ไม่ส่ง pages มา → ตรวจจากไฟล์ใน public/pages
      const slug = slugify(s.title);
      finalPages = detectMangaPages(slug, Number(number));
    }

    const c = {
      id: chapters.length ? Math.max(...chapters.map(x => x.id)) + 1 : 1,
      seriesId: sid,
      number: Number(number),
      title,
      format: "images",
      pages: finalPages
    };
    chapters.push(c);

    // อัปเดตเวลา series
    const sIdx = series.findIndex(x => x.id === sid);
    series[sIdx] = { ...series[sIdx], updatedAt: new Date().toISOString() };

    return res.json(c);

  } else if (format === "text") {
    if (!number || !title) {
      return res.status(400).json({ message: "ต้องมี number/title สำหรับ format=text" });
    }

    const c = {
      id: chapters.length ? Math.max(...chapters.map(x => x.id)) + 1 : 1,
      seriesId: sid,
      number: Number(number),
      title,
      format: "text",
      content:
        Array.isArray(content) && content.length > 0
          ? content
          : generateUniqueNovelContent({
              seriesTitle: s.title,
              author: s.author,
              chapterNumber: Number(number)
            })
    };
    chapters.push(c);

    // อัปเดตเวลา series
    const sIdx = series.findIndex(x => x.id === sid);
    series[sIdx] = { ...series[sIdx], updatedAt: new Date().toISOString() };

    return res.json(c);

  } else {
    return res.status(400).json({ message: "format ต้องเป็น images หรือ text" });
  }
});

// \u2b50 NEW: Rescan chapter pages from /public/pages to refresh pages[] dynamically
app.post("/api/chapters/:id/rescan", authRequired, adminRequired, (req, res) => {
  const cid = Number(req.params.id);
  const chapIdx = chapters.findIndex(x => x.id === cid);
  if (chapIdx === -1) return res.status(404).json({ message: "Chapter not found" });

  const chap = chapters[chapIdx];
  if (chap.format !== "images") {
    return res.status(400).json({ message: "Rescan ใช้ได้เฉพาะตอนมังงะ (format=images)" });
  }

  const s = series.find(x => x.id === chap.seriesId);
  if (!s) return res.status(404).json({ message: "Series not found" });

  const slug = slugify(s.title);
  const newPages = detectMangaPages(slug, chap.number);
  chap.pages = newPages;

  // อัปเดตเวลา series
  const sIdx = series.findIndex(x => x.id === chap.seriesId);
  series[sIdx] = { ...series[sIdx], updatedAt: new Date().toISOString() };

  chapters[chapIdx] = chap;

  return res.json({
    id: chap.id,
    seriesId: chap.seriesId,
    number: chap.number,
    pageCount: chap.pages.length,
    pages: chap.pages
  });
});

// ===== Update novel chapters (edit text content) =====
// แทนที่ทั้งตอน (title/number/content ทั้งตอน) — เฉพาะ format=text
app.put("/api/series/:sid/chapters/:cid", authRequired, adminRequired, (req, res) => {
  const sid = Number(req.params.sid);
  const cid = Number(req.params.cid);
  const s = series.find(x => x.id === sid);
  if (!s) return res.status(404).json({ message: "Series not found" });

  const cIdx = chapters.findIndex(x => x.id === cid);
  if (cIdx === -1) return res.status(404).json({ message: "Chapter not found" });

  const chap = chapters[cIdx];
  if (chap.seriesId !== sid) return res.status(400).json({ message: "Chapter does not belong to this series" });
  if (chap.format !== "text") return res.status(400).json({ message: "แก้ได้เฉพาะตอนนิยาย (format=text) เท่านั้น" });

  const { title, number, content } = req.body;

  // ตรวจสอบ content ถ้าส่งมา
  if (typeof content !== "undefined") {
    if (!Array.isArray(content) || content.length === 0 || !content.every(p => typeof p === "string")) {
      return res.status(400).json({ message: "content ต้องเป็น array ของ string และมีอย่างน้อย 1 ย่อหน้า" });
    }
    chap.content = content;
  }

  if (typeof title === "string" && title.trim()) chap.title = title.trim();
  if (typeof number !== "undefined") {
    const newNum = Number(number);
    if (!Number.isInteger(newNum) || newNum <= 0) {
      return res.status(400).json({ message: "number ต้องเป็นจำนวนเต็มบวก" });
    }
    chap.number = newNum;
  }

  // อัปเดตเวลา series
  const sIdx = series.findIndex(x => x.id === sid);
  series[sIdx] = { ...series[sIdx], updatedAt: new Date().toISOString() };

  chapters[cIdx] = chap;
  return res.json(chap);
});

// แก้เฉพาะย่อหน้าแบบละเอียดด้วย ops (set/insert/delete/append)
app.patch("/api/series/:sid/chapters/:cid", authRequired, adminRequired, (req, res) => {
  const sid = Number(req.params.sid);
  const cid = Number(req.params.cid);
  const s = series.find(x => x.id === sid);
  if (!s) return res.status(404).json({ message: "Series not found" });

  const cIdx = chapters.findIndex(x => x.id === cid);
  if (cIdx === -1) return res.status(404).json({ message: "Chapter not found" });

  const chap = chapters[cIdx];
  if (chap.seriesId !== sid) return res.status(400).json({ message: "Chapter does not belong to this series" });
  if (chap.format !== "text") return res.status(400).json({ message: "แก้ได้เฉพาะตอนนิยาย (format=text) เท่านั้น" });

  const { ops, title, number } = req.body;

  if (Array.isArray(ops) && ops.length > 0) {
    for (const op of ops) {
      const kind = op?.op;
      if (!["set", "insert", "delete", "append"].includes(kind)) {
        return res.status(400).json({ message: `op ไม่ถูกต้อง: ${kind}` });
      }
      if (kind === "set") {
        const idx = Number(op.index);
        if (!Number.isInteger(idx) || idx < 0 || idx >= chap.content.length) {
          return res.status(400).json({ message: `index set ไม่ถูกต้อง: ${op.index}` });
        }
        if (typeof op.text !== "string" || !op.text.trim()) {
          return res.status(400).json({ message: "text ของ set ต้องเป็น string ไม่ว่าง" });
        }
        chap.content[idx] = op.text;
      } else if (kind === "insert") {
        const idx = Number(op.index);
        if (!Number.isInteger(idx) || idx < 0 || idx > chap.content.length) {
          return res.status(400).json({ message: `index insert ไม่ถูกต้อง: ${op.index}` });
        }
        if (typeof op.text !== "string" || !op.text.trim()) {
          return res.status(400).json({ message: "text ของ insert ต้องเป็น string ไม่ว่าง" });
        }
        chap.content.splice(idx, 0, op.text);
      } else if (kind === "delete") {
        const idx = Number(op.index);
        if (!Number.isInteger(idx) || idx < 0 || idx >= chap.content.length) {
          return res.status(400).json({ message: `index delete ไม่ถูกต้อง: ${op.index}` });
        }
        chap.content.splice(idx, 1);
      } else if (kind === "append") {
        if (typeof op.text !== "string" || !op.text.trim()) {
          return res.status(400).json({ message: "text ของ append ต้องเป็น string ไม่ว่าง" });
        }
        chap.content.push(op.text);
      }
    }
    if (chap.content.length === 0) {
      return res.status(400).json({ message: "content ของตอนต้องเหลืออย่างน้อย 1 ย่อหน้า" });
    }
  }

  if (typeof title === "string" && title.trim()) chap.title = title.trim();
  if (typeof number !== "undefined") {
    const newNum = Number(number);
    if (!Number.isInteger(newNum) || newNum <= 0) {
      return res.status(400).json({ message: "number ต้องเป็นจำนวนเต็มบวก" });
    }
    chap.number = newNum;
  }

  // อัปเดตเวลา series
  const sIdx = series.findIndex(x => x.id === sid);
  series[sIdx] = { ...series[sIdx], updatedAt: new Date().toISOString() };

  chapters[cIdx] = chap;
  return res.json(chap);
});

// ===== Server start =====
const PORT = process.env.PORT || 4000;
app.listen(PORT, () => console.log(`Backend running on ${BASE_URL}`));
