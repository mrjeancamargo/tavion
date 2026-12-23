/*
 * Irish naturalisation reckonable residence calculator.
 * Mirrors the counting method of ISD's own residency calculator:
 *  - counts days covered by reckonable permissions (stamps) in the 9 years (5 for spouses) up to the application date
 *  - Stamps 2 and 2A (and gaps / no permission) are not reckonable
 *  - the final year must be covered by permissions with no gaps
 * and adds the statutory absence check for the final year (70 days + 30 in exceptional circumstances, s.15C).
 * A second date is worked out under the Irish Nationality and Citizenship (Amendment) Bill 2026 as published
 * (not law): 2 years' continuous residence immediately before applying plus 6 years in the 10 before that
 * (spouses: 2 years plus 3 in the 5 before that), with the 70-day absence limit applied to the 2-year period (Bill ss. 4, 5, 8).
 * Text is English or Brazilian Portuguese, chosen by <html lang>.
 * Everything runs in the browser; entries are kept only on this device (localStorage).
 */
(function () {
  "use strict";
  var PT = typeof document !== "undefined" && /^pt/i.test(document.documentElement.lang || "");
  var LOC = PT ? "pt-BR" : "en-IE";
  function T(en, pt) { return PT ? pt : en; }

  var STAMPS = [
    { v: "1",      label: T("Stamp 1 – work / employment permit / business", "Stamp 1 – trabalho / employment permit / negócio"), reck: true },
    { v: "1A",     label: T("Stamp 1A – trainee accountant", "Stamp 1A – contador em formação"), reck: true },
    { v: "1G",     label: T("Stamp 1G – graduate or spouse of CSEP holder", "Stamp 1G – recém-formado ou cônjuge de quem tem CSEP"), reck: true },
    { v: "1H",     label: T("Stamp 1H – NCHD doctor (multi-site permit)", "Stamp 1H – médico hospitalar NCHD (permit multi-site)"), reck: true },
    { v: "3",      label: T("Stamp 3 – volunteer, minister, or joining family", "Stamp 3 – voluntário, religioso ou família de quem trabalha aqui"), reck: true },
    { v: "4",      label: T("Stamp 4 – long-term, spouse of Irish citizen, refugee…", "Stamp 4 – longo prazo, cônjuge de irlandês, refugiado…"), reck: true },
    { v: "4D",     label: T("Stamp 4D – family of a UK citizen", "Stamp 4D – família de cidadão britânico"), reck: true, note: T("Usually entered as Stamp 4 – confirm with ISD.", "Normalmente informado como Stamp 4 – confirme com o ISD.") },
    { v: "4EU",    label: T("Stamp 4 EU FAM – family of an EU citizen", "Stamp 4 EU FAM – família de cidadão da UE"), reck: true, note: T("Residence under EU Treaty Rights – confirm with ISD.", "Residência pelos EU Treaty Rights – confirme com o ISD.") },
    { v: "5",      label: T("Stamp 5 – without condition as to time", "Stamp 5 – sem limite de tempo"), reck: true },
    { v: "0",      label: T("Stamp 0 – temporary / independent means", "Stamp 0 – temporário / renda própria"), reck: false },
    { v: "2",      label: T("Stamp 2 – student (ILEP course)", "Stamp 2 – estudante (curso da ILEP)"), reck: false },
    { v: "2A",     label: T("Stamp 2A – student (non-ILEP course)", "Stamp 2A – estudante (curso fora da ILEP)"), reck: false },
    { v: "IP",     label: T("International protection applicant (asylum)", "Solicitante de proteção internacional (asilo)"), reck: false },
    { v: "NONE",   label: T("No valid permission / waiting for renewal", "Sem permissão válida / aguardando renovação"), reck: false }
  ];
  var BY = {}; STAMPS.forEach(function (s) { BY[s.v] = s; });

  var KEY = "tavion_citizenship_v1";
  var DAY = 86400000;

  // ---- date helpers (UTC day numbers) ----
  function toDay(str) { if (!str) return null; var p = str.split("-"); if (p.length !== 3) return null; var t = Date.UTC(+p[0], +p[1] - 1, +p[2]); return isNaN(t) ? null : Math.floor(t / DAY); }
  function toStr(d) { var x = new Date(d * DAY); return x.toISOString().slice(0, 10); }
  function nice(d) { return new Date(d * DAY).toLocaleDateString(LOC, { day: "numeric", month: "short", year: "numeric", timeZone: "UTC" }); }
  function todayDay() { var n = new Date(); return Math.floor(Date.UTC(n.getFullYear(), n.getMonth(), n.getDate()) / DAY); }
  function addYears(d, y) {
    var x = new Date(d * DAY), m = x.getUTCMonth(), day = x.getUTCDate();
    var t = new Date(Date.UTC(x.getUTCFullYear() + y, m, day));
    if (t.getUTCMonth() !== m) t = new Date(Date.UTC(x.getUTCFullYear() + y, m + 1, 0)); // 29 Feb -> 28 Feb
    return Math.floor(t.getTime() / DAY);
  }
  function fmt(n) { return n.toLocaleString(LOC); }
  function esc(s) { return String(s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); }

  // ---- core calculation ----
  // state: { route: "standard"|"spouse", appDate: "YYYY-MM-DD", assume: bool, stamps: [{type, from, to}], trips: [{out, back}] }
  function compute(state, today) {
    var years = state.route === "spouse" ? 5 : 9;
    var target = state.route === "spouse" ? 1096 : 1826; // ISD: "1825 or 1826" / "1095 or 1096" – we use the safer figure
    var issues = [];

    var stamps = [];
    state.stamps.forEach(function (s, i) {
      var f = toDay(s.from), t = toDay(s.to);
      if (f === null && t === null) return;
      if (f === null || t === null) { issues.push({ level: "warn", text: T("Permission " + (i + 1) + " is missing a start or end date, so it was skipped.", "A permissão " + (i + 1) + " está sem data de início ou de fim e foi ignorada.") }); return; }
      if (t < f) { issues.push({ level: "warn", text: T("Permission " + (i + 1) + " ends before it starts, so it was skipped.", "A permissão " + (i + 1) + " termina antes de começar e foi ignorada.") }); return; }
      stamps.push({ i: i, type: s.type, f: f, t: t, meta: BY[s.type] || BY.NONE });
    });
    var trips = [];
    state.trips.forEach(function (tr, i) {
      var o = toDay(tr.out), b = toDay(tr.back);
      if (o === null && b === null) return;
      if (o === null) { issues.push({ level: "warn", text: T("Trip " + (i + 1) + " has no departure date, so it was skipped.", "A viagem " + (i + 1) + " está sem data de saída e foi ignorada.") }); return; }
      if (b === null) b = Math.max(o, today); // still abroad
      if (b < o) { issues.push({ level: "warn", text: T("Trip " + (i + 1) + " returns before it leaves, so it was skipped.", "A viagem " + (i + 1) + " tem volta antes da saída e foi ignorada.") }); return; }
      trips.push({ o: o, b: b });
    });

    var app = toDay(state.appDate) || today;
    var reck = stamps.filter(function (s) { return s.meta.reck; });
    if (!reck.length) return { empty: true, issues: issues, target: target, years: years };

    var min = Math.min.apply(null, stamps.map(function (s) { return s.f; }).concat(trips.map(function (t) { return t.o; }), [app])) - 1;
    var max = Math.max.apply(null, stamps.map(function (s) { return s.t; }).concat([app, today + 3660])) + 1;
    var N = max - min + 1;
    var perm = new Uint8Array(N), away = new Uint8Array(N);

    // Projection: assume the latest reckonable permission is renewed without gaps.
    var latest = reck.reduce(function (a, b) { return b.t > a.t ? b : a; });
    var project = !!state.assume && latest.t >= today; // only project a permission that is still current
    reck.forEach(function (s) {
      var end = (project && s === latest) ? max : s.t;
      for (var d = s.f; d <= end; d++) perm[d - min] = 1;
    });
    // A "day" excludes part of a day: travel days count as present, only full days abroad count as absent.
    trips.forEach(function (t) { for (var d = t.o + 1; d <= t.b - 1; d++) away[d - min] = 1; });

    var P = new Int32Array(N + 1), A = new Int32Array(N + 1), S = new Int32Array(N + 1), run = new Int32Array(N);
    for (var k = 0; k < N; k++) {
      P[k + 1] = P[k] + perm[k];
      A[k + 1] = A[k] + away[k];
      S[k + 1] = S[k] + (perm[k] && !away[k] ? 1 : 0);
      run[k] = perm[k] ? (k ? run[k - 1] : 0) + 1 : 0;
    }
    function sum(arr, a, b) { a = Math.max(a, min); b = Math.min(b, max); if (b < a) return 0; return arr[b - min + 1] - arr[a - min]; }

    function evaluate(D) {
      var ws = addYears(D, -years);
      var total = sum(P, ws, D);
      var inIreland = sum(S, ws, D);
      var cont = D >= min && D <= max ? run[D - min] : 0;
      var absYear = sum(A, D - 364, D);
      var absEarlier = sum(A, ws, D - 365);
      var ok = total >= target && cont >= 365 && absYear <= 70;
      return { D: D, ws: ws, total: total, inIreland: inIreland, cont: cont, absYear: absYear, absEarlier: absEarlier, ok: ok, okExceptional: !ok && total >= target && cont >= 365 && absYear <= 100 };
    }

    // The Bill as published (not law). Standard: 2 + 6 years inside 12; spouse: 2 + 3 years inside 7.
    var pYears = state.route === "spouse" ? 7 : 12;
    var pTarget = state.route === "spouse" ? 1826 : 2922;
    function evaluateProposed(D) {
      var two = D - addYears(D, -2); // 730 or 731 days
      var total = sum(P, addYears(D, -pYears), D);
      var cont = D >= min && D <= max ? run[D - min] : 0;
      var abs = sum(A, D - two + 1, D);
      return { D: D, total: total, cont: cont, need: two, abs: abs, ok: total >= pTarget && cont >= two && abs <= 70 };
    }

    var res = evaluate(app);

    // When can they apply? If they qualify today, find when that run of eligibility began;
    // otherwise find the next date from today on which all conditions are met.
    var earliest = null, earliestExc = null, eligibleNow = evaluate(today).ok;
    if (eligibleNow) {
      var since = today;
      while (since - 1 > min && evaluate(since - 1).ok) since--;
      earliest = evaluate(since);
    } else {
      for (var D = today; D <= max - 1; D++) {
        var e = evaluate(D);
        if (e.ok) { earliest = e; break; }
        if (!earliestExc && e.okExceptional) earliestExc = e;
      }
    }

    var proposed = null;
    if (evaluateProposed(today).ok) {
      var ps = today;
      while (ps - 1 > min && evaluateProposed(ps - 1).ok) ps--;
      proposed = evaluateProposed(ps);
    } else {
      for (var Q = today; Q <= max - 1; Q++) { var pe = evaluateProposed(Q); if (pe.ok) { proposed = pe; break; } }
    }

    // Per-permission breakdown within the window (overlaps counted once, oldest first).
    var seen = {}, breakdown = [];
    stamps.slice().sort(function (a, b) { return a.f - b.f; }).forEach(function (s) {
      var n = 0;
      if (s.meta.reck) {
        var end = (project && s === latest) ? Math.max(s.t, app) : s.t;
        for (var d = Math.max(s.f, res.ws); d <= Math.min(end, app); d++) if (!seen[d]) { seen[d] = 1; n++; }
      }
      breakdown.push({ s: s, counted: n, projected: project && s === latest && app > s.t });
    });

    // Gaps between reckonable permissions inside the window.
    var gaps = [], inGap = false, gs = 0;
    for (var g = Math.max(res.ws, min); g <= app; g++) {
      var covered = perm[g - min] === 1;
      if (!covered && !inGap && g > Math.min.apply(null, reck.map(function (s) { return s.f; }))) { inGap = true; gs = g; }
      if (covered && inGap) { inGap = false; gaps.push([gs, g - 1]); }
    }
    if (inGap) gaps.push([gs, app]);

    // Other warnings
    if (stamps.some(function (s) { return !s.meta.reck; })) issues.push({ level: "info", text: T("Time on Stamp 0, 2, 2A, as an international protection applicant, or without a valid permission is not counted.", "O tempo em Stamp 0, 2 ou 2A, como solicitante de proteção internacional ou sem permissão válida não é contado.") });
    if (latest.t < today) issues.push({ level: "bad", text: T("Your latest permission that counts expired on " + nice(latest.t) + ". Time without a valid permission is not reckonable – renew or register before applying.", "Sua última permissão que conta venceu em " + nice(latest.t) + ". O tempo sem permissão válida não conta – renove ou registre antes de solicitar.") });
    else if (!project && app > latest.t) issues.push({ level: "bad", text: T("Your latest permission ends on " + nice(latest.t) + ", before the application date. ISD expects you to apply while your current permission is still valid.", "Sua última permissão termina em " + nice(latest.t) + ", antes da data da solicitação. O ISD espera que você solicite com a permissão ainda válida.") });
    if (gaps.length) issues.push({ level: "warn", text: T("There " + (gaps.length === 1 ? "is a gap" : "are " + gaps.length + " gaps") + " between your permissions: ", "Há " + (gaps.length === 1 ? "um intervalo" : gaps.length + " intervalos") + " entre suas permissões: ") + gaps.slice(0, 4).map(function (x) { return nice(x[0]) + " – " + nice(x[1]) + " (" + fmt(x[1] - x[0] + 1) + T(" days)", " dias)"); }).join("; ") + (gaps.length > 4 ? "…" : "") + T(". Gaps are not reckonable, and a gap in the final year breaks continuous residence.", ". Intervalos não contam, e um intervalo no último ano quebra a residência contínua.") });
    var longTrip = trips.filter(function (t) { return t.b - t.o - 1 > 180; });
    if (longTrip.length) issues.push({ level: "warn", text: T("You have " + longTrip.length + " trip(s) abroad longer than 6 months. ISD asks applicants who spent long periods abroad to explain them in detail.", "Você tem " + longTrip.length + " viagem(ns) de mais de 6 meses. O ISD pede que quem passou longos períodos fora explique em detalhes.") });
    if (res.absEarlier > 0) issues.push({ level: "info", text: T("You were abroad for " + fmt(res.absEarlier) + " full days in the earlier years of the window. ISD's calculator counts your permission days, but the law refers to residence in Ireland, so long absences may be questioned.", "Você ficou " + fmt(res.absEarlier) + " dias completos fora nos anos anteriores do período. A calculadora do ISD conta os dias de permissão, mas a lei fala em residência na Irlanda, então ausências longas podem ser questionadas.") });
    var appMeta = latest.meta;
    if (appMeta.note) issues.push({ level: "info", text: appMeta.label.split(" – ")[0] + ": " + appMeta.note });

    return { project: project, eligibleNow: eligibleNow, res: res, earliest: earliest, earliestExc: earliestExc, proposed: proposed, pTarget: pTarget, pYears: pYears, breakdown: breakdown, issues: issues, target: target, years: years, app: app, today: today, latest: latest };
  }

  // ---- UI ----
  var state;
  function defaults() {
    return { route: "standard", appDate: toStr(todayDay()), assume: true, stamps: [{ type: "1", from: "", to: "" }], trips: [] };
  }
  function load() {
    try { var s = JSON.parse(localStorage.getItem(KEY)); if (s && s.stamps) return s; } catch (e) {}
    return defaults();
  }
  function save() { try { localStorage.setItem(KEY, JSON.stringify(state)); } catch (e) {} }

  function stampOptions(sel) {
    var h = '<optgroup label="' + T("Counts towards citizenship", "Conta para a cidadania") + '">';
    STAMPS.forEach(function (s, i) {
      if (i === STAMPS.findIndex(function (x) { return !x.reck; })) h += '</optgroup><optgroup label="' + T("Does not count", "Não conta") + '">';
      h += '<option value="' + s.v + '"' + (s.v === sel ? " selected" : "") + ">" + esc(s.label) + "</option>";
    });
    return h + "</optgroup>";
  }

  function renderRows() {
    var sh = "";
    state.stamps.forEach(function (s, i) {
      var meta = BY[s.type] || BY.NONE;
      sh += '<div class="row-card" data-i="' + i + '">' +
        '<div class="row-head"><strong>' + T("Permission ", "Permissão ") + (i + 1) + '</strong>' +
        '<span class="pill ' + (meta.reck ? "yes" : "no") + '">' + (meta.reck ? T("Counts", "Conta") : T("Doesn't count", "Não conta")) + "</span>" +
        '<button type="button" class="link-btn" data-del-stamp="' + i + '" aria-label="' + T("Remove permission ", "Remover permissão ") + (i + 1) + '">' + T("Remove", "Remover") + '</button></div>' +
        '<label>' + T("Stamp type", "Tipo de stamp") + '<select data-f="type">' + stampOptions(s.type) + "</select></label>" +
        '<div class="two"><label>' + T("From", "De") + '<input type="date" data-f="from" value="' + esc(s.from) + '"></label>' +
        '<label>' + T("To (expiry)", "Até (validade)") + '<input type="date" data-f="to" value="' + esc(s.to) + '"></label></div></div>';
    });
    document.getElementById("stamps").innerHTML = sh;

    var th = "";
    state.trips.forEach(function (t, i) {
      th += '<div class="row-card trip" data-t="' + i + '">' +
        '<div class="row-head"><strong>' + T("Trip ", "Viagem ") + (i + 1) + '</strong><button type="button" class="link-btn" data-del-trip="' + i + '" aria-label="' + T("Remove trip ", "Remover viagem ") + (i + 1) + '">' + T("Remove", "Remover") + '</button></div>' +
        '<div class="two"><label>' + T("Left Ireland", "Saiu da Irlanda") + '<input type="date" data-f="out" value="' + esc(t.out) + '"></label>' +
        '<label>' + T("Returned", "Voltou") + '<input type="date" data-f="back" value="' + esc(t.back) + '"></label></div></div>';
    });
    document.getElementById("trips").innerHTML = th || '<p class="muted small">' + T("No trips added. Add any time you spent outside Ireland, especially in the last 12 months.", "Nenhuma viagem adicionada. Inclua todo o tempo fora da Irlanda, principalmente nos últimos 12 meses.") + "</p>";
  }

  function tile(label, val, goal, ok, sub) {
    return '<div class="tile ' + (ok ? "ok" : "bad") + '"><div class="tl">' + label + '</div><div class="tv">' + val + (goal ? '<span> / ' + goal + "</span>" : "") + '</div>' + (sub ? '<div class="ts">' + sub + "</div>" : "") + "</div>";
  }

  function renderResult(scroll) {
    var out = document.getElementById("result");
    var r = compute(state, todayDay());
    if (r.empty) {
      out.innerHTML = '<div class="verdict neutral"><h2>' + T("Add your permissions", "Adicione suas permissões") + "</h2><p>" + T("Enter at least one permission that counts (for example Stamp 1, 1G, 3 or 4) with its start and expiry dates.", "Informe pelo menos uma permissão que conta (por exemplo Stamp 1, 1G, 3 ou 4) com as datas de início e de validade.") + "</p></div>" + issuesHtml(r.issues);
      return r;
    }
    var x = r.res, h = "";
    var spouse = state.route === "spouse";
    var routeTxt = spouse ? T("3-year spouse / civil partner", "3 anos, cônjuge / parceiro civil") : T("5-year residence", "5 anos de residência");

    if (x.ok) {
      h += '<div class="verdict good"><div class="big">✅</div><h2>' + T("You meet the residence requirement on ", "Você cumpre a exigência de residência em ") + nice(r.app) + "</h2><p>" + T("Based on the " + routeTxt + " route, today's rules and the dates you entered.", "Com base na rota de " + routeTxt + ", nas regras de hoje e nas datas informadas.") + "</p></div>";
    } else {
      var why = [];
      if (x.total < r.target) why.push(T("you are <strong>" + fmt(r.target - x.total) + " days short</strong> of " + fmt(r.target) + " reckonable days", "<strong>faltam " + fmt(r.target - x.total) + " dias</strong> para os " + fmt(r.target) + " dias que contam"));
      if (x.cont < 365) why.push(T("you only have <strong>" + fmt(x.cont) + " days</strong> of unbroken permission before this date (365 needed)", "você tem só <strong>" + fmt(x.cont) + " dias</strong> de permissão sem interrupção antes dessa data (são necessários 365)"));
      if (x.absYear > 70) why.push(T("you were abroad for <strong>" + x.absYear + " days</strong> in the year before (limit 70" + (x.absYear <= 100 ? ", or up to 100 in exceptional circumstances" : "") + ")", "você ficou <strong>" + x.absYear + " dias</strong> fora no ano anterior (limite de 70" + (x.absYear <= 100 ? ", ou até 100 em circunstâncias excepcionais" : "") + ")"));
      h += '<div class="verdict bad"><div class="big">⏳</div><h2>' + T("Not yet on ", "Ainda não em ") + nice(r.app) + "</h2><p>" + T("On that date ", "Nessa data, ") + why.join("; ") + ".</p></div>";
    }

    var rule1 = '<div class="rule now">' + T("Current rules – the law today", "Regras atuais – a lei de hoje") + "</div>";
    if (r.earliest) {
      var e = r.earliest;
      h += '<div class="earliest" id="dateNow">' + rule1 + '<div class="tl">' + (e.D <= r.today ? T("You've been eligible since", "Você já pode solicitar desde") : T("Earliest date you can apply", "Primeira data em que você pode solicitar")) + '</div><div class="ed">' + nice(e.D) + "</div>" +
        (e.D > r.today ? '<div class="ts">' + T("That's " + fmt(e.D - r.today) + " days from today" + (r.project && e.D > r.latest.t ? ", assuming your permission is renewed with no gaps" : ""), "Faltam " + fmt(e.D - r.today) + " dias" + (r.project && e.D > r.latest.t ? ", supondo que sua permissão seja renovada sem intervalos" : "")) + ".</div>" : '<div class="ts">' + T("Apply while your current permission is valid and keep it renewed.", "Solicite com a permissão atual válida e mantenha-a renovada.") + "</div>") +
        '<a class="btn small-btn" href="#" id="useEarliest">' + T("Check this date", "Conferir esta data") + "</a></div>";
      if (r.earliestExc && r.earliestExc.D < r.earliest.D) {
        h += '<div class="earliest warn"><div class="tl">' + T("Possibly sooner, with exceptional circumstances", "Talvez antes, com circunstâncias excepcionais") + '</div><div class="ed">' + nice(r.earliestExc.D) + '</div><div class="ts">' + T("From this date your absences in the final year are 100 days or fewer. Absences over 70 days are only accepted if ISD agrees they were due to exceptional circumstances (for example family, health, work or study reasons).", "A partir dessa data, suas ausências no último ano são de 100 dias ou menos. Ausências acima de 70 dias só são aceitas se o ISD concordar que houve circunstâncias excepcionais (por exemplo família, saúde, trabalho ou estudo).") + "</div></div>";
      }
    } else if (r.earliestExc) {
      h += '<div class="earliest warn">' + rule1 + '<div class="tl">' + T("Possible from (exceptional circumstances only)", "Possível a partir de (só com circunstâncias excepcionais)") + '</div><div class="ed">' + nice(r.earliestExc.D) + '</div><div class="ts">' + T("Your absences in the final year are between 71 and 100 days. This is only allowed if ISD accepts exceptional circumstances.", "Suas ausências no último ano ficam entre 71 e 100 dias. Isso só é permitido se o ISD aceitar circunstâncias excepcionais.") + "</div></div>";
    } else {
      h += '<div class="earliest warn">' + rule1 + '<div class="tl">' + T("Earliest date", "Primeira data") + '</div><div class="ed">' + T("Not found", "Não encontrada") + '</div><div class="ts">' + T("With the dates entered you don't reach the requirement within the next 10 years. Check for gaps or non-reckonable stamps" + (state.assume ? "" : ', or tick "assume renewals"'), "Com as datas informadas você não atinge a exigência nos próximos 10 anos. Verifique intervalos ou stamps que não contam" + (state.assume ? "" : ", ou marque a opção de renovação sem intervalos")) + ".</div></div>";
    }

    // Second date: the Bill as published. Always labelled as proposed.
    var p = r.proposed;
    h += '<div class="earliest proposed" id="dateProposed"><div class="rule prop">' + T("Proposed rules – NOT law", "Regras propostas – NÃO é lei") + '</div><div class="tl">' +
      (p && p.D <= r.today ? T("If the Bill passed as published, you'd already meet the years since", "Se o projeto passar como publicado, você já cumpriria os anos desde") : T("Earliest date if the Bill passes as published", "Primeira data se o projeto passar como publicado")) + '</div><div class="ed">' + (p ? nice(p.D) : T("Not within 10 years", "Não nos próximos 10 anos")) + '</div><div class="ts">' +
      (spouse ? T("Counts 5 years of residence within 7, including 2 unbroken years before applying. You would also need to be married or in a civil partnership for 5 years, which this date doesn't check.", "Conta 5 anos de residência em 7, incluindo 2 anos sem interrupção antes de solicitar. Também seriam necessários 5 anos de casamento ou parceria civil, o que esta data não verifica.")
        : T("Counts 8 years of residence within 12, including 2 unbroken years before applying.", "Conta 8 anos de residência em 12, incluindo 2 anos sem interrupção antes de solicitar.")) + " " +
      T("We read the Bill as allowing 70 days abroad in total over those 2 years. Language, civic knowledge and other new conditions aren't checked here. The Bill can still change.", "Pela nossa leitura do projeto, seriam 70 dias fora no total nesses 2 anos. Idioma, conhecimentos cívicos e outras condições novas não são verificados aqui. O projeto ainda pode mudar.") +
      ' <a href="whats-changing.html" data-track="whats_changing_click" data-label="calc_result">' + T("What's changing", "O que pode mudar") + "</a></div></div>";

    h += '<div class="tiles">' +
      tile(T("Reckonable days", "Dias que contam"), fmt(x.total), fmt(r.target), x.total >= r.target, T("in the " + r.years + " years before " + nice(r.app), "nos " + r.years + " anos antes de " + nice(r.app))) +
      tile(T("Unbroken final year", "Último ano sem interrupção"), fmt(Math.min(x.cont, 9999)), "365", x.cont >= 365, T("days of continuous permission", "dias de permissão contínua")) +
      tile(T("Days abroad, final year", "Dias fora, último ano"), fmt(x.absYear), "70", x.absYear <= 70, T("+30 in exceptional circumstances", "+30 em circunstâncias excepcionais")) +
      tile(T("Days physically in Ireland", "Dias fisicamente na Irlanda"), fmt(x.inIreland), fmt(r.target), x.inIreland >= r.target, T("stricter view, absences removed", "visão mais rígida, sem as ausências")) +
      "</div>";

    h += '<h3>' + T("How your permissions were counted (current rules)", "Como suas permissões foram contadas (regras atuais)") + '</h3><div class="table-wrap"><table><thead><tr><th>' + T("Permission", "Permissão") + "</th><th>" + T("Dates", "Datas") + "</th><th>" + T("Days counted", "Dias contados") + "</th></tr></thead><tbody>";
    r.breakdown.forEach(function (b) {
      h += "<tr><td>" + esc(b.s.meta.label.split(" – ")[0]) + (b.s.meta.reck ? "" : ' <span class="pill no">' + T("not counted", "não conta") + "</span>") + "</td><td>" + nice(b.s.f) + " – " + nice(b.s.t) + (b.projected ? '<br><span class="muted small">+ ' + T("assumed renewal to ", "renovação presumida até ") + nice(r.app) + "</span>" : "") + "</td><td>" + fmt(b.counted) + "</td></tr>";
    });
    h += "</tbody></table></div><p class=\"muted small\">" + T("Window counted: ", "Período considerado: ") + nice(x.ws) + " – " + nice(r.app) + T(". Overlapping permissions are only counted once.", ". Permissões sobrepostas são contadas uma só vez.") + "</p>";

    h += issuesHtml(r.issues);
    h += '<div class="btn-row no-print"><button class="btn" type="button" onclick="window.print()">🖨️ ' + T("Print / save as PDF", "Imprimir / salvar em PDF") + "</button>" +
      '<a class="btn wa" data-track="share" data-method="whatsapp" data-label="citizenship_result" target="_blank" rel="noopener" href="https://wa.me/?text=' + encodeURIComponent(T("I just worked out when I can apply for Irish citizenship with this free calculator 🇮🇪 https://tavion.ie/citizenship/", "Acabei de calcular quando posso pedir a cidadania irlandesa com esta calculadora gratuita 🇮🇪 https://tavion.ie/citizenship/pt/")) + '">' + T("Share on WhatsApp", "Compartilhar no WhatsApp") + "</a></div>";

    out.innerHTML = h;
    if (window.TAVION && TAVION.next) TAVION.next(out, [{ t: T("Applied already? Track your application", "Já solicitou? Acompanhe seu pedido"), s: T("How long it is taking and what comes next", "Quanto tempo está levando e o que vem depois"), href: "tracker.html", label: "citizenship_to_tracker" }, { t: T("On a work permit? Check your salary", "Tem work permit? Confira seu salário (em inglês)"), s: T("New minimum salaries for renewals from March 2026", "Novos salários mínimos para renovações desde março de 2026"), href: T("../", "../../") + "work-permit/", label: "citizenship_to_permit" }], T("Next step", "Próximo passo"));
    var ue = document.getElementById("useEarliest");
    if (ue) ue.onclick = function (ev) { ev.preventDefault(); state.appDate = toStr(r.earliest.D); document.getElementById("appDate").value = state.appDate; save(); renderResult(true); };
    if (scroll) out.scrollIntoView({ behavior: "smooth", block: "start" });
    return r;
  }

  function issuesHtml(issues) {
    if (!issues.length) return "";
    return '<h3>' + T("Things to check", "Pontos para conferir") + '</h3><ul class="issues">' + issues.map(function (i) { return '<li class="' + i.level + '">' + esc(i.text) + "</li>"; }).join("") + "</ul>";
  }

  function bind() {
    var form = document.getElementById("calc");
    form.addEventListener("input", function (e) {
      var el = e.target, f = el.getAttribute("data-f");
      var row = el.closest("[data-i]"), trip = el.closest("[data-t]");
      if (row && f) { state.stamps[+row.getAttribute("data-i")][f] = el.value; if (f === "type") renderRows(); }
      else if (trip && f) state.trips[+trip.getAttribute("data-t")][f] = el.value;
      else if (el.name === "route") state.route = el.value;
      else if (el.id === "appDate") state.appDate = el.value;
      else if (el.id === "assume") state.assume = el.checked;
      save();
    });
    form.addEventListener("click", function (e) {
      var t = e.target, i;
      if ((i = t.getAttribute("data-del-stamp")) !== null) { state.stamps.splice(+i, 1); if (!state.stamps.length) state.stamps.push({ type: "1", from: "", to: "" }); }
      else if ((i = t.getAttribute("data-del-trip")) !== null) state.trips.splice(+i, 1);
      else if (t.id === "addStamp") {
        var last = state.stamps[state.stamps.length - 1], next = "";
        if (last && last.to) { var d = toDay(last.to); if (d !== null) next = toStr(d + 1); }
        state.stamps.push({ type: last ? last.type : "1", from: next, to: "" });
        if (window.TAVION && TAVION.track) TAVION.track("calc_add_permission", { count: state.stamps.length });
      }
      else if (t.id === "addTrip") state.trips.push({ out: "", back: "" });
      else if (t.id === "clearAll") { if (!confirmClear()) return; state = defaults(); syncTop(); document.getElementById("result").innerHTML = ""; }
      else return;
      save(); renderRows();
    });
    form.addEventListener("submit", function (e) {
      e.preventDefault();
      var r = renderResult(true);
      if (window.TAVION && TAVION.track && !r.empty) {
        TAVION.track("calc_run", { route: state.route, result: r.res.ok ? "eligible" : "not_yet", permissions: state.stamps.length, trips: state.trips.length, lang: PT ? "pt" : "en",
          days_to_eligible: r.earliest ? Math.max(0, r.earliest.D - r.today) : -1 });
      }
    });
  }
  var clearArmed = false;
  function confirmClear() {
    var b = document.getElementById("clearAll");
    if (clearArmed) { clearArmed = false; b.textContent = T("Clear all", "Limpar tudo"); return true; }
    clearArmed = true; b.textContent = T("Tap again to clear everything", "Toque de novo para apagar tudo");
    setTimeout(function () { clearArmed = false; b.textContent = T("Clear all", "Limpar tudo"); }, 4000);
    return false;
  }
  function syncTop() {
    document.getElementById("appDate").value = state.appDate;
    document.getElementById("assume").checked = !!state.assume;
    [].forEach.call(document.querySelectorAll('input[name="route"]'), function (r) { r.checked = r.value === state.route; });
    renderRows();
  }

  window.CitizenshipCalc = { compute: compute, STAMPS: STAMPS, toDay: toDay, nice: nice };

  if (document.getElementById("calc")) {
    state = load();
    if (!state.appDate) state.appDate = toStr(todayDay());
    syncTop(); bind();
    if (state.stamps.some(function (s) { return s.from && s.to; })) renderResult(false);
  }
})();
