/** Footer "cookie settings" control. */
document.querySelector('[data-cookie-settings]')?.addEventListener('click', function () {
  window.dispatchEvent(new CustomEvent('cybercon:cookie-settings'));
});
