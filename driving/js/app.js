// Shared helpers. Everything a learner does is saved in this browser only (localStorage).
// There is no account, no server and no database: nothing here is ever sent anywhere.
//   dtt_session_v1   the test in progress
//   dtt_progress_v1  per-question results, past mock exams, study cards, practice drives
(function () {
  var KEY = "dtt_session_v1", PKEY = "dtt_progress_v1";
  var LANG = /^pt/i.test(document.documentElement.lang) ? "pt" : "en", PT = LANG === "pt";
  function T(en, pt) { return PT ? pt : en; }

  function read(k) { try { return JSON.parse(localStorage.getItem(k)); } catch (e) { return null; } }
  function write(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); return true; } catch (e) { return false; } }
  var store = {
    get: function () { return read(KEY); },
    set: function (s) { write(KEY, s); },
    clear: function () { try { localStorage.removeItem(KEY); } catch (e) {} }
  };

  // ---- Progress ----
  // q[id] = [times answered, times right, right in a row, last answered (ms)]
  function clean(p) {
    p = p && typeof p === "object" ? p : {};
    return { v: 1, q: p.q && typeof p.q === "object" ? p.q : {}, exams: Array.isArray(p.exams) ? p.exams : [],
      cards: p.cards && typeof p.cards === "object" ? p.cards : {}, drives: Array.isArray(p.drives) ? p.drives : [], last: p.last || null };
  }
  var progress = {
    get: function () { return clean(read(PKEY)); },
    set: function (p) { return write(PKEY, p); },
    answer: function (id, ok) {
      var p = progress.get(), r = p.q[id] || [0, 0, 0, 0];
      p.q[id] = [r[0] + 1, r[1] + (ok ? 1 : 0), ok ? r[2] + 1 : 0, Date.now()];
      progress.set(p);
    },
    // A finished mock exam: answered questions count towards progress, and the score is kept.
    exam: function (s, sc) {
      var p = progress.get(), now = Date.now();
      s.ids.forEach(function (id) {
        if (!byId[id] || s.answers[id] === undefined) return;
        var ok = s.answers[id] === byId[id].a, r = p.q[id] || [0, 0, 0, 0];
        p.q[id] = [r[0] + 1, r[1] + (ok ? 1 : 0), ok ? r[2] + 1 : 0, now];
      });
      p.exams.push({ t: s.test, s: sc.correct, n: sc.total, d: now });
      p.exams = p.exams.slice(-50);
      progress.set(p);
    },
    // Weak = got wrong at least once and not yet right twice in a row since.
    weak: function (test) {
      var p = progress.get();
      return pool(test).filter(function (q) { var r = p.q[q.id]; return r && r[0] > r[1] && r[2] < 2; }).map(function (q) { return q.id; });
    },
    stats: function (test) {
      var p = progress.get(), all = pool(test), seen = 0;
      all.forEach(function (q) { if (p.q[q.id]) seen++; });
      return { total: all.length, seen: seen, weak: progress.weak(test).length, exams: p.exams.filter(function (e) { return e.t === test; }) };
    },
    clear: function () { try { localStorage.removeItem(PKEY); localStorage.removeItem("dtt_drive_v1"); } catch (e) {} store.clear(); },
    // Backup file, so progress can be moved to another phone without any server.
    download: function () {
      var b = new Blob([JSON.stringify({ app: "tavion-driving", saved: new Date().toISOString(), progress: progress.get() })], { type: "application/json" });
      var a = document.createElement("a"); a.href = URL.createObjectURL(b); a.download = "theory-test-progress.json";
      document.body.appendChild(a); a.click(); a.remove();
      setTimeout(function () { URL.revokeObjectURL(a.href); }, 2000);
    },
    restore: function (text) {
      var d; try { d = JSON.parse(text); } catch (e) { return false; }
      if (!d || d.app !== "tavion-driving" || !d.progress) return false;
      var p = clean(d.progress), q = {};
      Object.keys(p.q).forEach(function (id) {
        var r = p.q[id];
        if (byId[id] && Array.isArray(r) && r.length === 4 && r.every(function (n) { return typeof n === "number" && isFinite(n) && n >= 0; })) q[id] = r;
      });
      p.q = q;
      p.exams = p.exams.filter(function (e) { return e && window.TESTS[e.t] && [e.s, e.n, e.d].every(function (n) { return typeof n === "number" && isFinite(n); }); }).slice(-50);
      p.cards = Object.keys(p.cards).reduce(function (o, k) { if (/^[a-z0-9_-]{1,20}$/.test(k)) o[k] = p.cards[k] ? 1 : 0; return o; }, {});
      p.drives = p.drives.filter(function (e) { return e && typeof e.d === "number" && typeof e.g2 === "number" && typeof e.g3 === "number"; }).map(function (e) { return { d: e.d, g2: e.g2, g3: e.g3, ok: e.ok ? 1 : 0 }; }).slice(-30);
      if (!window.TESTS[p.last]) p.last = null;
      return progress.set(p);
    }
  };
  // Ask the browser not to clear this data when the phone runs low on space.
  function keepData() { try { if (navigator.storage && navigator.storage.persist) navigator.storage.persist(); } catch (e) {} }

  var byId = {};
  (window.QUESTION_BANK || []).forEach(function (q) { byId[q.id] = q; });

  // Question in the page's language. tr = false when it isn't translated yet (English is shown).
  function text(q, english) {
    var x = PT && !english && window.QPT && window.QPT[q.id];
    return x ? { q: x[0], o: x[1], e: x[2], tr: true } : { q: q.q, o: q.o, e: q.e, tr: false };
  }
  function topicName(k) { return k === "_weak" ? T("Questions to revise", "Questões para revisar") : (PT && window.TOPICS_PT && window.TOPICS_PT[k]) || window.TOPICS[k]; }
  function testName(k) { return (PT && window.TESTS_PT && window.TESTS_PT[k] && window.TESTS_PT[k][0]) || window.TESTS[k].name; }
  function testCat(k) { return (PT && window.TESTS_PT && window.TESTS_PT[k] && window.TESTS_PT[k][1]) || window.TESTS[k].category; }

  function shuffle(a) {
    a = a.slice();
    for (var i = a.length - 1; i > 0; i--) {
      var j = Math.floor(Math.random() * (i + 1)), t = a[i]; a[i] = a[j]; a[j] = t;
    }
    return a;
  }

  function pool(test, topic) {
    return window.QUESTION_BANK.filter(function (q) {
      return q.tests.indexOf(test) > -1 && (!topic || q.topic === topic);
    });
  }

  function remember(test) { var p = progress.get(); if (p.last !== test) { p.last = test; progress.set(p); } keepData(); }

  function startExam(test) {
    remember(test);
    var t = window.TESTS[test];
    var all = shuffle(pool(test)), picked = all;
    // Tests with "focus" topics (truck, bus) take a set share of each exam from those vehicle-specific topics.
    if (t.focus) {
      var inFocus = all.filter(function (q) { return t.focus.indexOf(q.topic) > -1; });
      var other = all.filter(function (q) { return t.focus.indexOf(q.topic) === -1; });
      var n = Math.min(inFocus.length, Math.round(t.examSize * (t.focusShare || 0.5)));
      picked = shuffle(inFocus.slice(0, n).concat(other.slice(0, t.examSize - n)));
    }
    var ids = picked.slice(0, t.examSize).map(function (q) { return q.id; });
    store.set({ test: test, mode: "exam", ids: ids, answers: {}, flags: {}, start: Date.now(), minutes: t.minutes });
    track("exam_start", { test: test });
    location.href = "question.html?n=1";
  }

  function startPractice(test, topic) {
    var p = progress.get().q, order = function (q) { return (p[q.id] ? p[q.id][0] : 0) + (PT && !(window.QPT && window.QPT[q.id]) ? 1000 : 0); };   // translated questions first
    var ids = topic === "_weak" ? shuffle(progress.weak(test)).slice(0, 40)
      // Questions not seen yet come first, then the ones answered least often.
      : shuffle(pool(test, topic)).sort(function (a, b) { return order(a) - order(b); }).map(function (q) { return q.id; });
    if (!ids.length) return;
    remember(test);
    store.set({ test: test, mode: "practice", topic: topic || null, ids: ids, answers: {}, flags: {}, start: Date.now() });
    track("practice_start", { test: test, topic: topic || "all" });
    location.href = "question.html?n=1";
  }

  // Google Analytics events (see /assets/tavion.js). Safe to call when analytics is off.
  function track(name, params) {
    if (window.TAVION && window.TAVION.track) window.TAVION.track(name, params);
  }

  function score(s) {
    var correct = 0, topics = {};
    s.ids.forEach(function (id) {
      var q = byId[id]; if (!q) return;
      var ok = s.answers[id] === q.a;
      if (ok) correct++;
      var t = topics[q.topic] || (topics[q.topic] = { total: 0, correct: 0 });
      t.total++; if (ok) t.correct++;
    });
    return { correct: correct, total: s.ids.length, answered: Object.keys(s.answers).length, topics: topics };
  }

  function esc(str) {
    return String(str).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }

  function siteUrl() {
    var u = window.SITE.url + (PT ? "pt/" : "");
    // Fallback: the folder this page is in, so it works at / or under a subfolder like /driving/
    return (!u || u.indexOf("example") > -1) ? location.origin + location.pathname.replace(/[^\/]*$/, "") : u;
  }

  function shareLinks(text) {
    var url = siteUrl();
    return {
      whatsapp: "https://wa.me/?text=" + encodeURIComponent(text + " " + url),
      facebook: "https://www.facebook.com/sharer/sharer.php?u=" + encodeURIComponent(url)
    };
  }

  // ---- Ads ----
  // One responsive ad unit per page. Space is reserved in CSS so the layout
  // doesn't jump when the ad loads, and it sits away from the answer buttons
  // to avoid accidental clicks (an AdSense policy requirement).
  // The AdSense script itself is loaded once for the whole site by /assets/tavion.js.
  var client = window.SITE.adsenseClient || (window.TAVION && window.TAVION.adsenseClient) || "";

  function renderAd(elId, slotKey) {
    var el = document.getElementById(elId);
    if (!el) return;
    var slot = window.SITE.adSlots[slotKey];
    if (!client || !slot) {
      // No ad unit configured yet: show a grey placeholder when testing locally,
      // and hide the space entirely on the live site.
      if (/localhost|127\.0\.0\.1/.test(location.hostname)) {
        el.innerHTML = '<span class="ad-label">' + T("Advertisement", "Publicidade") + '</span><div class="ad-ph">Ad space</div>';
      } else {
        el.style.display = "none";
      }
      return;
    }
    el.innerHTML = '<span class="ad-label">' + T("Advertisement", "Publicidade") + '</span><ins class="adsbygoogle" style="display:block" data-ad-client="' +
      esc(client) + '" data-ad-slot="' + esc(slot) + '" data-ad-format="auto" data-full-width-responsive="true"></ins>';
    try { (window.adsbygoogle = window.adsbygoogle || []).push({}); } catch (e) {}

    // If Google has no ad for this visit, it marks the slot "unfilled": hide the whole space.
    var ins = el.querySelector("ins");
    var check = function () {
      if (ins.getAttribute("data-ad-status") === "unfilled") { el.style.display = "none"; return true; }
      return ins.getAttribute("data-ad-status") === "filled";
    };
    if (!check() && window.MutationObserver) {
      var mo = new MutationObserver(function () { if (check()) mo.disconnect(); });
      mo.observe(ins, { attributes: true, attributeFilter: ["data-ad-status"] });
    }
  }

  // In-page confirm dialog. Native confirm()/alert() are blocked or auto-dismissed
  // in some in-app browsers (Facebook, Instagram, embedded webviews), so we never use them.
  function ask(message, okLabel, cancelLabel) {
    return new Promise(function (resolve) {
      var d = document.createElement("div");
      d.className = "modal";
      d.setAttribute("role", "dialog");
      d.setAttribute("aria-modal", "true");
      d.innerHTML = '<div class="modal-box"><p>' + esc(message) + '</p><div class="btn-row">' +
        '<button class="btn" data-r="0">' + esc(cancelLabel || T("Cancel", "Cancelar")) + '</button>' +
        '<button class="btn primary" data-r="1">' + esc(okLabel || "OK") + '</button></div></div>';
      function close(r) { d.remove(); document.removeEventListener("keydown", onKey); resolve(r); }
      function onKey(e) { if (e.key === "Escape") close(false); }
      d.addEventListener("click", function (e) {
        var b = e.target.closest("[data-r]");
        if (b) close(b.getAttribute("data-r") === "1");
        else if (e.target === d) close(false);
      });
      document.addEventListener("keydown", onKey);
      document.body.appendChild(d);
      d.querySelector(".primary").focus();
    });
  }

  window.DTT = {
    lang: LANG, pt: PT, T: T, progress: progress, text: text, topicName: topicName, testName: testName, testCat: testCat,
    store: store, byId: byId, shuffle: shuffle, pool: pool, startExam: startExam,
    startPractice: startPractice, score: score, esc: esc, shareLinks: shareLinks, renderAd: renderAd, ask: ask, track: track
  };

  // Installed app: links to the rest of tavion.ie are hidden (.site-link in style.css), and it opens in the last language used.
  // It always starts with ?source=app, so it can be told apart from the older whole-site Tavion app.
  var params = new URLSearchParams(location.search), saved = null, mine = false;
  var standalone = (window.matchMedia && matchMedia("(display-mode: standalone)").matches) || navigator.standalone === true;
  try {
    saved = localStorage.getItem("dtt_lang");
    if (standalone && params.get("source") === "app") sessionStorage.setItem("dtt_app", "1");
    mine = standalone && sessionStorage.getItem("dtt_app") === "1";
  } catch (e) {}
  if (mine) document.documentElement.classList.add("in-app");
  if (params.get("source") === "app" && saved && saved !== LANG && (saved === "pt" || saved === "en")) { location.replace(saved === "pt" ? "/driving/pt/" : "/driving/"); return; }
  try { localStorage.setItem("dtt_lang", LANG); } catch (e) {}
  // The language link keeps the current question or test open.
  document.addEventListener("click", function (e) {
    var a = e.target.closest && e.target.closest("[data-lang]");
    if (a && location.search && a.href.indexOf("?") < 0) a.href += location.search;
  });
})();
