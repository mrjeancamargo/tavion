// Extra road signs, added a few at a time (see tools/driving/README.md).
// Each sign needs: a drawing in SIGNS, an entry in SIGN_INFO, and its Portuguese text in js/pt/strings.js (SIGN_PT).
// Drawings are our own simplified ones, made with the helpers in SIGN_ART (svg, ring, diamond, speed).
(function () {
  var A = window.SIGN_ART, svg = A.svg, ring = A.ring, diamond = A.diamond;
  function add(k, type, name, meaning, art) { window.SIGNS[k] = art; window.SIGN_INFO.push({ k: k, type: type, name: name, meaning: meaning }); }
  // add("clearway", "regulatory", "Clearway", "…", svg(ring('…'), "Clearway sign"));
})();
