// Checks citizenship/js/calc.js (current rules and the Bill as published) against a separate day-by-day count.
// Run from the repo root:  node tools/tests/test_citizenship_calc.js
// Optional shard, to run parts side by side:  node tools/tests/test_citizenship_calc.js 0 4
const fs = require("fs"), path = require("path"), vm = require("vm"), assert = require("assert");
const src = fs.readFileSync(path.join(__dirname, "../../citizenship/js/calc.js"), "utf8");
function load(lang) {
  const w = {}; vm.runInNewContext(src, { window: w, document: { documentElement: { lang }, getElementById: () => null }, localStorage: {}, console, Date, Math, Uint8Array, Int32Array });
  return w.CitizenshipCalc;
}
const EN = load("en-IE"), PT = load("pt-BR"), DAY = 864e5;
const iso = d => new Date(d * DAY).toISOString().slice(0, 10), day = s => Date.parse(s + "T00:00:00Z") / DAY;
const back = (d, y) => { const t = new Date(d * DAY), m = t.getUTCMonth(); const n = new Date(t); n.setUTCFullYear(t.getUTCFullYear() - y); if (n.getUTCMonth() !== m) n.setUTCDate(0); return n / DAY; };
const RECK = new Set(["1", "1A", "1G", "1H", "3", "4", "4D", "4EU", "5"]);

function oracle(st, today, rule) {
  const rk = st.stamps.filter(s => RECK.has(s.type)), last = rk.reduce((a, b) => day(b.to) > day(a.to) ? b : a);
  const proj = st.assume && day(last.to) >= today;
  const R = rk.map(s => [day(s.from), proj && s === last ? Infinity : day(s.to)]), A = st.trips.map(t => [day(t.out), day(t.back)]);
  const has = d => { for (const x of R) if (d >= x[0] && d <= x[1]) return true; return false; };
  const abroad = d => { for (const x of A) if (d > x[0] && d < x[1]) return true; return false; };
  const sp = st.route === "spouse";
  const [win, need, contY] = rule === "now" ? [sp ? 5 : 9, sp ? 1096 : 1826, 1] : [sp ? 7 : 12, sp ? 1826 : 2922, 2];
  const ok = D => {
    const n = contY === 1 ? 365 : D - back(D, 2); let abs = 0, tot = 0;
    for (let d = D - n + 1; d <= D; d++) { if (!has(d)) return false; if (abroad(d)) abs++; }
    if (abs > 70) return false;
    for (let d = back(D, win); d <= D; d++) if (has(d)) tot++;
    return tot >= need;
  };
  if (ok(today)) { let d = today; while (ok(d - 1)) d--; return iso(d); }
  for (let d = today; d < today + 3650; d++) if (ok(d)) return iso(d);
  return null;
}
const S = (type, from, to) => ({ type, from, to }), T = (out, back) => ({ out, back });
const mk = (stamps, o = {}) => ({ route: "standard", appDate: "2026-12-23", assume: true, trips: [], ...o, stamps });
const cases = {
  "simple Stamp 1": mk([S("1", "2022-03-01", "2027-02-28")]),
  "starts 29 Feb": mk([S("4", "2024-02-29", "2027-02-28")]),
  "Stamp 2 then 1G then 1": mk([S("2", "2018-09-01", "2021-08-31"), S("1G", "2021-09-01", "2022-08-31"), S("1", "2022-09-01", "2027-08-31")]),
  "40-day gap in the past": mk([S("1", "2019-01-01", "2021-12-31"), S("4", "2022-02-10", "2027-02-09")]),
  "gap 18 months ago (inside 2 years only)": mk([S("1", "2017-01-01", "2025-05-31"), S("4", "2025-07-01", "2027-06-30")]),
  "90 days abroad last year": mk([S("4", "2018-01-01", "2028-01-01")], { trips: [T("2026-06-01", "2026-08-31")] }),
  "50 + 50 days across two years": mk([S("4", "2016-01-01", "2028-01-01")], { trips: [T("2025-03-01", "2025-04-20"), T("2026-08-01", "2026-09-20")] }),
  "exactly 70 full days": mk([S("4", "2016-01-01", "2028-01-01")], { trips: [T("2026-05-01", "2026-07-11")] }),
  "71 full days": mk([S("4", "2016-01-01", "2028-01-01")], { trips: [T("2026-05-01", "2026-07-12")] }),
  "overlapping stamps": mk([S("1", "2020-01-01", "2024-12-31"), S("4", "2024-06-01", "2029-05-31")]),
  "spouse": mk([S("4", "2023-05-10", "2028-05-09")], { route: "spouse" }),
  "spouse, student first": mk([S("2", "2021-01-01", "2023-12-31"), S("4", "2024-01-01", "2028-12-31")], { route: "spouse" }),
  "no renewal assumed": mk([S("1", "2022-03-01", "2028-02-28")], { assume: false }),
};
const today = day("2026-12-23"); let n = 0, seq = 0;
const shard = +(process.argv[2] || 0), shards = +(process.argv[3] || 1);
function check(name, st, t = today) {
  const r = EN.compute(JSON.parse(JSON.stringify(st)), t), q = PT.compute(JSON.parse(JSON.stringify(st)), t);
  const now = r.earliest && iso(r.earliest.D), prop = r.proposed && iso(r.proposed.D);
  assert.strictEqual(now, oracle(st, t, "now"), name + " (current)"); assert.strictEqual(prop, oracle(st, t, "bill"), name + " (Bill)");
  assert.strictEqual(q.earliest && iso(q.earliest.D), now); assert.strictEqual(q.proposed && iso(q.proposed.D), prop);
  n++; return [now, prop];
}
for (const [k, v] of Object.entries(cases)) if (seq++ % shards === shard) console.log(k.padEnd(42), ...check(k, v));
// random histories
let seed = 7; const rnd = m => (seed = (seed * 48271) % 2147483647) % m;
const kinds = ["1", "1G", "3", "4", "2", "2A", "0", "5"];
for (let i = 0; i < 60; i++) {
  let d = day("2014-01-01") + rnd(2500); const st = [];
  while (d < today) { const len = 200 + rnd(900); st.push(S(kinds[rnd(8)], iso(d), iso(d + len))); d += len + 1 + (rnd(3) ? 0 : rnd(60)); }
  if (!st.some(s => RECK.has(s.type))) continue;
  const trips = []; for (let k = rnd(5); k--;) { const o = today - rnd(1500); trips.push(T(iso(o), iso(o + rnd(80)))); }
  const c = mk(st, { trips, route: rnd(2) ? "standard" : "spouse", assume: !!rnd(4) }), t = today + rnd(500);
  if (seq++ % shards === shard) check("random " + i, c, t);
}
console.log(n + " cases match");
