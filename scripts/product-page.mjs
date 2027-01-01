// בונה דף HTML סטטי לכל פריט – כדי שגוגל (ופייסבוק/וואטסאפ) יראו את כל התוכן בלי JavaScript.
// בלי ייבוא של Node – כך אפשר לבדוק את הקובץ גם בדפדפן.
// הדף מבוסס על site/product.html: אותה כותרת, סגנון וסקריפטים. app.js מצייר מעליו את הגרסה האינטראקטיבית.

export const SITE_NAME = "המחסן של אופק יאכטות";

export const esc = s => String(s ?? "").replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
const money = n => "₪" + Number(n).toLocaleString("he-IL");

export const pageFile = id => `item-${id}.html`;

const hasPrice = p => p.price != null && p.priceType !== "מחיר לפי פנייה";
const isUsed = p => /משומש|פורק/.test(p.condition || "");
const brandOf = p => (p.brand && p.brand !== "כללי" ? p.brand : "");

function clip(s, n) {
  s = String(s || "").replace(/\s+/g, " ").trim();
  return s.length <= n ? s : s.slice(0, n - 1).replace(/\s+\S*$/, "") + "…";
}

export function pageTitle(g, p) {
  const extra = [];
  if (p.partNumber && !g.name.includes(p.partNumber)) extra.push(p.partNumber);
  const b = brandOf(p);
  if (b && !g.name.toLowerCase().includes(b.toLowerCase().split(" ")[0])) extra.unshift(b);
  return `${g.name}${extra.length ? " | " + extra.join(" ") : ""} | ${SITE_NAME}`;
}

export function metaDescription(g, p) {
  const price = hasPrice(g) ? `${g.fromPrice ? "החל מ־" : ""}${money(g.price)} כולל מע"מ. ` : "";
  // השורה הראשונה של התיאור (בדרך כלל המשפט שמסביר מה המוצר), ואם אין תיאור – שם, שם באנגלית ויצרן
  const first = String(p.description || "").split(/\r?\n/).find(l => l.trim()) || "";
  const base = first || [g.name, p.nameEn, brandOf(p)].filter(Boolean).join(" · ");
  return clip(`${clip(base, 115)} ${price}מחפשים משהו ולא מצאתם? דברו איתנו!`, 160);
}

function specRows(text) {
  return String(text || "").split(/\r?\n/).map(l => {
    const i = l.indexOf(":");
    return i > 0 ? [l.slice(0, i).trim(), l.slice(i + 1).trim()] : ["", ""];
  });
}

function offer(v, url) {
  if (!hasPrice(v)) return null;
  return {
    "@type": "Offer", url, price: v.price, priceCurrency: "ILS",
    availability: v.backorder ? "https://schema.org/BackOrder" : "https://schema.org/InStock",
    itemCondition: isUsed(v) ? "https://schema.org/UsedCondition" : "https://schema.org/NewCondition",
    seller: { "@type": "Organization", name: "אופק יאכטות" },
    ...(v.size ? { name: v.size } : {})
  };
}

// נתונים מובנים לגוגל: מוצר (שם, מק"ט, יצרן, תמונות, מחיר וזמינות) + פירורי לחם
export function jsonLd(g, p, siteUrl) {
  const url = `${siteUrl}/${pageFile(g.id)}`;
  const variants = g.variants || [g];
  const offers = variants.map(v => offer(v, `${siteUrl}/${pageFile(v.id)}`)).filter(Boolean);
  const product = {
    "@context": "https://schema.org", "@type": "Product",
    name: g.name, url,
    ...(p.description ? { description: p.description } : {}),
    ...(p.images?.length ? { image: p.images.map(i => `${siteUrl}/${i}`) } : {}),
    ...(p.partNumber ? { sku: p.partNumber, mpn: p.partNumber } : { sku: String(p.id) }),
    ...(brandOf(p) ? { brand: { "@type": "Brand", name: brandOf(p) } } : {}),
    ...(p.category ? { category: p.category } : {}),
    ...(p.nameEn ? { alternateName: p.nameEn } : {}),
    ...(offers.length ? { offers: offers.length === 1 ? offers[0] : offers } : {})
  };
  const crumbs = {
    "@context": "https://schema.org", "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "כל הפריטים", item: `${siteUrl}/` },
      ...(p.category ? [{ "@type": "ListItem", position: 2, name: p.category, item: `${siteUrl}/?cat=${encodeURIComponent(p.category)}` }] : []),
      { "@type": "ListItem", position: p.category ? 3 : 2, name: g.name, item: url }
    ]
  };
  const j = o => JSON.stringify(o).replace(/</g, "\\u003c");
  return `<script type="application/ld+json">${j(product)}</script>\n<script type="application/ld+json">${j(crumbs)}</script>`;
}

// תוכן הדף ב-HTML פשוט. app.js מחליף אותו בתצוגה המלאה (גלריה, תפריט דגמים, כפתורים).
function staticBody(g, p) {
  const rows = [
    ["יצרן", brandOf(p)], ['מק"ט יצרן', p.partNumber], ["קטגוריה", p.category], ["מצב", p.condition],
    ["אחריות", p.warranty], ["מתאים לדגמים", p.fits], ...specRows(p.specs), ["מספר פריט", p.id]
  ].filter(r => r[1]);
  const price = hasPrice(p)
    ? `<p class="price">${money(p.price)}</p>${p.priceType !== "מחיר רגיל" && p.listPrice > p.price ? `<p class="price-list">מחיר מחירון: ${money(p.listPrice)}</p>` : ""}<p class="vat">המחיר כולל מע"מ</p>`
    : `<p class="on-request">מחיר לפי פנייה</p>`;
  const sizes = g.variants ? `<ul>${g.variants.map(v => `<li><a href="${pageFile(v.id)}">${esc(v.size)}${hasPrice(v) ? " – " + money(v.price) : ""}</a></li>`).join("")}</ul>` : "";
  return `<nav class="crumbs" aria-label="מיקום באתר"><a href="index.html">כל הפריטים</a>${p.category ? ` › <a href="index.html?cat=${encodeURIComponent(p.category)}">${esc(p.category)}</a>` : ""} › <span>${esc(g.name)}</span></nav>
<div class="product"><div class="gallery"><div class="main"><img src="${esc(p.images?.[0] || "assets/placeholder.svg")}" alt="${esc(g.name)}"></div></div>
<div><h1>${esc(g.name)}</h1>${p.nameEn ? `<p class="en" lang="en">${esc(p.nameEn)}</p>` : ""}${p.description ? `<p class="desc">${esc(p.description)}</p>` : ""}
${sizes}<div class="price-box">${price}</div>
<table class="specs"><tbody>${rows.map(r => `<tr><th scope="row">${esc(r[0])}</th><td>${esc(r[1])}</td></tr>`).join("")}</tbody></table>
<p class="note">איסוף עצמי ממרינה הרצליה, בתיאום מראש. אין משלוחים.</p></div></div>`;
}

// כל הפריטים כקישורים רגילים בדף הבית – כדי שגוגל יגיע לכל פריט גם בלי JavaScript. app.js מחליף אותם בתצוגה המלאה.
export function catalogHtml(products) {
  return products.map(p => `<article class="card"><div class="img"><img src="${esc(p.images?.[0] || "assets/placeholder.svg")}" alt="${esc(p.name)}" loading="lazy"></div><div class="body"><div class="brand-line">${esc(brandOf(p))}</div><h3><a href="${pageFile(p.id)}">${esc(p.name)}</a></h3>${hasPrice(p) ? `<div class="price-row">${p.fromPrice ? "החל מ־" : ""}${money(p.price)}</div>` : ""}</div></article>`).join("\n");
}

// template = התוכן של site/product.html. g = הפריט בקטלוג, p = הדגם שהדף שלו (או אותו פריט).
export function renderProductPage(template, g, p, siteUrl) {
  const canonical = `${siteUrl}/${pageFile(g.id)}`;
  const title = pageTitle(g, p);
  const desc = metaDescription(g, p);
  const image = p.images?.[0] ? `${siteUrl}/${p.images[0]}` : "";
  const head = `<title>${esc(title)}</title>
<meta name="description" content="${esc(desc)}">
<link rel="canonical" href="${esc(canonical)}">
<meta property="og:type" content="product">
<meta property="og:site_name" content="${SITE_NAME}">
<meta property="og:title" content="${esc(g.name + (hasPrice(g) ? " – " + (g.fromPrice ? "החל מ־" : "") + money(g.price) : ""))}">
<meta property="og:description" content="${esc(desc)}">
<meta property="og:url" content="${esc(canonical)}">
${image ? `<meta property="og:image" content="${esc(image)}">\n` : ""}<meta property="og:locale" content="he_IL">
${jsonLd(g, p, siteUrl)}`;
  return template
    .replace(/<title>[^<]*<\/title>/, head)
    .replace('<body data-page="product">', `<body data-page="product" data-id="${p.id}">`)
    .replace('<div id="product"></div>', `<div id="product">${staticBody(g, p)}</div>`);
}
