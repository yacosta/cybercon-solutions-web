/** Apollo.io website tracker — loads after marketing consent. */
(function () {
  var el = document.currentScript;
  var apolloAppId = (el && el.getAttribute('data-apollo-app-id')) || '';
  if (!apolloAppId) return;

  var loaded = false;

  function loadApollo() {
    if (loaded || !apolloAppId) return;
    if (!window.cyberconConsent || !window.cyberconConsent.allows('marketing')) return;
    loaded = true;
    var n = Math.random().toString(36).substring(7);
    var o = document.createElement('script');
    o.src = 'https://assets.apollo.io/micro/website-tracker/tracker.iife.js?nocache=' + n;
    o.async = true;
    o.defer = true;
    o.onload = function () {
      if (window.trackingFunctions && typeof window.trackingFunctions.onLoad === 'function') {
        window.trackingFunctions.onLoad({ appId: apolloAppId });
      }
    };
    document.head.appendChild(o);
  }

  loadApollo();
  window.addEventListener('cybercon:consent', function (event) {
    if (event.detail && event.detail.marketing) loadApollo();
  });
})();
