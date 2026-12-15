/* RAGUNA V24 — Cinematic navigation transitions. No image files are modified. */
(() => {
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (reduceMotion) return;
  const KEY = 'raguna:v24:page-transition';
  const layer = document.createElement('div');
  layer.className = 'raguna-transition-layer';
  layer.setAttribute('aria-hidden', 'true');
  layer.innerHTML = '<img class="raguna-transition-layer__image" alt=""><div class="raguna-transition-layer__veil"></div><div class="raguna-transition-layer__brand"><span></span>RAGUNA® &nbsp; / &nbsp; PHOTOGRAPHY</div><div class="raguna-transition-layer__progress"></div>';
  document.addEventListener('DOMContentLoaded', () => {
    document.body.appendChild(layer);
    const image = layer.querySelector('img');
    let entering = null;
    try { entering = JSON.parse(sessionStorage.getItem(KEY) || 'null'); sessionStorage.removeItem(KEY); } catch (_) {}
    if (entering && Date.now() - entering.time < 10000) {
      if (entering.image) image.src = entering.image;
      layer.classList.add('is-active', 'is-entering');
      document.body.classList.add('raguna-page-entering');
      window.setTimeout(() => { layer.classList.remove('is-active', 'is-entering'); document.body.classList.remove('raguna-page-entering'); }, 900);
    }
    document.addEventListener('click', event => {
      if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      const anchor = event.target.closest('a[href]');
      if (!anchor || anchor.target === '_blank' || anchor.hasAttribute('download')) return;
      const url = new URL(anchor.href, location.href);
      if (url.origin !== location.origin || url.pathname === location.pathname && url.hash) return;
      if (!/^https?:$/.test(url.protocol) || url.href === location.href) return;
      // Keep normal same-page and external navigation behavior intact.
      if (url.pathname === location.pathname && !url.hash) return;
      const cardImage = anchor.querySelector('img') || anchor.closest('.project, .more-work-card')?.querySelector('img');
      const imageSrc = cardImage?.currentSrc || cardImage?.src || '';
      try { sessionStorage.setItem(KEY, JSON.stringify({ image: imageSrc, time: Date.now() })); } catch (_) {}
      event.preventDefault();
      if (imageSrc) image.src = imageSrc;
      layer.classList.add('is-active', 'is-leaving');
      window.setTimeout(() => { location.href = url.href; }, 500);
    }, true);
  });
})();
