/* RAGUNA Image Delivery — V30
 * Preserves original image URLs and bytes. Adds browser-native delivery hints.
 * A third-party image CDN can be configured later without changing project data.
 */
(() => {
  'use strict';
  const ROOT_MARGIN = '500px 0px';
  const isPriority = (img) => img.hasAttribute('fetchpriority') && img.getAttribute('fetchpriority') === 'high';
  const prepare = (img) => {
    if (!(img instanceof HTMLImageElement) || img.dataset.ragunaDelivery === 'ready') return;
    img.dataset.ragunaDelivery = 'ready';
    img.decoding = 'async';
    if (!isPriority(img)) {
      img.loading = 'lazy';
      if (!img.hasAttribute('fetchpriority')) img.fetchPriority = 'low';
    } else {
      img.loading = 'eager';
      img.fetchPriority = 'high';
    }
    if (!img.hasAttribute('sizes') && img.closest('.project-grid, .approach-grid, .filmstrip, .detail-gallery, .project-gallery')) {
      img.sizes = '(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 80vw';
    }
    img.classList.add('raguna-image');
    const loaded = () => img.classList.add('is-image-ready');
    if (img.complete && img.naturalWidth > 0) loaded();
    else { img.addEventListener('load', loaded, { once: true }); img.addEventListener('error', () => img.classList.add('is-image-error'), { once: true }); }
  };
  const scan = (node) => {
    if (!node) return;
    if (node instanceof HTMLImageElement) prepare(node);
    if (node.querySelectorAll) node.querySelectorAll('img').forEach(prepare);
  };
  const start = () => {
    scan(document);
    const observer = new MutationObserver((records) => records.forEach((record) => record.addedNodes.forEach(scan)));
    observer.observe(document.documentElement, { childList: true, subtree: true });
  };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start, { once: true });
  else start();
})();
