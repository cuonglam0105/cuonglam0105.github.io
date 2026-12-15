/* RAGUNA V25.2 — Browser Back / Forward transition recovery.
   Fixes the cinematic transition overlay being restored in its "leaving" state
   when the browser returns to a page from the back-forward cache (bfcache).
*/
(() => {
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const KEY = 'raguna:v24:page-transition';
  const SELECTOR = '.raguna-transition-layer';
  let layer = null;
  let navigationTimer = null;
  let initialized = false;

  const clearTransition = () => {
    if (navigationTimer !== null) {
      window.clearTimeout(navigationTimer);
      navigationTimer = null;
    }
    document.body?.classList.remove('raguna-page-entering');
    const currentLayer = document.querySelector(SELECTOR);
    if (currentLayer) {
      currentLayer.classList.remove('is-active', 'is-entering', 'is-leaving');
      const image = currentLayer.querySelector('img');
      if (image) image.removeAttribute('src');
    }
  };

  const initialize = () => {
    if (initialized || !document.body) return;
    initialized = true;
    // V26 CMS runtime is loaded after project-page.js on every project detail page.
    if (document.querySelector('#project-root') && !document.querySelector('script[data-raguna-cms-runtime]')) {
      const cmsRuntime = document.createElement('script');
      cmsRuntime.src = '../../project-cms-runtime.js?v=26';
      cmsRuntime.dataset.ragunaCmsRuntime = 'true';
      document.body.appendChild(cmsRuntime);
    }
    if (reduceMotion) return;

    layer = document.querySelector(SELECTOR);
    if (!layer) {
      layer = document.createElement('div');
      layer.className = 'raguna-transition-layer';
      layer.setAttribute('aria-hidden', 'true');
      layer.innerHTML = '<img class="raguna-transition-layer__image" alt=""><div class="raguna-transition-layer__veil"></div><div class="raguna-transition-layer__brand"><span></span>RAGUNA® &nbsp; / &nbsp; PHOTOGRAPHY</div><div class="raguna-transition-layer__progress"></div>';
      document.body.appendChild(layer);
    }

    const image = layer.querySelector('img');
    let entering = null;
    try {
      entering = JSON.parse(sessionStorage.getItem(KEY) || 'null');
      sessionStorage.removeItem(KEY);
    } catch (_) {}

    if (entering && Date.now() - entering.time < 10000) {
      if (entering.image && image) image.src = entering.image;
      layer.classList.add('is-active', 'is-entering');
      document.body.classList.add('raguna-page-entering');
      navigationTimer = window.setTimeout(clearTransition, 900);
    }

    document.addEventListener('click', event => {
      if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      const anchor = event.target.closest('a[href]');
      if (!anchor || anchor.target === '_blank' || anchor.hasAttribute('download') || anchor.hasAttribute('data-no-transition')) return;
      let url;
      try { url = new URL(anchor.href, location.href); } catch (_) { return; }
      if (url.origin !== location.origin || !/^https?:$/.test(url.protocol)) return;
      if (url.pathname === location.pathname || url.href === location.href) return;

      const cardImage = anchor.querySelector('img') || anchor.closest('.project, .more-work-card')?.querySelector('img');
      const imageSrc = cardImage?.currentSrc || cardImage?.src || '';
      try { sessionStorage.setItem(KEY, JSON.stringify({ image: imageSrc, time: Date.now() })); } catch (_) {}
      event.preventDefault();
      if (imageSrc && image) image.src = imageSrc;
      layer.classList.add('is-active', 'is-leaving');
      navigationTimer = window.setTimeout(() => { location.href = url.href; }, 500);
    }, true);
  };

  // Normal first load.
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initialize, { once: true });
  } else {
    initialize();
  }

  // Critical: DOMContentLoaded does not fire again when a bfcache page is restored.
  // pageshow fires with persisted=true and lets us clear the stale transition veil.
  window.addEventListener('pageshow', event => {
    if (event.persisted) clearTransition();
    // Also recover from interrupted navigation / stale cached state on ordinary restores.
    if (!initialized) initialize();
  });

  // If this document is cached while a transition is in progress, stop its pending timer.
  window.addEventListener('pagehide', () => {
    if (navigationTimer !== null) {
      window.clearTimeout(navigationTimer);
      navigationTimer = null;
    }
  });

  // A tab becoming visible after suspension should never retain a stale transition veil.
  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'visible' && layer && layer.classList.contains('is-leaving')) {
      clearTransition();
    }
  });
})();
