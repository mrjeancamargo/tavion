// Extra road signs, added a few at a time (see tools/driving/README.md).
// Each sign needs: a drawing in SIGNS, an entry in SIGN_INFO, and its Portuguese text in js/pt/strings.js (SIGN_PT).
// Drawings are our own simplified ones, made with the helpers in SIGN_ART (svg, ring, diamond, speed).
(function () {
  var A = window.SIGN_ART, svg = A.svg, ring = A.ring, diamond = A.diamond;
  function add(k, type, name, meaning, art) { window.SIGNS[k] = art; window.SIGN_INFO.push({ k: k, type: type, name: name, meaning: meaning }); }
  var slash = '<path d="M19 19L81 81" stroke="#d0021b" stroke-width="8"/>';
  var car = '<path d="M5 14l3-10q1-3 4-3h12q3 0 4 3l3 10q3 1 3 4v9H2v-9q0-3 3-4z" fill="#111"/><path d="M9 13l2-7q.5-1 2-1h10q1.5 0 2 1l2 7z" fill="#fff"/><circle cx="8" cy="20" r="2.3" fill="#fff"/><circle cx="28" cy="20" r="2.3" fill="#fff"/><path d="M5 27h6v5H5zM25 27h6v5h-6z" fill="#111"/>';
  add("nostraight", "regulatory", "No straight ahead", "You must not drive straight on past this sign. The handbook calls it \"No entry\". A plate underneath may exempt some vehicles, such as trams or buses.",
    svg(ring('<path d="M50 80V40" stroke="#111" stroke-width="9"/><polygon points="35,44 50,20 65,44" fill="#111"/>' + slash), "No straight ahead sign"));
  add("noovertaking", "regulatory", "No overtaking", "You must not overtake, or try to overtake, on the stretch of road after this sign.",
    svg(ring('<g transform="translate(15 35) scale(.95)">' + car + '</g><g transform="translate(51 35) scale(.95)">' + car + '</g>' + slash), "No overtaking sign"));
  add("clearway", "regulatory", "Clearway", "Keep this stretch clear for moving traffic during the times on the plate. You must not stop or park then, except when you are waiting in a line of traffic.",
    svg(ring('<path d="M20 20L80 80M80 20L20 80" stroke="#d0021b" stroke-width="8"/>'), "Clearway sign"));
  add("parkingpermitted", "regulatory", "Parking permitted", "You can park here only during the times shown on the plate under the sign. In some areas you also need a parking disc.",
    svg(ring('<text x="50" y="67" text-anchor="middle" font-family="Arial,Helvetica,sans-serif" font-weight="700" font-size="48" fill="#111">P</text><path d="M20 50h12M68 50h12" stroke="#111" stroke-width="4"/><polygon points="24,42 12,50 24,58" fill="#111"/><polygon points="76,42 88,50 76,58" fill="#111"/>'), "Parking permitted sign"));
})();
