// Visit recording (Microsoft Clarity), on Storm's US opt-out model: no pop-up, an off switch on the
// privacy page, and off by default for browsers sending Global Privacy Control.
// This file controls ONLY Clarity. Google Analytics has its own switch and is never touched here.
//
// Settings come from this file's own <script> tag:
//   data-clarity      Clarity project ID
//   data-host         records only on this domain, so previews never pollute the data
//   data-store        localStorage entry for the visitor's recording choice ('on' or 'off')
//   data-consent      the site's older analytics choice, as "entry=value that means off"
//   data-skip         page paths that are never recorded (personal forms, medical services)
(function () {
  var cfg = document.currentScript.dataset;
  var consent = (cfg.consent || '').split('=');
  var running = false;

  function read(name) { try { return name ? localStorage.getItem(name) : null; } catch (e) { return null; } }
  function save(value) { try { localStorage.setItem(cfg.store, value); return true; } catch (e) { return false; } }
  function isOff() {
    var choice = read(cfg.store);
    if (choice === 'on' || choice === 'off') return choice === 'off';
    // Someone who turned analytics off before recording existed meant "don't track me".
    return (consent[1] && read(consent[0]) === consent[1]) || navigator.globalPrivacyControl === true;
  }
  function show() {
    var btn = document.getElementById('recording-toggle');
    var state = document.getElementById('recording-state');
    if (!btn || !state) return;
    btn.textContent = isOff() ? 'Turn recording on' : 'Turn recording off';
    state.textContent = 'Visit recording is ' + (isOff() ? 'off' : 'on') + ' in this browser.';
    btn.hidden = false;
  }
  // A recording that has started can't be stopped in place, so turning it off reloads the page.
  function apply() { if (running && isOff()) location.reload(); else show(); }

  document.addEventListener('click', function (e) {
    if (!e.target.closest) return;
    if (e.target.closest('#recording-toggle')) { if (save(isOff() ? 'on' : 'off')) apply(); }
    // The "Cookie settings" panel covers both tools, so its buttons set recording too.
    else if (e.target.closest('#cc-accept, #rz-cc-accept')) { save('on'); apply(); }
    else if (e.target.closest('#cc-decline, #rz-cc-decline')) { save('off'); setTimeout(apply, 0); }
    // The analytics button flips the older choice in its own handler, so look again afterwards.
    else if (e.target.closest('#analytics-toggle')) setTimeout(apply, 0);
  });
  show();

  var path = location.pathname;
  var skipped = (cfg.skip || '').split(' ').some(function (p) { return p && (path === p || path.indexOf(p + '/') === 0); });
  if (location.hostname !== cfg.host || skipped || isOff()) return;

  function start() {
    if (isOff()) return; // turned off while the page was loading
    running = true;
    window.clarity = window.clarity || function () { (window.clarity.q = window.clarity.q || []).push(arguments); };
    // Recording for design only: Microsoft may not use these visits for advertising.
    window.clarity('consentv2', { ad_Storage: 'denied', analytics_Storage: 'granted' });
    var s = document.createElement('script');
    s.async = true;
    s.src = 'https://www.clarity.ms/tag/' + cfg.clarity;
    document.head.appendChild(s);
  }
  // Wait for the page to finish loading, so recording never slows the first view.
  if (document.readyState === 'complete') start(); else window.addEventListener('load', start);
})();
