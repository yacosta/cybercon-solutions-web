/** Mount Pagefind UI on /search/ and /es/search/. */
(function () {
  var el = document.currentScript;
  var message =
    (el && el.getAttribute('data-unavailable')) ||
    'Search isn’t available right now. Please try again in a moment.';
  var mount = document.getElementById('search');
  if (!mount) return;

  (async function () {
    try {
      var css = document.createElement('link');
      css.rel = 'stylesheet';
      css.href = '/pagefind/pagefind-ui.css';
      document.head.appendChild(css);
      await import('/pagefind/pagefind-ui.js');
      new window.PagefindUI({
        element: '#search',
        showSubResults: true,
        autofocus: true,
      });
    } catch (e) {
      mount.innerHTML = '<p>' + message + '</p>';
    }
  })();
})();
