(() => {
 const projects = window.RAGUNA_PROJECTS || [];
 const slug = location.pathname.split('/').filter(Boolean).pop();
 const projectIndex = projects.findIndex(item => item.slug === slug);
 const project = projects[projectIndex];
 const root = document.getElementById('project-root');
 if (!root) return;
 if (!project) {
  root.innerHTML = '<h1>Project not found.</h1><a href="../../#work">Back to all projects</a>';
  return;
 }

 const escapeHTML = value => String(value ?? '').replace(/[&<>"']/g, char => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[char]));
 const allPhotos = [...new Set([project.cover, ...(project.images || [])].filter(Boolean))];
 // The cover is presented once at the top. The remaining photographs form the editorial gallery.
 const galleryPhotos = allPhotos.filter(file => file !== project.cover);

 const pageDescription = `${project.title} — ${project.story || project.subtitle || 'Raguna Photography project.'}`;
 const canonicalUrl = `${location.origin}${location.pathname}`;
 document.title = `${project.title} — RAGUNA Photography`;
 document.querySelector('meta[name="description"]')?.setAttribute('content', pageDescription);
 const setMeta=(selector,attribute,value)=>{let node=document.head.querySelector(selector);if(!node){node=document.createElement('meta');if(selector.includes('property='))node.setAttribute('property',selector.match(/property="([^"]+)/)[1]);else node.setAttribute('name',selector.match(/name="([^"]+)/)[1]);document.head.appendChild(node);}node.setAttribute(attribute,value);};
 setMeta('meta[property="og:title"]','content',document.title);setMeta('meta[property="og:description"]','content',pageDescription);setMeta('meta[property="og:type"]','content','article');setMeta('meta[property="og:url"]','content',canonicalUrl);setMeta('meta[property="og:image"]','content',`${location.origin}/assets/images/${encodeURIComponent(project.cover)}`);setMeta('meta[name="twitter:card"]','content','summary_large_image');setMeta('meta[name="twitter:title"]','content',document.title);setMeta('meta[name="twitter:description"]','content',pageDescription);
 let canonical=document.querySelector('link[rel="canonical"]');if(!canonical){canonical=document.createElement('link');canonical.rel='canonical';document.head.appendChild(canonical);}canonical.href=canonicalUrl;
 const schema=document.createElement('script');schema.type='application/ld+json';schema.textContent=JSON.stringify({'@context':'https://schema.org','@type':'Photograph','name':project.title,'description':pageDescription,'image':`${location.origin}/assets/images/${encodeURIComponent(project.cover)}`,'creator':{'@type':'Person','name':'Raguna'},'url':canonicalUrl});document.head.appendChild(schema);

 // V25 — rank related projects by category and descriptive similarity.
 const normalizeText = value => String(value || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim();
 const stopWords = new Set(['the','and','for','with','from','into','this','that','more','work','project','photography','portrait','cosplay','a','an','of','in','on','to','by','at','is','are']);
 const tokensOf = value => normalizeText(value).split(/\s+/).filter(word => word.length > 2 && !stopWords.has(word));
 const projectTokens = item => new Set([
  ...tokensOf(item.title), ...tokensOf(item.subtitle), ...tokensOf(item.story),
  ...(Array.isArray(item.tags) ? item.tags.flatMap(tokensOf) : []),
  ...(Array.isArray(item.characters) ? item.characters.flatMap(tokensOf) : [])
 ]);
 const currentTokens = projectTokens(project);
 const visibleProjects = projects.filter(item => item && item.slug && item.slug !== project.slug && item.cover && item.status !== 'draft' && item.status !== 'archived' && item.published !== false && item.archived !== true);
 const rankedRecommendations = visibleProjects.map(item => {
  const sameCategory = normalizeText(item.category) && normalizeText(item.category) === normalizeText(project.category);
  const itemTokens = projectTokens(item);
  const overlap = [...currentTokens].filter(token => itemTokens.has(token)).length;
  const union = new Set([...currentTokens, ...itemTokens]).size || 1;
  const similarity = overlap / union;
  const sharedTags = Array.isArray(project.tags) && Array.isArray(item.tags)
   ? project.tags.filter(tag => item.tags.some(other => normalizeText(tag) === normalizeText(other))).length : 0;
  const score = (sameCategory ? 100 : 0) + sharedTags * 18 + similarity * 40;
  const originalIndex = projects.findIndex(candidate => candidate.slug === item.slug);
  const distance = (originalIndex - projectIndex + projects.length) % projects.length;
  return { item, score, sameCategory, distance };
 }).sort((a, b) => b.score - a.score || a.distance - b.distance).slice(0, 2);
 const recommendationCards = rankedRecommendations.map(({item, sameCategory}, i) => `
  <a class="more-work-card" href="../${encodeURIComponent(item.slug)}/" aria-label="Explore ${escapeHTML(item.title)}">
   <div class="more-work-image">
    <img src="../../assets/images/${encodeURIComponent(item.cover)}" alt="${escapeHTML(item.title)} project cover" loading="lazy" decoding="async">
    <span class="more-work-index">${String(i+1).padStart(2,'0')}</span>
    <span class="more-work-match">${sameCategory ? 'SAME CATEGORY' : 'DISCOVER'}</span>
    <span class="more-work-arrow">↗</span>
   </div>
   <div class="more-work-caption"><div><span class="mono">${escapeHTML(item.category || 'PHOTOGRAPHY')}</span><h3>${escapeHTML(item.title)}</h3></div><span class="more-work-open">VIEW PROJECT ↗</span></div>
  </a>`).join('');

 const galleryMarkup = galleryPhotos.length
  ? galleryPhotos.map((file, i) => {
      const isLarge = i % 3 === 0;
      return `<figure class="detail-frame ${isLarge ? 'frame-large' : 'frame-small'}">
        <button class="frame-open" type="button" data-image-index="${i + 1}" aria-label="View photograph ${i + 1}">
          <img src="../../assets/images/${encodeURIComponent(file)}" alt="${escapeHTML(project.title)} — photograph ${String(i + 2).padStart(2, '0')}" loading="lazy" decoding="async">
        </button>
        <figcaption><span>FRAME ${String(i + 2).padStart(2, '0')}</span><span>RAGUNA PHOTOGRAPHY</span></figcaption>
      </figure>`;
    }).join('')
  : '<p class="gallery-empty mono">MORE PHOTOGRAPHS COMING SOON</p>';

 root.innerHTML = `
  <div class="detail-topline">
   <a href="../../#work">← BACK TO SELECTED WORK</a>
   <span>2026 &nbsp; / &nbsp; ${escapeHTML(project.category)}</span>
  </div>
  <section class="detail-heading">
   <p class="mono eyebrow">PROJECT ${escapeHTML(project.number)} &nbsp; / &nbsp; RAGUNA PHOTOGRAPHY</p>
   <h1>${escapeHTML(project.title)}<span>.</span></h1>
   <p class="detail-subtitle">${escapeHTML(project.subtitle)}</p>
  </section>
  <div class="detail-hero">
   <button class="frame-open detail-cover-open" type="button" data-image-index="0" aria-label="View cover photograph"><img src="../../assets/images/${encodeURIComponent(project.cover)}" alt="${escapeHTML(project.title)} — cover photograph" fetchpriority="high" decoding="async"><span>VIEW FULLSCREEN ↗</span></button>
  </div>
  <section class="detail-info">
   <div class="detail-story">
    <span class="mono">THE STORY</span>
    <p>${escapeHTML(project.story)}</p>
   </div>
   <div class="detail-meta">
    <div><span class="mono">YEAR</span><b>2026</b></div>
    <div><span class="mono">CATEGORY</span><b>${escapeHTML(project.category)}</b></div>
    <div><span class="mono">PHOTOGRAPHER</span><b>Raguna</b></div>
    <div><span class="mono">PHOTOGRAPHS</span><b>${String(allPhotos.length).padStart(2, '0')} FRAMES</b></div>
   </div>
  </section>
  <section class="behind-project" ${[project.concept,project.location,project.camera,project.lens,project.lighting,project.editing].some(Boolean) ? '' : 'hidden'}>
   <div class="behind-heading"><span class="mono">02 / BEHIND THE PROJECT</span><h2>The story<br><em>behind the frame.</em></h2></div>
   <div class="behind-grid">
    ${project.concept ? `<article class="behind-concept"><span class="mono">CREATIVE DIRECTION</span><p>${escapeHTML(project.concept)}</p></article>` : ''}
    ${[['LOCATION',project.location],['CAMERA',project.camera],['LENS',project.lens],['LIGHTING',project.lighting],['POST-PROCESSING',project.editing]].filter(row=>row[1]).map(row=>`<div class="behind-item"><span class="mono">${row[0]}</span><b>${escapeHTML(row[1])}</b></div>`).join('')}
   </div>
  </section>
  ${project.compareBefore && project.compareAfter && project.compareBefore !== project.compareAfter ? `<section class="before-after-section"><div class="before-after-heading"><span class="mono">03 / THE COLOR PROCESS</span><h2>From original<br><em>to final frame.</em></h2><p class="mono">DRAG TO COMPARE</p></div><div class="before-after" data-compare><img class="compare-base" src="../../assets/images/${encodeURIComponent(project.compareBefore)}" alt="Original photograph before editing" loading="lazy"><div class="compare-overlay" style="clip-path:inset(0 0 0 50%)"><img src="../../assets/images/${encodeURIComponent(project.compareAfter)}" alt="Final edited photograph" loading="lazy"></div><span class="compare-label compare-label-before">ORIGINAL</span><span class="compare-label compare-label-after">EDITED</span><span class="compare-divider" aria-hidden="true"></span><input class="compare-range" type="range" min="0" max="100" value="50" aria-label="Compare original and edited photograph"></div></section>` : ''}
  <section class="detail-gallery">
   <div class="detail-gallery-head"><span class="mono">01 / THE COLLECTION</span><span class="mono">${String(galleryPhotos.length).padStart(2, '0')} ADDITIONAL PHOTOGRAPHS</span></div>
   <div class="detail-gallery-grid">${galleryMarkup}</div>
  </section>
  <section class="more-works" aria-labelledby="more-works-title">
   <div class="more-works-kicker"><span class="mono">04 / KEEP EXPLORING</span><span class="mono">PERSONALIZED PROJECT DISCOVERY · RAGUNA PHOTOGRAPHY</span></div>
   <div class="more-works-heading"><h2 id="more-works-title">MORE WORKS<span>.</span></h2><p>${rankedRecommendations.some(item => item.sameCategory) ? `More stories from <strong>${escapeHTML(project.category)}</strong>, selected for you.` : 'A few more characters, colors<br>and moments worth discovering.'}</p></div>
   <div class="more-works-grid">${recommendationCards || '<p class="gallery-empty mono">MORE PROJECTS COMING SOON</p>'}</div>
   <a class="more-works-all" href="../../#work">EXPLORE ALL PROJECTS <span>↗</span></a>
  </section>
  <nav class="project-pagination">
   <a href="../../#work">↖ ALL PROJECTS</a>
   <div class="project-neighbours">${projects.length>1 ? `<a class="project-neighbour" href="../${encodeURIComponent(projects[(projectIndex-1+projects.length)%projects.length].slug)}/"><span class="mono">← PREVIOUS PROJECT</span><b>${escapeHTML(projects[(projectIndex-1+projects.length)%projects.length].title)}</b></a><a class="project-neighbour next" href="../${encodeURIComponent(projects[(projectIndex+1)%projects.length].slug)}/"><span class="mono">NEXT PROJECT →</span><b>${escapeHTML(projects[(projectIndex+1)%projects.length].title)}</b></a>` : ''}</div>
   <a href="../../#contact">HAVE A PROJECT IN MIND? <b>LET'S TALK ↗</b></a>
  </nav>`;

 const dialog = document.getElementById('photo-lightbox');
 if (dialog) {
  dialog.classList.add('raguna-lightbox');
  dialog.setAttribute('aria-label', `${project.title} photo gallery`);
  dialog.innerHTML = `
   <div class="lightbox-topbar">
    <span class="lightbox-brand">RAGUNA<span>®</span> <i>/ ${escapeHTML(project.title)}</i></span>
    <div class="lightbox-tools">
     <button class="lightbox-zoom-out" type="button" aria-label="Zoom out">−</button>
     <span class="lightbox-zoom-level">100%</span>
     <button class="lightbox-zoom-in" type="button" aria-label="Zoom in">+</button>
     <button class="lightbox-fullscreen" type="button" aria-label="Enter fullscreen">⛶</button>
     <button class="lightbox-close" type="button" aria-label="Close gallery">×</button>
    </div>
   </div>
   <button class="lightbox-prev" type="button" aria-label="Previous photograph">←</button>
   <div class="lightbox-stage" aria-live="polite">
    <span class="lightbox-loader">LOADING ORIGINAL IMAGE…</span>
    <img alt="Expanded project photograph" draggable="false">
   </div>
   <button class="lightbox-next" type="button" aria-label="Next photograph">→</button>
   <div class="lightbox-bottombar"><span class="lightbox-caption">${escapeHTML(project.title)}</span><span class="lightbox-counter"></span><span class="lightbox-hint">← → NAVIGATE &nbsp; · &nbsp; SCROLL TO ZOOM &nbsp; · &nbsp; ESC CLOSE</span></div>`;
 }
 const lightImg = dialog?.querySelector('.lightbox-stage img');
 const counter = dialog?.querySelector('.lightbox-counter');
 const loader = dialog?.querySelector('.lightbox-loader');
 const zoomLevel = dialog?.querySelector('.lightbox-zoom-level');
 let current = 0, zoom = 1, panX = 0, panY = 0, pointerStart = null, swipeStart = null, suppressNextClick = false;
 const applyTransform = () => {
  if (!lightImg) return;
  lightImg.style.transform = `translate3d(${panX}px,${panY}px,0) scale(${zoom})`;
  lightImg.style.cursor = zoom > 1 ? 'grab' : 'zoom-in';
  if (zoomLevel) zoomLevel.textContent = `${Math.round(zoom * 100)}%`;
 };
 const resetZoom = () => { zoom = 1; panX = 0; panY = 0; applyTransform(); };
 const setZoom = value => { zoom = Math.max(1, Math.min(4, value)); if (zoom === 1) { panX = 0; panY = 0; } applyTransform(); };
 const show = n => {
  if (!allPhotos.length || !dialog || !lightImg || !counter) return;
  current = (n + allPhotos.length) % allPhotos.length;
  resetZoom();
  lightImg.classList.remove('is-ready');
  if (loader) loader.hidden = false;
  lightImg.src = `../../assets/images/${encodeURIComponent(allPhotos[current])}`;
  lightImg.onload = () => { lightImg.classList.add('is-ready'); if (loader) loader.hidden = true; };
  lightImg.onerror = () => { if (loader) loader.textContent = 'IMAGE COULD NOT BE LOADED'; };
  [current - 1, current + 1].forEach(index => { const img = new Image(); img.src = `../../assets/images/${encodeURIComponent(allPhotos[(index + allPhotos.length) % allPhotos.length])}`; });
  lightImg.alt = `${project.title} — photograph ${current + 1} of ${allPhotos.length}`;
  const fileName = allPhotos[current].split('/').pop();
  const caption = dialog.querySelector('.lightbox-caption');
  if (caption) caption.textContent = `${project.title}  /  ${fileName}`;
  counter.textContent = `${String(current + 1).padStart(2, '0')} / ${String(allPhotos.length).padStart(2, '0')}`;
  if (!dialog.open) dialog.showModal();
 };
 dialog?.querySelector('.lightbox-close')?.addEventListener('click', () => dialog.close());
 dialog?.querySelector('.lightbox-prev')?.addEventListener('click', () => show(current - 1));
 dialog?.querySelector('.lightbox-next')?.addEventListener('click', () => show(current + 1));
 dialog?.querySelector('.lightbox-zoom-in')?.addEventListener('click', () => setZoom(zoom + .25));
 dialog?.querySelector('.lightbox-zoom-out')?.addEventListener('click', () => setZoom(zoom - .25));
 dialog?.querySelector('.lightbox-fullscreen')?.addEventListener('click', async () => {
  try { if (!document.fullscreenElement) await dialog.requestFullscreen(); else await document.exitFullscreen(); } catch (_) { /* Fullscreen may be unavailable in some browsers. */ }
 });
 dialog?.addEventListener('fullscreenchange', () => {
  const button = dialog.querySelector('.lightbox-fullscreen');
  if (button) { const active = !!document.fullscreenElement; button.textContent = active ? '⤢' : '⛶'; button.setAttribute('aria-label', active ? 'Exit fullscreen' : 'Enter fullscreen'); }
 });
 lightImg?.addEventListener('click', () => { if (suppressNextClick) { suppressNextClick = false; return; } setZoom(zoom > 1 ? 1 : 2); });
 lightImg?.addEventListener('dblclick', event => { event.preventDefault(); setZoom(zoom > 1 ? 1 : 2.5); });
 dialog?.querySelector('.lightbox-stage')?.addEventListener('wheel', event => { event.preventDefault(); setZoom(zoom + (event.deltaY < 0 ? .2 : -.2)); }, { passive:false });
 lightImg?.addEventListener('pointerdown', event => {
  if (zoom <= 1) { swipeStart = {x:event.clientX,y:event.clientY}; return; }
  pointerStart = {x:event.clientX,y:event.clientY,panX,panY}; lightImg.setPointerCapture?.(event.pointerId); lightImg.style.cursor = 'grabbing';
 });
 lightImg?.addEventListener('pointermove', event => {
  if (pointerStart) { panX = pointerStart.panX + event.clientX - pointerStart.x; panY = pointerStart.panY + event.clientY - pointerStart.y; applyTransform(); }
 });
 const endPointer = event => {
  if (pointerStart) { pointerStart = null; applyTransform(); return; }
  if (swipeStart && zoom === 1) { const dx = event.clientX - swipeStart.x, dy = event.clientY - swipeStart.y; if (Math.abs(dx) > 55 && Math.abs(dx) > Math.abs(dy) * 1.25) { suppressNextClick = true; show(current + (dx < 0 ? 1 : -1)); } }
  swipeStart = null;
 };
 lightImg?.addEventListener('pointerup', endPointer);
 lightImg?.addEventListener('pointercancel', endPointer);
 dialog?.addEventListener('close', () => { resetZoom(); if (document.fullscreenElement) document.exitFullscreen().catch(()=>{}); });
 root.querySelectorAll('.frame-open').forEach(button => button.addEventListener('click', () => show(Number(button.dataset.imageIndex))));
 document.addEventListener('keydown', event => {
  if (!dialog?.open) return;
  if (event.key === 'ArrowLeft') { event.preventDefault(); show(current - 1); }
  if (event.key === 'ArrowRight') { event.preventDefault(); show(current + 1); }
  if (event.key === '+' || event.key === '=') setZoom(zoom + .25);
  if (event.key === '-') setZoom(zoom - .25);
  if (event.key === '0') resetZoom();
 });
 const compare=root.querySelector('[data-compare]');const compareRange=compare?.querySelector('.compare-range');
 compareRange?.addEventListener('input',()=>{const value=Number(compareRange.value);compare.querySelector('.compare-overlay').style.clipPath=`inset(0 0 0 ${value}%)`;compare.querySelector('.compare-divider').style.left=`${value}%`;});
 dialog?.querySelector('.lightbox-close')?.addEventListener('click', () => dialog.close());
 dialog?.querySelector('.lightbox-prev')?.addEventListener('click', () => show(current - 1));
 dialog?.querySelector('.lightbox-next')?.addEventListener('click', () => show(current + 1));
 dialog?.addEventListener('click', event => { if (event.target === dialog) dialog.close(); });
 let touchStartX = 0, touchStartY = 0;
 lightImg?.addEventListener('touchstart', event => { const t=event.changedTouches[0]; touchStartX=t.clientX; touchStartY=t.clientY; }, {passive:true});
 lightImg?.addEventListener('touchend', event => { const t=event.changedTouches[0]; const dx=t.clientX-touchStartX, dy=t.clientY-touchStartY; if(Math.abs(dx)>48 && Math.abs(dx)>Math.abs(dy)*1.25) show(current+(dx<0?1:-1)); }, {passive:true});
 document.addEventListener('keydown', event => {
  if (!dialog?.open) return;
  if (event.key === 'ArrowLeft') show(current - 1);
  if (event.key === 'ArrowRight') show(current + 1);
 });
})();
