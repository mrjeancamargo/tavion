// Countdown + annual leave planner UI. Dates and rules live in holidays.js (window.IEHOL).
(function () {
  "use strict";
  var H = window.IEHOL, KEY = "tavion_hol_v1";
  var $ = function (id) { return document.getElementById(id); };
  function fmt(s, opts) { var p = s.split("-"); return new Date(Date.UTC(+p[0], +p[1] - 1, +p[2])).toLocaleDateString("en-IE", Object.assign({ timeZone: "UTC" }, opts || { weekday: "short", day: "numeric", month: "short" })); }
  function todayIso() { var t = new Date(); return t.getFullYear() + "-" + String(t.getMonth() + 1).padStart(2, "0") + "-" + String(t.getDate()).padStart(2, "0"); }

  var nx = H.nextHoliday(todayIso()), cd = $("countdown");
  if (nx && cd) {
    cd.querySelector(".amt").textContent = nx.days === 0 ? "Today! 🎉" : nx.days + (nx.days === 1 ? " day" : " days");
    cd.querySelector("p").textContent = nx.holiday.name + " – " + fmt(nx.holiday.date, { weekday: "long", day: "numeric", month: "long", year: "numeric" });
  }

  var form = $("planForm"), out = $("result");
  if (!form) return;
  // Last year's plans are no use to anyone: drop years that are over.
  [].slice.call($("year").options).forEach(function (o) { if (+o.value < new Date().getFullYear()) o.remove(); });
  function setYear(y) { if ([].some.call($("year").options, function (o) { return o.value === String(y); })) $("year").value = y; }
  function setWork(list) { [].forEach.call($("workDays").querySelectorAll("input"), function (i) { i.checked = list.indexOf(+i.value) >= 0; }); }
  function setStyle(s) { var r = form.querySelector('input[name="style"][value="' + (s === "long" ? "long" : "weekends") + '"]'); if (r) r.checked = true; }
  function getStyle() { var r = form.querySelector('input[name="style"]:checked'); return r ? r.value : "weekends"; }
  var q = new URLSearchParams(location.search);
  // A shared plan opens exactly as it was sent, and isn't saved over the visitor's own settings unless they change something.
  var shared = /^#plan=(\d{1,2})\.(\d{4})\.([0-6]{1,7})\.(weekends|long)(?:\.(\d{4}-\d\d-\d\d))?$/.exec(location.hash);
  if (shared && (![].some.call($("year").options, function (o) { return o.value === shared[2]; }) || (shared[5] && (shared[5].slice(0, 4) !== shared[2] || isNaN(Date.parse(shared[5])))))) shared = null;
  try { var s = JSON.parse(localStorage.getItem(KEY)); if (s) { if (s.leave) $("leave").value = s.leave; if (s.year) setYear(s.year); if (s.style) setStyle(s.style); $("school").checked = !!s.school;
    if (s.work) setWork(s.work); } } catch (e) {}
  if (q.get("leave")) $("leave").value = q.get("leave");
  if (q.get("year")) setYear(q.get("year"));
  if (q.get("style")) setStyle(q.get("style"));
  if (shared) { $("leave").value = shared[1]; setYear(shared[2]); setWork(shared[3].split("").map(Number)); setStyle(shared[4]); }

  function schoolBreaks(year) {
    var out = [];
    Object.keys(H.SCHOOL).forEach(function (sy) { H.SCHOOL[sy].forEach(function (b) { if (b[1].slice(0, 4) == year || b[2].slice(0, 4) == year) out.push(b); }); });
    return out;
  }
  function saveFile(name, text) {
    var a = document.createElement("a"), url = URL.createObjectURL(new Blob([text], { type: "text/calendar;charset=utf-8" }));
    a.href = url; a.download = name; document.body.appendChild(a); a.click(); a.remove();
    setTimeout(function () { URL.revokeObjectURL(url); }, 60000);
  }
  function track(n, p) { if (window.TAVION && TAVION.track) TAVION.track(n, p); }
  function render(scroll) {
    var leave = Math.max(1, Math.min(40, parseInt($("leave").value, 10) || 0)), year = +$("year").value;
    var work = [].filter.call($("workDays").querySelectorAll("input"), function (i) { return i.checked; }).map(function (i) { return +i.value; });
    var style = getStyle();
    if (!shared) try { localStorage.setItem(KEY, JSON.stringify({ leave: leave, year: year, work: work, style: style, school: $("school").checked })); } catch (e) {}
    if (!work.length) { out.innerHTML = '<p class="callout warn">Tick the days you normally work.</p>'; return null; }
    var from = shared ? shared[5] || null : year === new Date().getFullYear() ? todayIso() : null;
    var p = H.plan(year, leave, { workDays: work, from: from, style: style });
    var h = (shared ? '<p class="callout">👋 This plan was shared with you. Change anything above to make your own.</p>' : "") + '<div class="pts-hero"><div class="tl">' + p.used + ' days of leave</div><div class="amt">' + p.daysOff + ' days off</div><p>' + (p.used ? (p.daysOff / p.used).toFixed(1) + " days off for every day of leave" : "No breaks left this year") + (from ? " · from " + (from === todayIso() ? "today" : fmt(from)) : "") + "</p></div>";
    if (p.breaks.length) h += '<div class="table-wrap"><table><thead><tr><th>Time off</th><th>Book leave</th><th class="num">Leave</th><th class="num">Off</th></tr></thead><tbody>' + p.breaks.map(function (b) {
      return "<tr><td><strong>" + fmt(b.from) + " – " + fmt(b.to) + "</strong>" + (b.holidays.length ? "<br><small>" + b.holidays.join(", ") + "</small>" : "") + "</td><td>" + fmt(b.leaveFrom) + (b.leave === 2 && Date.parse(b.leaveTo) - Date.parse(b.leaveFrom) > 864e5 ? " and " + fmt(b.leaveTo) : b.leaveTo !== b.leaveFrom ? " – " + fmt(b.leaveTo) : "") + '</td><td class="num">' + b.leave + '</td><td class="num"><strong>' + b.daysOff + "</strong></td></tr>";
    }).join("") + "</tbody></table></div>";
    if (p.breaks.length) {
      h += '<p class="small muted">Days off include the weekends and bank holidays in each break.</p>';
      var goodFri = H.goodFriday(year);
      if (p.breaks.some(function (b) { return b.leaveDays.indexOf(goodFri) >= 0; })) h += '<p class="small">💡 Good Friday (' + fmt(goodFri) + ") isn't a bank holiday, but many workplaces close anyway. Check before you use a leave day on it.</p>";
      h += '<div class="btn-row"><button type="button" class="btn primary" id="planCal">📆 Save to my calendar</button><a class="btn" id="planWa" target="_blank" rel="noopener">💬 Share on WhatsApp</a><button type="button" class="btn" id="planCopy">🔗 Copy link to this plan</button></div>';
    }
    if (p.used < leave) h += '<p class="small muted">' + (leave - p.used) + " day(s) left over – use them for a longer summer break or bridge any week.</p>";
    if ($("school").checked) {
      var sb = schoolBreaks(year);
      h += '<h3>School holidays ' + year + '</h3><ul class="notes">' + sb.map(function (b) { return "<li><strong>" + b[0] + ":</strong> " + fmt(b[1]) + " – " + fmt(b[2]) + "</li>"; }).join("") + '</ul><p class="small"><a href="school-holidays.html">All school holiday dates →</a></p>';
    }
    h += '<div class="btn-row"><a class="btn" href="ireland-public-holidays.ics" download data-track="ics_download" data-label="planner">📆 Add all bank holidays to your calendar</a></div>';
    h += '<p class="small">Your employer decides when leave is taken and must consult you at least a month before – ask early. <a href="annual-leave.html">Annual leave rules →</a></p>';
    out.innerHTML = h;
    if (p.breaks.length) {
      var link = location.origin + location.pathname + "#plan=" + [leave, year, work.slice().sort().join(""), style].concat(from ? [from] : []).join(".");
      $("planWa").href = "https://wa.me/?text=" + encodeURIComponent("My time off in " + year + ": " + p.used + (p.used === 1 ? " day" : " days") + " of leave, " + p.daysOff + " days off. See the dates: " + link);
      $("planWa").addEventListener("click", function () { track("plan_share", { label: "whatsapp" }); });
      $("planCal").addEventListener("click", function () { saveFile("my-leave-" + year + ".ics", H.planIcs(p)); track("ics_download", { label: "my_plan" }); });
      $("planCopy").addEventListener("click", function () {
        var btn = this, done = function () { btn.textContent = "✓ Link copied"; setTimeout(function () { btn.textContent = "🔗 Copy link to this plan"; }, 2500); };
        var ask = function () { window.prompt("Copy this link:", link); };
        track("plan_share", { label: "copy" });
        if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(link).then(done, ask); else ask();
      });
    }
    if (window.TAVION && TAVION.next) TAVION.next(out, [{ t: "Your take-home pay for the year", s: "After tax, USC and PRSI – Budget 2027", href: "../salary/", label: "holidays_to_salary" }, { t: "Are you owed a tax refund?", s: "Most people never claim – check in 2 minutes", href: "../tax-refund/", label: "holidays_to_taxrefund" }]);
    if (scroll) out.scrollIntoView({ behavior: "smooth", block: "start" });
    return p;
  }
  // A shared link opened while the page is already open only changes the hash.
  window.addEventListener("hashchange", function () { if (/^#plan=/.test(location.hash)) location.reload(); });
  function changed() { if (shared) { shared = null; history.replaceState(null, "", location.pathname + location.search + "#planner"); } render(); }
  form.addEventListener("input", changed);
  form.addEventListener("change", changed);
  form.addEventListener("submit", function (e) { e.preventDefault(); var p = render(true); if (p && window.TAVION && TAVION.track) TAVION.track("leave_plan", { total: p.leave, score: p.daysOff, label: String(p.year) + "_" + p.style }); });
  render(!!shared);
})();
