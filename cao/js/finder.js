// "What can I get with my points?" finder + "My top CAO choices" share card.
// Everything runs in the browser from data/courses.json. Nothing is sent anywhere.
(function () {
  var form = document.getElementById("finder");
  if (!form) return;
  var out = document.getElementById("finderOut"), listEl = document.getElementById("myList"), cardBox = document.getElementById("cardBox");
  var inp = document.getElementById("fPts"), selCounty = document.getElementById("fCounty"), selArea = document.getElementById("fArea"), selLevel = document.getElementById("fLevel");
  var DATA = null, META = null, picks = [];
  function track(n, p) { if (window.TAVION && TAVION.track) TAVION.track(n, p || {}); }
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); }
  function pts(v) { // "456*" -> {n:456, rnd:true}; "#600" -> test; "AQA"/"" -> null
    v = String(v || "").replace(/^,/, "");
    var m = v.match(/^(#?)(\d+)(\*?)$/);
    return m ? { n: +m[2], test: !!m[1], rnd: !!m[3] } : null;
  }
  try { picks = JSON.parse(localStorage.getItem("tavion_cao_picks") || "[]"); } catch (e) { picks = []; }
  try { var p = localStorage.getItem("tavion_cao_pts"); if (p && !inp.value) inp.value = p; } catch (e) {}
  var q = new URLSearchParams(location.search); if (q.get("pts")) inp.value = q.get("pts");
  function save() { try { localStorage.setItem("tavion_cao_picks", JSON.stringify(picks)); } catch (e) {} }

  fetch("data/courses.json").then(function (r) { return r.json(); }).then(function (d) {
    DATA = d.courses; META = d.meta;
    var counties = {}; DATA.forEach(function (c) { counties[c[4]] = 1; });
    Object.keys(counties).sort().forEach(function (k) { selCounty.insertAdjacentHTML("beforeend", '<option>' + esc(k) + '</option>'); });
    Object.keys(META.areas).forEach(function (k) { selArea.insertAdjacentHTML("beforeend", '<option value="' + k + '">' + esc(META.areas[k]) + '</option>'); });
    renderPicks();
    if (inp.value) run(false);
  });

  function run(trk) {
    if (!DATA) return;
    var v = parseInt(inp.value, 10);
    if (!isFinite(v) || v < 0 || v > 625) { out.innerHTML = '<p class="muted">Enter your points (0–625). Not sure? <a href="./">Work them out from your grades</a>.</p>'; return; }
    try { localStorage.setItem("tavion_cao_pts", v); } catch (e) {}
    var county = selCounty.value, area = selArea.value, level = selLevel.value, inReach = [], close = [];
    DATA.forEach(function (c) {
      if (county && c[4] !== county) return;
      if (area && c[5] !== area) return;
      if (level && String(c[3]) !== level) return;
      var p = pts(c[6]); if (!p || p.n > 625) return;
      if (p.n <= v) inReach.push([c, p]); else if (p.n - v <= 25) close.push([c, p]);
    });
    inReach.sort(function (a, b) { return b[1].n - a[1].n; });
    close.sort(function (a, b) { return a[1].n - b[1].n; });
    var html = '<div class="card"><p style="margin:0"><strong>' + inReach.length + ' courses</strong> had a 2026 Round 1 cut-off at or below <strong>' + v + ' points</strong>' +
      (close.length ? ', and <strong>' + close.length + '</strong> more were within 25 points' : '') + '.</p>' +
      '<p class="muted small" style="margin:6px 0 0">Tap ☆ to add a course to your list, then make a shareable card. Points change every year, so this is a guide, not a promise.</p></div>';
    if (close.length) html += '<h3>🤞 Just above your points (worth listing higher up)</h3>' + table(close.slice(0, 15));
    html += '<h3>✅ Within reach on 2026 points</h3>' + (inReach.length ? table(inReach.slice(0, 60)) : '<p class="muted">No courses match these filters. Try fewer filters.</p>');
    if (inReach.length > 60) html += '<p class="muted small">Showing the 60 highest. Narrow it with the county, subject or level filters.</p>';
    out.innerHTML = html;
    if (trk) track("finder_search", { score: v, county: county || "any", area: area || "any", level: level || "any", results: inReach.length });
  }
  function table(rows) {
    return '<div class="tbl"><table><thead><tr><th></th><th>Course</th><th>College</th><th>2026</th></tr></thead><tbody>' + rows.map(function (r) {
      var c = r[0], on = picks.indexOf(c[0]) >= 0;
      return '<tr><td><button type="button" class="star' + (on ? ' on' : '') + '" data-code="' + c[0] + '" aria-label="Add ' + esc(c[1]) + ' to my list">' + (on ? '★' : '☆') + '</button></td>' +
        '<td><a href="' + c[9] + '">' + esc(c[1]) + '</a> <span class="muted small">' + c[0] + ' · L' + c[3] + '</span></td><td>' + esc(META.colleges[c[2]] || c[2]) + '</td><td>' + esc(c[6]) + '</td></tr>';
    }).join("") + '</tbody></table></div>';
  }
  function byCode(code) { for (var i = 0; i < DATA.length; i++) if (DATA[i][0] === code) return DATA[i]; return null; }
  function renderPicks() {
    if (!DATA) return;
    picks = picks.filter(byCode);
    if (!picks.length) { listEl.innerHTML = '<p class="muted small" style="margin:0">Your list is empty. Tap ☆ next to a course.</p>'; cardBox.hidden = true; return; }
    listEl.innerHTML = '<ol class="picks">' + picks.map(function (code, i) {
      var c = byCode(code);
      return '<li><span><strong>' + esc(c[1]) + '</strong> <span class="muted small">' + code + ' · ' + esc(META.colleges[c[2]] || c[2]) + '</span></span>' +
        '<span class="pk-btns"><button type="button" class="mini" data-up="' + i + '" aria-label="Move up">↑</button><button type="button" class="mini" data-rm="' + i + '" aria-label="Remove">✕</button></span></li>';
    }).join("") + '</ol>';
    cardBox.hidden = false;
  }
  out.addEventListener("click", function (e) {
    var b = e.target.closest(".star"); if (!b) return;
    var code = b.getAttribute("data-code"), i = picks.indexOf(code);
    if (i >= 0) picks.splice(i, 1); else if (picks.length < 10) { picks.push(code); track("finder_pick", { label: code }); }
    else { alert("Your list has 10 courses already – the CAO allows 10 per list."); return; }
    save(); renderPicks(); b.classList.toggle("on", i < 0); b.textContent = i < 0 ? "★" : "☆";
  });
  listEl.addEventListener("click", function (e) {
    var up = e.target.getAttribute("data-up"), rm = e.target.getAttribute("data-rm");
    if (up !== null && +up > 0) { var t = picks[+up - 1]; picks[+up - 1] = picks[+up]; picks[+up] = t; }
    else if (rm !== null) picks.splice(+rm, 1); else return;
    save(); renderPicks(); run(false);
  });
  form.addEventListener("submit", function (e) { e.preventDefault(); run(true); });
  [selCounty, selArea, selLevel].forEach(function (s) { s.addEventListener("change", function () { run(false); }); });

  // ---- share card (1080x1080 PNG) ----
  function wrap(ctx, text, max) {
    var words = text.split(" "), lines = [], cur = "";
    words.forEach(function (w) { var t = cur ? cur + " " + w : w; if (ctx.measureText(t).width > max && cur) { lines.push(cur); cur = w; } else cur = t; });
    if (cur) lines.push(cur); return lines;
  }
  function draw() {
    var cv = document.createElement("canvas"); cv.width = 1080; cv.height = 1080;
    var x = cv.getContext("2d"), g = x.createLinearGradient(0, 0, 1080, 1080);
    g.addColorStop(0, "#1e1b4b"); g.addColorStop(1, "#4338ca"); x.fillStyle = g; x.fillRect(0, 0, 1080, 1080);
    x.fillStyle = "#169b62"; x.fillRect(0, 0, 360, 14); x.fillStyle = "#ffffff"; x.fillRect(360, 0, 360, 14); x.fillStyle = "#ff883e"; x.fillRect(720, 0, 360, 14);
    x.fillStyle = "#c7d2fe"; x.font = "bold 34px system-ui, Segoe UI, Arial"; x.fillText("🎓 CAO 2027", 70, 100);
    x.fillStyle = "#ffffff"; x.font = "bold 70px system-ui, Segoe UI, Arial"; x.fillText("My top CAO choices", 70, 185);
    var top = picks.slice(0, 5), y = 270;
    top.forEach(function (code, i) {
      var c = byCode(code); if (!c) return;
      x.fillStyle = "rgba(255,255,255,.12)"; x.fillRect(70, y - 52, 940, 128);
      x.fillStyle = "#a5b4fc"; x.font = "bold 56px system-ui, Segoe UI, Arial"; x.fillText(String(i + 1), 95, y + 30);
      x.fillStyle = "#ffffff"; x.font = "bold 36px system-ui, Segoe UI, Arial";
      var l = wrap(x, c[1], 820); x.fillText(l[0] + (l.length > 1 ? "…" : ""), 165, y + 4);
      x.fillStyle = "#c7d2fe"; x.font = "28px system-ui, Segoe UI, Arial";
      x.fillText((META.colleges[c[2]] || c[2]) + " · " + code + (pts(c[6]) ? " · 2026: " + c[6] + " pts" : ""), 165, y + 48);
      y += 148;
    });
    if (picks.length > 5) { x.fillStyle = "#c7d2fe"; x.font = "28px system-ui, Segoe UI, Arial"; x.fillText("+ " + (picks.length - 5) + " more on my list", 70, y - 10); }
    x.fillStyle = "#ffffff"; x.font = "bold 34px system-ui, Segoe UI, Arial"; x.fillText("CAO closes 1 February 2027 · 17:00", 70, 985);
    x.fillStyle = "#a5b4fc"; x.font = "30px system-ui, Segoe UI, Arial"; x.fillText("Make yours free: tavion.ie/cao/what-can-i-get.html", 70, 1035);
    return cv;
  }
  document.getElementById("mkCard").addEventListener("click", function () {
    var cv = draw(), img = document.getElementById("cardImg");
    img.src = cv.toDataURL("image/png"); img.hidden = false;
    document.getElementById("cardActs").hidden = false;
    track("share_card_create", { label: "cao_top_choices", count: picks.length });
    document.getElementById("dlCard").onclick = function () {
      var a = document.createElement("a"); a.href = img.src; a.download = "my-cao-choices.png"; document.body.appendChild(a); a.click(); a.remove();
      track("share_card_download", { label: "cao_top_choices" });
    };
    var sh = document.getElementById("shCard");
    sh.hidden = !(navigator.canShare);
    sh.onclick = function () {
      cv.toBlob(function (b) {
        var f = new File([b], "my-cao-choices.png", { type: "image/png" });
        if (navigator.canShare && navigator.canShare({ files: [f] })) {
          navigator.share({ files: [f], text: "My top CAO choices – make yours free: https://tavion.ie/cao/what-can-i-get.html" }).then(function () { track("share", { method: "native_card", label: "cao_top_choices" }); }).catch(function () {});
        }
      });
    };
  });
})();
