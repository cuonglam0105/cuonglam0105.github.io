/* RAGUNA V26 — public project status, preview and per-project SEO runtime. */
(() => {
  const list = Array.isArray(window.RAGUNA_PROJECTS) ? window.RAGUNA_PROJECTS : [];
  const slug = location.pathname.split('/').filter(Boolean).pop();
  const project = list.find(item => item && item.slug === slug);
  if (!project) return;

  const status = project.status || (project.archived ? 'archived' : project.published === false ? 'draft' : 'published');
  const preview = new URLSearchParams(location.search).get('preview') === '1';
  if (status !== 'published' && !preview) {
    location.replace('../../#work');
    return;
  }

  const title = project.seoTitle || `${project.title} — RAGUNA Photography`;
  const description = project.seoDescription || `${project.title} — ${project.story || project.subtitle || 'A photography project by Raguna.'}`;
  const image = project.seoImage || project.cover;
  const canonical = `${location.origin}${location.pathname}`;
  document.title = title;

  const setMeta = (key, value, property = false) => {
    const attr = property ? 'property' : 'name';
    let node = document.head.querySelector(`meta[${attr}="${key}"]`);
    if (!node) { node = document.createElement('meta'); node.setAttribute(attr, key); document.head.appendChild(node); }
    node.setAttribute('content', value);
  };
  setMeta('description', description);
  setMeta('og:title', title, true);
  setMeta('og:description', description, true);
  setMeta('og:type', 'article', true);
  setMeta('og:url', canonical, true);
  setMeta('og:image', `${location.origin}/assets/images/${encodeURIComponent(image)}`, true);
  setMeta('twitter:card', 'summary_large_image');
  setMeta('twitter:title', title);
  setMeta('twitter:description', description);
  if (status !== 'published' || preview) {
    let robots = document.head.querySelector('meta[name="robots"]');
    if (!robots) { robots = document.createElement('meta'); robots.name = 'robots'; document.head.appendChild(robots); }
    robots.content = 'noindex,nofollow,noarchive';
  }
  if (preview) {
    const banner = document.createElement('div');
    banner.className = 'v26-preview-banner';
    banner.innerHTML = `<span>PREVIEW MODE · ${status.toUpperCase()}</span><a href="../../admin.html">OPEN STUDIO MANAGER ↗</a>`;
    document.body.prepend(banner);
  }
})();
