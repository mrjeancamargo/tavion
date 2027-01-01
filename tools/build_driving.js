// Builds the /driving/ app: every page in English and Brazilian Portuguese, the offline file list, manifests and sitemap entries.
//   node tools/build_driving.js            check the content, then build
//   node tools/build_driving.js --status   what is still to do (translations, signs, guides)
//   node tools/build_driving.js --next 50  the next 50 questions to translate, in English
// Guides are written in tools/driving/guides/ – see tools/driving/README.md. Never edit the generated .html files by hand.
const fs = require("fs"), path = require("path"), vm = require("vm"), crypto = require("crypto");
const ROOT = path.join(__dirname, ".."), OUT = path.join(ROOT, "driving"), SRC = path.join(__dirname, "driving"), BASE = "https://tavion.ie/driving/";
const read = f => fs.readFileSync(f, "utf8");
const list = d => fs.readdirSync(path.join(OUT, d)).filter(f => f.endsWith(".js"));
const ORDER = ["rules", "signs", "risk", "safe", "vulnerable", "control", "moto", "tractor", "truck", "bus", "heavy"];
const BANK = ["js/config.js", "js/questions.js", "js/signs-more.js", ...ORDER.map(f => `js/q/${f}.js`)];
// The driving test Facebook group, linked in the footer of every page of this app. Empty = no link. Never use another Tavion group here.
const FB_GROUP = "";
const PTQ = list("js/pt/q").map(f => "js/pt/q/" + f), PTJS = ["js/pt/strings.js", ...PTQ];

// ---------- Load the content ----------
const w = {}; w.window = w;
const ctx = vm.createContext(w);
[...BANK, ...PTJS, "js/practical.js"].forEach(f => vm.runInContext(read(path.join(OUT, f)), ctx, { filename: f }));
const { TESTS, TOPICS, TESTS_PT, TOPICS_PT, SIGNS, SIGN_INFO, SIGN_PT, QPT, PRACTICAL } = w, QB = w.QUESTION_BANK;

// ---------- Checks ----------
const errors = [], err = m => errors.push(m);
const ids = new Map();
QB.forEach(q => { if (ids.has(q.id)) err(`question ${q.id} is used twice`); ids.set(q.id, q); if (!(q.a >= 0 && q.a < q.o.length)) err(`question ${q.id}: bad answer index`); if (new Set(q.o).size !== q.o.length) err(`question ${q.id}: repeated option`); if (q.sign && !SIGNS[q.sign]) err(`question ${q.id}: no drawing for ${q.sign}`); });
Object.entries(QPT).forEach(([id, t]) => {
  const q = ids.get(id);
  if (!q) return err(`translation ${id}: no such question`);
  if (!Array.isArray(t) || t.length !== 3 || !t[0] || !t[2] || !Array.isArray(t[1])) return err(`translation ${id}: must be [question, [options], explanation]`);
  if (t[1].length !== q.o.length) err(`translation ${id}: ${t[1].length} options, English has ${q.o.length}`);
  if (new Set(t[1]).size !== t[1].length) err(`translation ${id}: repeated option`);
  const nums = s => (s.match(/\d+(?:[.,]\d+)?/g) || []).map(n => n.replace(",", ".")).sort().join(" ");
  q.o.forEach((o, i) => { if (/^[\d.,]+\D*$/.test(o) && !/[ap]\.?m/i.test(o) && nums(o) !== nums(t[1][i] || "")) err(`translation ${id}, option ${i + 1}: numbers differ ("${o}" / "${t[1][i]}")`); });
});
const seenSign = new Set();
SIGN_INFO.forEach(s => { if (seenSign.has(s.k)) err(`sign ${s.k} is listed twice`); seenSign.add(s.k); if (!SIGNS[s.k]) err(`sign ${s.k}: no drawing`); if (!SIGN_PT[s.k] || SIGN_PT[s.k].length !== 2) err(`sign ${s.k}: no Portuguese text`); });
Object.keys(TOPICS).forEach(k => TOPICS_PT[k] || err(`topic ${k}: no Portuguese name`));
["checks", "oral", "hand"].forEach(g => PRACTICAL[g].forEach(x => { if (x.en.length !== 2 || x.pt.length !== 2) err(`card ${x.id}: needs question and answer in both languages`); }));
const guides = {}; fs.mkdirSync(path.join(SRC, "guides"), { recursive: true });   // git drops empty folders
fs.readdirSync(path.join(SRC, "guides")).forEach(f => {
  const m = f.match(/^([a-z0-9-]+)\.(en|pt)\.html$/); if (!m) return err(`guides/${f}: name must be slug.en.html or slug.pt.html`);
  const t = read(path.join(SRC, "guides", f)), h = t.match(/^<!--(\{[\s\S]*?\})-->/); let meta;
  try { meta = JSON.parse(h[1]); } catch (e) { return err(`guides/${f}: the first line must be <!--{"title":…}-->`); }
  ["title", "description", "h1", "blurb", "updated", "sources"].forEach(k => meta[k] || err(`guides/${f}: missing ${k}`));
  (guides[m[1]] = guides[m[1]] || {})[m[2]] = { ...meta, body: t.slice(h[0].length).trim() };
});
Object.entries(guides).forEach(([s, g]) => { if (!g.en || !g.pt) err(`guide ${s}: needs both .en.html and .pt.html`); });

const left = QB.filter(q => !QPT[q.id]), rank = q => (q.tests.includes("car") ? 0 : q.tests.includes("motorcycle") ? 1 : 2) * 100 + Object.keys(TOPICS).indexOf(q.topic);
left.sort((a, b) => rank(a) - rank(b));
const arg = process.argv[2];
if (arg === "--status") {
  const bl = fs.existsSync(path.join(SRC, "backlog.md")) ? read(path.join(SRC, "backlog.md")) : "", part = h => ((bl.split("## " + h)[1] || "").split("\n## ")[0].match(/^- \[ \] .*/gm) || []);
  console.log(`Translated: ${QB.length - left.length} of ${QB.length} questions (${left.length} left)\nSigns: ${SIGN_INFO.length} live, ${part("Signs").length} on the backlog\nGuides: ${Object.keys(guides).length} live, ${part("Guides").length} on the backlog`);
  console.log("Next signs:\n" + part("Signs").slice(0, 5).join("\n") + "\nNext guide:\n" + part("Guides").slice(0, 1).join("\n"));
  if (errors.length) console.log("PROBLEMS:\n" + errors.join("\n"));
  process.exit(errors.length ? 1 : 0);
}
if (arg === "--next") { left.slice(0, +process.argv[3] || 50).forEach(q => console.log(JSON.stringify([q.id, q.topic, q.q, q.o, q.a, q.e]))); process.exit(0); }
if (errors.length) { console.error("Not built. Fix these first:\n" + errors.join("\n")); process.exit(1); }

// ---------- Page shell ----------
const esc = s => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
const written = [], sitemap = [];
function page(lang, file, o) {
  const pt = lang === "pt", T = (a, b) => pt ? b : a, up = pt ? "../" : "", self = file === "index.html" ? "" : file, url = BASE + (pt ? "pt/" : "") + self;
  const data = o.data ? [...BANK, ...(pt ? PTJS : []), ...(o.js || []), "js/app.js", "js/pages.js"] : (o.page ? ["js/config.js", "js/app.js", "js/pages.js"] : []);
  const other = pt ? "../" + self || "./" : "pt/" + self;
  const html = `<!doctype html>
<html lang="${T("en-IE", "pt-BR")}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="google-adsense-account" content="ca-pub-1899156597455780">
<script src="/assets/tavion.js"></script>
<title>${esc(o.title)}</title>
${o.description ? `<meta name="description" content="${esc(o.description)}">\n` : ""}${o.noindex ? '<meta name="robots" content="noindex">\n' : o.perTest ? "" : `<link rel="canonical" href="${url}">
<link rel="alternate" hreflang="en-IE" href="${BASE + self}">
<link rel="alternate" hreflang="pt-BR" href="${BASE}pt/${self}">
<link rel="alternate" hreflang="x-default" href="${BASE + self}">
<meta property="og:type" content="website">
<meta property="og:url" content="${url}">
<meta property="og:title" content="${esc(o.title)}">
<meta property="og:description" content="${esc(o.description)}">
<meta property="og:image" content="${BASE}og.png">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta name="twitter:card" content="summary_large_image">
`}<meta name="theme-color" content="#11734a">
<link rel="icon" href="${up}favicon.svg" type="image/svg+xml">
<link rel="apple-touch-icon" href="${up}apple-touch-icon.png">
<link rel="stylesheet" href="${up}css/style.css">
${o.ld ? `<script type="application/ld+json">${JSON.stringify(o.ld)}</script>\n` : ""}</head>
<body${o.page ? ` data-page="${o.page}"` : ""}>
<header class="top"><div class="wrap"><a class="logo" href="index.html"${o.page === "question" ? ' id="home"' : ""}><b>L</b> ${T("Theory Test Practice", "Teste Teórico Irlanda")}</a><span class="nav-r">${o.page === "question" ? '<span class="timer" id="timer"></span>' : ""}<a class="langs" href="${other}" hreflang="${T("pt-BR", "en-IE")}" lang="${T("pt-BR", "en")}" data-lang="${T("pt", "en")}" data-track="language" data-label="${T("pt", "en")}">${T("🇧🇷 Português", "🇮🇪 English")}</a></span></div></header>
<main class="wrap${o.article ? " article" : ""}">
${o.body(T, up).trim()}
</main>
<footer><div class="wrap">
  <p>${T("Practice questions written to help you learn the Rules of the Road. This site is independent and is not affiliated with the Road Safety Authority (RSA) or the official Driver Theory Test. Always check the current", "Questões de treino para ajudar você a aprender as regras de trânsito da Irlanda. Este site é independente e não tem ligação com a Road Safety Authority (RSA) nem com o teste teórico oficial. Sempre confira a versão atual das")} <a href="https://www.rsa.ie/road-safety/education/rules-of-the-road" rel="noopener">Rules of the Road</a>.</p>
  <p><a href="privacy.html">${T("Privacy &amp; cookies", "Privacidade e cookies")}</a><span class="site-link">${FB_GROUP ? ` · <a href="${FB_GROUP}" target="_blank" rel="noopener" data-track="community_click" data-label="fb_group_footer">👥 ${T("Driving test Facebook group", "Grupo da prova de direção no Facebook")}</a>` : ""} · <a href="${up}../about.html">${T("About", "Sobre")}</a> · <a href="${up}../contact.html">${T("Contact", "Contato")}</a> · <a href="${up}../editorial-policy.html">${T("Editorial policy", "Política editorial")}</a> · <a href="${up}../apps/" data-track="apps_click" data-label="driving_footer">${T("More free apps from Tavion", "Mais apps grátis da Tavion")}</a></span></p>
</div></footer>
${data.map(f => `<script src="${up}${f}"></script>`).join("\n")}
</body>
</html>
`;
  const f = (pt ? "pt/" : "") + file;
  fs.mkdirSync(path.dirname(path.join(OUT, f)), { recursive: true });
  fs.writeFileSync(path.join(OUT, f), html); written.push(f);
  if (!o.noindex) sitemap.push([url, o.priority || "0.7"]);
}
const ad = '<div class="ad" id="ad"></div>';
const shareIcons = {
  wa: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2zm0 18.2a8.2 8.2 0 0 1-4.2-1.2l-.3-.2-3 .8.8-2.9-.2-.3A8.2 8.2 0 1 1 12 20.2zm4.5-6.1c-.2-.1-1.5-.7-1.7-.8-.2-.1-.4-.1-.6.1l-.8 1c-.1.2-.3.2-.5.1a6.7 6.7 0 0 1-3.3-2.9c-.2-.4.2-.4.7-1.3.1-.2 0-.3 0-.4l-.8-1.8c-.2-.5-.4-.4-.6-.4h-.5a1 1 0 0 0-.7.3 3 3 0 0 0-.9 2.2 5.2 5.2 0 0 0 1.1 2.7 11.8 11.8 0 0 0 4.5 4c1.7.7 2.3.8 3.2.6.5-.1 1.5-.6 1.7-1.2.2-.6.2-1.1.2-1.2-.1-.1-.3-.2-.5-.3z"/></svg>',
  fb: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M24 12a12 12 0 1 0-13.9 11.9v-8.4H7.1V12h3V9.4c0-3 1.8-4.7 4.5-4.7 1.3 0 2.7.2 2.7.2v3h-1.5c-1.5 0-2 .9-2 1.9V12h3.4l-.5 3.5h-2.9v8.4A12 12 0 0 0 24 12z"/></svg>'
};
const row = (href, ico, name, sub, label) => `<a class="card signs-link" href="${href}" data-track="driving_open" data-label="${label}"><span class="ico" aria-hidden="true">${ico}</span><span><strong>${name}</strong><br><span class="muted small">${sub}</span></span><span aria-hidden="true">→</span></a>`;
const month = (d, pt) => new Date(d + "T12:00:00Z").toLocaleDateString(pt ? "pt-BR" : "en-IE", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" });
const slugs = Object.keys(guides).sort((a, b) => guides[b].en.updated.localeCompare(guides[a].en.updated) || a.localeCompare(b));

for (const lang of ["en", "pt"]) {
  const pt = lang === "pt", TT = (a, b) => pt ? b : a;
  const crumbs = `<p class="crumbs"><a href="practical.html">${TT("Practical test", "Prova prática")}</a> ›</p>`;
  const tname = k => pt ? TESTS_PT[k][0] : TESTS[k].name, tcat = k => pt ? TESTS_PT[k][1] : TESTS[k].category;

  // ----- Home -----
  page(lang, "index.html", {
    page: "home", data: 1, priority: "0.9",
    title: TT("Free Irish Driver Theory Test Practice – Car, Motorcycle, Truck & Bus", "Teste Teórico de Direção da Irlanda em Português – Simulado Grátis"),
    description: TT("Practise for the Irish driver theory test for free. Timed mock exams, practice by topic, road signs, practical test help and offline use for car and tractor (BW), motorcycle (AM), truck (C) and bus (D). No sign-up.",
      "Treine grátis para o teste teórico de direção da Irlanda (theory test) em português: simulados com tempo, treino por tema, placas e ajuda para a prova prática. Sem cadastro e funciona sem internet."),
    ld: { "@context": "https://schema.org", "@type": "WebApplication", name: TT("Irish Driver Theory Test Practice", "Teste Teórico Irlanda"), url: BASE + (pt ? "pt/" : ""), applicationCategory: "EducationalApplication", operatingSystem: "Any", inLanguage: TT("en-IE", "pt-BR"), offers: { "@type": "Offer", price: "0", priceCurrency: "EUR" } },
    body: (T, up) => `
  <h1>${T("Free Irish driver theory test practice", "Simulado grátis do teste teórico da Irlanda")}</h1>
  <p class="lead">${T("Sit a timed mock exam, practise by topic and revise the questions you got wrong. No sign-up: your progress stays on your own device.", "Faça simulados com tempo, treine por tema e revise as questões que errou. Sem cadastro: seu progresso fica só no seu aparelho.")}</p>
  <ul class="facts"><li>${T("Car &amp; motorbike: 40 questions · 45 min · pass 35", "Carro e moto: 40 questões · 45 min · mínimo 35")}</li><li>${T("Truck &amp; bus: 100 questions · 120 min · pass 74", "Caminhão e ônibus: 100 questões · 120 min · mínimo 74")}</li></ul>
${pt ? `  <p class="small muted">${Object.keys(QPT).length >= QB.length ? `Todas as ${QB.length} questões estão em português.` : `Já traduzimos ${Object.keys(QPT).length} das ${QB.length} questões, e novas traduções entram todos os dias. As que faltam aparecem em inglês.`}</p>\n` : ""}
  <div id="resume"></div>
  <div id="progress"></div>

  <h2>${T("Choose your test", "Escolha seu teste")}</h2>
  <div class="grid" id="tests">${Object.keys(TESTS).filter(k => TESTS[k].enabled).map(k => `
    <div class="card test-card"><h3>${TESTS[k].icon} ${esc(tname(k))}</h3><p class="muted small">${esc(tcat(k))} · ${QB.filter(q => q.tests.includes(k)).length} ${T("questions", "questões")}</p><div class="btn-row"><button class="btn primary" data-exam="${k}">${T("Mock exam", "Simulado")}</button><a class="btn" href="practice.html?test=${k}">${T("Practise", "Treinar")}</a></div></div>`).join("")}
  </div>

  <div class="card install-card" style="margin-top:14px" data-install hidden>
    <strong>📲 ${T("Put this app on your phone", "Coloque este app no seu celular")}</strong>
    <p class="muted small" style="margin:4px 0 12px">${T("Free, works without internet, and has only the driving test pages.", "Grátis, funciona sem internet e tem só as páginas da prova de direção.")}</p>
    <button class="btn primary block" type="button">${T("Install the app", "Instalar o app")}</button>
  </div>

  <h2>${T("Learn", "Aprenda")}</h2>
  <div class="link-list">
    ${row("signs.html", '<span class="sign-pic" style="width:44px;height:44px">' + SIGNS.yield + "</span>", T("Irish road signs", "Placas da Irlanda"), T(`${SIGN_INFO.length} signs with their meanings, plus a quiz mode.`, `${SIGN_INFO.length} placas com o significado, e um modo quiz.`), "signs")}
    ${row("practical.html", "🚗", T("Practical driving test", "Prova prática de direção"), T("What happens on the day, vehicle checks, oral questions and a marking sheet.", "O que acontece no dia, verificações do carro, perguntas orais e ficha de avaliação."), "practical")}
${slugs.map(s => "    " + row(`guide-${s}.html`, guides[s][lang].icon || "📘", esc(guides[s][lang].h1), esc(guides[s][lang].blurb), "guide_" + s)).join("\n")}
  </div>

  <h2>${T("Share with friends learning to drive", "Envie para amigos que estão aprendendo a dirigir")}</h2>
  <div class="share">
    <a class="btn wa" data-share="whatsapp" data-track="share" data-method="whatsapp" data-label="driving_home" target="_blank" rel="noopener" href="https://wa.me/">${shareIcons.wa}${T("Share on WhatsApp", "Enviar no WhatsApp")}</a>
    <a class="btn fb" data-share="facebook" data-track="share" data-method="facebook" data-label="driving_home" target="_blank" rel="noopener" href="https://www.facebook.com/">${shareIcons.fb}${T("Share on Facebook", "Compartilhar no Facebook")}</a>
  </div>

  ${ad}

  <h2>${T("How it works", "Como funciona")}</h2>
  <div class="card">
    <p><strong>${T("Mock exam:", "Simulado:")}</strong> ${T("random questions with the same number, time limit and pass mark as the real test. Move back and forth, flag questions to come back to, and see your score at the end.", "questões aleatórias com a mesma quantidade, o mesmo tempo e o mesmo mínimo do teste real. Você pode voltar, marcar questões para rever e ver sua nota no final.")}</p>
    <p><strong>${T("Practise by topic:", "Treino por tema:")}</strong> ${T("one topic at a time, with the correct answer and an explanation straight away.", "um tema de cada vez, com a resposta certa e a explicação na hora.")}</p>
    <p style="margin-bottom:0"><strong>${T("Weak questions:", "Questões que você errou:")}</strong> ${T("any question you get wrong is kept for revision until you answer it correctly twice in a row.", "cada questão errada fica guardada para revisão até você acertar duas vezes seguidas.")}</p>
${pt ? '    <p style="margin:16px 0 0"><strong>No teste oficial:</strong> o teste de carro (BW) pode ser feito com áudio em português do Brasil, escolhido na hora de marcar. As questões na tela continuam em inglês, por isso cada questão aqui tem o botão "Ver em inglês". <a href="https://theorytest.ie/driver-theory-test-bw-now-available-with-voiceover-in-21-languages/" rel="noopener">Veja no site oficial</a>.</p>\n' : ""}  </div>

  <h2>${T("Your data", "Seus dados")}</h2>
  <div class="card">
    <p>${T("Your progress is saved in this browser, on this device only. There is no account and no database, and we never receive your answers.", "Seu progresso fica salvo neste navegador, só neste aparelho. Não existe conta nem banco de dados, e nós nunca recebemos suas respostas.")}</p>
    <p class="muted small">${T("Clearing your browser data deletes it. On iPhone, Safari can clear it after about a week without a visit, unless you add the app to your home screen. You can save a copy to move to a new phone.", "Limpar os dados do navegador apaga o progresso. No iPhone, o Safari pode apagar depois de cerca de uma semana sem visitas, a não ser que você coloque o app na tela de início. Você pode salvar uma cópia para levar a outro celular.")}</p>
    <div class="btn-row"><button class="btn" id="save">${T("Save a copy", "Salvar uma cópia")}</button><label class="btn file-btn">${T("Load a copy", "Carregar uma cópia")}<input type="file" id="load" accept="application/json,.json"></label><button class="btn" id="wipe">${T("Delete my progress", "Apagar meu progresso")}</button></div>
    <p class="small" id="dataMsg" role="status" style="margin:10px 0 0"></p>
  </div>`
  });

  // ----- Practice, question, results -----
  page(lang, "practice.html", {
    page: "practice", data: 1, noindex: pt, perTest: 1,   // one address per test (?test=car), so no shared canonical
    priority: "0.7", title: TT("Practise by Topic – Irish Theory Test", "Treino por tema – Teste Teórico Irlanda"),
    description: TT("Practise Irish driver theory test questions by topic with instant answers and explanations.", "Treine as questões do teste teórico da Irlanda por tema."),
    body: T => `
  <h1 id="title">${T("Practise by topic", "Treino por tema")}</h1>
  <p class="lead">${T("Pick a topic. You'll see the correct answer after each question.", "Escolha um tema. A resposta certa aparece depois de cada questão.")}</p>
  <div class="topic-list" id="list"></div>
  ${ad}`
  });
  page(lang, "question.html", {
    page: "question", data: 1, noindex: 1, title: TT("Question – Irish Theory Test Practice", "Questão – Teste Teórico Irlanda"),
    body: () => `
  <div class="card" id="q"></div>
  <div class="nav btn-row" id="nav"></div>
  <details class="overview" id="overview"></details>
  ${ad}`
  });
  page(lang, "results.html", {
    page: "results", data: 1, noindex: 1, title: TT("Your Result – Irish Theory Test Practice", "Seu resultado – Teste Teórico Irlanda"),
    body: T => `
  <div class="card result-hero" id="hero"></div>
  <div class="btn-row" style="margin-top:14px" id="actions"></div>
  ${ad}
  <h2>${T("By topic", "Por tema")}</h2>
  <div class="card bars" id="topics"></div>
  <h2>${T("Review your answers", "Reveja suas respostas")}</h2>
  <div class="filter" id="filter"></div>
  <div class="review" id="review"></div>
  <div class="link-list" style="margin-top:20px">
    ${row("signs.html", "🛑", T("Learn the road signs", "Aprenda as placas"), T("Signs come up in almost every test.", "Placas caem em quase todo teste."), "results_signs")}
    ${row("practical.html", "🚗", T("Get ready for the practical test", "Prepare-se para a prova prática"), T("Vehicle checks, oral questions and what happens on the day.", "Verificações do carro, perguntas orais e o que acontece no dia."), "results_practical")}
  </div>`
  });

  // ----- Signs -----
  const GROUPS = [
    ["regulatory", "Regulatory signs", "Red circles and the STOP and YIELD signs give orders. A red slash means something is prohibited.", "Placas de regulamentação", "Círculos vermelhos e as placas STOP e YIELD dão ordens. Um traço vermelho significa que algo é proibido.", "Regulatory", "Regulamentação"],
    ["speed", "Speed limit signs", "The number is the maximum speed in km/h. It is a limit, not a target.", "Placas de velocidade", "O número é a velocidade máxima em km/h. É um limite, não uma meta.", "Speed", "Velocidade"],
    ["mandatory", "Mandatory signs", "Blue circles tell you what you must do.", "Placas de obrigação", "Círculos azuis dizem o que você é obrigado a fazer.", "Mandatory", "Obrigação"],
    ["warning", "Warning signs", "Yellow diamonds warn you about something ahead. Slow down and be ready.", "Placas de advertência", "Losangos amarelos avisam sobre algo à frente. Reduza e esteja pronto.", "Warning", "Advertência"],
    ["roadworks", "Roadworks signs", "Orange signs are temporary and are used at roadworks.", "Placas de obras", "Placas laranja são temporárias e usadas em obras na via.", "Roadworks", "Obras"],
    ["info", "Information and motorway signs", "These signs give information about lanes, services and the road you're on.", "Placas de informação e de autoestrada", "Estas placas informam sobre faixas, serviços e a via em que você está.", "Information", "Informação"],
    ["special", "Bus, tram and railway signs", "Signs for buses, trams (Luas) and level crossings.", "Placas de ônibus, bonde e trem", "Placas para ônibus, bondes (Luas) e passagens de nível.", "Bus, tram, rail", "Ônibus, bonde, trem"]
  ];
  SIGN_INFO.forEach(s => { if (!GROUPS.some(g => g[0] === s.type)) throw new Error(`sign ${s.k}: unknown type ${s.type}`); });
  const live = GROUPS.filter(g => SIGN_INFO.some(s => s.type === g[0]));
  page(lang, "signs.html", {
    page: "signs", data: 1, priority: "0.8", title: TT("Irish Road Signs and Meanings – Learn for the Theory Test", "Placas de Trânsito da Irlanda em Português – Significado e Quiz"),
    description: TT("Learn Irish road signs and their meanings for the driver theory test: stop, yield, speed limits, mandatory and warning signs. Quiz yourself, then practise sign questions free.", "Aprenda as placas de trânsito da Irlanda em português: pare, dê a preferência, limites de velocidade, obrigação e advertência. Com modo quiz e questões grátis."),
    body: T => `
  <h1>${T("Irish road signs and their meanings", "Placas de trânsito da Irlanda e seus significados")}</h1>
  <p class="lead">${T(`${SIGN_INFO.length} Irish road signs, from the orders in red circles to roadworks and motorway signs. Turn on quiz mode to hide the meanings and test yourself, then practise real sign questions.`, `${SIGN_INFO.length} placas da Irlanda, das ordens em círculos vermelhos às placas de obras e de autoestrada. Ligue o modo quiz para esconder os significados e testar você mesmo, depois treine com questões.`)}</p>
  <div class="sign-tools">
    <label class="toggle"><input type="checkbox" id="quiz"> ${T("Quiz mode – hide meanings", "Modo quiz – esconder significados")}</label>
    <div class="chips" id="chips"><button type="button" class="chip on" data-f="all">${T("All", "Todas")}</button>${live.map(g => `<button type="button" class="chip" data-f="${g[0]}">${T(g[5], g[6])}</button>`).join("")}</div>
  </div>
${live.map(g => `<section class="sign-group" data-group="${g[0]}"><h2>${T(g[1], g[3])}</h2><p class="muted">${T(g[2], g[4])}</p><div class="sign-grid">
${SIGN_INFO.filter(s => s.type === g[0]).map(s => { const n = pt ? SIGN_PT[s.k][0] : s.name, m = pt ? SIGN_PT[s.k][1] : s.meaning; return `<button type="button" class="sign-card" id="${s.k}"><span class="sign-pic">${pt ? SIGNS[s.k].replace(/aria-label="[^"]*"/, 'aria-label="Placa"') : SIGNS[s.k]}</span><span class="sign-name">${esc(n)}</span>${pt ? `<span class="sign-meaning" lang="en">${esc(s.name)}</span>` : ""}<span class="sign-meaning">${esc(m)}</span><span class="sign-hint">${T("Tap to reveal", "Toque para ver")}</span></button>`; }).join("\n")}
</div></section>`).join("\n")}
  <div class="card" style="margin-top:24px">
    <h2 style="margin-top:0">${T("Practise sign questions", "Treine questões de placas")}</h2>
    <p class="muted">${T("Practise questions on signs, road markings and traffic lights, with the answer explained after each one.", "Questões sobre placas, marcações da via e semáforos, com a resposta explicada em cada uma.")}</p>
    <div class="btn-row"><button class="btn primary" data-practice="car" data-track="signs_practice" data-label="car">🚗 ${esc(tname("car"))}</button><button class="btn" data-practice="motorcycle" data-track="signs_practice" data-label="motorcycle">🏍️ ${esc(tname("motorcycle"))}</button></div>
  </div>
  <p class="muted small">${T("Signs on this page are simplified drawings to help you learn. Always check the official Rules of the Road for the full set of Irish traffic signs.", "As placas desta página são desenhos simplificados para ajudar no estudo. Confira sempre o Rules of the Road oficial para ver todas as placas.")}</p>
  ${ad}`
  });

  // ----- Practical test hub -----
  page(lang, "practical.html", {
    page: "article", article: 1, priority: "0.8", title: TT("Irish Practical Driving Test – What Happens, Checklist and Pass Rules", "Prova Prática de Direção na Irlanda – Como Funciona e Checklist"),
    description: TT("What happens in the Irish practical driving test for a car: oral questions, vehicle checks, the drive, how faults are marked and a checklist for the day, from the RSA's own guidelines.", "Como é a prova prática de direção de carro na Irlanda: perguntas orais, verificações do carro, percurso, como as faltas são contadas e checklist para o dia, com base nas regras da RSA."),
    body: T => `
  <h1>${T("The practical driving test for a car", "A prova prática de direção para carro")}</h1>
  <p class="lead">${T("What the tester asks, what they mark, and what can stop your test before it starts.", "O que o examinador pergunta, o que ele avalia e o que pode cancelar sua prova antes de começar.")}</p>
  <div class="link-list">
    ${row("vehicle-checks.html", "🔧", T("Vehicle checks", "Verificações do carro"), T("The ten checks. The tester asks about three.", "As dez verificações. O examinador pergunta sobre três."), "checks")}
    ${row("oral-questions.html", "💬", T("Oral questions and hand signals", "Perguntas orais e sinais com o braço"), T("Study cards and a 14-question mock like the real one.", "Cartões de estudo e um simulado de 14 perguntas como o real."), "oral")}
    ${row("practice-drive.html", "📋", T("Practice drive marking sheet", "Ficha de avaliação para treinar"), T("The person beside you marks faults using the RSA limits.", "Quem está ao seu lado marca as faltas usando os limites da RSA."), "sheet")}
  </div>

  <h2>${T("Before you can take the test", "Antes de fazer a prova")}</h2>
  <ul>
    <li>${T("You hold a valid learner permit, and you've had a permit for that category for at least 6 months if it's your first.", "Você tem um learner permit válido e, se for o primeiro, já o tem nessa categoria há pelo menos 6 meses.")}</li>
    <li>${T("Your 12 Essential Driver Training (EDT) sessions are finished and your instructor has uploaded them (first car permit issued on or after 4 April 2011).", "Suas 12 aulas de Essential Driver Training (EDT) estão completas e registradas pelo instrutor (primeiro learner permit de carro emitido a partir de 4 de abril de 2011).")}</li>
    <li>${T("You've applied and paid on MyRoadSafety. The fee for a car test is €85. The RSA invites you by email when a slot is ready, and you have 10 days to choose one.", "Você se inscreveu e pagou no MyRoadSafety. A taxa da prova de carro é €85. A RSA convida por e-mail quando houver vaga, e você tem 10 dias para escolher.")}</li>
    <li>${T("You can cancel or reschedule up to twice without losing the fee, if the test is more than 10 days away.", "Você pode cancelar ou remarcar até duas vezes sem perder a taxa, se faltarem mais de 10 dias para a prova.")}</li>
  </ul>

  <h2>${T("Checklist for the day", "Checklist para o dia")}</h2>
  <p>${T("If something here is missing, the test can be cancelled on the spot and you lose the fee.", "Se faltar algo desta lista, a prova pode ser cancelada na hora e você perde a taxa.")}</p>
  <div class="card"><ul class="check">
    <li>${T("Your learner permit, in date.", "Seu learner permit dentro da validade.")}</li>
    <li>${T("A current certificate of motor insurance, on paper or on your phone. Since 9 March 2026 the tester must see it. A “Statement of Fact” isn't accepted.", "O certificado de seguro do carro (certificate of motor insurance) válido, em papel ou no celular. Desde 9 de março de 2026 o examinador precisa vê-lo. O “Statement of Fact” não é aceito.")}</li>
    <li>${T("If you're not named on the certificate, bring a letter or email from the insurer on headed paper, or the policy schedule, showing you're covered.", "Se o seu nome não está no certificado, leve uma carta ou e-mail da seguradora em papel timbrado, ou a apólice, mostrando que você está coberto.")}</li>
    <li>${T("Original insurance disc, tax disc and, if the car needs one, NCT disc on the windscreen, all in date.", "Discos originais do seguro, do imposto (tax) e, se o carro precisar, do NCT no para-brisa, todos válidos.")}</li>
    <li>${T("L-plates on the front and rear.", "Placas L na frente e atrás.")}</li>
    <li>${T("Tyres with at least 1.6 mm of tread and no space-saver spare fitted.", "Pneus com pelo menos 1,6 mm de sulco e sem estepe fino (space-saver) em uso.")}</li>
    <li>${T("All lights, indicators, brake lights, belts, mirrors, wipers and the horn working, and no warning lights on the dashboard.", "Luzes, setas, luzes de freio, cintos, retrovisores, limpadores e buzina funcionando, e nenhuma luz de alerta no painel.")}</li>
    <li>${T("A clean passenger seat, clear windows and nothing loose in the car.", "Banco do passageiro limpo, vidros limpos e nada solto dentro do carro.")}</li>
  </ul></div>

  <h2>${T("What happens, step by step", "O que acontece, passo a passo")}</h2>
  <ol>
    <li>${T("The tester checks your permit and insurance, and you sign a statement that the car is insured and roadworthy.", "O examinador confere seu permit e seu seguro, e você assina uma declaração de que o carro está segurado e em boas condições.")}</li>
    <li>${T("You answer questions on the Rules of the Road, name some road signs and show hand signals.", "Você responde a perguntas sobre as regras de trânsito, identifica placas e mostra sinais com o braço.")}</li>
    <li>${T("At the car, you explain three technical checks picked at random. You may be asked to open and close the bonnet.", "No carro, você explica três verificações técnicas escolhidas ao acaso. Pode ser preciso abrir e fechar o capô.")}</li>
    <li>${T("You show the secondary controls, such as the lights, wipers, demister and heater.", "Você mostra os controles secundários, como luzes, limpadores, desembaçador e aquecimento.")}</li>
    <li>${T("You drive for at least 25 minutes, about 8 km, in different traffic. The tester gives directions in good time and won't try to trick you.", "Você dirige por pelo menos 25 minutos, cerca de 8 km, em diferentes condições de trânsito. O examinador dá as instruções com antecedência e não tenta enganar você.")}</li>
    <li>${T("During the drive you do a hill start, a turnabout and a reverse around a corner to the left.", "Durante o percurso você faz uma saída em subida, um turnabout (inversão de sentido) e uma ré contornando uma esquina à esquerda.")}</li>
    <li>${T("Back at the centre you're told the result.", "De volta ao centro, você recebe o resultado.")}</li>
  </ol>
  <p>${T("If you need an interpreter, they can help with the oral questions, technical checks, secondary controls and hand signals only. They must be at least 16, can't be a driving instructor and can't come on the drive.", "Se você precisar de intérprete, ele pode ajudar só nas perguntas orais, verificações técnicas, controles secundários e sinais com o braço. Precisa ter pelo menos 16 anos, não pode ser instrutor de direção e não vai no percurso.")}</p>

  <h2>${T("How faults are marked", "Como as faltas são contadas")}</h2>
  <p>${T("Minor faults (Grade 1) aren't recorded. The tester records two kinds:", "Faltas leves (Grade 1) não são registradas. O examinador registra dois tipos:")}</p>
  <div class="table-wrap"><table><thead><tr><th>${T("Fault", "Falta")}</th><th>${T("What it means", "O que significa")}</th><th>${T("You fail with", "Reprova com")}</th></tr></thead><tbody>
    <tr><td>Grade 2</td><td>${T("A more serious fault", "Falta mais séria")}</td><td>${T("4 of the same fault for one aspect, or 6 under one heading, or 9 in total", "4 vezes a mesma falta no mesmo item, ou 6 na mesma categoria, ou 9 no total")}</td></tr>
    <tr><td>Grade 3</td><td>${T("Dangerous or potentially dangerous, or complete disregard of traffic controls", "Perigosa ou potencialmente perigosa, ou total desrespeito à sinalização")}</td><td>${T("1", "1")}</td></tr>
  </tbody></table></div>
  <p>${T("Missing three or more oral questions, hand signals included, counts as one Grade 2 fault. So the oral part alone won't fail you, but it uses up one of your nine.", "Errar três ou mais perguntas orais, contando os sinais com o braço, vale uma falta Grade 2. Ou seja, a parte oral sozinha não reprova, mas gasta uma das nove.")}</p>

  <h2>${T("After the test", "Depois da prova")}</h2>
  <p><strong>${T("If you pass,", "Se você passar,")}</strong> ${T("you get a certificate of competency. It isn't a licence: keep to the learner permit rules until you have your full licence, and apply within 2 years. Then you display N-plates for 2 years. As a novice you have the 20 mg alcohol limit, 7 penalty points disqualify you, and you can't be the accompanying driver for a learner. If you pass in an automatic car, your licence covers automatics only.", "recebe um certificate of competency. Ele não é uma carteira: siga as regras do learner permit até ter a carteira definitiva e peça a carteira em até 2 anos. Depois você usa as placas N por 2 anos. Como novato, seu limite de álcool é de 20 mg, 7 pontos suspendem você e você não pode acompanhar um aprendiz. Se passar em um carro automático, a carteira vale só para automáticos.")}</p>
  <p><strong>${T("If you don't pass,", "Se não passar,")}</strong> ${T("you get a report showing where the faults were. Work on the headings with the most marks, then apply again on MyRoadSafety.", "recebe um relatório mostrando onde foram as faltas. Treine as categorias com mais marcações e se inscreva de novo no MyRoadSafety.")}</p>

  <p class="sources">${T("Checked on 30 December 2026 against the", "Conferido em 30 de dezembro de 2026 com as fontes da")} RSA: <a href="https://www.rsa.ie/docs/default-source/road-safety/r3-education/driving-test-marking-guidelines-august-2026.pdf?sfvrsn=8a7bc0f7_1" rel="noopener">Marking Guidelines (August 2026)</a>, <a href="https://www.rsa.ie/services/learner-drivers/the-driving-test/what-it-is" rel="noopener">The driving test</a>. ${T("Fees and rules can change, so check the RSA before your test.", "Taxas e regras podem mudar, então confira no site da RSA antes da prova.")}</p>
  ${ad}`
  });

  // ----- Study cards -----
  const cardList = a => `<div class="study">${a.map(x => `<details class="card" data-card="${x.id}"><summary>${x.icon ? x.icon + " " : ""}${esc(x[lang][0])}</summary><div><p>${esc(x[lang][1])}</p>${pt ? `<p class="small muted" lang="en"><strong>In English:</strong> ${esc(x.en[0])} ${esc(x.en[1])}</p>` : ""}<button class="btn mini know" type="button">✓ ${TT("I know it", "Já sei")}</button></div></details>`).join("\n")}</div>`;
  page(lang, "vehicle-checks.html", {
    page: "checks", data: 1, js: ["js/practical.js"], article: 1, priority: "0.8", title: TT("Driving Test Vehicle Checks Ireland – The 10 Questions and Answers", "Verificações do Carro na Prova Prática da Irlanda – 10 Perguntas e Respostas"),
    description: TT("The ten technical checks in the Irish driving test, with short answers you can say out loud: tyres, lights, reflectors, indicators, oil, coolant, wipers, steering, brakes and horn.", "As dez verificações técnicas da prova prática da Irlanda, com respostas curtas em português e inglês: pneus, luzes, óleo, freios, direção, buzina e mais."),
    body: T => `
  ${crumbs}
  <h1>${T("Vehicle checks: the ten questions", "Verificações do carro: as dez perguntas")}</h1>
  <p class="lead">${T("The tester picks three of these at random and asks you to explain how you'd check them. You explain, you don't repair anything.", "O examinador escolhe três destas ao acaso e pede para você explicar como faria a verificação. Você só explica, não conserta nada.")}</p>
  <button class="btn primary block" id="startMock">${T("Ask me three, like the tester", "Me pergunte três, como o examinador")}</button>
  <div class="card" id="mock" style="margin-top:14px" hidden></div>
  <h2>${T("All ten checks", "As dez verificações")}</h2>
  <p class="muted small" id="known" role="status"></p>
  ${cardList(PRACTICAL.checks)}
  <h2>${T("Tips for this part", "Dicas para esta parte")}</h2>
  <ul>
    <li>${T("Practise on the car you'll bring. Find the bonnet catch, dipstick, coolant tank, washer bottle and brake fluid tank before the day.", "Treine no carro que você vai usar. Localize a trava do capô, a vareta do óleo e os reservatórios de arrefecimento, água e fluido de freio antes do dia.")}</li>
    <li>${T("Practise closing the bonnet properly. Hold the bonnet up safely while it's open, and check that it has locked.", "Treine fechar bem o capô. Prenda-o com segurança enquanto estiver aberto e confira se travou.")}</li>
    <li>${T("Say where the thing is, what you look for, and what a good result looks like.", "Diga onde fica, o que você observa e como deve estar.")}</li>
    ${pt ? "<li>A prova é em inglês, a menos que você leve um intérprete. Treine também a resposta em inglês que aparece em cada cartão.</li>" : ""}
  </ul>
  <p class="sources">${T("Based on the RSA's driving test procedures and Marking Guidelines, checked on 30 December 2026. Answers are in our own words. Your car's handbook has the exact steps for your model.", "Com base nos procedimentos e nas Marking Guidelines da RSA, conferidos em 30 de dezembro de 2026. As respostas são escritas por nós. O manual do seu carro mostra os passos exatos do seu modelo.")}</p>
  ${ad}`
  });
  page(lang, "oral-questions.html", {
    page: "oral", data: 1, js: ["js/practical.js"], article: 1, priority: "0.8", title: TT("Driving Test Oral Questions Ireland – Rules of the Road and Hand Signals", "Perguntas Orais da Prova Prática da Irlanda – Regras e Sinais com o Braço"),
    description: TT("Rules of the Road questions asked before the drive in the Irish driving test, with short answers, hand signals and a 14-question mock.", "As perguntas sobre regras de trânsito feitas antes do percurso na prova prática da Irlanda, com respostas curtas em português e inglês, sinais com o braço e um simulado de 14 perguntas."),
    body: T => `
  ${crumbs}
  <h1>${T("Oral questions and hand signals", "Perguntas orais e sinais com o braço")}</h1>
  <p class="lead">${T("Before you drive, the tester asks 14 questions: 6 on the Rules of the Road, 6 road signs and 2 hand signals.", "Antes de dirigir, o examinador faz 14 perguntas: 6 sobre regras de trânsito, 6 placas e 2 sinais com o braço.")}</p>
  <button class="btn primary block" id="startMock">${T("Start a 14-question mock", "Começar um simulado de 14 perguntas")}</button>
  <div class="card" id="mock" style="margin-top:14px" hidden></div>
  <p class="muted small" id="known" role="status" style="margin-top:18px"></p>
  <h2>${T("Topics that must come up", "Assuntos que sempre caem")}</h2>
  <p class="muted">${T("The tester has to cover pedestrian crossings, traffic lights, headlights, road markings, right of way and road signs. Safety glances, road position and skidding are part of it too.", "O examinador precisa cobrir faixas de pedestres, semáforos, faróis, marcações da via, preferência e placas. Safety glance, posição na via e derrapagem também entram.")}</p>
  ${cardList(PRACTICAL.oral.filter(x => x.must))}
  <h2>${T("Other questions to know", "Outras perguntas para saber")}</h2>
  ${cardList(PRACTICAL.oral.filter(x => !x.must))}
  <h2>${T("Hand signals", "Sinais com o braço")}</h2>
  <p class="muted">${T("You sit on the right of the car, so you use your right arm. Signals differ for traffic behind you and for a Garda directing traffic.", "O motorista fica do lado direito do carro, então usa o braço direito. Os sinais são diferentes para quem está atrás e para um Garda que orienta o trânsito.")}</p>
  ${cardList(PRACTICAL.hand)}
  <p class="sources">${T("Based on the RSA's driving test procedures and", "Com base nos procedimentos da RSA e no")} <a href="https://www.rsa.ie/road-safety/education/rules-of-the-road" rel="noopener">Rules of the Road</a>${T(", checked on 30 December 2026. These are practice questions in our own words, not the tester's list.", ", conferidos em 30 de dezembro de 2026. São perguntas de treino escritas por nós, não a lista do examinador.")}</p>
  ${ad}`
  });
  page(lang, "practice-drive.html", {
    page: "sheet", data: 1, js: ["js/practical.js"], article: 1, priority: "0.7", title: TT("Mock Driving Test Marking Sheet Ireland – Would You Pass?", "Ficha de Avaliação da Prova Prática da Irlanda – Você Passaria?"),
    description: TT("A free marking sheet for practice drives in Ireland. The person beside you taps faults and the sheet applies the RSA's Grade 2 and Grade 3 limits.", "Ficha grátis para treinar a prova prática da Irlanda. Quem está ao seu lado marca as faltas e a ficha aplica os limites Grade 2 e Grade 3 da RSA."),
    body: T => `
  ${crumbs}
  <h1>${T("Practice drive marking sheet", "Ficha de avaliação para treinar")}</h1>
  <p class="warn"><strong>${T("For the accompanying person only.", "Só para o acompanhante.")}</strong> ${T("The driver must never touch or look at the phone. If you're the only one watching for danger, mark the faults after you've parked.", "Quem dirige nunca deve tocar nem olhar para o celular. Se só você está atento aos perigos, marque as faltas depois de estacionar.")}</p>
  <div id="status" class="card drive-status" role="status"></div>
  <div id="sheet"></div>
  <div class="btn-row" style="margin-top:14px"><button class="btn" id="undo">${T("Undo last", "Desfazer última")}</button><button class="btn primary" id="finish">${T("Finish and save", "Terminar e salvar")}</button></div>
  <div id="past"></div>
  <h2>${T("How to use it", "Como usar")}</h2>
  <ul>
    <li>${T("Drive for at least 25 minutes with a hill start, a turnabout and a reverse around a corner to the left.", "Dirijam por pelo menos 25 minutos, com saída em subida, turnabout e ré contornando uma esquina à esquerda.")}</li>
    <li>${T("Tap a Grade 2 fault each time something is clearly wrong. Small slips aren't marked.", "Marque uma falta Grade 2 cada vez que algo estiver claramente errado. Deslizes pequenos não contam.")}</li>
    <li>${T("Use Grade 3 only for something dangerous, or ignoring a traffic light, sign or road marking completely.", "Use Grade 3 só para algo perigoso, ou para o total desrespeito a um semáforo, placa ou marcação da via.")}</li>
    <li>${T("Talk about the faults after the drive, not during a junction.", "Conversem sobre as faltas depois do percurso, não no meio de um cruzamento.")}</li>
  </ul>
  <p class="sources">${T("The headings follow the RSA's", "As categorias seguem as")} <a href="https://www.rsa.ie/docs/default-source/road-safety/r3-education/driving-test-marking-guidelines-august-2026.pdf?sfvrsn=8a7bc0f7_1" rel="noopener">Marking Guidelines (August 2026)</a>${T(", in shortened form. This is a practice tool: only an RSA tester can say how a drive would be marked.", " da RSA, de forma resumida. É uma ferramenta de treino: só um examinador da RSA pode dizer como uma direção seria avaliada.")}</p>
  ${ad}`
  });

  // ----- Guides -----
  slugs.forEach(s => {
    const g = guides[s][lang];
    page(lang, `guide-${s}.html`, {
      page: "article", article: 1, priority: "0.8", title: g.title, description: g.description,
      ld: { "@context": "https://schema.org", "@type": "Article", headline: g.h1, dateModified: g.updated, inLanguage: TT("en-IE", "pt-BR"), author: { "@type": "Organization", name: "Tavion", url: "https://tavion.ie/" }, mainEntityOfPage: `${BASE}${pt ? "pt/" : ""}guide-${s}.html` },
      body: T => `
  <p class="crumbs"><a href="index.html">${T("Theory test practice", "Teste teórico")}</a> ›</p>
  <h1>${esc(g.h1)}</h1>
  ${g.body}
  <p class="sources">${T("Checked on", "Conferido em")} ${month(g.updated, pt)}. ${T("Sources", "Fontes")}: ${g.sources.map(x => `<a href="${esc(x[1])}" rel="noopener">${esc(x[0])}</a>`).join(", ")}.</p>
  ${ad}
  <h2>${T("Keep practising", "Continue treinando")}</h2>
  <div class="link-list">
    ${row("index.html", "📝", T("Mock theory test", "Simulado do teste teórico"), T("Timed, with your result at the end.", "Com tempo e resultado no final."), "guide_home")}
    ${row("practical.html", "🚗", T("Practical driving test", "Prova prática"), T("Checklist, vehicle checks and oral questions.", "Checklist, verificações do carro e perguntas orais."), "guide_practical")}
  </div>`
    });
  });

  // ----- Privacy, 404 -----
  page(lang, "privacy.html", {
    priority: "0.3", title: TT("Privacy & Cookies – Irish Theory Test Practice", "Privacidade e cookies – Teste Teórico Irlanda"),
    description: TT("What the theory test app keeps on your device, and how ads and analytics work.", "O que o app guarda no seu aparelho e como funcionam os anúncios e as estatísticas."),
    body: T => `
  <h1>${T("Privacy &amp; cookies", "Privacidade e cookies")}</h1>
  <div class="card">
    <h2 style="margin-top:0">${T("What is kept on your device", "O que fica no seu aparelho")}</h2>
    <p>${T("We don't ask for your name, email or any account, and we have no database of users. Your progress is kept in your own browser (local storage): the questions you've answered, which ones you got right, your mock exam scores, the study cards you've marked, your practice drive results, your language and the test you have open. We don't receive this record and can't see it.", "Não pedimos nome, e-mail nem cadastro, e não temos banco de dados de usuários. Seu progresso fica no seu próprio navegador (local storage): as questões respondidas, quais você acertou, as notas dos simulados, os cartões marcados, os resultados das direções de treino, seu idioma e o teste aberto. Nós não recebemos esse registro e não podemos vê-lo.")}</p>
    <p>${T("It stays there until you delete it. Use “Delete my progress” on the home page, or clear the site's data in your browser. “Save a copy” makes a file on your own device; loading it reads it in your browser only.", "Ele fica lá até você apagar. Use “Apagar meu progresso” na página inicial ou limpe os dados do site no navegador. “Salvar uma cópia” cria um arquivo no seu aparelho, e carregar esse arquivo acontece só no seu navegador.")}</p>
    <p>${T("The app also saves a copy of its own pages so that it works without internet.", "O app também guarda uma cópia das próprias páginas para funcionar sem internet.")}</p>
    <h2>${T("Analytics", "Estatísticas")}</h2>
    <p>${T("We use Google Analytics to understand which pages and apps are used, so we can improve them and decide what to build next. It records things like pages visited, buttons clicked, whether a practice question was answered correctly, test scores (with no names attached), device type and approximate country. Visitors in Europe are asked first. Until you accept, Google Analytics isn't loaded, and if you decline it stays off. We keep only your answer on your device, for six months. You can change it at any time with “Cookie settings” at the bottom of any page. Learn more in", "Usamos o Google Analytics para entender quais páginas e apps são usados, melhorar e decidir o que criar. Ele registra coisas como páginas visitadas, botões clicados, se uma questão foi respondida certo, notas (sem nome), tipo de aparelho e país aproximado. Visitantes na Europa são consultados antes. Enquanto você não aceitar, o Google Analytics não é carregado, e se você recusar ele continua desligado. Guardamos só a sua resposta no seu aparelho, por seis meses. Você pode mudá-la quando quiser em “Configurar cookies”, no fim de qualquer página. Saiba mais na")} <a href="https://policies.google.com/privacy" rel="noopener">${T("Google's privacy policy", "política de privacidade do Google")}</a>.</p>
    <h2>${T("Advertising", "Publicidade")}</h2>
    <p>${T("This site is free because it shows ads from Google AdSense. Google and its partners may use cookies or similar technologies to show ads and measure them. Where the law requires it, you'll be asked for consent first, and you can change your choice at any time.", "Este site é grátis porque mostra anúncios do Google AdSense. O Google e seus parceiros podem usar cookies ou tecnologias parecidas para mostrar e medir anúncios. Onde a lei exige, pedimos seu consentimento antes, e você pode mudar sua escolha quando quiser.")}</p>
    <p>${T("Learn more about", "Saiba mais sobre")} <a href="https://policies.google.com/technologies/partner-sites" rel="noopener">${T("how Google uses information from sites that use its services", "como o Google usa informações de sites que usam seus serviços")}</a>${T(", or manage personalised ads in", " ou ajuste os anúncios personalizados em")} <a href="https://adssettings.google.com" rel="noopener">Google Ad Settings</a>.</p>
    <h2>${T("Hosting", "Hospedagem")}</h2>
    <p>${T("The site is hosted on GitHub Pages. Like any web host, it may keep standard access logs (such as IP address and pages requested) for security and to keep the service running.", "O site fica no GitHub Pages. Como qualquer hospedagem, ele pode guardar registros de acesso (como endereço IP e páginas pedidas) por segurança e para manter o serviço no ar.")}</p>
    <h2>${T("Contact", "Contato")}</h2>
    <p>${T("Questions about this policy:", "Dúvidas sobre esta política:")} <a href="mailto:jean@tavion.ie">jean@tavion.ie</a></p>
    <p class="muted small" style="margin-bottom:0">${T("This site is independent and not affiliated with the Road Safety Authority.", "Este site é independente e não tem ligação com a Road Safety Authority.")}</p>
  </div>`
  });
}
page("en", "404.html", { noindex: 1, title: "Page Not Found", body: () => `
  <h1>Page not found</h1><p><a class="btn primary" href="index.html">Go to the home page</a></p>` });

// ---------- Installable app ----------
const icons = [["icon-192.png", "192x192", "any"], ["icon-512.png", "512x512", "any"], ["icon-maskable-512.png", "512x512", "maskable"]].map(i => ({ src: "/driving/" + i[0], sizes: i[1], type: "image/png", purpose: i[2] }));
const manifest = pt => JSON.stringify({
  name: pt ? "Teste Teórico Irlanda" : "Irish Driver Theory Test Practice", short_name: pt ? "Teste Teórico" : "Theory Test",
  description: pt ? "Simulados do teste teórico da Irlanda, placas e ajuda para a prova prática. Funciona sem internet, sem cadastro." : "Irish theory test mock exams, road signs and practical test help. Works offline, no sign-up.",
  id: "/driving/", start_url: pt ? "/driving/pt/?source=app" : "/driving/?source=app", scope: "/driving/", display: "standalone", orientation: "portrait-primary",
  background_color: "#f5f7f6", theme_color: "#11734a", lang: pt ? "pt-BR" : "en-IE", dir: "ltr", categories: ["education"], icons,
  shortcuts: (pt ? [["Placas", "signs.html"], ["Prova prática", "practical.html"]] : [["Road signs", "signs.html"], ["Practical test", "practical.html"]]).map(s => ({ name: s[0], url: `/driving/${pt ? "pt/" : ""}${s[1]}?source=app`, icons: [{ src: "/driving/icon-192.png", sizes: "192x192" }] }))
}, null, 2) + "\n";
fs.writeFileSync(path.join(OUT, "manifest.webmanifest"), manifest(false));
fs.writeFileSync(path.join(OUT, "manifest-pt.webmanifest"), manifest(true));

const files = [...written.filter(f => f !== "404.html").map(f => f.replace(/index\.html$/, "")), "css/style.css", ...BANK, ...PTJS, "js/practical.js", "js/app.js", "js/pages.js", "favicon.svg", "icon-192.png", "apple-touch-icon.png", "manifest.webmanifest", "manifest-pt.webmanifest"].map(f => "/driving/" + f).concat("/assets/tavion.js");
const hash = crypto.createHash("sha1");
files.forEach(f => hash.update(read(path.join(ROOT, f.endsWith("/") ? f + "index.html" : f)).replace(/\r/g, "")));
fs.writeFileSync(path.join(OUT, "sw.js"), read(path.join(SRC, "sw.template.js")).replace("__VERSION__", hash.digest("hex").slice(0, 10)).replace("__FILES__", JSON.stringify(files, null, 1)));

// ---------- Sitemap (dates come from tools/sitemap_dates.py) ----------
const today = new Date().toLocaleDateString("sv-SE", { timeZone: "Europe/Dublin" }), SM = path.join(ROOT, "sitemap.xml");
let xml = read(SM).replace(/\r/g, "");
Object.keys(TESTS).forEach(k => sitemap.push([`${BASE}practice.html?test=${k}`, "0.7"]));
const old = {}; for (const m of xml.matchAll(/<url><loc>(https:\/\/tavion\.ie\/driving\/[^<]*)<\/loc><lastmod>([^<]*)/g)) old[m[1]] = m[2];
const plain = sitemap.filter(u => u[0] !== BASE + "practice.html");
xml = xml.replace(/\n\s*<url><loc>https:\/\/tavion\.ie\/driving\/[^\n]*/g, "").replace("\n</urlset>", plain.map(u => `\n  <url><loc>${u[0]}</loc><lastmod>${old[u[0]] || today}</lastmod><priority>${u[1]}</priority></url>`).join("") + "\n</urlset>");
fs.writeFileSync(SM, xml);
console.log(`Built ${written.length} pages, ${files.length} files offline, ${SIGN_INFO.length} signs, ${Object.keys(QPT).length}/${QB.length} questions in Portuguese, ${slugs.length} guides.`);
