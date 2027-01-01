/*
 * Tavion site-wide script: Google Tag Manager / Google Analytics 4 + AdSense loader + click tracking.
 * Loaded on EVERY page. Your IDs go here — this is the only place they need to go.
 *
 * Use EITHER gtmId (Google Tag Manager) OR gaId (Google Analytics directly), not both,
 * otherwise every visit is counted twice.
 */
window.TAVION = {
  gtmId: "",                                 // Google Tag Manager container ID (e.g. "GTM-N3GQGR49") – leave empty while using gaId
  gaId: "G-Q9DV6F3296",                      // Google Analytics 4 Measurement ID (stream "tavion", https://tavion.ie)
  adsenseClient: "ca-pub-1899156597455780"   // Google AdSense publisher ID
};

(function () {
  var CFG = window.TAVION;

  // Which part of the site this page belongs to ("home", "services", "driving", ...).
  // Lets you compare apps against each other in Google Analytics.
  var seg = location.pathname.split("/").filter(Boolean)[0] || "home";
  var section = /\.html$/.test(seg) ? seg.replace(/\.html$/, "") : seg;
  if (section === "index") section = "home";

  // ---- Consent Mode v2 ----
  // EU/EEA/UK/Swiss visitors: nothing is stored until they accept. Our own banner (below) asks about
  // Google Analytics only. Ads consent stays with Google's own message (AdSense > Privacy & messaging),
  // which Google shows only once the site is approved; when it is active, our banner steps aside.
  // Everyone else: allowed by default.
  window.dataLayer = window.dataLayer || [];
  function gtag() { window.dataLayer.push(arguments); }
  window.gtag = gtag;
  var EEA = ["AT","BE","BG","HR","CY","CZ","DK","EE","FI","FR","DE","GR","HU","IE","IT","LV","LT","LU","MT","NL","PL","PT","RO","SK","SI","ES","SE","IS","LI","NO","GB","CH"];
  gtag("consent", "default", { ad_storage: "denied", ad_user_data: "denied", ad_personalization: "denied", analytics_storage: "denied", region: EEA, wait_for_update: 500 });
  gtag("consent", "default", { ad_storage: "granted", ad_user_data: "granted", ad_personalization: "granted", analytics_storage: "granted" });

  // Available in Tag Manager as a Data Layer Variable named "app_section".
  window.dataLayer.push({ app_section: section });

  function load(src) {
    var s = document.createElement("script");
    s.async = true; s.src = src;
    document.head.appendChild(s);
    return s;
  }

  // ---- Google Tag Manager ----
  if (CFG.gtmId) {
    window.dataLayer.push({ "gtm.start": new Date().getTime(), event: "gtm.js" });
    load("https://www.googletagmanager.com/gtm.js?id=" + encodeURIComponent(CFG.gtmId));
  }

  // ---- Google Analytics 4 (direct, without Tag Manager) ----
  // Only count real people. Link checkers (Facebook/Meta, search previews, headless browsers) open a page
  // and leave within a second without touching it – they inflated "users" and dragged engagement down.
  // So: known bots are never counted, and everyone else is counted once they interact (scroll, tap, click,
  // key) or keep the page open and visible for 5 seconds. Events before that are queued, then sent.
  var UA = navigator.userAgent || "";
  var BOT = /\bbot\b|bot\/|adsbot|crawl|spider|slurp|facebookexternalhit|meta-externalagent|meta-externalfetcher|facebot|headless|lighthouse|pagespeed|preview|python|curl|wget|phantom|puppeteer|playwright/i.test(UA) || navigator.webdriver === true;
  var gaOn = false, queue = [];

  // ---- Consent banner for analytics ----
  // Shown to visitors whose clock is on European time. The answer is kept on their device for 6 months.
  // Until they say yes, Google Analytics isn't loaded at all. "Cookie settings" in the footer reopens it.
  var CK = "tavion_consent", pending = null, googleCmp = false, tz = "";
  try { tz = Intl.DateTimeFormat().resolvedOptions().timeZone || ""; } catch (e) {}
  var ASK = !tz || /^(Europe\/|Atlantic\/(Reykjavik|Canary|Madeira|Azores|Faroe|Faeroe)|Asia\/(Nicosia|Famagusta)|Africa\/Ceuta|Arctic\/|GB|Eire|Portugal|Iceland|Poland|WET|CET|MET|EET)/.test(tz);
  function choice() {
    try { var c = JSON.parse(localStorage.getItem(CK)); return c && Date.now() - c.t < 182 * 864e5 ? c.v : null; } catch (e) { return null; }
  }
  function choose(v) {
    try { localStorage.setItem(CK, JSON.stringify({ v: v, t: Date.now() })); } catch (e) {}
    if (v === "granted") {
      window["ga-disable-" + CFG.gaId] = false;
      gtag("consent", "update", { analytics_storage: "granted" });
      startGA(pending || "consent");
    } else {
      queue = [];
      gtag("consent", "update", { analytics_storage: "denied" });
      window["ga-disable-" + CFG.gaId] = true;
      document.cookie.split(";").forEach(function (c) {
        var n = c.split("=")[0].trim();
        if (/^_ga/.test(n)) ["", "; domain=" + location.hostname, "; domain=." + location.hostname.replace(/^www\./, "")].forEach(function (d) { document.cookie = n + "=; expires=Thu, 01 Jan 1970 00:00:00 GMT; path=/" + d; });
      });
    }
  }
  function askConsent(forced) {
    if (document.querySelector(".tv-consent")) return;
    if (!forced && (choice() || googleCmp)) return;
    var pt = /^pt/i.test(document.documentElement.lang || "");
    var s = document.createElement("style");
    s.textContent = ".tv-consent{position:fixed;left:12px;right:12px;bottom:12px;z-index:10000;max-width:560px;margin:0 auto;box-sizing:border-box;background:#fff;color:#15202b;border:1px solid #c5ced8;border-radius:16px;padding:14px 16px;" +
      "box-shadow:0 10px 30px rgba(0,0,0,.3);font:15px/1.45 system-ui,-apple-system,'Segoe UI',Roboto,sans-serif;text-align:left}.tv-consent p{margin:0 0 12px;color:#15202b;font-size:15px}.tv-consent a{color:#0369a1;text-decoration:underline}" +
      ".tv-consent div{display:flex;gap:10px}.tv-consent button{flex:1;min-height:44px;margin:0;font:inherit;font-weight:700;border-radius:10px;border:2px solid #0369a1;background:#0369a1;color:#fff;cursor:pointer}" +
      ".tv-consent button:focus-visible{outline:3px solid #f59e0b;outline-offset:2px}body:has(.tv-consent) .tv-inst{display:none}";
    var b = document.createElement("section");
    b.className = "tv-consent"; b.setAttribute("role", "region"); b.setAttribute("aria-label", "Cookies");
    var privacy = section === "driving" ? (pt ? "/driving/pt/privacy.html" : "/driving/privacy.html") : "/privacy.html";
    b.innerHTML = "<p>" + (pt ? "Podemos usar cookies do Google Analytics para contar visitas e ver quais páginas ajudam? O site funciona igual se você recusar." : "Can we use Google Analytics cookies to count visits and see which pages help? The site works the same if you say no.") +
      ' <a href="' + privacy + '">' + (pt ? "Saiba mais" : "Learn more") + "</a></p><div><button type=\"button\" data-v=\"denied\">" + (pt ? "Recusar" : "Decline") + "</button><button type=\"button\" data-v=\"granted\">" + (pt ? "Aceitar" : "Accept") + "</button></div>";
    b.addEventListener("click", function (e) {
      var v = e.target.getAttribute && e.target.getAttribute("data-v");
      if (v) { b.remove(); s.remove(); choose(v); }
    });
    document.head.appendChild(s); document.body.appendChild(b);
  }
  if (CFG.gaId && !CFG.gtmId && !BOT && ASK) {
    document.addEventListener("DOMContentLoaded", function () {
      // Google's own message takes over when it is really on screen or already answered.
      var n = 0, look = setInterval(function () {
        var ui = document.querySelector(".fc-consent-root");
        if (ui) { googleCmp = true; var o = document.querySelector(".tv-consent"); if (o) o.remove(); if (pending) startGA(pending); }
        if (googleCmp || ++n > 20) clearInterval(look);
      }, 500);
      if (!choice()) setTimeout(function () { askConsent(false); }, 1500);
      var foot = document.querySelectorAll("footer"); foot = foot[foot.length - 1];
      if (foot) {
        var a = document.createElement("button"); a.type = "button";
        a.textContent = /^pt/i.test(document.documentElement.lang || "") ? "Configurar cookies" : "Cookie settings";
        a.style.cssText = "display:block;margin:10px auto 0;padding:8px;background:none;border:0;color:inherit;font:inherit;font-size:14px;text-decoration:underline;cursor:pointer";
        a.addEventListener("click", function () { askConsent(true); });
        foot.appendChild(a);
      }
    });
  }
  function startGA(why) {
    if (gaOn || BOT || !CFG.gaId || CFG.gtmId) return;
    if (ASK && choice() !== "granted" && !googleCmp) { pending = why; return; }   // wait for a yes
    if (ASK && choice() === "granted") gtag("consent", "update", { analytics_storage: "granted" });
    gaOn = true;
    load("https://www.googletagmanager.com/gtag/js?id=" + encodeURIComponent(CFG.gaId));
    gtag("js", new Date());
    gtag("set", { app_section: section });
    gtag("config", CFG.gaId);
    queue.forEach(function (q) { gtag("event", q[0], q[1]); }); queue = [];
    if (/localhost|127\.0\.0\.1/.test(location.hostname)) console.info("[ga] started:", why);
  }
  if (CFG.gaId && !CFG.gtmId && !BOT) {
    var evs = ["scroll", "pointerdown", "keydown", "touchstart", "click"];
    var go = function (e) { evs.forEach(function (n) { removeEventListener(n, go, true); }); startGA(e.type); };
    evs.forEach(function (n) { addEventListener(n, go, { capture: true, passive: true }); });
    var shown = 0, tick = setInterval(function () {
      if (gaOn) return clearInterval(tick);
      if (document.visibilityState === "visible") shown += 1;
      if (shown >= 5) { clearInterval(tick); startGA("visible_5s"); }
    }, 1000);
  }
  CFG.isBot = BOT;

  // ---- Google AdSense ----
  // Loaded once per page. Needed on every page for AdSense site approval and its consent banner.
  if (CFG.adsenseClient) {
    load("https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=" + encodeURIComponent(CFG.adsenseClient)).crossOrigin = "anonymous";
  }

  // ---- Event tracking ----
  // TAVION.track("exam_start", { test: "car" })
  // With Tag Manager, each call becomes a dataLayer event: { event: "exam_start", test: "car", ... }
  var KEYS = ["label", "method", "link_url", "test", "mode", "topic", "question_id", "correct", "score", "total", "answered", "percent", "result", "time_up", "minutes", "tax_year", "status", "salary_band", "period", "advanced"];
  CFG.track = function (name, params) {
    params = params || {};
    params.app_section = section;
    if (CFG.gtmId) {
      var msg = { event: name };
      KEYS.forEach(function (k) { msg[k] = undefined; }); // clear values left over from earlier events
      for (var k in params) msg[k] = params[k];
      window.dataLayer.push(msg);
    } else if (CFG.gaId && !BOT) {
      if (gaOn) gtag("event", name, params); else queue.push([name, params]);
    }
    if (/localhost|127\.0\.0\.1/.test(location.hostname)) console.info("[track]", name, params);
  };

  // Any element with data-track="event_name" (and optional data-label="...") is tracked when clicked.
  document.addEventListener("click", function (e) {
    var el = e.target.closest && e.target.closest("[data-track]");
    if (!el) return;
    var p = {};
    if (el.getAttribute("data-label")) p.label = el.getAttribute("data-label");
    if (el.getAttribute("data-method")) p.method = el.getAttribute("data-method");
    if (el.href) p.link_url = el.href;
    CFG.track(el.getAttribute("data-track"), p);
  }, true);
})();

/*
 * Engagement helpers (tiny, no extra requests):
 *  - TAVION.next(container, [{t, s, href, label}])  → "Next step" card after a calculator result
 *  - static <div class="tv-next"> cards from the page builders get the same look
 *  - quick checks: <div class="tv-check" data-check="id"> with <button data-a="0"> … and <div class="tv-ans" data-for="0" hidden>
 *  - "Continue where you left off" strip on the apps page (last pages viewed, stored only in this browser)
 *  - "Copy link" button added to every share box
 * Tracked as next_step, quick_check, continue_click and copy_link.
 */
(function () {
  var head = document.head;
  var st = document.createElement("style");
  st.textContent =
    ".tv-next{border:2px solid var(--brand,#0369a1);border-radius:14px;padding:12px 14px;margin:16px 0;background:var(--card,#fff)}" +
    ".tv-next .tl{display:block;font-size:12px;font-weight:700;letter-spacing:.06em;text-transform:uppercase;color:var(--brand,#0369a1);margin:0 0 6px}" +
    ".tv-next a{display:flex;align-items:center;gap:10px;text-decoration:none;color:var(--text,#15202b);padding:8px 0;border-top:1px solid var(--line,#dde3ea)}" +
    ".tv-next a:first-of-type{border-top:0}.tv-next a span{flex:1}.tv-next a b{display:block;font-size:16px}.tv-next a small{display:block;color:var(--muted,#5a6776);font-size:14px}" +
    ".tv-next a i{font-style:normal;font-weight:700;color:var(--brand,#0369a1);font-size:20px}" +
    ".tv-check{background:var(--brand-soft,#e0f2fe);border-radius:14px;padding:14px;margin:16px 0}.tv-check .q{font-weight:700;margin:0 0 10px;font-size:17px}" +
    ".tv-check .opts{display:flex;flex-wrap:wrap;gap:8px}.tv-check button{font:inherit;font-size:15px;font-weight:600;border:1px solid var(--line,#dde3ea);background:var(--card,#fff);color:var(--text,#15202b);border-radius:99px;padding:8px 14px;cursor:pointer;min-height:40px}" +
    ".tv-check button.on{background:var(--brand,#0369a1);border-color:var(--brand,#0369a1);color:var(--brand-ink,#fff)}.tv-check .tv-ans{margin-top:12px;background:var(--card,#fff);border-radius:10px;padding:10px 12px}.tv-check .tv-ans p{margin:0}" +
    ".tv-recent{margin:14px 0}.tv-recent .tl{font-size:13px;font-weight:700;opacity:.75;margin:0 0 6px}.tv-recent div{display:flex;gap:8px;flex-wrap:wrap}" +
    ".tv-recent a{background:rgba(127,127,127,.14);border:1px solid rgba(127,127,127,.38);border-radius:99px;padding:6px 12px;font-size:14px;text-decoration:none;color:inherit;max-width:100%;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}" +
    ".tv-copy{font:inherit;font-weight:600;cursor:pointer}";
  head.appendChild(st);

  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); }
  function track(n, p) { if (window.TAVION && TAVION.track) TAVION.track(n, p || {}); }
  var store = { get: function (k) { try { return localStorage.getItem(k); } catch (e) { return null; } }, set: function (k, v) { try { localStorage.setItem(k, v); } catch (e) {} } };

  // Next-step card for calculators: TAVION.next(resultEl, [{ t: "Title", s: "subtitle", href: "...", label: "id" }])
  window.TAVION = window.TAVION || {};
  TAVION.nextHtml = function (items, title) {
    return '<div class="tv-next"><span class="tl">' + esc(title || "Next step") + '</span>' + items.filter(Boolean).map(function (x) {
      return '<a href="' + esc(x.href) + '" data-track="next_step" data-label="' + esc(x.label || x.href) + '"><span><b>' + x.t + '</b>' + (x.s ? '<small>' + x.s + '</small>' : '') + '</span><i>→</i></a>';
    }).join("") + '</div>';
  };
  TAVION.next = function (el, items, title) {
    if (!el) return;
    var old = el.querySelector(":scope > .tv-next.js"); if (old) old.remove();
    var w = document.createElement("div"); w.innerHTML = TAVION.nextHtml(items, title);
    var card = w.firstChild; card.classList.add("js");
    // Put it straight after the first headline result block if there is one, otherwise at the end.
    var anchor = el.querySelector(".verdict-box, .net-hero, .hero-num, .periods, .earliest");
    if (anchor && anchor.parentNode === el) {
      var after = anchor.nextElementSibling;
      while (after && /net-hero|periods|hero-num|earliest/.test(after.className)) { anchor = after; after = after.nextElementSibling; }
      el.insertBefore(card, anchor.nextSibling);
    } else el.appendChild(card);
  };

  // Quick checks
  document.addEventListener("click", function (e) {
    var b = e.target.closest && e.target.closest(".tv-check button[data-a]");
    if (!b) return;
    var box = b.closest(".tv-check"), a = b.getAttribute("data-a");
    box.querySelectorAll("button[data-a]").forEach(function (x) { x.classList.toggle("on", x === b); x.setAttribute("aria-pressed", x === b ? "true" : "false"); });
    box.querySelectorAll(".tv-ans").forEach(function (x) { x.hidden = x.getAttribute("data-for") !== a; });
    track("quick_check", { label: box.getAttribute("data-check") || "check", result: b.textContent.trim().slice(0, 40) });
  });

  // Remember recently viewed pages (this browser only) and show them on the apps page.
  var path = location.pathname, isHome = /^\/apps\/(index\.html)?$/.test(path),
      isBusiness = /^\/(index\.html|services\.html)?$/.test(path);  // the IT services pages: no app extras here
  var recent = []; try { recent = JSON.parse(store.get("tavion_recent2") || "[]"); } catch (e) {}
  document.addEventListener("DOMContentLoaded", function () {
    if (isHome) {
      var list = recent.filter(function (r) { return r.p !== path; }).slice(0, 4);
      var host = document.querySelector("[data-recent]");
      if (list.length && host) {
        host.innerHTML = '<div class="tv-recent"><p class="tl">Continue where you left off</p><div>' + list.map(function (r) {
          return '<a href="' + esc(r.p + (r.q || "")) + '" data-track="continue_click" data-label="' + esc(r.p) + '">' + esc(r.t) + '</a>';
        }).join("") + '</div></div>';
      }
    } else if (!isBusiness && !/404|offline|question|results|privacy/.test(path)) {
      // The page title is fixed; some h1s change while the page is used (quiz questions, results).
      var t = document.title.split(/ [–|-] /)[0] || (document.querySelector("h1") || {}).textContent || "";
      t = t.trim().slice(0, 60);
      recent = [{ p: path, q: location.search.length < 120 ? location.search.replace(/[?&]utm_[^&]*/g, "").replace(/^&/, "?") : "", t: t }].concat(recent.filter(function (r) { return r.p !== path; })).slice(0, 8);
      store.set("tavion_recent2", JSON.stringify(recent));
    }
    // "Copy link" in every share box
    document.querySelectorAll(".share").forEach(function (box) {
      if (box.querySelector(".tv-copy") || !navigator.clipboard) return;
      var pt = /^pt/i.test(document.documentElement.lang || ""), copyT = pt ? "🔗 Copiar link" : "🔗 Copy link";
      var btn = document.createElement("button"); btn.type = "button"; btn.className = "btn tv-copy"; btn.textContent = copyT;
      btn.addEventListener("click", function () {
        var u = location.origin + location.pathname + "?utm_source=share&utm_medium=copy_link";
        navigator.clipboard.writeText(u).then(function () { btn.textContent = pt ? "✓ Link copiado" : "✓ Link copied"; setTimeout(function () { btn.textContent = copyT; }, 2500); });
        track("copy_link", { label: path });
      });
      box.appendChild(btn);
    });
  });
})();

/*
 * Installable app (PWA): manifest + service worker + a small, dismissible install bar.
 * Android/desktop Chrome & Edge: uses the browser's own install prompt.
 * iPhone/iPad Safari: shows a one-line tip (Share → Add to Home Screen) – Apple has no install prompt.
 * Shown from the 2nd page view, never inside the installed app, and hidden for 21 days after "Not now".
 */
(function () {
  var head = document.head;
  function add(tag, attrs) { var el = document.createElement(tag); for (var k in attrs) el.setAttribute(k, attrs[k]); head.appendChild(el); }
  // /driving/ is its own installable app (own manifest, icon and service worker), without the rest of tavion.ie.
  var DRV = /^\/driving(\/|$)/.test(location.pathname), PT = /^\/driving\/pt\//.test(location.pathname);
  var APP = DRV ? (PT ? "Teste Teórico" : "Theory Test") : "Tavion", ICON = DRV ? "/driving/icon-192.png" : "/images/icon-192.png";
  var tr = function (en, pt) { return PT ? pt : en; };
  if (!document.querySelector('link[rel="manifest"]')) add("link", { rel: "manifest", href: DRV ? "/driving/manifest" + (PT ? "-pt" : "") + ".webmanifest" : "/manifest.webmanifest" });
  add("meta", { name: "apple-mobile-web-app-capable", content: "yes" });
  add("meta", { name: "mobile-web-app-capable", content: "yes" });
  add("meta", { name: "apple-mobile-web-app-title", content: APP });
  add("meta", { name: "apple-mobile-web-app-status-bar-style", content: "black-translucent" });

  if ("serviceWorker" in navigator && (location.protocol === "https:" || location.hostname === "localhost")) {
    window.addEventListener("load", function () { (DRV ? navigator.serviceWorker.register("/driving/sw.js", { scope: "/driving/" }) : navigator.serviceWorker.register("/sw.js")).catch(function () {}); });
  }

  var track = function (n, p) { if (window.TAVION && TAVION.track) TAVION.track(n, p || {}); };
  if (/^\/(index\.html|services\.html)?$/.test(location.pathname)) return;  // never offer the app on the IT services pages
  var standalone = (window.matchMedia && matchMedia("(display-mode: standalone)").matches) || navigator.standalone === true;
  if (standalone) { track("app_open", { label: location.pathname }); return; }

  var store = { get: function (k) { try { return localStorage.getItem(k); } catch (e) { return null; } }, set: function (k, v) { try { localStorage.setItem(k, v); } catch (e) {} } };
  var views = (+store.get("tavion_views") || 0) + 1; store.set("tavion_views", views);
  var snoozed = (+store.get(DRV ? "dtt_install_snooze" : "tavion_install_snooze") || 0) > Date.now();
  var ua = navigator.userAgent, ios = /iphone|ipad|ipod/i.test(ua) || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
  var inApp = /fban|fbav|fb_iab|instagram|line\/|whatsapp|snapchat|tiktok|musical_ly|; wv\)/i.test(ua);  // Facebook, Instagram, WhatsApp… browsers can't install
  var iosOther = ios && !inApp && /crios|fxios|edgios|opios/i.test(ua);                                    // Chrome / Firefox / Edge on iPhone
  var safari = ios && !inApp && !iosOther;
  // Install button and bar are for phones and tablets only – never on computers.
  var mobile = ios || /android|mobile|tablet|silk|kindle|playbook/i.test(ua);
  var deferred = null;
  // Make sure hidden install buttons stay hidden, whatever the page's own button styles say.
  (function () { var s = document.createElement("style"); s.textContent = "[data-install][hidden]{display:none!important}"; head.appendChild(s); })();

  function css() {
    if (document.getElementById("tv-inst-css")) return;
    var s = document.createElement("style"); s.id = "tv-inst-css";
    s.textContent = ".tv-inst{position:fixed;left:12px;right:12px;bottom:12px;z-index:9999;max-width:520px;margin:0 auto;display:flex;gap:10px;align-items:center;" +
      "background:#0f1726;color:#f1f5f9;border:1px solid rgba(255,255,255,.12);border-radius:16px;padding:10px 10px 10px 12px;box-shadow:0 10px 30px rgba(0,0,0,.35);" +
      "font:15px/1.35 system-ui,-apple-system,'Segoe UI',Roboto,sans-serif}.tv-inst img{width:40px;height:40px;border-radius:10px;flex:0 0 40px}" +
      ".tv-inst p{margin:0;flex:1}.tv-inst b{display:block}.tv-inst small{color:#94a3b8}.tv-inst button{font:inherit;font-weight:700;border:0;border-radius:10px;cursor:pointer;min-height:40px}" +
      ".tv-inst .go{background:#38bdf8;color:#06121c;padding:0 14px}.tv-inst .x{background:transparent;color:#94a3b8;padding:0 8px;font-size:22px;line-height:1}" +
      ".tv-share{display:inline-block;width:14px;height:16px;vertical-align:-2px;margin:0 2px}";
    head.appendChild(s);
  }
  function bar(html, onGo) {
    if (document.querySelector(".tv-inst")) return;
    css();
    var b = document.createElement("div"); b.className = "tv-inst"; b.setAttribute("role", "dialog"); b.setAttribute("aria-label", tr("Install ", "Instalar ") + APP);
    b.innerHTML = '<img src="' + ICON + '" alt="">' + html + '<button class="x" aria-label="' + tr("Not now", "Agora não") + '">×</button>';
    document.body.appendChild(b);
    b.querySelector(".x").addEventListener("click", function () { b.remove(); store.set(DRV ? "dtt_install_snooze" : "tavion_install_snooze", Date.now() + 21 * 864e5); track("install_dismiss"); });
    var go = b.querySelector(".go"); if (go) go.addEventListener("click", function () { onGo(b); });
    track("install_bar_shown", { label: ios ? "ios" : "prompt" });
  }

  // Android / desktop: the browser tells us when the app can be installed.
  window.addEventListener("beforeinstallprompt", function (e) {
    if (!mobile) return;                 // computers: leave it to the browser's own install icon
    e.preventDefault(); deferred = e;
    document.querySelectorAll("[data-install]").forEach(function (el) { el.hidden = false; });
    if (views >= 2 && !snoozed) bar('<p><b>' + tr(DRV ? "Get the Theory Test app" : "Get the Tavion app", "Instale o app Teste Teórico") + '</b><small>' + tr(DRV ? "Free, no sign-up, works offline" : "Free, no sign-up – opens from your home screen", "Grátis, sem cadastro, funciona sem internet") + '</small></p><button class="go">' + tr("Install", "Instalar") + '</button>', function (b) { install(); b.remove(); });
  });
  window.addEventListener("appinstalled", function () { track("app_installed"); var b = document.querySelector(".tv-inst"); if (b) b.remove(); });

  function install() {
    if (!deferred) return;
    deferred.prompt(); track("install_prompt");
    deferred.userChoice.then(function (c) { track("install_choice", { result: c.outcome }); deferred = null; });
  }
  window.TAVION = window.TAVION || {}; window.TAVION.install = install;

  // iPhone / iPad: Apple has no install prompt, so show how to do it – worded for the browser they're in.
  var shareIcon = '<svg class="tv-share" viewBox="0 0 14 16" aria-hidden="true"><path fill="#38bdf8" d="M7 0l3.5 3.5-1 1L7.7 2.7V10H6.3V2.7L4.5 4.5l-1-1zM1 6h3v1.4H2.4v7.2h9.2V7.4H10V6h3v10H1z"/></svg>';
  var B = function (t) { return '<b style="display:inline">' + t + '</b>'; };
  function tip(forced) {
    var html;
    var ADD = B(tr("Add to Home Screen", "Adicionar à Tela de Início")), SHARE = shareIcon + " " + B(tr("Share", "Compartilhar"));
    if (inApp) html = '<p><b>' + tr("Open in your browser to install", "Abra no navegador para instalar") + '</b><small>' + tr("Tap ", "Toque em ") + B("⋯") + tr(" (top right) → ", " (no canto superior direito) → ") + B(tr("Open in browser", "Abrir no navegador")) + ' / ' + B(tr("Open in Safari", "Abrir no Safari")) + tr(", then tap ", ", depois em ") + SHARE + ' → ' + ADD + '</small></p>';
    else if (safari) html = '<p><b>' + tr("Add " + APP + " to your home screen", "Coloque o app na sua tela de início") + '</b><small>' + tr("Tap ", "Toque em ") + SHARE + tr(" (bottom of the screen, or top on iPad), then ", " (embaixo na tela, ou em cima no iPad) e depois em ") + ADD + '</small></p>';
    else if (iosOther) html = '<p><b>' + tr("Add " + APP + " to your home screen", "Coloque o app na sua tela de início") + '</b><small>' + tr("Tap ", "Toque em ") + SHARE + tr(" in the address bar, then ", " na barra de endereço e depois em ") + ADD + '</small></p>';
    else html = '<p><b>' + tr("Install ", "Instalar ") + APP + '</b><small>' + tr("Open your browser menu ", "Abra o menu do navegador ") + B("⋮") + tr(" and choose ", " e escolha ") + B(tr("Install app", "Instalar app")) + tr(" or ", " ou ") + B(tr("Add to Home screen", "Adicionar à tela inicial")) + '</small></p>';
    var old = document.querySelector(".tv-inst"); if (old && forced) old.remove();
    bar(html);
    if (forced) track("install_tip", { label: inApp ? "in_app" : safari ? "ios_safari" : iosOther ? "ios_other" : "other" });
  }
  document.addEventListener("DOMContentLoaded", function () {
    // Any element with data-install is an "Install" button: shown on phones (and wherever the browser can install).
    document.querySelectorAll("[data-install]").forEach(function (el) {
      if (mobile) el.hidden = false;
      el.addEventListener("click", function (e) { e.preventDefault(); if (deferred) install(); else tip(true); });
    });
    if ((safari || iosOther) && views >= 2 && !snoozed) setTimeout(function () { tip(false); }, 4000);
  });
})();
