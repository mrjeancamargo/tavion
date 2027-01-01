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
  var font = 'text-anchor="middle" font-family="Arial,Helvetica,sans-serif" font-weight="700"';
  // Lorry facing left with the weight limit on its body
  var lorry = function (weight) {
    return '<path d="M40 34h42v24H40zM20 58V48l4-9h13v19z" fill="#111"/><path d="M24 48l2.5-6H33v6z" fill="#fff"/><path d="M20 57h62v4H20z" fill="#111"/><circle cx="29" cy="62" r="5.5" fill="#111" stroke="#fff" stroke-width="1.5"/><circle cx="71" cy="62" r="5.5" fill="#111" stroke="#fff" stroke-width="1.5"/><text x="61" y="52" ' + font + ' font-size="17" fill="#fff">' + weight + '</text>';
  };
  add("discparking", "regulatory", "Disc parking plate", "You need a parking disc to park here during the days and hours shown, and you must leave by the end of the time allowed. Don't park again in the same street within one hour of leaving.",
    svg('<rect x="14" y="4" width="72" height="92" rx="3" fill="#fff" stroke="#111" stroke-width="3"/><path d="M14 4h72v38H14z" fill="#111"/><text x="50" y="21" ' + font + ' font-size="9" fill="#fff">DISC PARKING</text><text x="50" y="36" ' + font + ' font-size="11" fill="#fff">1 hour</text><text x="50" y="58" ' + font + ' font-size="13" fill="#111">08.30</text><text x="50" y="67" ' + font + ' font-size="7" fill="#111">TO</text><text x="50" y="79" ' + font + ' font-size="13" fill="#111">18.30</text><text x="50" y="91" ' + font + ' font-size="9" fill="#111">MON - SAT</text>', "Disc parking plate"));
  add("taxirank", "regulatory", "Taxi rank", "This space is for taxis waiting for passengers. Don't park here in any other vehicle.",
    svg(ring('<text x="50" y="64" ' + font + ' font-size="25" fill="#111">TAXI</text><path d="M24 36h14M62 36h14" stroke="#111" stroke-width="4"/><polygon points="27,29 16,36 27,43" fill="#111"/><polygon points="73,29 84,36 73,43" fill="#111"/>'), "Taxi rank sign"));
  add("maxweight", "regulatory", "Maximum gross weight", "Vehicles with a gross weight above the figure shown must not go past this sign. Gross weight means the vehicle together with its load. The handbook lists it as a traffic management sign.",
    svg(ring(lorry("7.5t")), "Maximum gross weight sign"));
  add("nolargevehicles", "regulatory", "No entry for large vehicles", "Large vehicles above the weight shown must not enter this road. The red line through the lorry means no entry for them.",
    svg(ring(slash + lorry("3t")), "No entry for large vehicles sign"));
})();
