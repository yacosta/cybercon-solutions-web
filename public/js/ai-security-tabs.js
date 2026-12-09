(function () {
const platform = document.querySelector('[data-ais-platform]');
  if (platform instanceof HTMLElement) {
    const tabs = [...platform.querySelectorAll('[role="tab"]')];
    const panels = [...platform.querySelectorAll('[role="tabpanel"]')];

    function activate(id) {
      for (const tab of tabs) {
        if (!(tab instanceof HTMLElement)) continue;
        const selected = tab.dataset.layer === id;
        tab.classList.toggle('is-active', selected);
        tab.setAttribute('aria-selected', selected ? 'true' : 'false');
        tab.tabIndex = selected ? 0 : -1;
      }
      for (const panel of panels) {
        if (!(panel instanceof HTMLElement)) continue;
        const selected = panel.dataset.panel === id;
        panel.classList.toggle('is-active', selected);
        panel.hidden = !selected;
      }
    }

    platform.addEventListener('click', (event) => {
      const target = event.target;
      if (!(target instanceof HTMLElement)) return;
      const tab = target.closest('[role="tab"]');
      if (!(tab instanceof HTMLElement) || !tab.dataset.layer) return;
      activate(tab.dataset.layer);
      tab.focus();
    });

    platform.addEventListener('keydown', (event) => {
      const target = event.target;
      if (!(target instanceof HTMLElement) || target.getAttribute('role') !== 'tab') return;
      const currentIndex = tabs.indexOf(target);
      if (currentIndex < 0) return;
      let next = currentIndex;
      if (event.key === 'ArrowRight' || event.key === 'ArrowDown') {
        next = (currentIndex + 1) % tabs.length;
      } else if (event.key === 'ArrowLeft' || event.key === 'ArrowUp') {
        next = (currentIndex - 1 + tabs.length) % tabs.length;
      } else if (event.key === 'Home') {
        next = 0;
      } else if (event.key === 'End') {
        next = tabs.length - 1;
      } else {
        return;
      }
      event.preventDefault();
      const nextTab = tabs[next];
      if (nextTab instanceof HTMLElement && nextTab.dataset.layer) {
        activate(nextTab.dataset.layer);
        nextTab.focus();
      }
    });
  }
})();
