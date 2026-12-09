/** Locale switcher for the shared 404 page. */
(function () {
  var isEs = location.pathname === '/es' || location.pathname.indexOf('/es/') === 0;
  var show = document.getElementById(isEs ? 'nf-es' : 'nf-en');
  var hide = document.getElementById(isEs ? 'nf-en' : 'nf-es');
  if (show) show.hidden = false;
  if (hide) hide.hidden = true;
  if (isEs && show) {
    document.documentElement.lang = 'es';
    if (show.dataset.docTitle) document.title = show.dataset.docTitle;
    if (show.dataset.docDescription) {
      var meta = document.querySelector('meta[name="description"]');
      if (meta) meta.setAttribute('content', show.dataset.docDescription);
    }
  }
})();
