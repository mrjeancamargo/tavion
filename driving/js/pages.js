// Page scripts for the theory test app. Each page's <body data-page="..."> picks one.
(function () {
  var D = window.DTT, T = D.T, esc = D.esc, P = D.progress, L = ["A", "B", "C", "D", "E"];
  function $(id) { return document.getElementById(id); }
  function shareText() { return T("Free Irish driver theory test practice, no sign-up:", "Simulado grátis do teste teórico de direção da Irlanda, sem cadastro:"); }

  // ---- Read aloud (the phone's own voice; nothing is downloaded) ----
  function canSpeak() { return "speechSynthesis" in window && "SpeechSynthesisUtterance" in window; }
  function speak(str, pt) {
    speechSynthesis.cancel();
    var u = new SpeechSynthesisUtterance(str); u.lang = pt ? "pt-BR" : "en-IE"; u.rate = 0.95;
    var want = pt ? /^pt[-_]BR/i : /^en[-_](IE|GB)/i, v = speechSynthesis.getVoices().filter(function (x) { return want.test(x.lang); })[0];
    if (v) u.voice = v;
    speechSynthesis.speak(u);
  }

  var pages = {};

  // ================= Home =================
  pages.home = function () {
    var s = D.store.get();
    if (s && !s.finished && s.ids && s.ids.length && window.TESTS[s.test]) {
      var done = Object.keys(s.answers).length, exam = s.mode === "exam", late = exam && Date.now() > s.start + s.minutes * 60000;
      $("resume").innerHTML = '<div class="card" style="margin:14px 0"><strong>' +
        (late ? T("Your mock exam ran out of time", "O tempo do seu simulado acabou") : exam ? T("You have a mock exam in progress", "Você tem um simulado em andamento") : T("You have a practice session in progress", "Você tem um treino em andamento")) + '</strong>' +
        '<p class="muted small" style="margin:4px 0 12px">' + esc(D.testName(s.test)) + ' · ' + T(done + " of " + s.ids.length + " answered", done + " de " + s.ids.length + " respondidas") + '</p>' +
        '<div class="btn-row"><a class="btn primary" href="question.html?n=' + Math.min(done + 1, s.ids.length) + '">' + (late ? T("See result", "Ver resultado") : T("Continue", "Continuar")) + '</a>' +
        '<button class="btn" id="discard">' + T("Discard", "Descartar") + '</button></div></div>';
      $("discard").onclick = function () { D.store.clear(); location.reload(); };
    }

    // Progress card, once there is something to show
    var p = P.get(), test = p.last && window.TESTS[p.last] ? p.last : null;
    if (test && Object.keys(p.q).length) {
      var st = P.stats(test), t = window.TESTS[test], last = st.exams.slice(-5);
      $("progress").innerHTML = '<div class="card prog"><h2>' + T("Your progress", "Seu progresso") + '</h2>' +
        '<div class="lbl"><span>' + t.icon + " " + esc(D.testName(test)) + '</span><span>' + T(st.seen + " of " + st.total + " questions seen", st.seen + " de " + st.total + " questões vistas") + '</span></div>' +
        '<div class="bar"><span style="width:' + (st.total ? st.seen / st.total * 100 : 0) + '%"></span></div>' +
        (last.length ? '<p class="small" style="margin:12px 0 0">' + T("Last mock exams:", "Últimos simulados:") + ' ' + last.map(function (e) { return '<span class="score ' + (e.s >= t.passMark ? "ok" : "no") + '">' + e.s + "/" + e.n + '</span>'; }).join(" ") + '</p>' : "") +
        (st.weak ? '<button class="btn primary block" id="weak" style="margin-top:14px">' + T("Revise my " + st.weak + " weak question" + (st.weak > 1 ? "s" : ""), "Revisar " + st.weak + (st.weak > 1 ? " questões que errei" : " questão que errei")) + '</button>'
          : '<p class="muted small" style="margin:10px 0 0">' + T("No questions to revise right now.", "Nenhuma questão para revisar agora.") + '</p>') + '</div>';
      if ($("weak")) $("weak").onclick = function () { D.track("weak_drill", { test: test }); D.startPractice(test, "_weak"); };
    }

    document.querySelectorAll("[data-exam]").forEach(function (b) {
      b.onclick = function () {
        var cur = D.store.get(), k = b.getAttribute("data-exam");
        if (cur && !cur.finished && Object.keys(cur.answers).length) {
          D.ask(T("Start a new exam? Your current test will be lost.", "Começar um novo simulado? O teste atual será perdido."), T("Start new", "Começar"))
            .then(function (ok) { if (ok) D.startExam(k); });
          return;
        }
        D.startExam(k);
      };
    });

    var S = D.shareLinks(shareText());
    document.querySelectorAll("[data-share]").forEach(function (a) { a.href = S[a.getAttribute("data-share")]; });

    // Your data
    $("save").onclick = function () { P.download(); D.track("progress_backup"); };
    $("load").onchange = function (e) {
      var f = e.target.files[0]; if (!f) return;
      if (f.size > 2e6) { $("dataMsg").textContent = T("That file isn't a progress file from this app.", "Esse arquivo não é um progresso deste app."); return; }
      f.text().then(function (txt) {
        if (P.restore(txt)) location.reload();
        else $("dataMsg").textContent = T("That file isn't a progress file from this app.", "Esse arquivo não é um progresso deste app.");
      });
    };
    $("wipe").onclick = function () {
      D.ask(T("Delete all your progress from this device? This can't be undone.", "Apagar todo o seu progresso deste aparelho? Não dá para desfazer."), T("Delete", "Apagar"))
        .then(function (ok) { if (ok) { P.clear(); location.reload(); } });
    };
    D.renderAd("ad", "home");
  };

  // ================= Practise by topic =================
  pages.practice = function () {
    var test = new URLSearchParams(location.search).get("test"), t = window.TESTS[test];
    if (!t || !t.enabled) { location.replace("index.html"); return; }
    $("title").textContent = t.icon + " " + D.testName(test) + T(" – practise by topic", " – treino por tema");
    var st = P.stats(test);
    var html = (st.weak ? '<button class="btn block weak" data-topic="_weak">↻ ' + T("Questions to revise", "Questões para revisar") + ' <span>' + st.weak + '</span></button>' : "") +
      '<button class="btn primary block" data-topic="">' + T("All topics, mixed", "Todos os temas misturados") + ' <span>' + st.total + '</span></button>';
    Object.keys(window.TOPICS).forEach(function (k) {
      var n = D.pool(test, k).length;
      if (n) html += '<button class="btn block" data-topic="' + k + '">' + esc(D.topicName(k)) + ' <span class="muted">' + n + '</span></button>';
    });
    $("list").innerHTML = html;
    $("list").querySelectorAll("button").forEach(function (b) { b.onclick = function () { D.startPractice(test, b.getAttribute("data-topic")); }; });
    D.renderAd("ad", "home");
  };

  // ================= Question =================
  pages.question = function () {
    var s = D.store.get();
    if (!s || !s.ids || !window.TESTS[s.test]) { location.replace("index.html"); return; }
    if (s.finished) { location.replace("results.html"); return; }
    s.ids = s.ids.filter(function (id) { return D.byId[id]; });   // a question may have been removed since
    if (!s.ids.length) { D.store.clear(); location.replace("index.html"); return; }

    var total = s.ids.length, n = Math.max(1, Math.min(total, parseInt(new URLSearchParams(location.search).get("n"), 10) || 1));
    var q = D.byId[s.ids[n - 1]], exam = s.mode === "exam", english = false;

    function go(k) { location.href = "question.html?n=" + k; } // full page load = fresh ad
    function finish(timeUp) {
      s.finished = true; s.end = Date.now();
      if (timeUp) { s.timeUp = true; s.end = Math.min(s.end, s.start + s.minutes * 60000); }
      D.store.set(s); location.replace("results.html");
    }

    $("home").onclick = function (e) {
      e.preventDefault();
      D.ask(exam ? T("Leave this exam? The clock keeps running, but you can continue from the home page.", "Sair do simulado? O tempo continua correndo, mas você pode continuar pela página inicial.")
                 : T("Leave this practice? You can continue it later from the home page.", "Sair do treino? Você pode continuar depois pela página inicial."), T("Leave", "Sair"), T("Stay", "Ficar"))
        .then(function (ok) {
          if (!ok) return;
          D.track("test_leave", { test: s.test, mode: s.mode, answered: Object.keys(s.answers).length, total: total });
          location.href = "index.html";
        });
    };

    // Timer (exam only), based on the start time, so it survives page loads.
    if (exam) {
      var endAt = s.start + s.minutes * 60000, tEl = $("timer"), over = false;
      var tick = function () {
        var left = Math.max(0, endAt - Date.now()), m = Math.floor(left / 60000), sec = Math.floor(left / 1000) % 60;
        tEl.textContent = "⏱ " + m + ":" + (sec < 10 ? "0" : "") + sec;
        tEl.classList.toggle("low", left < 300000);
        if (!left && !over) { over = true; finish(true); }
      };
      tick(); if (over) return; setInterval(tick, 1000);
    }

    function render() {
      var x = D.text(q, english), chosen = s.answers[q.id], answered = chosen !== undefined, reveal = !exam && answered;
      var h = '<div class="qbar"><span>' + T("Question", "Questão") + ' <strong>' + n + '</strong> ' + T("of", "de") + ' ' + total + '</span><span class="qtools">' +
        (canSpeak() ? '<button class="btn mini" id="say" aria-label="' + T("Read aloud", "Ouvir a questão") + '">🔊</button>' : "") +
        (exam ? '<button class="btn mini flag-btn' + (s.flags[q.id] ? " on" : "") + '" id="flag">' + (s.flags[q.id] ? T("⚑ Flagged", "⚑ Marcada") : T("⚐ Flag", "⚐ Marcar")) + '</button>' : "") + '</span></div>' +
        '<div class="progress"><span style="width:' + (n / total * 100) + '%"></span></div>' +
        '<p class="topic-tag">' + esc(D.topicName(q.topic)) + '</p>' +
        (q.sign && window.SIGNS[q.sign] ? '<div class="sign">' + window.SIGNS[q.sign] + '</div>' : "") +
        '<p class="qtext"' + (D.pt && !x.tr ? ' lang="en"' : "") + '>' + esc(x.q) + '</p><ul class="opts"' + (D.pt && !x.tr ? ' lang="en"' : "") + '>';
      x.o.forEach(function (opt, i) {
        var cls = "opt";
        if (reveal) { if (i === q.a) cls += " right"; else if (i === chosen) cls += " wrong"; }
        else if (i === chosen) cls += " sel";
        h += '<li><button class="' + cls + '" data-i="' + i + '"' + (reveal ? " disabled" : "") + '><span class="k">' + L[i] + '</span><span>' + esc(opt) + '</span></button></li>';
      });
      h += "</ul>";
      if (reveal) {
        var ok = chosen === q.a;
        h += '<div class="explain' + (ok ? "" : " bad") + '"><strong>' + (ok ? T("✓ Correct", "✓ Certo") : T("✗ Not quite. The answer is ", "✗ Não é essa. A resposta é ") + L[q.a]) + '</strong>' + esc(x.e) + '</div>';
      }
      if (D.pt) {
        if (window.QPT && window.QPT[q.id]) h += '<p class="small lang-row"><button class="linkbtn" id="en">' + (english ? "Ver em português" : "🇬🇧 Ver em inglês") + '</button> <span class="muted">No teste oficial, a tela mostra a questão em inglês.</span></p>';
        else h += '<p class="small muted lang-row">Esta questão ainda não foi traduzida. Estamos traduzindo novas questões todos os dias.</p>';
      }
      $("q").innerHTML = h;

      document.querySelectorAll(".opt").forEach(function (b) {
        b.onclick = function () {
          var first = s.answers[q.id] === undefined, pick = +b.getAttribute("data-i");
          s.answers[q.id] = pick; D.store.set(s);
          if (!exam && first) P.answer(q.id, pick === q.a);
          render(); renderNav(); if (exam) renderOverview();
          // First answer per question only, so changing your mind in an exam isn't double-counted.
          if (first) D.track("question_answer", { test: s.test, mode: s.mode, topic: q.topic, question_id: q.id, correct: pick === q.a ? "yes" : "no" });
        };
      });
      if ($("flag")) $("flag").onclick = function () { s.flags[q.id] = !s.flags[q.id]; D.store.set(s); render(); renderOverview(); };
      if ($("en")) $("en").onclick = function () { english = !english; render(); };
      if ($("say")) $("say").onclick = function () {
        if (speechSynthesis.speaking) { speechSynthesis.cancel(); return; }
        speak(x.q + ". " + x.o.map(function (o, i) { return L[i] + ": " + o; }).join(". ") + ".", D.pt && x.tr);
        D.track("read_aloud", { question_id: q.id });
      };
    }

    function renderNav() {
      var last = n === total, answered = s.answers[q.id] !== undefined, h = "";
      if (exam) {
        h += '<button class="btn" id="prev"' + (n === 1 ? " disabled" : "") + '>← ' + T("Previous", "Anterior") + '</button>';
        h += last ? '<button class="btn primary" id="end">' + T("Finish exam", "Finalizar") + '</button>' : '<button class="btn primary" id="next">' + T("Next", "Próxima") + ' →</button>';
      } else {
        h += last ? '<button class="btn primary" id="end"' + (answered ? "" : " disabled") + '>' + T("See results", "Ver resultado") + '</button>'
                  : '<button class="btn primary" id="next"' + (answered ? "" : " disabled") + '>' + T("Next question", "Próxima questão") + ' →</button>';
        h += '<button class="btn" id="end2">' + T("Finish now", "Terminar agora") + '</button>';
      }
      $("nav").innerHTML = h;
      if ($("prev")) $("prev").onclick = function () { go(n - 1); };
      if ($("next")) $("next").onclick = function () { go(n + 1); };
      if ($("end")) $("end").onclick = function () {
        if (!exam) { finish(); return; }
        var left = total - Object.keys(s.answers).length;
        D.ask(left ? T("You have " + left + " unanswered question" + (left > 1 ? "s" : "") + ". Finish anyway?", (left > 1 ? "Faltam " + left + " questões" : "Falta 1 questão") + " sem resposta. Finalizar mesmo assim?")
                   : T("Finish the exam and see your result?", "Finalizar o simulado e ver o resultado?"), T("Finish exam", "Finalizar"), T("Keep going", "Continuar"))
          .then(function (ok) { if (ok) finish(); });
      };
      if ($("end2")) $("end2").onclick = function () {
        D.ask(T("Finish and see your results?", "Terminar e ver o resultado?"), T("Finish", "Terminar"), T("Keep going", "Continuar")).then(function (ok) { if (ok) finish(); });
      };
    }

    function renderOverview() {
      var o = $("overview");
      if (!exam) { o.style.display = "none"; return; }
      var open = o.open, h = '<summary>' + T("All questions", "Todas as questões") + ' (' + Object.keys(s.answers).length + '/' + total + ' ' + T("answered", "respondidas") + ')</summary><div class="qgrid">';
      s.ids.forEach(function (id, i) {
        var c = (s.answers[id] !== undefined ? "done " : "") + (s.flags[id] ? "flag " : "") + (i + 1 === n ? "cur" : "");
        h += '<a class="' + c + '" href="question.html?n=' + (i + 1) + '">' + (i + 1) + '</a>';
      });
      o.innerHTML = h + "</div>"; o.open = open;
    }

    render(); renderNav(); renderOverview();
    D.renderAd("ad", "question");
  };

  // ================= Results =================
  pages.results = function () {
    var s = D.store.get();
    if (!s || !s.ids || !window.TESTS[s.test]) { location.replace("index.html"); return; }
    if (!s.finished) { s.finished = true; s.end = Date.now(); D.store.set(s); }
    s.ids = s.ids.filter(function (id) { return D.byId[id]; });

    var t = window.TESTS[s.test], r = D.score(s), exam = s.mode === "exam", name = esc(D.testName(s.test));
    var mins = Math.max(1, Math.round((s.end - s.start) / 60000)), pct = r.answered ? Math.round(r.correct / r.answered * 100) : 0;
    var passed = exam && r.correct >= t.passMark;

    // Count the finished test once (not again if the results page is reloaded).
    if (!s.tracked) {
      if (exam && r.answered) P.exam(s, r);
      D.track(exam ? "exam_complete" : "practice_complete", {
        test: s.test, topic: s.topic || "all", score: r.correct, total: r.total, answered: r.answered,
        percent: r.total ? Math.round(r.correct / r.total * 100) : 0, result: exam ? (passed ? "pass" : "fail") : "practice",
        time_up: s.timeUp ? "yes" : "no", minutes: mins
      });
      s.tracked = true; D.store.set(s);
    }

    $("hero").innerHTML = (s.timeUp ? '<div class="notice">⏱ ' + T("Time's up. Your exam was submitted automatically.", "O tempo acabou. Seu simulado foi enviado automaticamente.") + '</div>' : "") + (exam
      ? '<p class="muted" style="margin:0">' + t.icon + ' ' + name + ' · ' + T("mock exam", "simulado") + '</p><div class="big ' + (passed ? "pass" : "fail") + '">' + r.correct + '/' + r.total + '</div>' +
        '<h1 style="margin:6px 0" class="' + (passed ? "pass" : "fail") + '">' + (passed ? T("Pass 🎉", "Aprovado 🎉") : T("Not this time", "Ainda não foi dessa vez")) + '</h1>' +
        '<p class="muted" style="margin:0">' + T("Pass mark", "Mínimo para passar") + ' ' + t.passMark + '/' + t.examSize + ' · ' + mins + ' min · ' + (r.total - r.answered) + ' ' + T("unanswered", "sem resposta") + '</p>'
      : '<p class="muted" style="margin:0">' + t.icon + ' ' + name + ' · ' + T("practice", "treino") + (s.topic ? " · " + esc(D.topicName(s.topic)) : "") + '</p><div class="big">' + pct + '%</div>' +
        '<p class="muted" style="margin:0">' + T(r.correct + " correct out of " + r.answered + " answered", r.correct + " certas de " + r.answered + " respondidas") + '</p>');

    var weak = P.weak(s.test).length;
    var share = D.shareLinks(exam ? T("I scored " + r.correct + "/" + r.total + " on a free Irish " + t.name.toLowerCase() + " theory test mock exam. Try it:", "Fiz " + r.correct + "/" + r.total + " em um simulado grátis do teste teórico da Irlanda. Tente também:")
                                  : T("Practising for my Irish driver theory test here:", "Estou treinando para o teste teórico da Irlanda aqui:"));
    $("actions").innerHTML =
      (weak ? '<button class="btn primary" id="weak">' + T("Revise my weak questions", "Revisar o que errei") + ' (' + weak + ')</button>' : "") +
      '<button class="btn' + (weak ? "" : " primary") + '" id="again">' + (exam ? T("New mock exam", "Novo simulado") : T("Practise again", "Treinar de novo")) + '</button>' +
      '<a class="btn" href="index.html">' + T("Home", "Início") + '</a>' +
      '<a class="btn wa" style="color:#fff;background:#1f9d55;border:0" target="_blank" rel="noopener" data-track="share" data-method="whatsapp" data-label="driving_results" href="' + share.whatsapp + '">' + T("Share on WhatsApp", "Enviar no WhatsApp") + '</a>';
    if ($("weak")) $("weak").onclick = function () { D.track("weak_drill", { test: s.test }); D.startPractice(s.test, "_weak"); };
    $("again").onclick = function () { if (exam) D.startExam(s.test); else if (s.topic === "_weak" && !weak) location.href = "index.html"; else D.startPractice(s.test, s.topic); };

    $("topics").innerHTML = Object.keys(r.topics).map(function (k) {
      var x = r.topics[k];
      return '<div class="bar-row"><div class="lbl"><span>' + esc(D.topicName(k)) + '</span><span>' + x.correct + '/' + x.total + '</span></div><div class="bar"><span style="width:' + (x.correct / x.total * 100) + '%"></span></div></div>';
    }).join("");

    var mode = "wrong";
    function renderReview() {
      var h = "";
      s.ids.forEach(function (id, i) {
        var q = D.byId[id], x = D.text(q), ch = s.answers[id], ok = ch === q.a;
        if ((mode === "wrong" && ok) || (!exam && ch === undefined)) return;
        h += '<div class="card"' + (D.pt && !x.tr ? ' lang="en"' : "") + '><p class="muted small">' + T("Question", "Questão") + ' ' + (i + 1) + ' · ' + esc(D.topicName(q.topic)) + '</p>' +
          (q.sign && window.SIGNS[q.sign] ? '<div class="sign" style="width:90px;height:90px;margin:6px 0">' + window.SIGNS[q.sign] + '</div>' : "") +
          '<p><strong>' + esc(x.q) + '</strong></p>' +
          '<p class="' + (ok ? "yes" : "no") + '">' + T("Your answer", "Sua resposta") + ': ' + (ch === undefined ? T("Not answered", "Sem resposta") : L[ch] + ". " + esc(x.o[ch])) + '</p>' +
          (ok ? "" : '<p class="yes">' + T("Correct answer", "Resposta certa") + ': ' + L[q.a] + '. ' + esc(x.o[q.a]) + '</p>') +
          '<p class="muted small">' + esc(x.e) + '</p></div>';
      });
      $("review").innerHTML = h || '<p class="muted">' + T("Nothing to show: you got every question right!", "Nada para mostrar: você acertou tudo!") + '</p>';
      $("filter").innerHTML = '<button data-m="wrong" class="' + (mode === "wrong" ? "on" : "") + '">' + T("Mistakes", "Erros") + '</button><button data-m="all" class="' + (mode === "all" ? "on" : "") + '">' + T("All questions", "Todas") + '</button>';
      document.querySelectorAll("#filter button").forEach(function (b) { b.onclick = function () { mode = b.getAttribute("data-m"); renderReview(); }; });
    }
    renderReview();
    D.renderAd("ad", "results");
  };

  // ================= Road signs =================
  pages.signs = function () {
    var quiz = $("quiz");
    try { quiz.checked = localStorage.getItem("signs_quiz") === "1"; } catch (e) {}
    function applyQuiz() {
      document.body.classList.toggle("quiz", quiz.checked);
      document.querySelectorAll(".sign-card.shown").forEach(function (c) { c.classList.remove("shown"); });
      try { localStorage.setItem("signs_quiz", quiz.checked ? "1" : "0"); } catch (e) {}
    }
    quiz.addEventListener("change", function () { applyQuiz(); if (quiz.checked) D.track("signs_quiz_mode", {}); });
    applyQuiz();
    document.querySelectorAll(".sign-card").forEach(function (c) {
      c.addEventListener("click", function () { if (document.body.classList.contains("quiz")) c.classList.toggle("shown"); });
    });
    $("chips").addEventListener("click", function (e) {
      var b = e.target.closest(".chip"); if (!b) return;
      document.querySelectorAll(".chip").forEach(function (x) { x.classList.toggle("on", x === b); });
      var f = b.getAttribute("data-f");
      document.querySelectorAll(".sign-group").forEach(function (g) { g.style.display = (f === "all" || g.getAttribute("data-group") === f) ? "" : "none"; });
    });
    document.querySelectorAll("[data-practice]").forEach(function (b) {
      b.addEventListener("click", function () { D.startPractice(b.getAttribute("data-practice"), "signs"); });
    });
    D.renderAd("ad", "home");
  };

  // ================= Study cards (vehicle checks, oral questions) =================
  // Each static card has data-card="id". "I know it" is remembered on this device.
  function cards(prefix) {
    function count() {
      var all = document.querySelectorAll("[data-card]"), p = P.get(), known = 0;
      all.forEach(function (c) { var k = !!p.cards[c.getAttribute("data-card")]; if (k) known++; c.classList.toggle("known", k); c.querySelector(".know").setAttribute("aria-pressed", k ? "true" : "false"); });
      $("known").textContent = T(known + " of " + all.length + " marked as known", known + " de " + all.length + " marcadas como aprendidas");
    }
    document.querySelectorAll("[data-card] .know").forEach(function (b) {
      b.onclick = function () { var p = P.get(), id = b.closest("[data-card]").getAttribute("data-card"); p.cards[id] = p.cards[id] ? 0 : 1; P.set(p); count(); };
    });
    count();
    D.renderAd("ad", "home");
  }

  // Self-marked mock: items = [{ tag, pic, q, a }]. done(missed, total) gives the closing text.
  function mock(box, items, done) {
    var i = 0, missed = [];
    box.hidden = false;
    function show() {
      if (i >= items.length) {
        box.innerHTML = '<h2 style="margin-top:0">' + (items.length - missed.length) + '/' + items.length + '</h2><p>' + done(missed.length, items.length) + '</p>' +
          (missed.length ? '<p><strong>' + T("To revise:", "Para revisar:") + '</strong></p><ul>' + missed.map(function (x) { return "<li>" + esc(x.pic ? x.a : x.q) + "</li>"; }).join("") + '</ul>' : "") +
          '<div class="btn-row"><button class="btn primary" id="mAgain">' + T("Try again", "Tentar de novo") + '</button><button class="btn" id="mClose">' + T("Close", "Fechar") + '</button></div>';
        $("mAgain").onclick = function () { $("startMock").click(); };
        $("mClose").onclick = function () { box.hidden = true; };
        return;
      }
      var x = items[i];
      box.innerHTML = '<p class="topic-tag">' + (i + 1) + '/' + items.length + ' · ' + esc(x.tag) + '</p>' + (x.pic ? '<div class="sign">' + x.pic + '</div>' : "") +
        '<p class="qtext">' + esc(x.q) + '</p><p class="muted small">' + T("Say your answer out loud, then check it.", "Diga a resposta em voz alta e depois confira.") + '</p>' +
        '<button class="btn primary block" id="mShow">' + T("Show answer", "Mostrar resposta") + '</button>';
      $("mShow").onclick = function () {
        this.outerHTML = '<div class="explain">' + esc(x.a) + '</div><div class="btn-row" style="margin-top:14px"><button class="btn primary" id="mYes">' + T("✓ I got it", "✓ Acertei") + '</button><button class="btn" id="mNo">' + T("✗ I missed it", "✗ Errei") + '</button></div>';
        $("mYes").onclick = function () { i++; show(); };
        $("mNo").onclick = function () { missed.push(x); i++; show(); };
      };
    }
    show(); box.scrollIntoView({ behavior: "smooth", block: "start" });
  }
  function card(x, tag) { return { tag: tag, q: x[D.lang][0], a: x[D.lang][1] }; }
  var oneFault = function () { return T("If three or more are missed, the tester records one Grade 2 fault for this part.", "Se você errar três ou mais, o examinador registra uma falta Grade 2 nessa parte."); };

  pages.checks = function () {
    cards();
    $("startMock").onclick = function () {
      D.track("mock_checks");
      mock($("mock"), D.shuffle(window.PRACTICAL.checks).slice(0, 3).map(function (x) { return card(x, T("Vehicle check", "Verificação do veículo")); }), function (m) {
        return m ? T("Go over the ones you missed, then stand at the car and explain them again.", "Revise as que você errou e depois explique de novo ao lado do carro.") : T("All three explained. On the day, the tester also picks three at random.", "Você explicou as três. No dia, o examinador também escolhe três ao acaso.");
      });
    };
  };
  pages.oral = function () {
    cards();
    $("startMock").onclick = function () {
      D.track("mock_oral");
      var Q = window.PRACTICAL, must = Q.oral.filter(function (x) { return x.must; }), rest = Q.oral.filter(function (x) { return !x.must; });
      var six = D.shuffle(D.shuffle(must).slice(0, 4).concat(D.shuffle(rest).slice(0, 2)));
      var items = six.map(function (x) { return card(x, T("Rules of the Road", "Regras de trânsito")); })
        .concat(D.shuffle(window.SIGN_INFO).slice(0, 6).map(function (x) {
          var pt = D.pt && window.SIGN_PT && window.SIGN_PT[x.k];
          return { tag: T("Road sign", "Placa"), pic: window.SIGNS[x.k].replace(/aria-label="[^"]*"/, 'aria-label="' + T("Road sign", "Placa de trânsito") + '"'), q: T("What does this sign mean?", "O que esta placa significa?"), a: pt ? pt[0] + ". " + pt[1] : x.name + ". " + x.meaning };
        }))
        .concat(D.shuffle(Q.hand).slice(0, 2).map(function (x) { return card(x, T("Hand signal", "Sinal com o braço")); }));
      mock($("mock"), items, function (m) { return m > 2 ? oneFault() : T("Good. Fewer than three missed means no fault for this part.", "Muito bem. Com menos de três erros, não há falta nessa parte."); });
    };
  };

  // ================= Practice drive sheet =================
  pages.sheet = function () {
    var S = window.PRACTICAL.sheet, KEY = "dtt_drive_v1", log = [];
    try { log = JSON.parse(localStorage.getItem(KEY)) || []; } catch (e) {}
    if (!Array.isArray(log)) log = [];
    function save() { try { localStorage.setItem(KEY, JSON.stringify(log)); } catch (e) {} }
    var open = {};
    function name(h) { return h[D.lang]; }
    function draw() {
      var v = window.driveVerdict(log), h = "";
      S.forEach(function (g) {
        var mine = log.filter(function (f) { return f[0] === g.k; }), g2 = mine.filter(function (f) { return f[2] === 2; }).length, g3 = mine.length - g2;
        h += '<details class="card fault" data-g="' + g.k + '"' + (open[g.k] ? " open" : "") + '><summary><strong>' + esc(name(g)) + '</strong><span>' + (g2 ? '<b class="score no">' + g2 + '</b>' : "") + (g3 ? ' <b class="score bad3">' + T("G3", "G3") + '</b>' : "") + '</span></summary><div class="fgrid">';
        g.a.forEach(function (a, i) {
          var c = mine.filter(function (f) { return f[1] === i && f[2] === 2; }).length;
          h += '<button class="btn" data-f="' + g.k + ',' + i + ',2"><span>' + esc(a[D.pt ? 1 : 0]) + '</span><b>' + (c || "+") + '</b></button>';
        });
        h += '<button class="btn danger" data-f="' + g.k + ',-1,3"><span>' + T("Dangerous fault (Grade 3)", "Falta perigosa (Grade 3)") + '</span><b>' + (g3 || "+") + '</b></button></div></details>';
      });
      $("sheet").innerHTML = h;
      $("status").className = "card drive-status " + (v.fail ? "fail2" : "ok2");
      $("status").innerHTML = '<strong>' + (v.fail ? T("This drive would fail", "Esta direção seria reprovada") : T("Within the limits so far", "Dentro dos limites até agora")) + '</strong><span>' + T("Grade 2 faults", "Faltas Grade 2") + ': ' + v.g2 + '/9</span>' +
        (v.fail ? '<p class="small" style="margin:6px 0 0;flex-basis:100%">' + esc(reason(v)) + '</p>' : "");
      $("undo").disabled = !log.length;
      document.querySelectorAll("[data-f]").forEach(function (b) {
        b.onclick = function () { var x = b.getAttribute("data-f").split(","); log.push([x[0], +x[1], +x[2]]); save(); draw(); };
      });
      document.querySelectorAll(".fault").forEach(function (d) { d.ontoggle = function () { open[d.getAttribute("data-g")] = d.open; }; });
      var past = P.get().drives.slice(-5).reverse();
      $("past").innerHTML = past.length ? "<h2>" + T("Past drives", "Direções anteriores") + "</h2>" + past.map(function (d) {
        return '<p class="small">' + new Date(d.d).toLocaleDateString(D.pt ? "pt-BR" : "en-IE") + ' · <span class="score ' + (d.ok ? "ok" : "no") + '">' + (d.ok ? T("within limits", "dentro dos limites") : T("over the limits", "acima dos limites")) + '</span> · ' + T(d.g2 + " Grade 2, " + d.g3 + " Grade 3", d.g2 + " Grade 2, " + d.g3 + " Grade 3") + '</p>';
      }).join("") : "";
    }
    function reason(v) {
      var g = v.key && S.filter(function (x) { return x.k === v.key; })[0];
      return { g3: T("One Grade 3 (dangerous) fault is enough to fail.", "Uma falta Grade 3 (perigosa) já reprova."),
        total: T("Nine or more Grade 2 faults in total.", "Nove ou mais faltas Grade 2 no total."),
        heading: T("Six or more Grade 2 faults under one heading: ", "Seis ou mais faltas Grade 2 na mesma categoria: ") + (g ? name(g) : ""),
        aspect: T("The same Grade 2 fault four times: ", "A mesma falta Grade 2 quatro vezes: ") + (g ? name(g) + ", " + g.a[v.i][D.pt ? 1 : 0] : "") }[v.why];
    }
    $("undo").onclick = function () { log.pop(); save(); draw(); };
    $("finish").onclick = function () {
      D.ask(T("Save this drive and start a new sheet?", "Salvar esta direção e começar uma ficha nova?"), T("Save", "Salvar")).then(function (ok) {
        if (!ok) return;
        var v = window.driveVerdict(log), p = P.get();
        p.drives.push({ d: Date.now(), g2: v.g2, g3: v.g3, ok: v.fail ? 0 : 1 }); p.drives = p.drives.slice(-30); P.set(p);
        D.track("practice_drive", { result: v.fail ? "fail" : "pass" });
        log = []; save(); draw();
      });
    };
    draw();
    D.renderAd("ad", "home");
  };

  pages.article = function () { D.renderAd("ad", "home"); };

  var page = document.body.getAttribute("data-page");
  if (pages[page]) pages[page]();
})();
