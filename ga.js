// Google Analytics 4 for Pinup Salon (property "Pinup Salon" 544077905 in Storm's GA account).
// Kept in its own file because the CSP allows no inline scripts.
// Only the real domain reports: preview and localhost visits would otherwise pollute the numbers
// that Storm reports to the salon.
(function () {
  var ID = 'G-LJZ4XR3WR5';
  if (!/(^|\.)pinupsalonseattle\.com$/.test(location.hostname)) return;
  var s = document.createElement('script');
  s.async = true;
  s.src = 'https://www.googletagmanager.com/gtag/js?id=' + ID;
  document.head.appendChild(s);
  window.dataLayer = window.dataLayer || [];
  function gtag() { dataLayer.push(arguments); }
  window.gtag = gtag;
  gtag('js', new Date());
  gtag('config', ID);

  // Booking and phone clicks as their own events, so GA can count them as goals.
  // Why: in 28 days to 2026-11-30 GA recorded zero click events here. Enhanced measurement
  // never records tel: taps, and it missed the Phorest booking links on Mermaid and Shine too.
  document.addEventListener('click', function (e) {
    var a = e.target.closest && e.target.closest('a[href]');
    if (!a) return;
    var href = a.getAttribute('href');
    if (href.indexOf('tel:') === 0) {
      gtag('event', 'phone_call', { link_url: href });
    } else if (/phorest\.com/i.test(href)) {
      gtag('event', 'book_appointment', { link_url: href, transport_type: 'beacon' });
    }
  }, true);
})();
