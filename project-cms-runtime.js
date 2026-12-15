/* RAGUNA V27 — project visibility, canonical metadata, social cards and structured data. */
(() => {
  const list = Array.isArray(window.RAGUNA_PROJECTS) ? window.RAGUNA_PROJECTS : [];
  const slug = location.pathname.split('/').filter(Boolean).pop();
  const project = list.find(item => item && item.slug === slug);
  if (!project) return;
  const status = project.status || (project.archived ? 'archived' : project.published === false ? 'draft' : 'published');
  const preview = new URLSearchParams(location.search).get('preview') === '1';
  if (status !== 'published' && !preview) { location.replace('../../#work'); return; }

  const siteSeo = window.RAGUNA_SITE_SETTINGS?.seo || {};
  const title = project.ogTitle || project.seoTitle || `${project.title} — RAGUNA Photography`;
  const description = project.ogDescription || project.seoDescription || `${project.title} — ${project.story || project.subtitle || 'A photography project by Raguna.'}`;
  const twitterTitle = project.twitterTitle || title;
  const imageFile = project.seoImage || project.cover;
  const image = imageFile ? new URL(`../../assets/images/${encodeURIComponent(imageFile)}`, location.href).href : '';
  const canonical = project.canonicalUrl || `${location.origin}${location.pathname}`;
  document.title = title;
  const setMeta = (key, value, property = false) => {
    if (!value) return;
    const attr = property ? 'property' : 'name';
    let node = document.head.querySelector(`meta[${attr}="${key}"]`);
    if (!node) { node = document.createElement('meta'); node.setAttribute(attr, key); document.head.appendChild(node); }
    node.setAttribute('content', value);
  };
  setMeta('description', description); setMeta('author', siteSeo.author || 'Raguna');
  setMeta('og:title', title, true); setMeta('og:description', description, true); setMeta('og:type', 'article', true);
  setMeta('og:url', canonical, true); setMeta('og:site_name', 'RAGUNA Photography', true); setMeta('og:image', image, true);
  setMeta('og:image:alt', project.seoImageAlt || project.title, true);
  setMeta('twitter:card', 'summary_large_image'); setMeta('twitter:title', twitterTitle); setMeta('twitter:description', description); setMeta('twitter:image', image);
  let canonicalNode = document.head.querySelector('link[rel="canonical"]');
  if (!canonicalNode) { canonicalNode = document.createElement('link'); canonicalNode.rel = 'canonical'; document.head.appendChild(canonicalNode); }
  canonicalNode.href = canonical;
  if (status !== 'published' || preview || siteSeo.indexing === false) setMeta('robots', 'noindex,nofollow,noarchive');
  else setMeta('robots', 'index,follow,max-image-preview:large');
  const oldSchema = document.getElementById('raguna-v27-project-schema'); if (oldSchema) oldSchema.remove();
  const schema = {'@context':'https://schema.org','@type':'Photograph','name':project.title,'description':description,'url':canonical,'image':image||undefined,'creator':{'@type':'Person','name':siteSeo.author||'Raguna'},'genre':project.category||'Cosplay Photography','datePublished':project.datePublished||undefined};
  const jsonld = document.createElement('script'); jsonld.id='raguna-v27-project-schema'; jsonld.type='application/ld+json'; jsonld.textContent=JSON.stringify(schema); document.head.appendChild(jsonld);
  if (preview) {
    const banner = document.createElement('div'); banner.className = 'v26-preview-banner';
    banner.innerHTML = `<span>PREVIEW MODE · ${status.toUpperCase()}</span><a href="../../admin.html">OPEN STUDIO MANAGER ↗</a>`;
    document.body.prepend(banner);
  }
})();
