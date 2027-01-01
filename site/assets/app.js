(function () {
  "use strict";
  var S = window.SITE || {};
  var P = (window.PRODUCTS || []).slice();
  var page = document.body.getAttribute("data-page");

  /* ---------- עזרים ---------- */
  function esc(s) {
    return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }
  var nf = new Intl.NumberFormat("he-IL");
  function money(n) { return "₪" + nf.format(n); }
  function store(key, val) {
    try { if (val === undefined) return localStorage.getItem(key); localStorage.setItem(key, val); } catch (e) { return null; }
  }
  function waLink(text) { return "https://wa.me/" + S.whatsapp + "?text=" + encodeURIComponent(text); }
  function mailLink(subject, body) {
    return "mailto:" + S.email + "?subject=" + encodeURIComponent(subject) + "&body=" + encodeURIComponent(body);
  }
  var PLACEHOLDER = "assets/placeholder.svg";
  // דף סטטי לכל פריט (נוצר בבנייה). בתצוגה מקומית בלי בנייה – product.html?id=
  function itemUrl(id) { return window.PAGES ? "item-" + id + ".html" : "product.html?id=" + id; }
  function img(p) { return p.images && p.images.length ? p.images[0] : PLACEHOLDER; }

  function priceHtml(p, big) {
    if (p.priceType === "מחיר לפי פנייה" || p.price == null) {
      return '<span class="on-request">מחיר לפי פנייה</span>';
    }
    var h = (p.fromPrice ? '<span class="from">החל מ־</span>' : "") + '<span class="price">' + money(p.price) + "</span>";
    // מחיר מחירון מוצג מחוק בכל פריט שיש לו כזה (גם במציאון), חוץ מ"מחיר רגיל" – שם מוצג רק המחיר.
    if (p.priceType !== "מחיר רגיל" && p.listPrice && p.listPrice > p.price) {
      var pct = Math.round((1 - p.price / p.listPrice) * 100);
      h += '<span class="price-list"><span class="sr-only">במקום </span>' + money(p.listPrice) + "</span>";
      h += '<span class="save">חיסכון של ' + pct + "% ממחיר המחירון</span>";
    }
    if (big) h += '<div class="vat">המחיר כולל מע"מ</div>';
    return h;
  }

  /* ---------- כותרת ותחתית משותפות ---------- */
  var icons = {
    facebook: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M14 8h3V4h-3c-2.8 0-4 1.8-4 4.3V10H7v4h3v8h4v-8h3l1-4h-4V8.6c0-.4.3-.6.7-.6z"/></svg>',
    instagram: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 7.3A4.7 4.7 0 1 0 12 16.7 4.7 4.7 0 0 0 12 7.3zm0 7.7a3 3 0 1 1 0-6 3 3 0 0 1 0 6zm4.9-8.9a1.1 1.1 0 1 1 0 2.2 1.1 1.1 0 0 1 0-2.2zM20 7.4c-.1-1.5-.4-2.8-1.5-3.9S16.1 2.1 14.6 2c-1.5-.1-6-.1-7.5 0-1.5.1-2.8.4-3.9 1.5S2.1 5.9 2 7.4c-.1 1.5-.1 6 0 7.5.1 1.5.4 2.8 1.5 3.9s2.4 1.4 3.9 1.5c1.5.1 6 .1 7.5 0 1.5-.1 2.8-.4 3.9-1.5s1.4-2.4 1.5-3.9c.1-1.5.1-6 0-7.5z"/></svg>',
    youtube: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M23 7.2a3 3 0 0 0-2.1-2.1C19 4.6 12 4.6 12 4.6s-7 0-8.9.5A3 3 0 0 0 1 7.2 31 31 0 0 0 .5 12a31 31 0 0 0 .5 4.8 3 3 0 0 0 2.1 2.1c1.9.5 8.9.5 8.9.5s7 0 8.9-.5a3 3 0 0 0 2.1-2.1 31 31 0 0 0 .5-4.8 31 31 0 0 0-.5-4.8zM9.7 15V9l5.8 3-5.8 3z"/></svg>'
  };
  var socialNames = { facebook: "פייסבוק", instagram: "אינסטגרם", youtube: "יוטיוב" };

  function navLink(href, label, key) {
    return '<a href="' + href + '"' + (page === key ? ' aria-current="page"' : "") + ">" + label + "</a>";
  }

  function renderChrome() {
    var head = document.getElementById("site-header");
    if (head) {
      head.innerHTML =
        '<div class="topbar"><div class="wrap"><span>עדכונים על יאכטות חדשות ויד שניה ומבצעים מיוחדים – ישירות למייל</span>' +
        '<button type="button" data-open-newsletter>להצטרפות לניוזלטר</button></div></div>' +
        '<header class="header"><div class="wrap">' +
        '<a class="brand" href="index.html" aria-label="' + esc(S.name) + ' – דף הבית"><img src="assets/logo.png" alt="" width="176" height="53"><span class="brand-sep" aria-hidden="true"></span><strong>המחסן</strong></a>' +
        '<nav class="nav" aria-label="ניווט ראשי">' +
        navLink("index.html", "כל הפריטים", "catalog") +
        navLink("contact.html", "מחפשים משהו?", "contact") +
        '<a href="' + esc(S.mainSite) + '">לאתר אופק יאכטות</a>' +
        '<a class="wa" href="' + waLink("שלום, הגעתי מהאתר של המחסן של אופק יאכטות") + '" target="_blank" rel="noopener">וואטסאפ</a>' +
        "</nav></div></header>";
    }
    var foot = document.getElementById("site-footer");
    if (foot) {
      var soc = "";
      ["facebook", "instagram", "youtube"].forEach(function (k) {
        if (S.social && S.social[k]) {
          soc += '<a href="' + esc(S.social[k]) + '" target="_blank" rel="noopener" aria-label="אופק יאכטות ב' + socialNames[k] + '">' + icons[k] + "</a>";
        }
      });
      var b = S.business || {};
      foot.innerHTML =
        '<footer class="footer"><div class="wrap">' +
        "<div><h2>" + esc(S.name) + "</h2><p>אופק יאכטות מעבירה את המחסן למקום חדש. פריטים ביחידות בודדות, איסוף עצמי ממרינה הרצליה בתיאום מראש.</p>" +
        '<div class="social">' + soc + "</div></div>" +
        '<div><h2>יצירת קשר</h2><ul>' +
        '<li><a href="' + waLink("שלום, הגעתי מהאתר של המחסן של אופק יאכטות") + '" target="_blank" rel="noopener">וואטסאפ</a></li>' +
        '<li><a href="mailto:' + esc(S.email) + '">' + esc(S.email) + "</a></li>" +
        '<li><a href="contact.html">מחפשים פריט שלא מופיע?</a></li>' +
        '<li><button type="button" class="linkish" data-open-newsletter style="background:none;border:0;padding:0;font:inherit;color:#E7EEF5;text-decoration:underline;cursor:pointer">הרשמה לניוזלטר</button></li>' +
        "</ul></div>" +
        '<div><h2>מידע</h2><ul>' +
        '<li><a href="terms.html">תקנון ותנאי מכירה</a></li>' +
        '<li><a href="privacy.html">מדיניות פרטיות</a></li>' +
        '<li><a href="accessibility.html">הצהרת נגישות</a></li>' +
        '<li><button type="button" data-cookie-settings style="background:none;border:0;padding:0;font:inherit;color:#E7EEF5;text-decoration:underline;cursor:pointer">הגדרות עוגיות</button></li>' +
        "</ul></div></div>" +
        '<div class="legal">© ' + new Date().getFullYear() + " " + esc(b.legalName) + " · עוסק מורשה " + esc(b.vatId) + " · " + esc(b.address) + "</div></footer>";
    }
  }

  /* ---------- ניוזלטר ---------- */
  function setupNewsletter() {
    var back = document.createElement("div");
    back.className = "modal-back";
    back.innerHTML =
      '<div class="modal" role="dialog" aria-modal="true" aria-labelledby="nl-title">' +
      '<button type="button" class="close" aria-label="סגירה">×</button>' +
      '<h2 id="nl-title">הניוזלטר של אופק יאכטות</h2>' +
      "<p>יאכטות חדשות, אירועים ופריטים שמגיעים למחסן – אחת לכמה זמן, בלי הצפות.</p>" +
      (S.newsletterUrl
        ? (S.newsletterEmbed !== false
            ? '<div class="nl-frame"><iframe data-src="' + esc(S.newsletterUrl) + '" title="טופס הרשמה לניוזלטר" loading="lazy"></iframe></div>' +
              '<p class="small">הטופס לא נטען? <a href="' + esc(S.newsletterUrl) + '" target="_blank" rel="noopener">להרשמה בחלון חדש</a></p>'
            : '<a class="btn btn-navy" href="' + esc(S.newsletterUrl) + '" target="_blank" rel="noopener">להרשמה</a>')
        :'<a class="btn btn-navy" href="' + mailLink("הרשמה לניוזלטר", "אשמח להצטרף לניוזלטר של אופק יאכטות.\nשם:\n") + '">להרשמה במייל</a>') +
      '<p class="small">ההרשמה מהווה הסכמה לקבלת דיוור שיווקי. אפשר להסיר את עצמכם בכל עת. <a href="privacy.html">מדיניות פרטיות</a></p>' +
      "</div>";
    document.body.appendChild(back);
    var lastFocus = null;
    function open() {
      lastFocus = document.activeElement;
      var fr = back.querySelector("iframe[data-src]");
      if (fr && !fr.src) fr.src = fr.getAttribute("data-src"); // טוען את טופס ActiveTrail רק כשפותחים את החלון
      back.classList.add("open");
      back.querySelector(".close").focus();
      store("nl_seen", "1");
    }
    function close() {
      back.classList.remove("open");
      if (lastFocus) lastFocus.focus();
    }
    back.querySelector(".close").addEventListener("click", close);
    back.addEventListener("click", function (e) { if (e.target === back) close(); });
    document.addEventListener("keydown", function (e) { if (e.key === "Escape" && back.classList.contains("open")) close(); });
    document.querySelectorAll("[data-open-newsletter]").forEach(function (b) { b.addEventListener("click", open); });    if (!store("nl_seen")) setTimeout(function () { if (!store("nl_seen") && !document.querySelector(".cookie.open")) open(); }, 12000);
  }

  /* ---------- עוגיות ומדידה ---------- */
  // אירועים שקרו לפני האישור נשלחים ברגע שהמבקר מאשר (באותו ביקור)
  var trackingOn = false, pendingEvents = [];
  function track(gaName, gaParams, fbName, fbParams) {
    if (!trackingOn) { pendingEvents.push([gaName, gaParams, fbName, fbParams]); return; }
    if (window.gtag && gaName) window.gtag("event", gaName, gaParams || {});
    if (window.fbq && fbName) window.fbq("track", fbName, fbParams || {});
  }
  function loadTracking() {
    if (trackingOn) return;
    trackingOn = true;
    if (S.googleAnalyticsId) {
      var g = document.createElement("script");
      g.async = true; g.src = "https://www.googletagmanager.com/gtag/js?id=" + S.googleAnalyticsId;
      document.head.appendChild(g);
      window.dataLayer = window.dataLayer || [];
      window.gtag = function () { window.dataLayer.push(arguments); };
      window.gtag("js", new Date()); window.gtag("config", S.googleAnalyticsId);
    }
    if (S.metaPixelId) {
      !function (f, b, e, v, n, t, s) { if (f.fbq) return; n = f.fbq = function () { n.callMethod ? n.callMethod.apply(n, arguments) : n.queue.push(arguments); }; if (!f._fbq) f._fbq = n; n.push = n; n.loaded = !0; n.version = "2.0"; n.queue = []; t = b.createElement(e); t.async = !0; t.src = v; s = b.getElementsByTagName(e)[0]; s.parentNode.insertBefore(t, s); }(window, document, "script", "https://connect.facebook.net/en_US/fbevents.js");
      window.fbq("init", S.metaPixelId); window.fbq("track", "PageView");
    }
    pendingEvents.splice(0).forEach(function (e) { track.apply(null, e); });
  }
  // הפריט שבעמוד (אם יש) – נשלח עם כל לחיצה על וואטסאפ/מייל, כדי לדעת מאיזה פריט הגיעה הפנייה
  var currentItem = null;
  function itemParams() {
    if (!currentItem) return { ga: {}, fb: {} };
    var p = currentItem;
    return {
      ga: { item_id: String(p.id), item_name: p.name, item_brand: p.brand, item_category: p.category, currency: "ILS", value: p.price || 0 },
      fb: { content_ids: [String(p.id)], content_type: "product", content_name: p.name, currency: "ILS", value: p.price || 0 }
    };
  }
  document.addEventListener("click", function (e) {
    var a = e.target.closest && e.target.closest("a[href]");
    if (!a) return;
    var href = a.getAttribute("href"), ip = itemParams();
    if (href.indexOf("https://wa.me/") === 0) track("click_whatsapp", ip.ga, "Contact", ip.fb);
    else if (href.indexOf("mailto:") === 0) track("click_email", ip.ga, "Contact", ip.fb);
  });

  // סרגל העוגיות. אישור – נשמר, והסרגל לא חוזר. "לא עכשיו" – נשמר רק לביקור הזה, ובביקור הבא הסרגל יוצג שוב.
  function sess(key, val) {
    try { if (val === undefined) return sessionStorage.getItem(key); sessionStorage.setItem(key, val); } catch (e) { return null; }
  }
  function setupCookies() {
    var C = S.cookieBar || {};
    var bar = document.createElement("div");
    bar.className = "cookie";
    bar.setAttribute("role", "region");
    bar.setAttribute("aria-label", "הודעה על עוגיות");
    bar.innerHTML =
      '<div class="wrap"><p>' + esc(C.text || "אנחנו משתמשים בעוגיות לצורך מדידה ושיפור האתר ולפרסום ממוקד.") +
      ' <a href="privacy.html">' + esc(C.link || "פרטים נוספים") + "</a></p>" +
      '<div class="btns"><button type="button" class="btn btn-navy" data-c="yes">' + esc(C.yes || "אישור") + "</button>" +
      '<button type="button" class="btn btn-line" data-c="no">' + esc(C.no || "לא עכשיו") + "</button></div></div>";
    document.body.appendChild(bar);
    if (store("cookie_choice") === "no") { try { localStorage.removeItem("cookie_choice"); } catch (e) {} } // בחירה ישנה – שואלים שוב
    var needsBanner = S.googleAnalyticsId || S.metaPixelId;
    if (store("cookie_choice") === "yes") loadTracking();
    else if (needsBanner && !sess("cookie_no")) bar.classList.add("open");
    bar.addEventListener("click", function (e) {
      var c = e.target.getAttribute("data-c");
      if (!c) return;
      bar.classList.remove("open");
      if (c === "yes") { store("cookie_choice", "yes"); loadTracking(); }
      else { sess("cookie_no", "1"); try { localStorage.removeItem("cookie_choice"); } catch (e2) {} }
    });
    document.querySelectorAll("[data-cookie-settings]").forEach(function (b) {
      b.addEventListener("click", function () { bar.classList.add("open"); bar.querySelector("button").focus(); });
    });
  }

  /* ---------- קטלוג ---------- */
  function card(p) {
    var tags = p.promo ? '<span class="tag promo-tag">' + esc(p.promo.split(/\r?\n/)[0]) + "</span>" : "";
    if (p.priceType === "מציאון" && (!p.variants || p.variants.every(function (v) { return v.priceType === "מציאון"; }))) tags += '<span class="tag find">מציאון</span>';
    if (p.backorder) tags += '<span class="tag order-tag">אזל – ניתן להזמין</span>';
    if (p.condition) tags += '<span class="tag">' + esc(p.condition) + "</span>";
    if (p.variants) tags += '<span class="tag">' + p.variants.length + " דגמים</span>";
    return (
      '<article class="card">' +
      '<div class="img"><img src="' + esc(img(p)) + '" alt="" loading="lazy"></div>' +
      '<div class="body"><div class="brand-line">' + esc(p.brand && p.brand !== "כללי" ? p.brand : "") + "</div>" +
      '<h3><a class="cover" href="' + itemUrl(p.id) + '"><span class="sr-only">' + esc(p.name) + "</span></a>" + esc(p.name) + "</h3>" +
      '<div class="tags">' + tags + "</div>" +
      '<div class="price-row">' + priceHtml(p) + "</div></div></article>"
    );
  }

  function uniq(field) {
    var seen = {};
    P.forEach(function (p) { if (p[field]) seen[p[field]] = (seen[p[field]] || 0) + 1; });
    return Object.keys(seen).sort(function (a, b) {
      if (a === "כללי") return 1; if (b === "כללי") return -1; return a.localeCompare(b, "he");
    });
  }
  function fillSelect(el, values, allLabel) {
    el.innerHTML = '<option value="">' + allLabel + "</option>" + values.map(function (v) {
      return '<option value="' + esc(v) + '">' + esc(v === "כללי" ? "יצרנים אחרים" : v) + "</option>";
    }).join("");
  }

  /* שורות נושא בדף הראשי – לפי ההגדרות ב-config.js */
  function shelves(show) {
    var box = document.getElementById("shelves");
    if (!box) return;
    var cfg = S.homeRows || {}, min = cfg.minItems || 3, html = "";
    if (show) {
      (cfg.rows || []).forEach(function (r) {
        var items = P.filter(function (p) {
          return (!r.brand || p.brand === r.brand) && (!r.category || p.category === r.category) &&
            (!r.priceType || p.priceType === r.priceType);
        });
        if (items.length < min) return;
        items.sort(function (a, b) {
          return (b.featured ? 1 : 0) - (a.featured ? 1 : 0) || String(b.added).localeCompare(String(a.added));
        });
        var u = new URLSearchParams();
        if (r.brand) u.set("brand", r.brand); if (r.category) u.set("cat", r.category); if (r.priceType) u.set("type", r.priceType);
        html += '<section class="shelf" aria-label="' + esc(r.title) + '"><div class="shelf-head"><h2>' + esc(r.title) + "</h2>" +
          '<a href="index.html?' + u + '">הצגת הכול (' + items.length + ") ←</a></div>" +
          '<div class="strip">' + items.slice(0, 8).map(card).join("") + "</div></section>";
      });
    }
    box.innerHTML = html;
    box.hidden = !html;
  }

  function catalog() {
    var q = document.getElementById("f-q"), br = document.getElementById("f-brand"),
      cat = document.getElementById("f-cat"), typ = document.getElementById("f-type"),
      sort = document.getElementById("f-sort"), grid = document.getElementById("grid"),
      count = document.getElementById("count"), reset = document.getElementById("f-reset");
    fillSelect(br, uniq("brand"), "כל היצרנים");
    fillSelect(cat, uniq("category"), "כל הקטגוריות");

    var params = new URLSearchParams(location.search);
    q.value = params.get("q") || ""; br.value = params.get("brand") || "";
    cat.value = params.get("cat") || ""; typ.value = params.get("type") || "";
    sort.value = params.get("sort") || "new";

    function norm(s) { return String(s || "").toLowerCase(); }
    function run() {
      var term = norm(q.value).trim();
      var list = P.filter(function (p) {
        if (br.value && p.brand !== br.value) return false;
        if (cat.value && p.category !== cat.value) return false;
        if (typ.value && p.priceType !== typ.value) return false;
        if (term) {
          var hay = norm([p.name, p.nameEn, p.brand, p.partNumber, p.description, p.fits, p.category]
            .concat((p.variants || []).map(function (v) { return v.name + " " + v.partNumber; })).join(" "));
          return term.split(/\s+/).every(function (t) { return hay.indexOf(t) > -1; });
        }
        return true;
      });
      list.sort(function (a, b) {
        if (sort.value === "low") return (a.price == null) - (b.price == null) || (a.price || 0) - (b.price || 0);
        if (sort.value === "high") return (b.price || 0) - (a.price || 0);
        return (b.featured ? 1 : 0) - (a.featured ? 1 : 0) || String(b.added).localeCompare(String(a.added));
      });
      grid.innerHTML = list.map(card).join("") ||
        '<div class="empty" style="grid-column:1/-1"><p><strong>לא נמצאו פריטים מתאימים.</strong></p>' +
        '<p>ייתכן שיש לנו בדיוק את מה שאתם מחפשים, ופשוט עוד לא העלינו אותו.</p>' +
        '<a class="btn btn-navy" href="contact.html">ספרו לנו מה אתם מחפשים</a></div>';
      count.textContent = list.length + " פריטים";
      shelves(!(term || br.value || cat.value || typ.value));
      var u = new URLSearchParams();
      if (q.value) u.set("q", q.value); if (br.value) u.set("brand", br.value);
      if (cat.value) u.set("cat", cat.value); if (typ.value) u.set("type", typ.value);
      if (sort.value !== "new") u.set("sort", sort.value);
      history.replaceState(null, "", location.pathname + (u.toString() ? "?" + u : ""));
    }
    var t;
    q.addEventListener("input", function () { clearTimeout(t); t = setTimeout(run, 150); });
    [br, cat, typ, sort].forEach(function (el) { el.addEventListener("change", run); });
    reset.addEventListener("click", function () { q.value = ""; br.value = ""; cat.value = ""; typ.value = ""; sort.value = "new"; run(); q.focus(); });
    run();
  }

  /* ---------- עמוד מוצר ---------- */
  function product() {
    var id = Number(document.body.getAttribute("data-id") || new URLSearchParams(location.search).get("id"));
    // פריט עם כמה גדלים: הקישור יכול להיות של כל אחד מהגדלים
    var g = P.filter(function (x) {
      return x.id === id || (x.variants || []).some(function (v) { return v.id === id; });
    })[0];
    var root = document.getElementById("product");
    if (!g) {
      root.innerHTML = '<div class="empty"><h1>הפריט לא נמצא</h1><p>ייתכן שהפריט כבר נמכר.</p><a class="btn btn-navy" href="index.html">לכל הפריטים</a></div>';
      return;
    }
    // קישור ישן product.html?id= – עוברים לדף הקבוע של הפריט
    if (window.PAGES && !document.body.getAttribute("data-id")) { location.replace(itemUrl(id)); return; }
    var p0 = g.variants ? g.variants.filter(function (v) { return v.id === id; })[0] : g;
    drawProduct(root, g, p0);
    currentItem = p0;
    var ip = itemParams();
    track("view_item", { currency: "ILS", value: p0.price || 0, items: [ip.ga] }, "ViewContent", ip.fb);
  }

  function sizePicker(g, p) {
    if (!g.variants) return "";
    return '<div class="size-pick"><label for="size">בחירת דגם</label><select id="size">' + g.variants.map(function (v) {
      var price = v.price != null && v.priceType !== "מחיר לפי פנייה" ? " | " + money(v.price) : "";
      return '<option value="' + v.id + '"' + (v.id === p.id ? " selected" : "") + ">" + esc(v.size + price) + "</option>";
    }).join("") + "</select></div>";
  }

  // הודעת מבצע: שורה ראשונה כותרת, השאר פירוט
  function promoHtml(p) {
    if (!p.promo) return "";
    var lines = p.promo.split(/\r?\n/);
    return '<p class="promo"><strong>' + esc(lines[0]) + "</strong>" + lines.slice(1).map(function (l) { return "<span>" + esc(l) + "</span>"; }).join("") + "</p>";
  }

  function specRows(text) {
    return String(text || "").split(/\r?\n/).map(function (l) {
      var i = l.indexOf(":");
      return i > 0 ? [l.slice(0, i).trim(), l.slice(i + 1).trim()] : ["", ""];
    });
  }

  // g = הפריט כפי שהוא בקטלוג, p = הגודל שנבחר (או אותו פריט, אם אין גדלים)
  function drawProduct(root, g, p) {
    // בדף סטטי (item-X.html) נשארת הכותרת שנבנתה לגוגל
    if (!document.body.getAttribute("data-id")) document.title = p.name + " | " + S.name;
    var url = location.href.split("#")[0];
    var msg = "שלום, אני מתעניין/ת בפריט מהמחסן של אופק יאכטות:\n" + p.name +
      (p.partNumber ? '\nמק"ט: ' + p.partNumber : "") + "\nפריט מס' " + p.id + "\n" + url;
    var images = p.images && p.images.length ? p.images : [PLACEHOLDER];
    var rows = [
      ["יצרן", p.brand && p.brand !== "כללי" ? p.brand : ""],
      ['מק"ט יצרן', p.partNumber],
      ["קטגוריה", p.category],
      ["מצב", p.condition],
      ["אחריות", p.warranty],
      ["מתאים לדגמים", p.fits]
    ].concat(specRows(p.specs), [["מספר פריט", p.id]]).filter(function (r) { return r[1]; });
    var makerLink = /^https:\/\//.test(p.makerUrl || "") ?
      '<p class="maker-link"><a href="' + esc(p.makerUrl) + '" target="_blank" rel="noopener nofollow">לפרטים נוספים באתר היצרן ↗</a></p>' : "";

    root.innerHTML =
      '<nav class="crumbs" aria-label="מיקום באתר"><a href="index.html">כל הפריטים</a> › ' +
      (p.category ? '<a href="index.html?cat=' + encodeURIComponent(p.category) + '">' + esc(p.category) + "</a> › " : "") +
      "<span>" + esc(g.name) + "</span></nav>" +
      '<div class="product">' +
      '<div class="gallery"><div class="main"><img id="main-img" src="' + esc(images[0]) + '" alt="' + esc(p.name) + '"></div>' +
      (images.length > 1 ? '<div class="thumbs">' + images.map(function (src, i) {
        return '<button type="button" aria-pressed="' + (i === 0) + '" aria-label="תמונה ' + (i + 1) + '" data-src="' + esc(src) + '"><img src="' + esc(src) + '" alt=""></button>';
      }).join("") + "</div>" : "") + "</div>" +
      "<div>" +
      '<div class="tags">' + (p.priceType === "מציאון" ? '<span class="tag find">מציאון</span>' : "") +
      (p.backorder ? '<span class="tag order-tag">אזל מהמלאי – ניתן להזמין</span>' : "") + "</div>" +
      "<h1>" + esc(g.name) + "</h1>" +
      (p.nameEn ? '<p class="en" lang="en">' + esc(p.nameEn) + "</p>" : "") +
      (p.description ? '<p class="desc">' + esc(p.description) + "</p>" : "") +
      makerLink +
      '<div class="price-box">' + promoHtml(p) + sizePicker(g, p) + '<div aria-live="polite">' + priceHtml(p, true) + "</div></div>" +
      '<table class="specs"><caption class="sr-only">פרטי הפריט</caption><tbody>' +
      rows.map(function (r) { return '<tr><th scope="row">' + esc(r[0]) + "</th><td>" + esc(r[1]) + "</td></tr>"; }).join("") +
      "</tbody></table>" +
      '<div class="actions">' +
      '<a class="btn btn-wa" href="' + waLink(msg) + '" target="_blank" rel="noopener">' +
      (p.backorder ? "להזמנה בוואטסאפ" : p.priceType === "מחיר לפי פנייה" ? "לקבלת הצעת מחיר בוואטסאפ" : "מעוניין/ת – פנייה בוואטסאפ") + "</a>" +
      '<a class="btn btn-line" href="' + mailLink("פנייה לגבי: " + p.name, msg) + '">פנייה במייל</a>' +
      "</div>" +
      '<p class="note">איסוף עצמי ממרינה הרצליה, בתיאום מראש. אין משלוחים.</p>' +
      '<p class="note">המלאי באתר אינו מתעדכן באופן שוטף, ולכן ייתכן שפריט כבר אינו זמין. יש לוודא זמינות מול הצוות.</p>' +
      "</div></div>";

    var size = document.getElementById("size");
    if (size) size.addEventListener("change", function () {
      var v = g.variants.filter(function (x) { return x.id === Number(size.value); })[0];
      history.replaceState(null, "", itemUrl(v.id));
      currentItem = v;
      drawProduct(root, g, v);
      document.getElementById("size").focus();
    });
    root.querySelectorAll(".thumbs button").forEach(function (b) {
      b.addEventListener("click", function () {
        document.getElementById("main-img").src = b.getAttribute("data-src");
        root.querySelectorAll(".thumbs button").forEach(function (x) { x.setAttribute("aria-pressed", x === b); });
      });
    });
  }

  /* ---------- טופס "מחפשים משהו" ---------- */
  function contact() {
    var f = document.getElementById("look-form");
    var err = document.getElementById("form-error");
    function compose() {
      var d = new FormData(f);
      if (!String(d.get("name")).trim() || !String(d.get("what")).trim()) {
        err.textContent = "נא למלא שם ותיאור של מה שאתם מחפשים.";
        (String(d.get("name")).trim() ? f.what : f.name).focus();
        return null;
      }
      err.textContent = "";
      return "שלום, אני מחפש/ת פריט:\n" +
        "שם: " + d.get("name") + "\n" +
        (d.get("phone") ? "טלפון: " + d.get("phone") + "\n" : "") +
        "מה אני מחפש/ת: " + d.get("what") + "\n" +
        (d.get("boat") ? "דגם הסירה: " + d.get("boat") + "\n" : "") +
        (d.get("pn") ? 'מק"ט: ' + d.get("pn") + "\n" : "");
    }
    document.getElementById("send-wa").addEventListener("click", function () {
      var m = compose(); if (m) { track("generate_lead", { method: "whatsapp" }, "Lead", {}); window.open(waLink(m), "_blank", "noopener"); }
    });
    document.getElementById("send-mail").addEventListener("click", function () {
      var m = compose(); if (m) { track("generate_lead", { method: "email" }, "Lead", {}); location.href = mailLink("מחפש/ת פריט", m); }
    });
  }

  /* ---------- פרטים בדפי תוכן ---------- */
  function fillFields() {
    var b = S.business || {}, a = S.accessibilityContact || {};
    var map = {
      "legal-name": b.legalName, "vat-id": b.vatId, "address": b.address, "phone": b.phone,
      "email": S.email, "acc-name": a.name, "acc-email": a.email, "acc-phone": a.phone,
      "updated": S.lastUpdated
    };
    document.querySelectorAll("[data-f]").forEach(function (el) {
      var v = map[el.getAttribute("data-f")];
      if (v) el.textContent = v;
    });
  }

  renderChrome();
  fillFields();
  setupCookies();
  setupNewsletter();
  if (page === "catalog") catalog();
  if (page === "product") product();
  if (page === "contact") contact();
})();
