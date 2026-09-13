import { chromium } from "playwright";
import http from "node:http";
import fs from "node:fs";
import path from "node:path";

const ROOT = new URL("../out", import.meta.url).pathname;
const PORT = 4321;
const BASE = `http://127.0.0.1:${PORT}/nevo`;

// out/ ni /nevo ostida beradigan kichik server
const TYPES = { ".html": "text/html", ".js": "text/javascript", ".css": "text/css",
  ".json": "application/json", ".webp": "image/webp", ".png": "image/png",
  ".woff2": "font/woff2", ".xml": "application/xml", ".txt": "text/plain", ".svg": "image/svg+xml" };

const server = http.createServer((req, res) => {
  let url = decodeURIComponent(req.url.split("?")[0]);
  if (!url.startsWith("/nevo")) { res.writeHead(404); return res.end("no"); }
  let rel = url.slice("/nevo".length) || "/";
  let file = path.join(ROOT, rel);
  if (fs.existsSync(file) && fs.statSync(file).isDirectory()) file = path.join(file, "index.html");
  if (!fs.existsSync(file)) file = path.join(ROOT, "404.html");
  if (!fs.existsSync(file)) { res.writeHead(404); return res.end("no"); }
  res.writeHead(200, { "Content-Type": TYPES[path.extname(file)] || "application/octet-stream" });
  fs.createReadStream(file).pipe(res);
});
await new Promise((r) => server.listen(PORT, r));

const results = [];
const ok = (n, m = "") => results.push(["OK  ", n, m]);
const bad = (n, m = "") => results.push(["XATO", n, m]);

const browser = await chromium.launch({ executablePath: "/opt/pw-browsers/chromium-1194/chrome-linux/chrome" });

// ---------- 1) 7 ta ekran o'lchami ----------
const WIDTHS = [320, 360, 375, 390, 430, 768, 1024, 1440];
const PAGES = ["/", "/catalog/", "/product/ng-1000/", "/savat/", "/tanlash/",
               "/katta-buyurtma/", "/bolim/truba-va-fitinglar/", "/aloqa/"];

for (const w of WIDTHS) {
  const ctx = await browser.newContext({ viewport: { width: w, height: 900 } });
  for (const p of PAGES) {
    const page = await ctx.newPage();
    const errors = [];
    page.on("console", (m) => { if (m.type() === "error") errors.push(m.text()); });
    page.on("pageerror", (e) => errors.push(String(e)));
    await page.goto(BASE + p, { waitUntil: "networkidle" });

    const overflow = await page.evaluate(() =>
      document.documentElement.scrollWidth - document.documentElement.clientWidth);
    if (overflow > 1) bad(`overflow ${w}px ${p}`, `${overflow}px`);

    const small = await page.evaluate(() => {
      const out = [];
      for (const el of document.querySelectorAll("a,button,input,select,textarea,[role=button]")) {
        const r = el.getBoundingClientRect();
        if (r.width === 0 || r.height === 0) continue;
        const cs = getComputedStyle(el);
        if (cs.visibility === "hidden" || cs.display === "none") continue;
        if (r.height < 40) out.push((el.innerText || el.getAttribute("aria-label") || el.tagName).trim().slice(0, 30) + ` h=${Math.round(r.height)}`);
      }
      return out;
    });
    if (small.length) bad(`tap-target ${w}px ${p}`, small.slice(0, 3).join(" | "));

    if (errors.length) bad(`konsol ${w}px ${p}`, errors[0].slice(0, 120));
    await page.close();
  }
  await ctx.close();
}
if (!results.some((r) => r[0] === "XATO")) ok("8 ta ekran o'lchami × 8 sahifa", "overflow/konsol/tap-target toza");

// ---------- 2) Funksional oqimlar ----------
const ctx = await browser.newContext({ viewport: { width: 390, height: 844 } });
const page = await ctx.newPage();
const consoleErrors = [];
page.on("console", (m) => { if (m.type() === "error") consoleErrors.push(m.text()); });
page.on("pageerror", (e) => consoleErrors.push(String(e)));

// TEST 1: qidiruv
await page.goto(`${BASE}/catalog/`, { waitUntil: "networkidle" });
await page.fill('input[placeholder="Katalogdan qidirish..."]', "110 lik truba");
await page.waitForTimeout(500);
let count = await page.locator("article").count();
count > 0 ? ok("TEST 1 qidiruv '110 lik truba'", `${count} ta natija`) : bad("TEST 1 qidiruv", "0 natija");

// TEST 2: kod bo'yicha qidiruv
await page.fill('input[placeholder="Katalogdan qidirish..."]', "NG-TF-1001");
await page.waitForTimeout(500);
count = await page.locator("article").count();
count === 1 ? ok("TEST 2 kod bo'yicha qidiruv", "aniq 1 ta natija") : bad("TEST 2 kod qidiruv", `${count} ta natija`);

// TEST 3: takliflar
await page.fill('input[placeholder="Katalogdan qidirish..."]', "trub");
await page.waitForTimeout(400);
const sug = await page.locator('[role="option"]').count();
sug > 0 ? ok("TEST 3 qidiruv takliflari", `${sug} ta taklif`) : bad("TEST 3 takliflar", "chiqmadi");
await page.keyboard.press("Escape");

// TEST 4: bo'sh natija
await page.fill('input[placeholder="Katalogdan qidirish..."]', "zzzqwerty");
await page.waitForTimeout(500);
const empty = await page.getByText("Mahsulot topilmadi").count();
empty > 0 ? ok("TEST 4 bo'sh natija holati", "to'g'ri xabar") : bad("TEST 4 bo'sh natija", "xabar yo'q");

// TEST 5: saralash narx tartibi
await page.fill('input[placeholder="Katalogdan qidirish..."]', "");
await page.waitForTimeout(300);
await page.getByRole("button", { name: /Saralash/ }).click();
await page.getByText("Narxi: arzondan qimmatga").click();
await page.waitForTimeout(600);
const prices = await page.evaluate(() =>
  [...document.querySelectorAll("article")].slice(0, 10).map((a) => {
    const m = a.innerText.match(/([\d ]+)\s*so'm/);
    return m ? Number(m[1].replace(/\s/g, "")) : null;
  }).filter(Boolean));
const sorted = prices.every((v, i) => i === 0 || prices[i - 1] <= v);
sorted ? ok("TEST 5 saralash (arzondan)", prices.slice(0, 3).join(" < ")) : bad("TEST 5 saralash", prices.join(","));

// TEST 6: filtr
await page.getByRole("button", { name: /^Filtr/ }).click();
await page.waitForTimeout(300);
await page.getByRole("button", { name: "Isitish tizimi", exact: true }).click();
await page.waitForTimeout(200);
const showBtn = page.getByRole("button", { name: /^Ko'rsatish \(/ });
const btnText = await showBtn.innerText();
await showBtn.click();
await page.waitForTimeout(600);
count = await page.locator("article").count();
count > 0 ? ok("TEST 6 filtr (Isitish tizimi)", `${btnText.trim()} -> ${count} ta ko'rindi`) : bad("TEST 6 filtr", "natija yo'q");

// TEST 7: savatga qo'shish
await page.goto(`${BASE}/product/ng-1000/`, { waitUntil: "networkidle" });
await page.getByRole("button", { name: /Savatga/ }).first().click();
await page.waitForTimeout(400);
const badge = await page.locator('a[href*="/savat"] span').first().innerText().catch(() => "");
badge.trim() === "1" ? ok("TEST 7 savatga qo'shish", "belgi: 1") : bad("TEST 7 savat belgisi", `"${badge}"`);

// TEST 8: savat -> buyurtma
await page.goto(`${BASE}/savat/`, { waitUntil: "networkidle" });
const inCart = await page.locator("li").filter({ hasText: "PP-R" }).count();
inCart > 0 ? ok("TEST 8 savat saqlandi", "mahsulot joyida") : bad("TEST 8 savat", "bo'sh");
await page.getByRole("button", { name: /Buyurtmani rasmiylashtirish/ }).click();
await page.waitForTimeout(400);

// TEST 9: qishloq manzili, GPS'siz
await page.fill('input[aria-label="Telefon raqamingiz"]', "+998901234567");
await page.fill('input[aria-label="Tuman"]', "Denov");
await page.fill('input[aria-label="Qishloq yoki shahar"]', "Xurjun qishlog'i");
await page.fill('input[aria-label="Mo\'ljal"]', "Maktab yonidagi oq darvoza");
await page.waitForTimeout(500);
const msg = await page.locator("text=Assalomu alaykum").first().innerText().catch(() => "");
const hasAll = msg.includes("Denov") && msg.includes("NG-") && msg.includes("Maktab");
hasAll ? ok("TEST 9 qishloq manzili (GPS'siz)", "so'rov matni to'liq") : bad("TEST 9 manzil", msg.slice(0, 80));

// TEST 10: to'ldirilmaganda yuborish bloklanadi
await page.goto(`${BASE}/savat/`, { waitUntil: "networkidle" });
await page.getByRole("button", { name: /Buyurtmani rasmiylashtirish/ }).click();
await page.waitForTimeout(300);
const blocked = await page.locator(".pointer-events-none").count();
blocked > 0 ? ok("TEST 10 bo'sh forma bloklangan", "yuborish o'chiq") : bad("TEST 10 validatsiya", "bloklanmagan");

// TEST 11: mahsulot topuvchi
await page.goto(`${BASE}/tanlash/`, { waitUntil: "networkidle" });
await page.getByRole("button", { name: "Isitish tizimi" }).click();
await page.waitForTimeout(300);
for (let i = 0; i < 4; i++) {
  await page.getByRole("button", { name: /O'tkazib yuborish|Keyingi/ }).click();
  await page.waitForTimeout(250);
}
const picks = await page.getByText("Sizga mos").count();
picks > 0 ? ok("TEST 11 mahsulot topuvchi", "3 variant chiqdi") : bad("TEST 11 topuvchi", "natija yo'q");

// TEST 12: B2B
await page.goto(`${BASE}/katta-buyurtma/`, { waitUntil: "networkidle" });
await page.fill('textarea[aria-label="Kerakli mahsulotlar ro\'yxati"]', "Truba d75 — 120 metr\nBurchak 90 — 40 dona");
await page.fill('input[aria-label="Telefon raqamingiz"]', "+998901234567");
await page.waitForTimeout(400);
const b2b = await page.locator("text=Katta buyurtma so'rovi").count();
b2b > 0 ? ok("TEST 12 B2B so'rovi", "matn yig'ildi") : bad("TEST 12 B2B", "matn yo'q");

// TEST 13: JS'siz sahifa
const noJs = await browser.newContext({ javaScriptEnabled: false, viewport: { width: 390, height: 844 } });
const p2 = await noJs.newPage();
await p2.goto(`${BASE}/catalog/`, { waitUntil: "domcontentloaded" });
const txt = await p2.locator("body").innerText();
txt.includes("so'm") ? ok("TEST 13 JS'siz katalog", "narxlar HTML ichida") : bad("TEST 13 JS'siz", "narx yo'q");
await noJs.close();

if (consoleErrors.length) bad("konsol xatolari (oqimlar)", consoleErrors[0].slice(0, 140));
else ok("konsol (barcha oqimlar)", "xato yo'q");

await browser.close();
server.close();

console.log("\n================ QA NATIJASI ================");
for (const [s, n, m] of results) console.log(`${s}  ${n}${m ? "  — " + m : ""}`);
const fails = results.filter((r) => r[0] === "XATO").length;
console.log(`\n${results.length - fails} ta o'tdi, ${fails} ta xato`);
process.exit(fails ? 1 : 0);
