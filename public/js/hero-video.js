/** Homepage hero video — deferred until after load; poster is LCP. */
(function () {
  function loadHeroVideo() {
    var video = document.querySelector('.hero-video');
    if (!(video instanceof HTMLVideoElement)) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      video.remove();
      return;
    }
    var narrow = window.matchMedia('(max-width: 768px)').matches;
    var connection = 'connection' in navigator ? navigator.connection : undefined;
    if (narrow || (connection && connection.saveData)) {
      video.remove();
      return;
    }
    var source = video.querySelector('source[data-src]');
    if (source instanceof HTMLSourceElement && source.dataset.src) {
      source.src = source.dataset.src;
      source.removeAttribute('data-src');
      video.load();
      video
        .play()
        .then(function () {
          video.classList.add('is-playing');
        })
        .catch(function () {});
    }
  }

  if (document.readyState === 'complete') {
    setTimeout(loadHeroVideo, 200);
  } else {
    window.addEventListener(
      'load',
      function () {
        setTimeout(loadHeroVideo, 200);
      },
      { once: true },
    );
  }
})();
