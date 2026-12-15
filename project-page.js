(() => {
 const projects = window.RAGUNA_PROJECTS || [];
 const slug = location.pathname.split('/').filter(Boolean).pop();
 const project = projects.find(item => item.slug === slug);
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

 document.title = `${project.title} — RAGUNA Photography`;
 document.querySelector('meta[name="description"]')?.setAttribute('content', `${project.title} — ${project.story || project.subtitle || 'Raguna Photography project.'}`);

 const galleryMarkup = galleryPhotos.length
  ? galleryPhotos.map((file, i) => {
      const isLarge = i % 3 === 0;
      return `<figure class="detail-frame ${isLarge ? 'frame-large' : 'frame-small'}">
        <button class="frame-open" type="button" data-image-index="${i + 1}" aria-label="View photograph ${i + 1}">
          <img src="../../assets/images/${encodeURIComponent(file)}" alt="${escapeHTML(project.title)} — photograph ${String(i + 2).padStart(2, '0')}" loading="lazy">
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
   <button class="frame-open detail-cover-open" type="button" data-image-index="0" aria-label="View cover photograph"><img src="../../assets/images/${encodeURIComponent(project.cover)}" alt="${escapeHTML(project.title)} — cover photograph"><span>VIEW FULLSCREEN ↗</span></button>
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
  <section class="detail-gallery">
   <div class="detail-gallery-head"><span class="mono">01 / THE COLLECTION</span><span class="mono">${String(galleryPhotos.length).padStart(2, '0')} ADDITIONAL PHOTOGRAPHS</span></div>
   <div class="detail-gallery-grid">${galleryMarkup}</div>
  </section>
  <nav class="project-pagination">
   <a href="../../#work">↖ ALL PROJECTS</a>
   <a href="../../#contact">HAVE A PROJECT IN MIND? <b>LET'S TALK ↗</b></a>
  </nav>`;

 const dialog = document.getElementById('photo-lightbox');
 const lightImg = dialog?.querySelector('img');
 const counter = dialog?.querySelector('.lightbox-counter');
 let current = 0;
 const show = n => {
  if (!allPhotos.length || !dialog || !lightImg || !counter) return;
  current = (n + allPhotos.length) % allPhotos.length;
  lightImg.classList.remove('is-changing');
  lightImg.src = `../../assets/images/${encodeURIComponent(allPhotos[current])}`;
  lightImg.onload = () => lightImg.classList.add('is-ready');
  // Preload adjacent originals so navigation feels immediate.
  [current - 1, current + 1].forEach(index => { const img = new Image(); img.src = `../../assets/images/${encodeURIComponent(allPhotos[(index + allPhotos.length) % allPhotos.length])}`; });
  lightImg.alt = `${project.title} — photograph ${current + 1}`;
  counter.textContent = `${String(current + 1).padStart(2, '0')} / ${String(allPhotos.length).padStart(2, '0')}`;
  if (!dialog.open) dialog.showModal();
 };
 root.querySelectorAll('.frame-open').forEach(button => button.addEventListener('click', () => show(Number(button.dataset.imageIndex))));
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
