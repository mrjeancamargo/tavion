// Pip's Star Hunt – a small touch game for tavion.ie/pip-game/
// Guide Pip the Lantern Fox through the dark meadow; her lantern lights the way. Find every fallen star.
// Progress (unlocked levels and stars) is kept only in this browser's localStorage. Nothing is sent anywhere
// except anonymous Google Analytics events through TAVION.track.
(function () {
  "use strict";
  var W = 360, H = 540, LEVELS = 20;
  var YT = "https://www.youtube.com/@PipLanternFox";
  var stage = document.getElementById("pipStage");
  if (!stage) return;
  var cv = document.getElementById("pipCanvas"), ctx = cv.getContext("2d");
  var dark = document.createElement("canvas"), dctx = dark.getContext("2d");
  var $ = function (id) { return document.getElementById(id); };
  var KEY = "tavion_pip_progress";

  // ---------- saved progress (this device only) ----------
  function load() {
    try { var s = JSON.parse(localStorage.getItem(KEY)); if (s && s.stars) return s; } catch (e) {}
    return { unlocked: 1, stars: {}, muted: false };
  }
  var save = load();
  function store() { try { localStorage.setItem(KEY, JSON.stringify(save)); } catch (e) {} }
  function track(n, p) { if (window.TAVION && window.TAVION.track) window.TAVION.track(n, p || {}); }

  // ---------- canvas size ----------
  var scale = 1;
  function resize() {
    var w = stage.clientWidth || 360, dpr = Math.min(window.devicePixelRatio || 1, 2);
    cv.width = Math.round(w * dpr); cv.height = Math.round(w * H / W * dpr);
    dark.width = cv.width; dark.height = cv.height;
    scale = cv.width / W;
    if (!playing) drawFrame(0);
  }

  // ---------- sound (Web Audio, created on first tap) ----------
  var ac = null;
  function audio() {
    if (save.muted) return null;
    if (!ac) { try { ac = new (window.AudioContext || window.webkitAudioContext)(); } catch (e) { return null; } }
    if (ac.state === "suspended") ac.resume();
    return ac;
  }
  function tone(freq, at, dur, vol, type) {
    var a = audio(); if (!a) return;
    var o = a.createOscillator(), g = a.createGain(), t = a.currentTime + (at || 0);
    o.type = type || "sine"; o.frequency.value = freq;
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol || 0.18, t + 0.02);
    g.gain.exponentialRampToValueAtTime(0.0001, t + (dur || 0.4));
    o.connect(g); g.connect(a.destination); o.start(t); o.stop(t + (dur || 0.4) + 0.05);
  }
  var NOTES = [523, 587, 659, 784, 880, 988, 1047, 1175, 1319, 1568];
  function chimeUp() { [523, 659, 784, 1047].forEach(function (f, i) { tone(f, i * 0.11, 0.5, 0.15, "triangle"); }); }
  function chimeDown() { [1047, 784, 659, 523].forEach(function (f, i) { tone(f, i * 0.13, 0.6, 0.15, "triangle"); }); }
  function starChime(i) { tone(NOTES[i % NOTES.length], 0, 0.45, 0.2, "sine"); tone(NOTES[i % NOTES.length] * 2, 0.05, 0.3, 0.06, "sine"); }
  function sleepy() { tone(330, 0, 0.5, 0.08, "sine"); tone(262, 0.18, 0.6, 0.08, "sine"); }

  // ---------- levels (same layout every time) ----------
  function rng(seed) { return function () { seed |= 0; seed = seed + 0x6D2B79F5 | 0; var t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
  var STAR_COLORS = ["#ff5a5a", "#ff9a3c", "#ffd84a", "#5fd068", "#4aa8ff", "#a77bff", "#ff7ac8", "#ffffff", "#c9d3e0", "#ffc83d"];
  var START = { x: W / 2, y: H - 64 };
  function dist(a, b) { var dx = a.x - b.x, dy = a.y - b.y; return Math.sqrt(dx * dx + dy * dy); }

  function makeLevel(n) {
    var R = rng(n * 9973 + 17), i, k, p, ok;
    var L = { n: n, stars: [], rocks: [], clouds: [], light: Math.round(150 - (n - 1) * 2.8), decor: [] };
    var nRocks = n < 4 ? 0 : Math.min(9, Math.floor((n - 2) / 2));
    for (i = 0; i < nRocks; i++) {
      for (k = 0; k < 60; k++) {
        p = { x: 40 + R() * (W - 80), y: 70 + R() * (H - 190), r: 18 + R() * 16, hue: R() };
        ok = dist(p, START) > 90;
        for (var j = 0; j < L.rocks.length && ok; j++) if (dist(p, L.rocks[j]) < p.r + L.rocks[j].r + 34) ok = false;
        if (ok) { L.rocks.push(p); break; }
      }
    }
    var nStars = Math.min(15, 3 + Math.floor(n * 0.6));
    for (i = 0; i < nStars; i++) {
      for (k = 0; k < 120; k++) {
        p = { x: 26 + R() * (W - 52), y: 40 + R() * (H - 150), got: false, c: STAR_COLORS[i % STAR_COLORS.length], ph: R() * 6.28, vx: 0, vy: 0 };
        ok = dist(p, START) > 110;
        for (var a = 0; a < L.rocks.length && ok; a++) if (dist(p, L.rocks[a]) < L.rocks[a].r + 22) ok = false;
        for (var b = 0; b < L.stars.length && ok; b++) if (dist(p, L.stars[b]) < 44) ok = false;
        if (ok || k === 119) break;
      }
      if (n >= 12 && i % 3 === 0) { var ang = R() * 6.28, sp = 10 + n; p.vx = Math.cos(ang) * sp; p.vy = Math.sin(ang) * sp; }
      L.stars.push(p);
    }
    var nClouds = n < 8 ? 0 : Math.min(4, Math.floor((n - 5) / 3));
    for (i = 0; i < nClouds; i++) L.clouds.push({ x: R() * W, y: 70 + R() * (H - 230), vx: (R() < 0.5 ? -1 : 1) * (14 + n * 0.8), ph: R() * 6 });
    for (i = 0; i < 26; i++) L.decor.push({ x: R() * W, y: 30 + R() * (H - 40), t: R() < 0.6 ? 0 : 1, s: 0.6 + R() * 0.6, h: R() });
    L.par = 6 + nStars * 3.2 + nRocks * 0.6;
    return L;
  }

  // ---------- game state ----------
  var lv = null, pip = null, t0 = 0, last = 0, now = 0, playing = false, paused = false, parts = [], got = 0, hintT = 0;
  var sky = [];
  (function () { var R = rng(7); for (var i = 0; i < 60; i++) sky.push({ x: R() * W, y: R() * H, r: R() * 1.2 + 0.3, ph: R() * 6 }); })();

  function startLevel(n) {
    lv = makeLevel(n); got = 0; parts = [];
    pip = { x: START.x, y: START.y, tx: START.x, ty: START.y, f: 1, glow: 0, dim: 0, mv: false };
    hintT = n === 1 ? 4 : 1.6;
    t0 = performance.now() / 1000; last = t0; playing = true; paused = false;
    show(null); $("pipHud").hidden = false; hud();
    chimeUp();
    track("level_start", { level: n });
    requestAnimationFrame(loop);
  }

  function finishLevel() {
    playing = false;
    var time = performance.now() / 1000 - t0;
    var rate = time <= lv.par ? 3 : time <= lv.par * 1.6 ? 2 : 1;
    var n = lv.n;
    save.stars[n] = Math.max(save.stars[n] || 0, rate);
    save.unlocked = Math.max(save.unlocked || 1, Math.min(LEVELS, n + 1));
    store();
    chimeDown();
    track("level_complete", { level: n, stars: rate, seconds: Math.round(time) });
    if (n === LEVELS) { track("game_complete", { total_stars: totalStars() }); setTimeout(function () { show("ovEnd"); $("endStars").textContent = totalStars() + " / " + LEVELS * 3; }, 900); return; }
    setTimeout(function () {
      $("doneTitle").textContent = "Level " + n + " complete!";
      $("doneRate").innerHTML = [1, 2, 3].map(function (i) { return '<span class="' + (i <= rate ? "on" : "") + '">★</span>'; }).join("");
      $("doneTime").textContent = Math.round(time) + " seconds";
      show("ovDone");
    }, 700);
  }

  function totalStars() { var s = 0; for (var k in save.stars) s += save.stars[k]; return s; }

  // ---------- input: tap / drag where Pip should go ----------
  function toWorld(e) { var r = cv.getBoundingClientRect(); return { x: (e.clientX - r.left) / r.width * W, y: (e.clientY - r.top) / r.height * H }; }
  var down = false;
  cv.addEventListener("pointerdown", function (e) { if (!playing) return; down = true; try { cv.setPointerCapture(e.pointerId); } catch (x) {} var p = toWorld(e); pip.tx = p.x; pip.ty = p.y; audio(); e.preventDefault(); });
  cv.addEventListener("pointermove", function (e) { if (!playing || !down) return; var p = toWorld(e); pip.tx = p.x; pip.ty = p.y; e.preventDefault(); });
  ["pointerup", "pointercancel"].forEach(function (ev) { cv.addEventListener(ev, function () { down = false; }); });
  var keys = {};
  window.addEventListener("keydown", function (e) { if (!playing) return; if (/^Arrow/.test(e.key)) { keys[e.key] = true; e.preventDefault(); } });
  window.addEventListener("keyup", function (e) { keys[e.key] = false; });

  // ---------- loop ----------
  function loop() {
    if (!playing) return;
    now = performance.now() / 1000;
    var dt = Math.min(0.05, now - last); last = now;
    if (!paused) update(dt, now);
    drawFrame(now);
    requestAnimationFrame(loop);
  }

  function update(dt, t) {
    var sp = 150, kx = (keys.ArrowRight ? 1 : 0) - (keys.ArrowLeft ? 1 : 0), ky = (keys.ArrowDown ? 1 : 0) - (keys.ArrowUp ? 1 : 0);
    if (kx || ky) { pip.tx = pip.x + kx * 40; pip.ty = pip.y + ky * 40; }
    var dx = pip.tx - pip.x, dy = pip.ty - pip.y, d = Math.sqrt(dx * dx + dy * dy);
    pip.mv = d > 3;
    if (pip.mv) { var s = Math.min(d, sp * dt); pip.x += dx / d * s; pip.y += dy / d * s; if (Math.abs(dx) > 2) pip.f = dx > 0 ? 1 : -1; }
    for (var i = 0; i < lv.rocks.length; i++) {
      var r = lv.rocks[i], rx = pip.x - r.x, ry = pip.y - r.y, rd = Math.sqrt(rx * rx + ry * ry), min = r.r + 13;
      if (rd < min && rd > 0.01) { pip.x = r.x + rx / rd * min; pip.y = r.y + ry / rd * min; }
    }
    pip.x = Math.max(16, Math.min(W - 16, pip.x)); pip.y = Math.max(30, Math.min(H - 16, pip.y));
    pip.glow = Math.max(0, pip.glow - dt * 1.6); pip.dim = Math.max(0, pip.dim - dt); hintT = Math.max(0, hintT - dt);
    lv.stars.forEach(function (st, idx) {
      if (st.got) return;
      if (st.vx || st.vy) {
        st.x += st.vx * dt; st.y += st.vy * dt;
        if (st.x < 20 || st.x > W - 20) st.vx *= -1;
        if (st.y < 36 || st.y > H - 110) st.vy *= -1;
      }
      if (Math.abs(st.x - pip.x) < 26 && Math.abs(st.y - (pip.y - 6)) < 28) {
        st.got = true; got++; pip.glow = 1; starChime(got - 1); burst(st.x, st.y, st.c); hud();
        if (got === lv.stars.length) finishLevel();
      }
    });
    lv.clouds.forEach(function (c) {
      c.x += c.vx * dt; if (c.x < -50) c.x = W + 50; if (c.x > W + 50) c.x = -50;
      if (pip.dim <= 0 && Math.abs(c.x - pip.x) < 38 && Math.abs(c.y - pip.y) < 26) { pip.dim = 2.5; sleepy(); track("cloud_bump", { level: lv.n }); }
    });
    for (var p = parts.length - 1; p >= 0; p--) { var q = parts[p]; q.x += q.vx * dt; q.y += q.vy * dt; q.vy += 40 * dt; q.l -= dt; if (q.l <= 0) parts.splice(p, 1); }
  }

  function burst(x, y, c) { for (var i = 0; i < 14; i++) { var a = i / 14 * 6.28; parts.push({ x: x, y: y, vx: Math.cos(a) * 70, vy: Math.sin(a) * 70 - 20, l: 0.7, c: c }); } }

  function hud() {
    $("hudLevel").textContent = "Level " + lv.n;
    $("hudStars").textContent = "⭐ " + got + " / " + lv.stars.length;
  }

  // ---------- drawing ----------
  function starPath(c, x, y, r) {
    c.beginPath();
    for (var i = 0; i < 10; i++) { var rr = i % 2 ? r * 0.48 : r, a = -Math.PI / 2 + i * Math.PI / 5; c[i ? "lineTo" : "moveTo"](x + Math.cos(a) * rr, y + Math.sin(a) * rr); }
    c.closePath();
  }
  function drawStar(st, t) {
    var bob = Math.sin(t * 2.4 + st.ph) * 2.5;
    ctx.save(); ctx.translate(st.x, st.y + bob); ctx.rotate(Math.sin(t * 1.5 + st.ph) * 0.15);
    ctx.fillStyle = st.c; starPath(ctx, 0, 0, 12); ctx.fill();
    ctx.fillStyle = "#3a2440"; ctx.beginPath(); ctx.arc(-3.5, -1, 1.4, 0, 7); ctx.arc(3.5, -1, 1.4, 0, 7); ctx.fill();
    ctx.strokeStyle = "#3a2440"; ctx.lineWidth = 1.2; ctx.beginPath(); ctx.arc(0, 1.5, 2.6, 0.2, Math.PI - 0.2); ctx.stroke();
    ctx.restore();
  }
  function drawRock(r) {
    ctx.save(); ctx.translate(r.x, r.y);
    var g = ctx.createRadialGradient(-r.r * 0.3, -r.r * 0.4, 2, 0, 0, r.r);
    g.addColorStop(0, r.hue < 0.5 ? "#4c6b52" : "#5d5a7a"); g.addColorStop(1, r.hue < 0.5 ? "#253b2f" : "#2f2c48");
    ctx.fillStyle = g; ctx.beginPath();
    if (r.hue < 0.5) { for (var i = 0; i < 6; i++) { var a = i / 6 * 6.28; ctx.moveTo(Math.cos(a) * r.r * 0.5, Math.sin(a) * r.r * 0.45); ctx.arc(Math.cos(a) * r.r * 0.45, Math.sin(a) * r.r * 0.4, r.r * 0.55, 0, 7); } }
    else ctx.ellipse(0, 0, r.r, r.r * 0.8, 0, 0, 7);
    ctx.fill(); ctx.restore();
  }
  function drawCloud(c, t) {
    ctx.save(); ctx.translate(c.x, c.y + Math.sin(t * 1.3 + c.ph) * 3);
    ctx.fillStyle = "rgba(205,200,240,0.85)"; ctx.beginPath();
    ctx.arc(-16, 4, 13, 0, 7); ctx.arc(0, -4, 17, 0, 7); ctx.arc(17, 4, 12, 0, 7); ctx.rect(-16, 4, 33, 12); ctx.fill();
    ctx.strokeStyle = "#5b5585"; ctx.lineWidth = 1.6; ctx.beginPath(); ctx.arc(-6, 2, 3, 0.2, Math.PI - 0.2); ctx.moveTo(9, 2); ctx.arc(6, 2, 3, 0.2, Math.PI - 0.2); ctx.stroke();
    ctx.fillStyle = "#8f88c4"; ctx.font = "bold 10px system-ui"; ctx.fillText("z", 22, -14 - (t * 8 % 8));
    ctx.restore();
  }
  // Pip: bright orange chibi fox, cream belly and muzzle, teal scarf, round warm-yellow paper lantern on the tail tip.
  function drawPip(p, t) {
    var bob = p.mv ? Math.abs(Math.sin(t * 12)) * 2.2 : Math.sin(t * 2.5) * 0.8;
    ctx.save(); ctx.translate(p.x, p.y); ctx.scale(p.f, 1);
    // tail with lantern hanging from the tip
    ctx.strokeStyle = "#ff8a1f"; ctx.lineCap = "round"; ctx.lineWidth = 10;
    ctx.beginPath(); ctx.moveTo(-8, 4); ctx.quadraticCurveTo(-30, 4, -27, -22); ctx.stroke();
    ctx.fillStyle = "#fff1dc"; ctx.beginPath(); ctx.arc(-27, -23, 5, 0, 7); ctx.fill();
    var lx = -27, ly = -11 + Math.sin(t * 3) * 1.2;
    ctx.strokeStyle = "#7a4a2a"; ctx.lineWidth = 1.2; ctx.beginPath(); ctx.moveTo(-27, -19); ctx.lineTo(lx, ly - 6); ctx.stroke();
    var lg = ctx.createRadialGradient(lx, ly, 1, lx, ly, 7);
    lg.addColorStop(0, "#fffbe0"); lg.addColorStop(1, "#ffc93c");
    ctx.fillStyle = lg; ctx.beginPath(); ctx.arc(lx, ly, 6.5, 0, 7); ctx.fill();
    ctx.strokeStyle = "rgba(180,110,20,0.6)"; ctx.lineWidth = 0.8; ctx.beginPath(); ctx.moveTo(lx - 6, ly); ctx.lineTo(lx + 6, ly); ctx.stroke();
    // body + legs
    ctx.fillStyle = "#e9721a";
    ctx.beginPath(); ctx.ellipse(-6, 16 - (p.mv ? bob : 0), 4, 3.5, 0, 0, 7); ctx.ellipse(7, 16 - (p.mv ? 2.2 - bob : 0), 4, 3.5, 0, 0, 7); ctx.fill();
    ctx.fillStyle = "#ff8a1f"; ctx.beginPath(); ctx.ellipse(0, 6, 13, 11, 0, 0, 7); ctx.fill();
    ctx.fillStyle = "#fff1dc"; ctx.beginPath(); ctx.ellipse(3, 9, 7, 6.5, 0, 0, 7); ctx.fill();
    ctx.translate(0, -bob * 0.5);
    // ears
    ctx.fillStyle = "#ff8a1f";
    ctx.beginPath(); ctx.moveTo(-11, -18); ctx.lineTo(-8, -36); ctx.lineTo(1, -24); ctx.closePath(); ctx.moveTo(4, -25); ctx.lineTo(14, -37); ctx.lineTo(16, -18); ctx.closePath(); ctx.fill();
    ctx.fillStyle = "#ffb6a8";
    ctx.beginPath(); ctx.moveTo(-8.5, -22); ctx.lineTo(-7.5, -31); ctx.lineTo(-2.5, -24); ctx.closePath(); ctx.moveTo(7, -24); ctx.lineTo(12.8, -31.5); ctx.lineTo(13.5, -21); ctx.closePath(); ctx.fill();
    // head
    ctx.fillStyle = "#ff8a1f"; ctx.beginPath(); ctx.arc(2, -13, 15, 0, 7); ctx.fill();
    ctx.fillStyle = "#fff1dc"; ctx.beginPath(); ctx.ellipse(8, -7, 9, 6.5, 0, 0, 7); ctx.fill();
    ctx.fillStyle = "#ff8fa3"; ctx.beginPath(); ctx.arc(15.5, -9, 2.3, 0, 7); ctx.fill();
    // big sparkly dark-brown eyes
    ctx.fillStyle = "#3b2314"; ctx.beginPath(); ctx.arc(-1, -15, 3.8, 0, 7); ctx.arc(9, -15, 3.8, 0, 7); ctx.fill();
    ctx.fillStyle = "#fff"; ctx.beginPath(); ctx.arc(0.3, -16.4, 1.4, 0, 7); ctx.arc(10.3, -16.4, 1.4, 0, 7); ctx.fill();
    ctx.beginPath(); ctx.arc(-2, -13.6, 0.6, 0, 7); ctx.arc(8, -13.6, 0.6, 0, 7); ctx.fill();
    ctx.fillStyle = "rgba(255,120,130,0.35)"; ctx.beginPath(); ctx.arc(-4, -8, 2.6, 0, 7); ctx.fill();
    // teal knitted scarf
    ctx.fillStyle = "#1fb5a8"; ctx.beginPath(); ctx.roundRect ? ctx.roundRect(-11, -2, 25, 6, 3) : ctx.rect(-11, -2, 25, 6); ctx.fill();
    ctx.beginPath(); ctx.moveTo(-8, 2); ctx.lineTo(-13, 12); ctx.lineTo(-7, 12); ctx.lineTo(-3, 3); ctx.fill();
    ctx.strokeStyle = "#168a80"; ctx.lineWidth = 1; ctx.beginPath(); for (var k = -8; k < 12; k += 4) { ctx.moveTo(k, -1); ctx.lineTo(k + 2, 3); } ctx.stroke();
    ctx.restore();
    return { x: p.x + p.f * -27, y: p.y - 11 - bob * 0.5 };
  }

  function drawFrame(t) {
    ctx.setTransform(scale, 0, 0, scale, 0, 0);
    var g = ctx.createLinearGradient(0, 0, 0, H);
    g.addColorStop(0, "#141a46"); g.addColorStop(0.55, "#2a1f5c"); g.addColorStop(1, "#1d2a3a");
    ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
    sky.forEach(function (s) { ctx.globalAlpha = 0.35 + 0.35 * Math.sin(t * 2 + s.ph); ctx.fillStyle = "#fff"; ctx.beginPath(); ctx.arc(s.x, s.y, s.r, 0, 7); ctx.fill(); });
    ctx.globalAlpha = 1;
    // moon (top right)
    ctx.fillStyle = "#f6f0d0"; ctx.beginPath(); ctx.arc(W - 46, 46, 20, 0, 7); ctx.fill();
    ctx.fillStyle = "#c9c3a2"; ctx.beginPath(); ctx.arc(W - 52, 42, 3, 0, 7); ctx.arc(W - 40, 52, 2.2, 0, 7); ctx.fill();
    if (!lv) { lv = makeLevel(1); pip = { x: START.x, y: START.y, tx: START.x, ty: START.y, f: 1, glow: 0, dim: 0, mv: false }; }
    lv.decor.forEach(function (d) {
      if (d.t === 0) { ctx.strokeStyle = "#2f5a43"; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.moveTo(d.x - 4 * d.s, d.y); ctx.lineTo(d.x - 6 * d.s, d.y - 8 * d.s); ctx.moveTo(d.x, d.y); ctx.lineTo(d.x, d.y - 10 * d.s); ctx.moveTo(d.x + 4 * d.s, d.y); ctx.lineTo(d.x + 6 * d.s, d.y - 8 * d.s); ctx.stroke(); }
      else { ctx.fillStyle = ["#ff9ad5", "#ffe27a", "#9ad7ff"][Math.floor(d.h * 3)]; ctx.beginPath(); ctx.arc(d.x, d.y, 2.5 * d.s, 0, 7); ctx.fill(); }
    });
    lv.rocks.forEach(drawRock);
    lv.stars.forEach(function (st) { if (!st.got) drawStar(st, t); });
    lv.clouds.forEach(function (c) { drawCloud(c, t); });
    var L = drawPip(pip, t);
    // darkness with a hole of lantern light
    var rad = lv.light * (pip.dim > 0 ? 0.6 : 1) * (1 + 0.18 * pip.glow) * (1 + 0.03 * Math.sin(t * 5));
    dctx.setTransform(scale, 0, 0, scale, 0, 0);
    dctx.globalCompositeOperation = "source-over"; dctx.clearRect(0, 0, W, H);
    dctx.fillStyle = "rgba(6,6,26,0.93)"; dctx.fillRect(0, 0, W, H);
    dctx.globalCompositeOperation = "destination-out";
    var hole = dctx.createRadialGradient(L.x, L.y, rad * 0.3, L.x, L.y, rad);
    hole.addColorStop(0, "rgba(0,0,0,1)"); hole.addColorStop(1, "rgba(0,0,0,0)");
    dctx.fillStyle = hole; dctx.beginPath(); dctx.arc(L.x, L.y, rad, 0, 7); dctx.fill();
    ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.drawImage(dark, 0, 0);
    ctx.setTransform(scale, 0, 0, scale, 0, 0);
    // warm lantern glow + faint twinkles so little explorers can spot stars in the dark
    ctx.globalCompositeOperation = "lighter";
    var wg = ctx.createRadialGradient(L.x, L.y, 2, L.x, L.y, 40 + 30 * pip.glow);
    wg.addColorStop(0, "rgba(255,200,90,0.45)"); wg.addColorStop(1, "rgba(255,200,90,0)");
    ctx.fillStyle = wg; ctx.beginPath(); ctx.arc(L.x, L.y, 70, 0, 7); ctx.fill();
    ctx.globalCompositeOperation = "source-over";
    lv.stars.forEach(function (st) {
      if (st.got) return;
      var a = 0.22 + 0.2 * Math.sin(t * 3 + st.ph);
      ctx.globalAlpha = Math.max(0, a); ctx.fillStyle = st.c; starPath(ctx, st.x, st.y, 5); ctx.fill();
    });
    ctx.globalAlpha = 1;
    parts.forEach(function (q) { ctx.globalAlpha = Math.max(0, q.l / 0.7); ctx.fillStyle = q.c; starPath(ctx, q.x, q.y, 3.5); ctx.fill(); });
    ctx.globalAlpha = 1;
    if (playing && hintT > 0) {
      ctx.globalAlpha = Math.min(1, hintT); ctx.fillStyle = "rgba(10,10,40,0.7)";
      ctx.fillRect(W / 2 - 120, 62, 240, 34); ctx.fillStyle = "#fff"; ctx.font = "600 15px system-ui"; ctx.textAlign = "center";
      ctx.fillText(lv.n === 1 ? "👆 Tap where Pip should go" : "Find " + lv.stars.length + " stars!", W / 2, 84); ctx.textAlign = "left"; ctx.globalAlpha = 1;
    }
  }

  // ---------- screens ----------
  var OVS = ["ovStart", "ovLevels", "ovDone", "ovEnd", "ovPause"];
  function show(id) { OVS.forEach(function (o) { var el = $(o); if (el) el.hidden = o !== id; }); if (id) $("pipHud").hidden = id !== "ovPause"; }
  function levelGrid() {
    var h = "";
    for (var i = 1; i <= LEVELS; i++) {
      var lock = i > (save.unlocked || 1), s = save.stars[i] || 0;
      h += '<button type="button" class="lv' + (lock ? " lock" : "") + '" data-lv="' + i + '"' + (lock ? ' disabled aria-label="Level ' + i + ' locked"' : ' aria-label="Level ' + i + '"') + '><b>' + (lock ? "🔒" : i) + '</b><i>' + (lock ? "" : "★★★".slice(0, s) + '<em>' + "★★★".slice(0, 3 - s) + '</em>') + '</i></button>';
    }
    $("lvGrid").innerHTML = h; $("lvTotal").textContent = totalStars() + " / " + LEVELS * 3 + " ★";
  }
  stage.addEventListener("click", function (e) {
    var b = e.target.closest("[data-act],[data-lv]"); if (!b) return;
    audio();
    if (b.hasAttribute("data-lv")) { track("level_select", { level: +b.getAttribute("data-lv") }); startLevel(+b.getAttribute("data-lv")); return; }
    var a = b.getAttribute("data-act");
    if (a === "play") { track("game_start", { from_level: save.unlocked || 1 }); startLevel(Math.min(LEVELS, save.unlocked || 1)); }
    else if (a === "levels") { playing = false; levelGrid(); show("ovLevels"); }
    else if (a === "home") { playing = false; $("pipHud").hidden = true; show("ovStart"); drawFrame(0); }
    else if (a === "next") startLevel(Math.min(LEVELS, lv.n + 1));
    else if (a === "again") startLevel(lv.n);
    else if (a === "pause") { paused = true; show("ovPause"); }
    else if (a === "resume") { paused = false; last = performance.now() / 1000; show(null); $("pipHud").hidden = false; }
    else if (a === "mute") { save.muted = !save.muted; store(); muteIcon(); track("sound_toggle", { muted: save.muted }); }
    else if (a === "reset") { if (confirm("Start again from level 1? Your stars on this device will be cleared.")) { save = { unlocked: 1, stars: {}, muted: save.muted }; store(); levelGrid(); track("progress_reset"); } }
  });
  function muteIcon() { [].forEach.call(document.querySelectorAll("[data-act=mute]"), function (b) { b.textContent = save.muted ? "🔇" : "🔊"; b.setAttribute("aria-pressed", save.muted ? "true" : "false"); }); }
  document.addEventListener("visibilitychange", function () { if (document.hidden && playing && !paused) { paused = true; show("ovPause"); } });
  window.addEventListener("resize", resize);
  muteIcon();
  var cont = $("startContinue"); if (cont && (save.unlocked || 1) > 1) cont.textContent = "Continue · level " + save.unlocked;
  resize(); show("ovStart");
})();
