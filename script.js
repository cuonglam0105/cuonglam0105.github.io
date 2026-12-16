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
if (menuButton && nav) {
  const backdrop = document.createElement('button');
  backdrop.type = 'button';
  backdrop.className = 'mobile-menu-backdrop';
  backdrop.setAttribute('aria-label', 'Close navigation menu');
  backdrop.hidden = true;
  document.body.appendChild(backdrop);
  if (!menuButton.hasAttribute('aria-controls')) {
    if (!nav.id) nav.id = 'raguna-main-navigation';
    menuButton.setAttribute('aria-controls', nav.id);
  }
  const closeMenu = ({ restoreFocus = false } = {}) => {
    nav.classList.remove('open');
    backdrop.hidden = true;
    menuButton.setAttribute('aria-expanded', 'false');
    menuButton.setAttribute('aria-label', 'Open navigation menu');
    menuButton.textContent = '☰';
    document.body.classList.remove('mobile-menu-is-open');
    if (restoreFocus) menuButton.focus();
  };
  const openMenu = () => {
    nav.classList.add('open');
    backdrop.hidden = false;
    menuButton.setAttribute('aria-expanded', 'true');
    menuButton.setAttribute('aria-label', 'Close navigation menu');
    menuButton.textContent = '×';
    document.body.classList.add('mobile-menu-is-open');
    const firstLink = nav.querySelector('a');
    if (firstLink && window.matchMedia('(max-width: 850px)').matches) firstLink.focus({ preventScroll: true });
  };
  menuButton.addEventListener('click', () => nav.classList.contains('open') ? closeMenu() : openMenu());
  document.addEventListener('focusin', event => {
    if (nav.classList.contains('open') && !nav.contains(event.target) && event.target !== menuButton) closeMenu();
  });
  backdrop.addEventListener('click', () => closeMenu({ restoreFocus: true }));
  nav.querySelectorAll('a').forEach(link => link.addEventListener('click', () => closeMenu()));
  document.addEventListener('keydown', event => {
    if (event.key === 'Escape' && nav.classList.contains('open')) closeMenu({ restoreFocus: true });
  });
  window.addEventListener('resize', () => {
    if (!window.matchMedia('(max-width: 850px)').matches && nav.classList.contains('open')) closeMenu();
  }, { passive: true });
}

const projectGrid = document.getElementById('project-grid');
const allProjectData = Array.isArray(window.RAGUNA_PROJECTS) ? window.RAGUNA_PROJECTS : [];
const projectData = allProjectData.filter(p => p && p.status !== 'draft' && p.status !== 'archived' && p.published !== false && p.archived !== true);
const escapeText = value => String(value ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
if (projectGrid && projectData.length) {
  const filterRoot = document.getElementById('project-filters');
  const categories = ['ALL', ...new Set(projectData.map(p => p.category).filter(Boolean))];
  let activeCategory = 'ALL';
  const more=document.getElementById('view-more');
  const renderProjects = (append=false) => {
    if(!append) projectGrid.replaceChildren();
    const start=projectGrid.childElementCount;
    const visible = projectData.filter(p => activeCategory === 'ALL' || p.category === activeCategory);
    projectGrid.insertAdjacentHTML('beforeend',visible.slice(start,start+6).map((p, i) => `<a class="project ${i % 3 === 0 ? 'project-large' : 'project-small'}" href="work/${encodeURIComponent(p.slug)}/" aria-label="View project ${escapeText(p.title)}"><span class="project-number">${escapeText(p.number)}</span><img src="assets/images/${encodeURIComponent(p.cover)}" alt="${escapeText(p.title)} — ${escapeText(p.category)}" loading="lazy"><span class="project-caption"><b>${escapeText(p.title)}</b><small>${escapeText(p.category)}</small><i>↗</i></span></a>`).join(''));
    const shown=projectGrid.childElementCount;
    if(more) more.hidden=shown>=visible.length;
    if(append) projectGrid.children[start]?.focus({preventScroll:true});
    const count = document.getElementById('project-count'); if (count) count.textContent = `${shown} / ${visible.length} PROJECTS`;
  };
  more?.addEventListener('click',()=>renderProjects(true));
  if (filterRoot) {
    filterRoot.innerHTML = categories.map(category => `<button type="button" class="project-filter ${category === 'ALL' ? 'active' : ''}" aria-pressed="${category === 'ALL'}" data-category="${escapeText(category)}" >${escapeText(category)}</button>`).join('');
    filterRoot.querySelectorAll('button').forEach(button => button.addEventListener('click', () => {
      activeCategory = button.dataset.category;
      filterRoot.querySelectorAll('button').forEach(item => {
        item.classList.toggle('active', item === button);
        item.setAttribute('aria-pressed', String(item === button));
      });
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
    document.addEventListener('raguna:inquiry-success',()=>{if(config.trackContact!==false)send('inquiry_submit',{form_name:'homepage_project_inquiry'});});
  };
  if (window.RAGUNA_SITE_SETTINGS) { start(); return; }
  const onProjectPage = /\/work\//.test(location.pathname);
  const settingsScript = document.createElement('script');
  settingsScript.src = onProjectPage ? '../../site-settings.js' : 'site-settings.js';
  settingsScript.onload = start;
  settingsScript.onerror = () => {};
  document.head.appendChild(settingsScript);
})();


/* RAGUNA V29 — Client inquiry & booking request form.
   GitHub Pages is static: submissions are delivered to the configured Formspree endpoint. */
(() => {
  const config = window.RAGUNA_SITE_SETTINGS?.inquiry || {};
  const endpoint = String(config.endpoint || '').trim();
  const enabled = config.enabled === true && /^https:\/\/formspree\.io\/f\/[A-Za-z0-9]+$/.test(endpoint);
  if (!enabled) return;
  const footer = document.querySelector('footer#contact');
  if (!footer || footer.querySelector('.client-inquiry')) return;

  const section = document.createElement('section');
  section.className = 'client-inquiry';
  section.setAttribute('aria-labelledby','inquiry-title');
  const safe = value => String(value || '').replace(/[&<>"']/g, ch => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[ch]));
  const heading = safe(config.heading || 'Tell me about your project.');
  const description = safe(config.description || 'Share a few details about the character, concept or event.');
  const availability = safe(config.availability || 'OPEN FOR SELECTED PROJECTS');
  const responseTime = safe(config.responseTime || 'Usually replies within 2–3 days');
  const today = new Date();
  const localToday = `${today.getFullYear()}-${String(today.getMonth()+1).padStart(2,'0')}-${String(today.getDate()).padStart(2,'0')}`;
  section.innerHTML = `
    <div class="inquiry-intro"><span class="inquiry-status">${availability}</span><h3 id="inquiry-title">${heading}</h3><p>${description}</p><small class="inquiry-response">${responseTime}</small></div>
    <form class="inquiry-form" action="${endpoint}" method="POST" novalidate>
      <label>YOUR NAME<input name="name" type="text" autocomplete="name" maxlength="100" placeholder="How should I call you?" required></label>
      <label>EMAIL ADDRESS<input name="email" type="email" autocomplete="email" maxlength="160" placeholder="you@example.com" required></label>
      <label>PROJECT TYPE<select name="project_type" required><option value="">Select a project type</option><option>Cosplay portrait session</option><option>Personal portrait</option><option>Event photography</option><option>Creative collaboration</option><option>Other</option></select></label>
      <div><label>PREFERRED DATE<input name="preferred_date" type="date" min="${localToday}"></label><label class="date-flex"><input name="date_flexible" type="checkbox" value="Yes"><span>My date is flexible</span></label></div>
      <label>LOCATION / EVENT VENUE<input name="location" type="text" maxlength="160" placeholder="City, venue or online"></label>
      <label>ESTIMATED BUDGET<select name="budget"><option value="">Prefer to discuss</option><option>Under 1,000,000 VND</option><option>1,000,000 – 3,000,000 VND</option><option>3,000,000 – 5,000,000 VND</option><option>5,000,000 – 10,000,000 VND</option><option>10,000,000+ VND</option></select></label>
      <label class="full">TELL ME ABOUT YOUR IDEA<textarea name="message" maxlength="3000" placeholder="Character, concept, number of people, mood, references, timeline..." required></textarea></label>
      <label class="inquiry-honeypot" aria-hidden="true">Leave this field empty<input name="_gotcha" type="text" tabindex="-1" autocomplete="off"></label>
      <input type="hidden" name="_subject" value="New photography inquiry — RAGUNA">
      <input type="hidden" name="source_page" value="Homepage inquiry form">
      <label class="privacy-check"><input name="privacy_consent" type="checkbox" value="Agreed" required><span>I agree that Raguna may use these details to respond to my inquiry. My request is not a confirmed booking until the date and details are agreed by email.</span></label>
      <button class="inquiry-submit" type="submit"><span>SEND PROJECT INQUIRY</span><b>↗</b></button>
      <p class="inquiry-feedback" role="status" aria-live="polite"></p>
    </form>`;
  const contactCta = footer.querySelector('.contact-cta');
  if (contactCta) footer.insertBefore(section, contactCta); else footer.appendChild(section);

  const form = section.querySelector('form');
  const feedback = form.querySelector('.inquiry-feedback');
  const submit = form.querySelector('.inquiry-submit');
  const successDialog = document.createElement('dialog');
  successDialog.className = 'inquiry-success-dialog';
  successDialog.setAttribute('aria-labelledby','inquiry-success-title');
  successDialog.innerHTML = `
    <div class="inquiry-success-inner">
      <span class="inquiry-success-kicker">RAGUNA / INQUIRY RECEIVED</span>
      <h3 id="inquiry-success-title">Thank you.<br>Your story starts here.</h3>
      <p>Your project inquiry has been sent successfully. I’ll review the details and get back to you as soon as I can.</p>
      <button class="inquiry-success-close" type="button"><span>BACK TO PORTFOLIO</span><b aria-hidden="true">↗</b></button>
    </div>`;
  document.body.appendChild(successDialog);
  successDialog.querySelector('.inquiry-success-close').addEventListener('click',()=>successDialog.close());
  successDialog.addEventListener('click',event=>{if(event.target===successDialog)successDialog.close();});
  form.addEventListener('submit', async event => {
    event.preventDefault();
    feedback.textContent = '';feedback.classList.remove('is-error');
    const required = [...form.querySelectorAll('[required]')];
    let firstInvalid = null;
    required.forEach(field => {const valid=field.type==='checkbox'?field.checked:field.checkValidity();field.setAttribute('aria-invalid',String(!valid));if(!valid&&!firstInvalid)firstInvalid=field;});
    if(firstInvalid){feedback.textContent='Please complete the required fields and check your email address.';feedback.classList.add('is-error');firstInvalid.focus();return;}
    if(form.elements._gotcha.value){feedback.textContent='Your inquiry could not be submitted.';feedback.classList.add('is-error');return;}
    submit.disabled=true;submit.querySelector('span').textContent='SENDING…';
    try{
      const response=await fetch(endpoint,{method:'POST',body:new FormData(form),headers:{'Accept':'application/json'}});
      if(!response.ok){let message='Please try again in a moment.';try{const data=await response.json();if(data.errors?.length)message=data.errors.map(item=>item.message).join(' ');}catch(_){}throw new Error(message);}
      form.reset();
      feedback.textContent='Your inquiry has been sent successfully.';
      if(typeof successDialog.showModal==='function') successDialog.showModal();
      else window.alert('Your project inquiry has been sent successfully. Thank you!');
      document.dispatchEvent(new CustomEvent('raguna:inquiry-success'));
    }catch(error){feedback.textContent=`We couldn't send your inquiry. ${error.message||'Please try again or contact Raguna directly.'}`;feedback.classList.add('is-error');}
    finally{submit.disabled=false;submit.querySelector('span').textContent='SEND PROJECT INQUIRY';}
  });
  form.querySelectorAll('[required]').forEach(field=>field.addEventListener('input',()=>field.removeAttribute('aria-invalid')));
})();
