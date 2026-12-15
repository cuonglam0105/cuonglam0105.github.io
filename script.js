// Homepage hero cover is managed from Studio Manager.
const heroCover = window.RAGUNA_SITE_SETTINGS?.heroImage;
if (heroCover) {
  const hero = document.querySelector('.hero');
  hero?.style.setProperty('--hero-image', `url("assets/images/${encodeURIComponent(heroCover)}")`);
  const hp=window.RAGUNA_SITE_SETTINGS?.heroPosition||{x:50,y:38};
  hero?.style.setProperty('--hero-position', `${Number(hp.x??50)}% ${Number(hp.y??38)}%`);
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
  if (image) { const ap=aboutSettings.imagePosition||{x:50,y:35}; image.style.objectPosition=`${Number(ap.x??50)}% ${Number(ap.y??35)}%`; }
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
const projectData = Array.isArray(window.RAGUNA_PROJECTS) ? window.RAGUNA_PROJECTS : [];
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
