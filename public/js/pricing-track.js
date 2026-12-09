/** Pricing CTA analytics (consent-gated). */
(function () {
  function trackPricing(name, detail) {
    if (!window.cyberconConsent || !window.cyberconConsent.allows('analytics')) return;
    if (window.cyberconAttribution && typeof window.cyberconAttribution.track === 'function') {
      window.cyberconAttribution.track(name, detail);
    }
  }

  document.querySelectorAll('[data-pricing-track]').forEach(function (node) {
    node.addEventListener('click', function () {
      if (!(node instanceof HTMLElement)) return;
      var name = node.dataset.pricingTrack;
      if (!name) return;
      var tier = node.dataset.pricingTier;
      trackPricing(name, tier ? { tier: tier } : undefined);
    });
  });
})();
