// Homepage hero cover is managed from Studio Manager.
const heroCover = window.RAGUNA_SITE_SETTINGS?.heroImage;
if (heroCover) {
  document.querySelector('.hero')?.style.setProperty('--hero-image', `url("assets/images/${encodeURIComponent(heroCover)}")`);
}

// Shared interactions for RAGUNA Photography.
const menuButton = document.querySelector('.menu-toggle');
const nav = document.querySelector('.topbar nav');
menuButton?.addEventListener('click', () => { const open = nav.classList.toggle('open'); menuButton.setAttribute('aria-expanded', String(open)); });
nav?.querySelectorAll('a').forEach(link => link.addEventListener('click', () => { nav.classList.remove('open'); menuButton?.setAttribute('aria-expanded', 'false'); }));

const projectGrid = document.getElementById('project-grid');
if (projectGrid && Array.isArray(window.RAGUNA_PROJECTS)) {
  projectGrid.innerHTML = window.RAGUNA_PROJECTS.map((p, i) => `<a class="project ${i % 3 === 0 ? 'project-large' : 'project-small'}" href="work/${p.slug}/" aria-label="View project ${p.title}"><span class="project-number">${p.number}</span><img src="assets/images/${p.cover}" alt="${p.title} — ${p.category.toLowerCase()}" loading="lazy"><span class="project-caption"><b>${p.title}</b><small>${p.category}</small><i>↗</i></span></a>`).join('');
  const count = document.getElementById('project-count'); if (count) count.textContent = `${String(window.RAGUNA_PROJECTS.length).padStart(2,'0')} SELECTED PROJECTS`;
}
const revealItems = document.querySelectorAll('.approach-card, .project, .about-grid, .tool-list>div, .detail-frame');
if ('IntersectionObserver' in window) { const observer = new IntersectionObserver(entries => entries.forEach(entry => { if (entry.isIntersecting) { entry.target.classList.add('is-visible'); observer.unobserve(entry.target); } }), { threshold: .08 }); revealItems.forEach(item => { item.classList.add('reveal'); observer.observe(item); }); } else revealItems.forEach(item => item.classList.add('is-visible'));
