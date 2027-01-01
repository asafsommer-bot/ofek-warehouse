// מושך את המוצרים שפורסמו מ-Airtable, מוריד תמונות, ובונה את קבצי הנתונים של האתר.
// רץ אוטומטית ב-GitHub Actions. דורש משתנה סביבה AIRTABLE_TOKEN (קריאה בלבד).
import { mkdir, writeFile, rm, readFile } from "node:fs/promises";
import { join } from "node:path";
import { readdir } from "node:fs/promises";
import { renderProductPage, pageFile, catalogHtml } from "./product-page.mjs";

const BASE = "appmt0x77NKMTiqbX";
const TABLE = "tblEVIOdaDgSgOmtI";
const SITE_DIR = "site";
const SITE_URL = (process.env.SITE_URL || "").replace(/\/$/, "");
const TOKEN = process.env.AIRTABLE_TOKEN;
if (!TOKEN) { console.warn("AIRTABLE_TOKEN not set yet – publishing the site with the existing product file."); process.exit(0); }

// רק השדות הציבוריים נמשכים – שדות פנימיים (כמות, מיקום, הערות) לא יוצאים מ-Airtable.
const F = {
  name: "שם המוצר", status: "סטטוס", images: "הצילומים שלנו", makerImages: "תמונות יצרן",
  imageUse: "מה לעשות עם התמונה", brand: "יצרן", category: "קטגוריה",
  priceType: "סוג מחיר", listPrice: "מחיר מחירון", price: "מחיר", condition: "מצב",
  warranty: "אחריות", partNumber: 'מק"ט יצרן', nameEn: "שם באנגלית", description: "תיאור קצר",
  fits: "מתאים לדגמים", makerUrl: "קישור לעמוד היצרן", group: "דף משותף לגדלים", size: "גודל", specs: "נתונים טכניים", promo: "הודעת מבצע", qty: "כמות במלאי", featured: "מומלץ בדף הבית", id: "מספר פריט", added: "תאריך הוספה", backorder: "אזל – ניתן להזמין"
};

async function fetchAll() {
  const out = [];
  let offset;
  do {
    const u = new URL(`https://api.airtable.com/v0/${BASE}/${TABLE}`);
    u.searchParams.set("filterByFormula", `{${F.status}}='פורסם'`);
    u.searchParams.set("pageSize", "100");
    Object.values(F).forEach(f => u.searchParams.append("fields[]", f));
    if (offset) u.searchParams.set("offset", offset);
    const r = await fetch(u, { headers: { Authorization: `Bearer ${TOKEN}` } });
    if (!r.ok) throw new Error(`Airtable ${r.status}: ${await r.text()}`);
    const j = await r.json();
    out.push(...j.records);
    offset = j.offset;
  } while (offset);
  return out;
}

function extFor(type) {
  return { "image/png": "png", "image/webp": "webp", "image/gif": "gif" }[type] || "jpg";
}

async function download(url, path) {
  const r = await fetch(url);
  if (!r.ok) throw new Error(`image ${r.status}`);
  await writeFile(path, Buffer.from(await r.arrayBuffer()));
}

const esc = s => String(s ?? "").replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));

// פריטים עם אותו "דף משותף לגדלים" מתאחדים לדף אחד עם תפריט בחירת גודל. נשאר גודל אחד – דף רגיל.
function groupSizes(items) {
  const groups = new Map();
  for (const p of items) if (p.group && p.size) groups.set(p.group, [...(groups.get(p.group) || []), p]);
  const out = [];
  for (const p of items) {
    const g = p.size ? groups.get(p.group) : null;
    if (!g || g.length < 2) { out.push(p); continue; }
    if (g[0] !== p) continue; // הקבוצה כבר נוספה
    const variants = [...g].sort((a, b) => a.size.localeCompare(b.size, "he", { numeric: true }));
    const priced = variants.filter(v => v.price != null && v.priceType !== "מחיר לפי פנייה").sort((a, b) => a.price - b.price);
    const cheapest = priced[0] || variants[0];
    out.push({
      ...variants[0], name: p.group, priceType: cheapest.priceType, price: cheapest.price, listPrice: cheapest.listPrice,
      fromPrice: priced.length > 0 && (priced.length < variants.length || priced.at(-1).price > cheapest.price),
      condition: variants.every(v => v.condition === variants[0].condition) ? variants[0].condition : "",
      featured: variants.some(v => v.featured), added: variants.map(v => v.added).sort().at(-1), variants
    });
  }
  return out;
}

async function main() {
  const records = await fetchAll();
  const imgDir = join(SITE_DIR, "images");
  const pDir = join(SITE_DIR, "p");
  await rm(imgDir, { recursive: true, force: true });
  await rm(pDir, { recursive: true, force: true });
  await mkdir(imgDir, { recursive: true });
  await mkdir(pDir, { recursive: true });

  const items = [];
  for (const rec of records) {
    const f = rec.fields;
    if (!f[F.name] || f[F.id] == null) continue;
    if (!f[F.backorder] && typeof f[F.qty] === "number" && f[F.qty] <= 0) continue; // כמות 0 = לא מוצג, אלא אם סומן "אזל – ניתן להזמין"
    const images = [];
    // תמונות יצרן תמיד ראשונות. הצילומים שלנו – אחריהן, אלא אם סומנו "לזיהוי בלבד" או "בלי תמונה".
    const use = f[F.imageUse] || "";
    const ownHidden = use.startsWith("תמונות לזיהוי בלבד") || use === "בלי תמונה";
    const all = use === "בלי תמונה" ? [] : [...(f[F.makerImages] || []), ...(ownHidden ? [] : (f[F.images] || []))];
    for (const [i, a] of all.entries()) {
      const src = a.thumbnails?.large?.url || a.url;
      const file = `${f[F.id]}-${i + 1}.${extFor(a.type)}`;
      try { await download(src, join(imgDir, file)); images.push(`images/${file}`); }
      catch (e) { console.warn(`Image failed for item ${f[F.id]}: ${e.message}`); }
    }
    items.push({
      id: f[F.id], name: f[F.name], nameEn: f[F.nameEn] || "", brand: f[F.brand] || "כללי",
      // בלי סוג מחיר: אם יש מחיר – "מחיר רגיל" (מחיר אחד, בלי הנחה), אחרת "מחיר לפי פנייה"
      category: f[F.category] || "שונות", priceType: f[F.priceType] || (f[F.price] != null ? "מחיר רגיל" : "מחיר לפי פנייה"),
      listPrice: f[F.listPrice] ?? null, price: f[F.price] ?? null, condition: f[F.condition] || "",
      warranty: f[F.warranty] || "", partNumber: f[F.partNumber] || "", description: f[F.description] || "",
      fits: f[F.fits] || "", makerUrl: f[F.makerUrl] || "", group: (f[F.group] || "").trim(), size: (f[F.size] || "").trim(), specs: f[F.specs] || "", promo: (f[F.promo] || "").trim(), images, backorder: !!f[F.backorder], featured: !!f[F.featured], added: (f[F.added] || "").slice(0, 10)
    });
  }

  const products = groupSizes(items);

  // PAGES = יש דף סטטי לכל פריט (item-<id>.html). בתצוגה מקומית בלי בנייה הקישורים נשארים product.html?id=
  await writeFile(join(SITE_DIR, "data", "products.js"),
    "// קובץ זה נוצר אוטומטית מתוך Airtable – לא לערוך ידנית.\nwindow.PAGES = true;\nwindow.PRODUCTS = " + JSON.stringify(products) + ";\n");

  // דף SEO לכל פריט – בכל בנייה, לכל פריט שפורסם (גם לכל דגם בדף משותף; ה-canonical מצביע על הדף הראשי)
  for (const old of await readdir(SITE_DIR)) if (/^item-\d+\.html$/.test(old)) await rm(join(SITE_DIR, old));
  const template = await readFile(join(SITE_DIR, "product.html"), "utf8");
  const base = SITE_URL || ".";
  for (const g of products) {
    for (const p of g.variants || [g]) {
      await writeFile(join(SITE_DIR, pageFile(p.id)), renderProductPage(template, g, p, base));
      // קישורי שיתוף ישנים (p/<id>.html) – מפנים לדף החדש
      const target = `../${pageFile(p.id)}`;
      await writeFile(join(pDir, `${p.id}.html`), `<!doctype html><html lang="he" dir="rtl"><head><meta charset="utf-8">
<title>${esc(g.name)} | המחסן של אופק יאכטות</title><meta name="robots" content="noindex">
<meta http-equiv="refresh" content="0; url=${target}"><link rel="canonical" href="${esc(base + "/" + pageFile(g.id))}"></head>
<body><a href="${target}">${esc(g.name)}</a></body></html>`);
    }
  }

  // קישורים לכל הפריטים בתוך ה-HTML של דף הבית
  const homeFile = join(SITE_DIR, "index.html");
  const home = await readFile(homeFile, "utf8");
  await writeFile(homeFile, home.replace('<div class="grid" id="grid"></div>', () => `<div class="grid" id="grid">${catalogHtml(products)}</div>`));

  // מפת אתר ו-robots לגוגל – רק הדפים הראשיים (לא דגמים כפולים ולא עמודים משפטיים)
  if (SITE_URL) {
    const today = new Date().toISOString().slice(0, 10);
    const urls = [["", today], ["contact.html", ""], ...products.map(p => [pageFile(p.id), p.added])];
    await writeFile(join(SITE_DIR, "sitemap.xml"),
      `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n` +
      urls.map(([u, d]) => `<url><loc>${esc(SITE_URL + "/" + u)}</loc>${d ? `<lastmod>${d}</lastmod>` : ""}</url>`).join("\n") + "\n</urlset>\n");
    await writeFile(join(SITE_DIR, "robots.txt"),
      `User-agent: *\nAllow: /\n\nSitemap: ${SITE_URL}/sitemap.xml\n`);
  }
  console.log(`Built ${products.length} products.`);
}

main().catch(e => { console.error(e); process.exit(1); });
