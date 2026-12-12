// Runs before the page paints. The home-page intro plays once per visit; after that it is hidden
// before it can flash. Storage can throw in private windows, so failure just means it plays again.
try {
  if (sessionStorage.getItem('pinup-intro')) document.documentElement.classList.add('intro-seen');
  else sessionStorage.setItem('pinup-intro', '1');
} catch (e) { /* storage blocked: harmless */ }

// Adobe fonts without the wait. The kit used to hold back the whole page, and text stayed invisible until its files
// arrived. Now the page shows the stand-in fonts in global.css (same widths) and switches once every weight is ready.
// If Adobe never answers, the stand-ins stay. This lives in a file because the site's security policy blocks inline scripts.
(function () {
  var root = document.documentElement;
  if (!document.fonts || !document.fonts.load) return addKit();
  root.classList.add('wait-fonts');
  addKit(function () {
    var need = ['300 1em anisette-std', '400 1em anisette-std', '300 1em poppins', '400 1em poppins', '500 1em poppins'];
    Promise.all(need.map(function (f) { return document.fonts.load(f); }))
      .then(function () { root.classList.remove('wait-fonts'); }, function () { /* keep the stand-ins */ });
  });
  function addKit(then) {
    var l = document.createElement('link');
    l.rel = 'stylesheet';
    l.href = 'https://use.typekit.net/wrr4oxu.css';
    if (then) l.onload = then;
    document.head.appendChild(l);
  }
})();
