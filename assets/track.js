/* Measurement layer: the events the audit lists, with no cookies and no
   third-party request unless an analytics tag or an endpoint is added.
   - pushes GA4/GTM-shaped events into window.dataLayer
   - calls gtag() when an analytics tag is present
   - beacons to window.MA_ANALYTICS_ENDPOINT when one is configured
   Nothing is sent anywhere by default. */
(function () {
  'use strict';

  var endpoint = window.MA_ANALYTICS_ENDPOINT || '';

  window.maTrack = function (name, props) {
    if (!name) return;
    var data = props || {};
    var payload = { event: name };
    for (var k in data) { if (Object.prototype.hasOwnProperty.call(data, k)) payload[k] = data[k]; }
    try { (window.dataLayer = window.dataLayer || []).push(payload); } catch (e) {}
    try { if (typeof window.gtag === 'function') window.gtag('event', name, data); } catch (e) {}
    try {
      if (endpoint && navigator.sendBeacon) {
        navigator.sendBeacon(endpoint, JSON.stringify({
          event: name, props: data, path: location.pathname
        }));
      }
    } catch (e) {}
  };

  /* click tracking for anything marked data-track */
  document.addEventListener('click', function (event) {
    var el = event.target && event.target.closest ? event.target.closest('[data-track]') : null;
    if (!el) return;
    var label = (el.textContent || '').replace(/\s+/g, ' ').trim().slice(0, 60);
    window.maTrack(el.getAttribute('data-track'), {
      project: el.getAttribute('data-project') || undefined,
      label: label || undefined
    });
  }, true);

  /* scroll_75: fires once when the visitor has read 75% of the page */
  var scrolled = false;
  function onScroll() {
    if (scrolled) return;
    var doc = document.documentElement;
    var span = doc.scrollHeight - window.innerHeight;
    if (span <= 0) return;
    if ((window.pageYOffset || doc.scrollTop) / span >= 0.75) {
      scrolled = true;
      window.maTrack('scroll_75', { path: location.pathname });
      window.removeEventListener('scroll', onScroll);
    }
  }
  window.addEventListener('scroll', onScroll, { passive: true });

  /* view_project: set on the body of a case study page */
  var project = document.body ? document.body.getAttribute('data-project') : '';
  if (project) window.maTrack('view_project', { project: project, path: location.pathname });
})();
