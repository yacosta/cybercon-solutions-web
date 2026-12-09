(function () {
    var banner = document.getElementById('cookie-banner');
    var gpcNote = document.getElementById('cookie-gpc');
    var choiceLayer = banner && banner.querySelector('[data-cookie-layer="choice"]');
    var prefLayer = banner && banner.querySelector('[data-cookie-layer="preferences"]');
    var acceptBtn = document.getElementById('cookie-accept');
    var declineBtn = document.getElementById('cookie-decline');
    var prefBtn = document.getElementById('cookie-preferences');
    var saveBtn = document.getElementById('cookie-save');
    var backBtn = document.getElementById('cookie-back');
    var analyticsBtn = document.getElementById('cookie-analytics');
    var marketingBtn = document.getElementById('cookie-marketing');
    var policyLink = document.getElementById('cookie-policy-link');
    var previousFocus = null;
    var draft = { analytics: false, marketing: false };

    function api() {
      return window.cyberconConsent;
    }

    function paintSwitch(button, on) {
      if (!button) return;
      button.setAttribute('aria-checked', on ? 'true' : 'false');
      button.classList.toggle('is-on', on);
      var text = button.querySelector('.cookie-switch-text');
      if (text) text.textContent = on ? text.getAttribute('data-on') : text.getAttribute('data-off');
    }

    function readDraftFromState() {
      var state = api() ? api().get() : { analytics: false, marketing: false };
      draft.analytics = state.analytics === true;
      draft.marketing = state.marketing === true;
      paintSwitch(analyticsBtn, draft.analytics);
      paintSwitch(marketingBtn, draft.marketing);
    }

    function showLayer(name) {
      if (choiceLayer) choiceLayer.hidden = name !== 'choice';
      if (prefLayer) prefLayer.hidden = name !== 'preferences';
      if (banner) {
        banner.setAttribute('data-layer', name);
        banner.setAttribute('aria-labelledby', name === 'preferences' ? 'cookie-pref-title' : 'cookie-title');
        banner.setAttribute('aria-describedby', name === 'preferences' ? 'cookie-pref-desc' : 'cookie-desc');
      }
    }

    function focusables() {
      if (!banner || banner.hidden) return [];
      var layer = banner.getAttribute('data-layer') === 'preferences' ? prefLayer : choiceLayer;
      if (!layer) return [];
      return Array.prototype.slice
        .call(layer.querySelectorAll('button:not(:disabled), a[href]'))
        .filter(function (el) {
          return !el.hidden && el.offsetParent !== null;
        });
    }

    function showBanner(layer) {
      if (!banner) return;
      previousFocus = document.activeElement;
      readDraftFromState();
      showLayer(layer || 'choice');
      banner.hidden = false;
      banner.setAttribute('data-open', '');
      if (gpcNote) gpcNote.setAttribute('data-suppressed', '');
      window.requestAnimationFrame(function () {
        var list = focusables();
        var target =
          layer === 'preferences' ? analyticsBtn || saveBtn : acceptBtn;
        if (target && list.indexOf(target) !== -1) target.focus({ preventScroll: true });
        else if (list[0]) list[0].focus({ preventScroll: true });
      });
    }

    function hideBanner() {
      if (!banner) return;
      banner.hidden = true;
      banner.removeAttribute('data-open');
      if (gpcNote) gpcNote.removeAttribute('data-suppressed');
      if (previousFocus && previousFocus instanceof HTMLElement) {
        previousFocus.focus({ preventScroll: true });
      }
    }

    function choose(analytics, marketing) {
      if (!api()) return;
      api().set({ analytics: analytics, marketing: marketing }, 'banner');
      hideBanner();
    }

    readDraftFromState();
    showLayer('choice');

    var root = document.documentElement;
    if (root.dataset.consent === 'set' || root.dataset.gpc === '1') {
      if (banner) banner.hidden = true;
    } else if (banner) {
      banner.hidden = false;
      window.requestAnimationFrame(function () {
        banner.focus({ preventScroll: true });
      });
    }

    if (banner) {
      banner.addEventListener('click', function (event) {
        var target = event.target;
        if (!(target instanceof Element)) return;
        var button = target.closest('button');
        if (!button || !banner.contains(button)) return;
        if (button === acceptBtn) choose(true, true);
        else if (button === declineBtn) choose(false, false);
        else if (button === prefBtn) {
          readDraftFromState();
          showLayer('preferences');
          if (analyticsBtn) analyticsBtn.focus();
        } else if (button === backBtn) {
          showLayer('choice');
          if (acceptBtn) acceptBtn.focus();
        } else if (button === saveBtn) {
          choose(draft.analytics, draft.marketing);
        } else if (button === analyticsBtn) {
          draft.analytics = !draft.analytics;
          paintSwitch(analyticsBtn, draft.analytics);
        } else if (button === marketingBtn) {
          draft.marketing = !draft.marketing;
          paintSwitch(marketingBtn, draft.marketing);
        }
      });

      banner.addEventListener('keydown', function (event) {
        if (event.key === 'Escape') {
          event.preventDefault();
          var explicit = root.dataset.consent === 'set' || root.dataset.gpc === '1';
          if (!explicit && banner.getAttribute('data-layer') === 'preferences') {
            showLayer('choice');
            if (prefBtn) prefBtn.focus();
            return;
          }
          if (explicit && banner.hasAttribute('data-open')) hideBanner();
          return;
        }
        if (event.key !== 'Tab' || banner.hidden) return;
        var list = focusables();
        if (!list.length) return;
        var first = list[0];
        var last = list[list.length - 1];
        var active = document.activeElement;
        if (!active || list.indexOf(active) === -1) {
          event.preventDefault();
          (event.shiftKey ? last : first).focus();
          return;
        }
        if (event.shiftKey && document.activeElement === first) {
          event.preventDefault();
          last.focus();
        } else if (!event.shiftKey && document.activeElement === last) {
          event.preventDefault();
          first.focus();
        }
      });
    }

    window.addEventListener('cybercon:cookie-settings', function () {
      showBanner('preferences');
    });
  })();
