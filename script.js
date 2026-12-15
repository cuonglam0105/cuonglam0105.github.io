// Homepage hero cover is managed from Studio Manager.
const heroCover = window.RAGUNA_SITE_SETTINGS?.heroImage;
if (heroCover) {
  document.querySelector('.hero')?.style.setProperty('--hero-image', `url("assets/images/${encodeURIComponent(heroCover)}")`);
}

// Portfolio heading and introduction are managed from Studio Manager.
const portfolioSettings = window.RAGUNA_SITE_SETTINGS?.portfolio;
if (portfolioSettings) {
  const portfolio = document.querySelector('.portfolio');
  const title = portfolio?.querySelector('.portfolio-head h2');
  if (title) {
    const first = document.createElement('span'); first.textContent = portfolioSettings.titleLine1 || 'Selected';
    const second = document.createElement('em'); second.textContent = portfolioSettings.titleLine2 || 'frames.';
    title.replaceChildren(first, document.createElement('br'), second);
  }
  const description = portfolio?.querySelector('.portfolio-intro p');
  if (description && typeof portfolioSettings.description === 'string') description.textContent = portfolioSettings.description;
}

// About / photographer section content is managed from Studio Manager.
const aboutSettings = window.RAGUNA_SITE_SETTINGS?.about;
if (aboutSettings) {
  const about = document.querySelector('.about');
  const setText = (selector, value) => { const el = about?.querySelector(selector); if (el && typeof value === 'string') el.textContent = value; };
  const image = about?.querySelector('.about-visual img');
  if (image && aboutSettings.image) image.src = `assets/images/${encodeURIComponent(aboutSettings.image)}`;
  setText('.section-top span:first-child', aboutSettings.sectionLabel);
  setText('.about-visual > span', aboutSettings.caption);
  setText('.about-copy .eyebrow', aboutSettings.eyebrow);
  const title = about?.querySelector('.about-copy h2');
  if (title) {
    const first = document.createElement('span'); first.textContent = aboutSettings.titleLine1 || 'Seeing the';
    const second = document.createElement('em'); second.textContent = aboutSettings.titleLine2 || 'unseen.';
    title.replaceChildren(first, document.createElement('br'), second);
  }
  setText('.about-copy .about-lead', aboutSettings.lead);
  const body = about?.querySelector('.about-copy .about-lead + p');
  if (body && typeof aboutSettings.body === 'string') body.textContent = aboutSettings.body;
  setText('.about-copy .signature', aboutSettings.signature);
  const signature = about?.querySelector('.about-copy .signature');
  if (signature) { const sub = document.createElement('span'); sub.textContent = aboutSettings.signatureSub || 'PHOTOGRAPHY'; signature.appendChild(sub); }
}

// Tools & Process / creative kit section content is managed from Studio Manager.
const toolsSettings = window.RAGUNA_SITE_SETTINGS?.tools;
if (toolsSettings) {
  const section = document.querySelector('.tools');
  const setText = (selector, value) => { const el = section?.querySelector(selector); if (el && typeof value === 'string') el.textContent = value; };
  const top = section?.querySelector('.section-top');
  if (top) {
    const spans = top.querySelectorAll('span');
    if (spans[0] && typeof toolsSettings.sectionLabel === 'string') spans[0].textContent = toolsSettings.sectionLabel;
    if (spans[1] && typeof toolsSettings.kicker === 'string') spans[1].textContent = toolsSettings.kicker;
  }
  const title = section?.querySelector('.tools-grid h2');
  if (title) {
    const first = document.createElement('span'); first.textContent = toolsSettings.titleLine1 || 'Made with';
    const second = document.createElement('em'); second.textContent = toolsSettings.titleLine2 || 'intention.';
    title.replaceChildren(first, document.createElement('br'), second);
  }
  const rows = section?.querySelectorAll('.tool-list > div');
  if (rows && Array.isArray(toolsSettings.rows)) toolsSettings.rows.slice(0, 4).forEach((row, i) => {
    if (!rows[i]) return;
    const label = rows[i].querySelector('.mono'); const value = rows[i].querySelector('b');
    if (label && typeof row.label === 'string') label.textContent = row.label;
    if (value && typeof row.value === 'string') value.textContent = row.value;
  });
}


// Contact / social links are managed from Studio Manager.
const contactSettings = window.RAGUNA_SITE_SETTINGS?.contact;
if (contactSettings) {
  const social = document.querySelector('.social-links');
  if (social) {
    const heading = social.querySelector('.social-heading');
    if (heading && typeof contactSettings.heading === 'string') heading.textContent = contactSettings.heading;
    const urls = {tiktok:contactSettings.tiktok, facebook:contactSettings.facebook, website:contactSettings.website};
    social.querySelectorAll('[data-social]').forEach(link => {
      const url = urls[link.dataset.social];
      if (typeof url === 'string' && url.trim()) {
        link.href = url.trim();
        link.hidden = false;
      } else {
        link.hidden = true;
      }
    });
  }
}

// Approach cards and the horizontal filmstrip are managed from Studio Manager.
const approachSettings = window.RAGUNA_SITE_SETTINGS?.approach;
if (approachSettings) {
  const section = document.querySelector('.intro');
  const setText = (el, value) => { if (el && typeof value === 'string') el.textContent = value; };
  const top = section?.querySelector('.section-top');
  if (top) { const spans=top.querySelectorAll('span'); setText(spans[0],approachSettings.sectionLabel); setText(spans[1],approachSettings.kicker); }
  setText(section?.querySelector('.intro-heading .eyebrow'),approachSettings.eyebrow);
  const title=section?.querySelector('.intro-heading h2');
  if(title){const first=document.createElement('span');first.textContent=approachSettings.titleLine1||'More than a frame.';const second=document.createElement('em');second.textContent=approachSettings.titleLine2||'A world to feel.';title.replaceChildren(first,document.createElement('br'),second);}
  setText(section?.querySelector('.intro-desc'),approachSettings.description);
  if(Array.isArray(approachSettings.cards)) approachSettings.cards.slice(0,3).forEach((card,i)=>{
    const article=section?.querySelectorAll('.approach-card')[i];if(!article)return;
    setText(article.querySelector('.mono'),card.label);setText(article.querySelector('h3'),card.title);setText(article.querySelector('p'),card.description);
    const img=article.querySelector('img');if(img&&card.image)img.src=`assets/images/${encodeURIComponent(card.image)}`;
  });
  const strip=document.querySelector('.filmstrip-track');
  if(strip&&Array.isArray(approachSettings.filmstrip)&&approachSettings.filmstrip.length){
    const files=approachSettings.filmstrip;const makeImage=(file,i)=>{const img=document.createElement('img');img.src=`assets/images/${encodeURIComponent(file)}`;img.alt=`Selected photographic moment ${i+1}`;img.loading='lazy';return img;};
    strip.replaceChildren(...files.map(makeImage),...files.map((file,i)=>makeImage(file,i+files.length)));
  }
}

// Shared interactions for RAGUNA Photography.
const menuButton = document.querySelector('.menu-toggle');
const nav = document.querySelector('.topbar nav');
menuButton?.addEventListener('click', () => { const open = nav.classList.toggle('open'); menuButton.setAttribute('aria-expanded', String(open)); });
nav?.querySelectorAll('a').forEach(link => link.addEventListener('click', () => { nav.classList.remove('open'); menuButton?.setAttribute('aria-expanded', 'false'); }));

const projectGrid = document.getElementById('project-grid');
const allProjectData = Array.isArray(window.RAGUNA_PROJECTS) ? window.RAGUNA_PROJECTS : [];
const projectData = allProjectData.filter(p => p && p.status !== 'draft' && p.status !== 'archived' && p.published !== false && p.archived !== true).sort((a,b) => Number(!!b.featured)-Number(!!a.featured));
const escapeText = value => String(value ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
if (projectGrid && projectData.length) {
  const filterRoot = document.getElementById('project-filters');
  const categories = ['ALL', ...new Set(projectData.map(p => p.category).filter(Boolean))];
  let activeCategory = 'ALL';
  const renderProjects = () => {
    const visible = projectData.filter(p => activeCategory === 'ALL' || p.category === activeCategory);
    projectGrid.innerHTML = visible.map((p, i) => `<a class="project ${i % 3 === 0 ? 'project-large' : 'project-small'}" href="work/${encodeURIComponent(p.slug)}/" aria-label="View project ${escapeText(p.title)}"><span class="project-number">${escapeText(p.number)}</span><img src="assets/images/${encodeURIComponent(p.cover)}" alt="${escapeText(p.title)} — ${escapeText(p.category)}" loading="lazy"><span class="project-caption"><b>${escapeText(p.title)}</b><small>${escapeText(p.category)}</small><i>↗</i></span></a>`).join('');
    const count = document.getElementById('project-count'); if (count) count.textContent = `${String(visible.length).padStart(2,'0')} SELECTED PROJECTS`;
  };
  if (filterRoot) {
    filterRoot.innerHTML = categories.map(category => `<button type="button" class="project-filter ${category === 'ALL' ? 'active' : ''}" data-category="${escapeText(category)}">${escapeText(category)}</button>`).join('');
    filterRoot.querySelectorAll('button').forEach(button => button.addEventListener('click', () => {
      activeCategory = button.dataset.category;
      filterRoot.querySelectorAll('button').forEach(item => item.classList.toggle('active', item === button));
      renderProjects();
    }));
  }
  renderProjects();
}
const revealItems = document.querySelectorAll('.approach-card, .project, .about-grid, .tool-list>div, .detail-frame');
if ('IntersectionObserver' in window) { const observer = new IntersectionObserver(entries => entries.forEach(entry => { if (entry.isIntersecting) { entry.target.classList.add('is-visible'); observer.unobserve(entry.target); } }), { threshold: .08 }); revealItems.forEach(item => { item.classList.add('reveal'); observer.observe(item); }); } else revealItems.forEach(item => item.classList.add('is-visible'));


/* V27 — homepage SEO, canonical metadata and structured data. */
(() => {
  const seo = window.RAGUNA_SITE_SETTINGS?.seo || {};
  const base = (seo.url || location.origin + '/').replace(/\/+$/, '/') ;
  const title = seo.title || 'RAGUNA Photography — Cinematic Cosplay Portraits';
  const description = seo.description || 'RAGUNA Photography — cinematic cosplay portraits and visual storytelling by Raguna.';
  const imageFile = seo.image || window.RAGUNA_SITE_SETTINGS?.heroImage || '';
  const image = imageFile ? new URL(`assets/images/${encodeURIComponent(imageFile)}`, base).href : '';
  const setMeta = (key,value,property=false) => {if(!value)return;const attr=property?'property':'name';let node=document.head.querySelector(`meta[${attr}="${key}"]`);if(!node){node=document.createElement('meta');node.setAttribute(attr,key);document.head.appendChild(node);}node.setAttribute('content',value);};
  document.title=title;setMeta('description',description);setMeta('author',seo.author||'Raguna');setMeta('keywords',seo.keywords||'');
  setMeta('og:type','website',true);setMeta('og:title',title,true);setMeta('og:description',description,true);setMeta('og:url',base,true);setMeta('og:site_name','RAGUNA Photography',true);setMeta('og:image',image,true);setMeta('og:image:alt',title,true);
  setMeta('twitter:card','summary_large_image');setMeta('twitter:title',title);setMeta('twitter:description',description);setMeta('twitter:image',image);
  let canonical=document.head.querySelector('link[rel="canonical"]');if(!canonical){canonical=document.createElement('link');canonical.rel='canonical';document.head.appendChild(canonical);}canonical.href=base;
  if(seo.verification)setMeta('google-site-verification',seo.verification);
  if(seo.indexing===false)setMeta('robots','noindex,nofollow');else setMeta('robots','index,follow,max-image-preview:large');
  const old=document.getElementById('raguna-v27-website-schema');if(old)old.remove();
  const schema={'@context':'https://schema.org','@type':'Photograph','name':title,'description':description,'url':base,'image':image||undefined,'creator':{'@type':'Person','name':seo.author||'Raguna'},'inLanguage':'en'};
  const script=document.createElement('script');script.id='raguna-v27-website-schema';script.type='application/ld+json';script.textContent=JSON.stringify(schema);document.head.appendChild(script);
})();


/* RAGUNA V28 — Google Analytics 4 integration and portfolio interaction events.
   Analytics stays disabled unless explicitly enabled in Studio Manager. */
(() => {
  const start = () => {
    const config = window.RAGUNA_SITE_SETTINGS?.analytics || {};
    const measurementId = String(config.measurementId || '').trim().toUpperCase();
    if (!config.enabled || !/^G-[A-Z0-9]+$/.test(measurementId)) return;
    if (window.__ragunaGA4Initialized) return;
    window.__ragunaGA4Initialized = true;
    window.dataLayer = window.dataLayer || [];
    window.gtag = window.gtag || function(){ window.dataLayer.push(arguments); };
    window.gtag('js', new Date());
    window.gtag('config', measurementId, { send_page_view: true });
    const loader = document.createElement('script');
    loader.async = true;
    loader.src = `https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(measurementId)}`;
    loader.crossOrigin = 'anonymous';
    document.head.appendChild(loader);

    const slug = location.pathname.match(/\/work\/([^/]+)/)?.[1] || '';
    const project = (window.RAGUNA_PROJECTS || []).find(item => item.slug === decodeURIComponent(slug));
    const pageType = project ? 'project' : 'home';
    const send = (name, params={}) => window.gtag('event', name, { page_type:pageType, page_path:location.pathname, ...params });
    if (project && config.trackProject !== false) send('project_view', { project_slug:project.slug, project_title:project.title, project_category:project.category || '' });

    document.addEventListener('click', event => {
      const projectLink = event.target.closest('#project-grid a.project');
      if (projectLink && config.trackProject !== false) {
        const targetSlug = projectLink.getAttribute('href')?.split('/').filter(Boolean).pop() || '';
        const target = (window.RAGUNA_PROJECTS || []).find(item => item.slug === targetSlug);
        send('project_click', { project_slug:targetSlug, project_title:target?.title || '' });
      }
      const photoButton = event.target.closest('.frame-open, .detail-cover-open, .home-lightbox-open');
      if (photoButton && config.trackLightbox !== false) {
        send('lightbox_open', { project_slug:project?.slug || '', image_index:Number(photoButton.dataset.imageIndex || 0) });
      }
      const socialLink = event.target.closest('[data-social]');
      if (socialLink && config.trackContact !== false) send('social_click', { link_platform:socialLink.dataset.social || 'other' });
      const contactLink = event.target.closest('a[href^="mailto:"], a[href^="tel:"], .contact-cta');
      if (contactLink && config.trackContact !== false) send('contact_click', { contact_method:contactLink.href?.startsWith('mailto:') ? 'email' : contactLink.href?.startsWith('tel:') ? 'phone' : 'contact_link' });
    }, { passive:true });
  };
  if (window.RAGUNA_SITE_SETTINGS) { start(); return; }
  const onProjectPage = /\/work\//.test(location.pathname);
  const settingsScript = document.createElement('script');
  settingsScript.src = onProjectPage ? '../../site-settings.js' : 'site-settings.js';
  settingsScript.onload = start;
  settingsScript.onerror = () => {};
  document.head.appendChild(settingsScript);
})();
