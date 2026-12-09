/** Google Analytics — loads after analytics consent. */
(function () {
  var el = document.currentScript;
  var measurementId = (el && el.getAttribute('data-ga-id')) || '';
  if (!measurementId) return;

  var loaded = false;

  function loadAnalytics() {
    if (loaded || !measurementId) return;
    loaded = true;
    window.dataLayer = window.dataLayer || [];
    function gtag() {
      window.dataLayer.push(arguments);
    }
    window.gtag = window.gtag || gtag;
    var marketing = window.cyberconConsent && window.cyberconConsent.allows('marketing');
    window.gtag('consent', 'update', {
      analytics_storage: 'granted',
      ad_storage: marketing ? 'granted' : 'denied',
      ad_user_data: marketing ? 'granted' : 'denied',
      ad_personalization: marketing ? 'granted' : 'denied',
    });
    window.gtag('js', new Date());
    window.gtag('config', measurementId, { anonymize_ip: true });
    var s = document.createElement('script');
    s.async = true;
    s.src = 'https://www.googletagmanager.com/gtag/js?id=' + measurementId;
    document.head.appendChild(s);
  }

  function maybeLoad() {
    if (window.cyberconConsent && window.cyberconConsent.allows('analytics')) loadAnalytics();
  }

  maybeLoad();
  window.addEventListener('cybercon:consent', function (event) {
    if (event.detail && event.detail.analytics) maybeLoad();
  });
})();
