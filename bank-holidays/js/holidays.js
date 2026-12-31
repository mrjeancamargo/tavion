/*
 * IEHOL – Irish public (bank) holidays, school breaks and an annual-leave planner.
 * Rules: Organisation of Working Time Act 1997 (as amended) – see Citizens Information "Public holidays".
 *   https://www.citizensinformation.ie/en/employment/employment-rights-and-conditions/leave-and-holidays/public-holidays/
 * School breaks: Department of Education Circular 0018/2026.
 * Used by the planner in the browser and by tools/build_holidays.py (through Node).
 */
(function (root) {
  var NAMES = {
    newyear: "New Year's Day", brigid: "St Brigid's Day", patrick: "St Patrick's Day", easter: "Easter Monday", may: "May Bank Holiday",
    june: "June Bank Holiday", august: "August Bank Holiday", october: "October Bank Holiday", christmas: "Christmas Day", stephen: "St Stephen's Day"
  };
  var ORDER = ["newyear", "brigid", "patrick", "easter", "may", "june", "august", "october", "christmas", "stephen"];
  var DAY = 86400000;
  function d(y, m, day) { return new Date(Date.UTC(y, m - 1, day)); }
  function iso(dt) { return dt.toISOString().slice(0, 10); }
  function parse(s) { var p = s.split("-"); return d(+p[0], +p[1], +p[2]); }
  function add(dt, n) { return new Date(dt.getTime() + n * DAY); }
  function dow(dt) { return dt.getUTCDay(); } // 0 Sun .. 6 Sat

  // Easter Sunday (Anonymous Gregorian algorithm)
  function easterSunday(y) {
    var a = y % 19, b = Math.floor(y / 100), c = y % 100, dd = Math.floor(b / 4), e = b % 4, f = Math.floor((b + 8) / 25), g = Math.floor((b - f + 1) / 3),
      h = (19 * a + b - dd - g + 15) % 30, i = Math.floor(c / 4), k = c % 4, l = (32 + 2 * e + 2 * i - h - k) % 7, m = Math.floor((a + 11 * h + 22 * l) / 451),
      month = Math.floor((h + l - 7 * m + 114) / 31), day = ((h + l - 7 * m + 114) % 31) + 1;
    return d(y, month, day);
  }
  function firstMonday(y, m) { var x = d(y, m, 1); while (dow(x) !== 1) x = add(x, 1); return x; }
  function lastMonday(y, m) { var x = d(y, m + 1, 1); x = add(x, -1); while (dow(x) !== 1) x = add(x, -1); return x; }

  function publicHolidays(y) {
    var feb1 = d(y, 2, 1);
    var list = [
      ["newyear", d(y, 1, 1)],
      ["brigid", dow(feb1) === 5 ? feb1 : firstMonday(y, 2)],
      ["patrick", d(y, 3, 17)],
      ["easter", add(easterSunday(y), 1)],
      ["may", firstMonday(y, 5)], ["june", firstMonday(y, 6)], ["august", firstMonday(y, 8)], ["october", lastMonday(y, 10)],
      ["christmas", d(y, 12, 25)], ["stephen", d(y, 12, 26)]
    ];
    if (y < 2023) list.splice(1, 1); // St Brigid's Day public holiday from 2023
    return list.map(function (x) { var w = dow(x[1]); return { key: x[0], name: NAMES[x[0]], date: iso(x[1]), weekday: w, weekend: w === 0 || w === 6 }; });
  }

  // School breaks (Circular 0018/2026). Post-primary dates for February; primary schools may close only Thu–Fri.
  var SCHOOL = {
    "2026-27": [["October mid-term", "2026-10-26", "2026-10-30"], ["Christmas", "2026-12-23", "2027-01-05"], ["February mid-term", "2027-02-15", "2027-02-19"], ["Easter", "2027-03-22", "2027-04-02"]],
    "2027-28": [["October mid-term", "2027-10-25", "2027-10-29"], ["Christmas", "2027-12-23", "2028-01-05"], ["February mid-term", "2028-02-21", "2028-02-25"], ["Easter", "2028-04-10", "2028-04-21"]],
    "2028-29": [["October mid-term", "2028-10-30", "2028-11-03"], ["Christmas", "2028-12-23", "2029-01-05"], ["February mid-term", "2029-02-12", "2029-02-16"], ["Easter", "2029-03-26", "2029-04-06"]]
  };

  function isOff(dt, holSet, workDays) { return workDays.indexOf(dow(dt)) < 0 || !!holSet[iso(dt)]; }

  // Days of the year plus the start of the next one, so a Christmas break can run past 31 December.
  // Leave can only be booked on days inside the year (index < n).
  function calendar(year, workDays, from) {
    var holSet = {}, days = [], start = d(year, 1, 1), end = d(year, 12, 31), f = from ? parse(from) : start, n = 0;
    publicHolidays(year).concat(publicHolidays(year + 1)).forEach(function (h) { holSet[h.date] = h.name; });
    if (f > start) start = f;
    for (var x = start; x <= add(end, 14); x = add(x, 1)) { days.push({ dt: x, off: isOff(x, holSet, workDays), hol: holSet[iso(x)] || null }); if (x <= end) n++; }
    return { days: days, n: n };
  }
  // Every break worth considering: leave on working days i..j, stretched over the days off on either side.
  // At least ONE side must touch a day off - so the Friday before a bank holiday Monday counts (1 day of leave, 4 days off).
  function candidates(cal, maxLeave) {
    var days = cal.days, n = cal.n, out = [];
    for (var i = 0; i < n; i++) {
      if (days[i].off) continue;
      for (var j = i, used = 0; j < n; j++) {
        if (days[j].off) continue;
        if (++used > maxLeave) break;
        if (!(i > 0 && days[i - 1].off) && !days[j + 1].off) continue;
        var s = i, e = j, hol = false;
        while (s > 0 && days[s - 1].off) s--;
        while (e < days.length - 1 && days[e + 1].off) e++;
        for (var k = s; k <= e; k++) if (days[k].hol) hol = true;
        out.push({ s: s, e: e, i: i, j: j, leave: used, total: e - s + 1, hol: hol });
      }
    }
    return out.sort(function (a, b) { return a.e - b.e || a.s - b.s; });
  }
  function toBreak(cal, c) {
    var hn = [], ld = [], days = cal.days;
    for (var k = c.s; k <= c.e; k++) if (days[k].hol) hn.push(days[k].hol);
    for (k = c.i; k <= c.j; k++) if (!days[k].off) ld.push(iso(days[k].dt));
    return { from: iso(days[c.s].dt), to: iso(days[c.e].dt), leaveFrom: ld[0], leaveTo: ld[ld.length - 1], leaveDays: ld, leave: c.leave, daysOff: c.total, holidays: hn };
  }
  function clash(a, b) { return a.s <= b.e + 1 && b.s <= a.e + 1; } // overlapping, or back to back

  // Most days off in total: weighted interval scheduling with a leave budget.
  function pickMost(cands, L) {
    var m = cands.length, best = [], choice = [], a, b;
    var prev = cands.map(function (c, idx) { for (var p = idx - 1; p >= 0; p--) if (cands[p].e < c.s - 1) return p; return -1; });
    for (a = 0; a <= m; a++) { best.push(new Array(L + 1).fill(0)); choice.push(new Array(L + 1).fill(false)); }
    for (a = 1; a <= m; a++) {
      var c = cands[a - 1];
      for (b = 0; b <= L; b++) {
        var skip = best[a - 1][b], take = c.leave <= b ? best[prev[a - 1] + 1][b - c.leave] + c.total + (c.hol ? 0.01 : 0) : -1;
        if (take > skip + 1e-9) { best[a][b] = take; choice[a][b] = true; } else best[a][b] = skip;
      }
    }
    var picks = [], bb = L;
    for (a = m; a > 0;) { if (choice[a][bb]) { picks.unshift(cands[a - 1]); bb -= cands[a - 1].leave; a = prev[a - 1] + 1; } else a--; }
    return spread(picks, cands);
  }
  // Breaks with no bank holiday are worth the same in any week, so space them out over the year instead of bunching them in January.
  function spread(picks, cands) {
    var out = picks.filter(function (p) { return p.hol; }), plain = picks.filter(function (p) { return !p.hol; });
    for (var q = 0; q < plain.length; q++) {
      var bestC = null, bestGap = -1;
      cands.forEach(function (c) {
        if (c.hol || c.leave !== plain[q].leave || c.total !== plain[q].total) return;
        if (out.some(function (o) { return clash(o, c); })) return;
        var gap = Math.min.apply(null, [400].concat(out.map(function (o) { return o.e < c.s ? c.s - o.e : o.s - c.e; })));
        if (gap > bestGap) { bestGap = gap; bestC = c; }
      });
      if (!bestC) return picks;
      out.push(bestC);
    }
    return out.sort(function (a, b) { return a.s - b.s; });
  }
  // One or two long breaks: at most two, each using at least 4 days of leave (or all of it, if there's less)
  // and at most 10, or half the leave if that's more, so 20 days gives two proper breaks rather than one week and one month.
  function pickLong(cands, L) {
    var min = Math.min(L, 4), max = Math.max(10, Math.ceil(L / 2)), list = cands.filter(function (c) { return c.leave >= min && c.leave <= max; }), best = null, score = 0;
    // upTo[l] = best single break seen so far (ending before the current one) that uses l days or fewer
    var upTo = new Array(L + 1).fill(null), ptr = 0;
    function val(c) { return c ? c.total + (c.hol ? 0.01 : 0) - c.leave * 1e-5 : 0; }
    list.slice().sort(function (a, b) { return a.s - b.s || a.e - b.e; }).forEach(function (c) {
      while (ptr < list.length && list[ptr].e < c.s - 1) { var x = list[ptr++]; for (var l = x.leave; l <= L; l++) if (val(x) > val(upTo[l]) + 1e-9) upTo[l] = x; }
      var first = upTo[L - c.leave], v = val(c) + val(first);
      if (v > score + 1e-9) { score = v; best = first ? [first, c] : [c]; }
    });
    return best || [];
  }

  /*
   * plan(year, leave, opts) – best days to book for `leave` days of annual leave.
   * opts: { workDays: [1,2,3,4,5], from: "YYYY-MM-DD" (skip dates before), style: "weekends" | "long" }
   *   weekends (default) – the most days off in total, which means lots of long weekends
   *   long – one or two long breaks
   * Days off count the weekends and bank holidays joined to the leave.
   */
  function plan(year, leave, opts) {
    opts = opts || {};
    var cal = calendar(year, opts.workDays || [1, 2, 3, 4, 5], opts.from), long = opts.style === "long";
    var cands = candidates(cal, long ? leave : Math.min(leave, 9));
    var breaks = (long ? pickLong(cands, leave) : pickMost(cands, leave)).map(function (c) { return toBreak(cal, c); });
    var used = breaks.reduce(function (s, x) { return s + x.leave; }, 0), off = breaks.reduce(function (s, x) { return s + x.daysOff; }, 0);
    return { year: year, leave: leave, style: long ? "long" : "weekends", used: used, daysOff: off, breaks: breaks, ratio: used ? off / used : 0 };
  }
  // Best short break (1–2 days of leave) and best longer one (3–5 days) around one bank holiday, Monday–Friday week.
  function around(year, key) {
    var cal = calendar(year, [1, 2, 3, 4, 5]), date = publicHolidays(year).filter(function (h) { return h.key === key; })[0].date;
    var c = candidates(cal, 5).filter(function (x) { return x.hol && cal.days.slice(x.s, x.e + 1).some(function (q) { return iso(q.dt) === date; }); });
    function best(lo, hi) {
      return c.filter(function (x) { return x.leave >= lo && x.leave <= hi; }).sort(function (a, b) { return b.total / b.leave - a.total / a.leave || b.total - a.total || a.s - b.s; })[0];
    }
    return [best(1, 2), best(3, 5)].filter(function (x) { return x; }).map(function (x) { return toBreak(cal, x); });
  }
  // Calendar file with the leave days of a plan: one all-day entry for each run of days in a row.
  function planIcs(p) {
    var lines = ["BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//Tavion//Leave plan//EN", "CALSCALE:GREGORIAN"];
    p.breaks.forEach(function (b) {
      var runs = [];
      b.leaveDays.forEach(function (x) { var r = runs[runs.length - 1]; if (r && iso(add(parse(r[1]), 1)) === x) r[1] = x; else runs.push([x, x]); });
      runs.forEach(function (r) {
        var s = r[0].replace(/-/g, ""), e = iso(add(parse(r[1]), 1)).replace(/-/g, "");
        lines.push("BEGIN:VEVENT", "UID:leave-" + s + "-" + e + "@tavion.ie", "DTSTAMP:" + s + "T000000Z", "DTSTART;VALUE=DATE:" + s, "DTEND;VALUE=DATE:" + e,
          "SUMMARY:Annual leave (planned)", "DESCRIPTION:" + b.daysOff + " days off in a row. Check the dates with your employer before you book anything.", "TRANSP:TRANSPARENT", "END:VEVENT");
      });
    });
    lines.push("END:VCALENDAR");
    return lines.join("\r\n") + "\r\n";
  }

  // Long weekends: public holidays on Monday/Friday (3 days) and others.
  function yearSummary(y) {
    var hols = publicHolidays(y), weekendDays = 0;
    for (var x = d(y, 1, 1); x <= d(y, 12, 31); x = add(x, 1)) if (dow(x) === 0 || dow(x) === 6) weekendDays++;
    var weekday = hols.filter(function (h) { return !h.weekend; }).length;
    var longW = hols.filter(function (h) { return h.weekday === 1 || h.weekday === 5; }).length;
    return { year: y, holidays: hols, weekdayHolidays: weekday, weekendHolidays: 10 - weekday - (y < 2023 ? -1 : 0), longWeekends: longW, weekendDays: weekendDays, freeDays: weekendDays + weekday };
  }
  function nextHoliday(today) {
    var t = today ? parse(today) : d(new Date().getFullYear(), new Date().getMonth() + 1, new Date().getDate());
    var y = t.getUTCFullYear(), all = publicHolidays(y).concat(publicHolidays(y + 1));
    for (var i = 0; i < all.length; i++) { var h = parse(all[i].date); if (h >= t) return { holiday: all[i], days: Math.round((h - t) / DAY) }; }
    return null;
  }
  // Annual leave (Organisation of Working Time Act): best of 4 working weeks (1,365+ hours), 1/3 week per 117-hour month, or 8% of hours (max 4 weeks).
  function annualLeave(hoursWorked, daysPerWeek, hoursPerDay, months117) {
    var week = daysPerWeek * hoursPerDay, maxH = 4 * week;
    var m1 = hoursWorked >= 1365 ? maxH : 0, m2 = Math.min(maxH, (months117 || 0) * week / 3), m3 = Math.min(maxH, hoursWorked * 0.08);
    var h = Math.max(m1, m2, m3);
    return { hours: Math.round(h * 10) / 10, days: hoursPerDay ? Math.round(h / hoursPerDay * 10) / 10 : 0, method: h === m1 ? 1 : h === m2 ? 2 : 3 };
  }
  function ics(years) {
    var lines = ["BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//Tavion//Irish public holidays//EN", "CALSCALE:GREGORIAN", "X-WR-CALNAME:Ireland public holidays"];
    years.forEach(function (y) { publicHolidays(y).forEach(function (h) {
      var s = h.date.replace(/-/g, ""), e = iso(add(parse(h.date), 1)).replace(/-/g, "");
      lines.push("BEGIN:VEVENT", "UID:" + s + "-" + h.key + "@tavion.ie", "DTSTAMP:" + s + "T000000Z", "DTSTART;VALUE=DATE:" + s, "DTEND;VALUE=DATE:" + e, "SUMMARY:" + h.name + " (public holiday)", "TRANSP:TRANSPARENT", "END:VEVENT");
    }); });
    lines.push("END:VCALENDAR");
    return lines.join("\r\n") + "\r\n";
  }
  var api = { NAMES: NAMES, ORDER: ORDER, SCHOOL: SCHOOL, easterSunday: function (y) { return iso(easterSunday(y)); }, goodFriday: function (y) { return iso(add(easterSunday(y), -2)); }, publicHolidays: publicHolidays, plan: plan,
    yearSummary: yearSummary, nextHoliday: nextHoliday, annualLeave: annualLeave, ics: ics, around: around, planIcs: planIcs };
  if (typeof module !== "undefined" && module.exports) module.exports = api; else root.IEHOL = api;
})(this);
