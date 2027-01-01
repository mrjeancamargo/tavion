# /driving/ app – how it is built and what is left to add

- Build: `node tools/build_driving.js` (checks the content first and refuses to build if something is wrong). Never edit the generated .html, sw.js or manifests in driving/ by hand.
- What is left: `node tools/build_driving.js --status`. Next questions to translate: `node tools/build_driving.js --next 40` prints `[id, topic, question, options, index of the right answer, explanation]`.
- No accounts, no database, no server. All progress is in the visitor's own browser (localStorage). Never add anything that sends or collects personal data.
- The installed app contains only /driving/ pages. Links to the rest of tavion.ie carry the class `site-link` and are hidden in it.

## Sources
Official only: rsa.ie, theorytest.ie, ndls.ie, gov.ie, irishstatutebook.ie, citizensinformation.ie. All text and drawings are our own: never copy RSA text, RSA artwork or another site's questions.
RSA Rules of the Road PDF (opens in the built-in browser; read it by screenshot, PDF page = printed page + 2). Change the `v=` value for each new page or the viewer will not move:
https://www.rsa.ie/docs/default-source/road-safety/r1---rules-of-the-road/rotr-2022.pdf?v=a1#page=80&zoom=70
Printed pages: regulatory signs 66, stop/yield 69, lane control 69, one-way 71, road markings 72, warning signs 75, information signs 78, motorway signs 79, traffic calming 82, bus signs 83, tram signs 85, railway crossings 88. Full picture lists of all signs: regulatory 219–223, warning 224–227, roadworks 228 onwards (quickest place to look; zoom=150 shows the detail).
rsa.ie and citizensinformation.ie refuse the web-fetch agent; use the built-in browser for them.

## Translating questions (Brazilian Portuguese)
File: driving/js/pt/q/<topic>.js, one entry per question, same shape as rules.js. Options stay in the same order and number as the English. The build picks up new files by itself.
Style: natural Brazilian Portuguese, "você", short sentences. Keep the Irish term in brackets the first time it matters: learner permit, NCT, Garda, motorway (autoestrada), hard shoulder (acostamento), yellow box, tax disc.
Vocabulary: roundabout = rotatória, junction = cruzamento, dipped headlights = farol baixo, full beam = farol alto, indicator = seta, kerb = meio-fio, footpath = calçada, dual carriageway = pista dupla, trailer = reboque, tyre = pneu, lorry/truck = caminhão, bus = ônibus, penalty points = pontos (penalty points), overtake = ultrapassar, right of way = preferência.
Ireland drives on the left: never "correct" left/right to Brazilian rules. If an English question looks wrong or out of date, do not translate it; report it.

Held back, do not translate until the English is corrected or confirmed (checked 1 Jan 2027; they stay at the top of `--next`, so ask for that many more):
- sg26: wrong. Zig-zags at pedestrian crossings are white (S.I. 200/2024, reg. 46); yellow zig-zags are "School keep clear".
- sg58: explanation wrong. The edge line (RRM 025) is a broken yellow line, and not on motorways (S.I. 200/2024, reg. 66).
- sg29 (red and white chevrons) and sg30–sg33 (road stud colours): not confirmed in the Rules of the Road or the regulations. Check the Traffic Signs Manual, chapter 7, section 7.10 for the studs.

## Adding a road sign
1. Look at the sign in the Rules of the Road PDF (shape, colours, symbol) and what it means.
2. driving/js/signs-more.js: `add("key", "type", "Name", "Meaning.", art)`. Types: regulatory, speed, mandatory, warning, roadworks, info, special. Draw a simplified version with the helpers `ring`, `diamond`, `svg` and `speed` (see how driving/js/questions.js uses them); viewBox is 0 0 100 100. Roadworks signs are orange, information signs are rectangles.
3. driving/js/pt/strings.js, SIGN_PT: `key: ["Nome", "Significado."]`.
4. After building, look at the new cards at phone width. The drawing must be recognisable next to the official one. If it isn't, redraw it or leave the sign on the backlog.

## Adding a guide
Files: tools/driving/guides/<slug>.en.html and <slug>.pt.html. Page: driving/guide-<slug>.html and driving/pt/guide-<slug>.html, linked from both home pages by the build.
First line (one line of JSON in a comment), then the HTML body without an h1:
`<!--{"title":"max 60 characters","description":"max 155 characters","h1":"…","blurb":"one line for the home page","icon":"📘","updated":"YYYY-MM-DD","sources":[["RSA: page name","https://www.rsa.ie/…"]]}-->`
Quality bar (AdSense rejected the site once for low value content): 900 words or more of specific, useful content, written for someone who has never done it. Start with a short answer. Then steps, exact figures with their source, what goes wrong and how to avoid it, a table or checklist where it helps, and 3–5 real questions at the end. No filler, no invented numbers or anecdotes, no copied text. If a fact cannot be confirmed on an official site, leave it out or say it isn't published. The Portuguese version is a full adaptation, not a summary, and may add points that matter to Brazilians.
Use h2, p, ul, ol, `<div class="table-wrap"><table>` and `<p class="warn">`. Link related pages with relative links (signs.html, vehicle-checks.html, oral-questions.html, practice-drive.html, practical.html).
