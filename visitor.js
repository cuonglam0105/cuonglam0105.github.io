(() => {
  const $ = s => document.querySelector(s);
  const bar = $('.topbar');
  if (!bar) return;
  const make = (tag, cls, text) => {
    const el = document.createElement(tag);
    el.className = cls;
    if (text) el.textContent = text;
    return el;
  };
  const button = (cls, text, action) => {
    const el = make('button',cls,text);
    el.type='button';
    el.onclick=action;
    return el;
  };
  const home = !!$('.hero');
  const prefix = home ? './' : '../../';
  const read = key => {try{return localStorage.getItem(key)}catch{return null}};
  const save = (key,value) => {try{localStorage.setItem(key,value);return true}catch{return false}};
  const controls=make('div','visitor-tools');
  bar.insertBefore(controls,bar.querySelector('.menu-toggle'));
  const lang=button('language','VI',()=>window.switchLanguage());
  lang.setAttribute('aria-label','English / Tiếng Việt');
  controls.append(lang);

  // Use only public photos, including the cover of single-frame projects.
  const available=new Map();
  for(const p of projectData){
    for(const file of [p.cover,...(p.images||[])].filter(Boolean)){
      available.set(file,p);
    }
  }
  const key='raguna.favorites.v1';
  let hearts=new Set();
  function restore(){
    try{hearts=new Set(JSON.parse(read(key)||'[]').filter(f=>available.has(f)))}catch{hearts=new Set()}
  }
  restore();
  const shelf=make('dialog','favorite-shelf');
  shelf.setAttribute('aria-labelledby','favorite-title');
  const title=make('h2','','Favorites');
  title.id='favorite-title';
  const tiles=make('div','favorite-tiles');
  const close=button('shelf-close','×',()=>shelf.close());
  close.setAttribute('aria-label','Close');
  shelf.append(close,title,make('p','','Saved in this browser'),tiles);
  document.body.append(shelf);
  const open=button('open-shelf','',()=>{renderShelf();shelf.showModal()});
  open.setAttribute('aria-label','Favorites');
  controls.prepend(open);
  const message=make('div','visitor-message');
  message.setAttribute('role','status');
  let timeout;
  function notify(text){
    (document.querySelector('dialog[open]')||document.body).append(message);
    message.textContent=text;
    clearTimeout(timeout);
    timeout=setTimeout(()=>message.remove(),3300);
  }
  function update(){
    open.textContent='♡ '+hearts.size;
    document.querySelectorAll('.photo-heart').forEach(b=>{
      const liked=hearts.has(b.dataset.file);
      b.textContent=liked?'♥':'♡';
      b.setAttribute('aria-pressed',String(liked));
    });
  }
  function heart(file){
    const b=button('photo-heart','♡',()=>{
      const id=b.dataset.file;
      if(!available.has(id))return;
      if(hearts.has(id))hearts.delete(id);else hearts.add(id);
      if(!save(key,JSON.stringify([...hearts])))notify('Storage unavailable. Saved for this page only.');
      update();
      if(shelf.open)renderShelf();
    });
    b.dataset.file=file;
    b.setAttribute('aria-label','Favorite photograph');
    return b;
  }
  function renderShelf(){
    tiles.replaceChildren();
    if(!hearts.size)tiles.append(make('p','','Tap ♡ on a photograph to save it here.'));
    for(const file of [...hearts].reverse()){
      const p=available.get(file);
      const tile=make('div','favorite-tile'), link=make('a','');
      link.href=prefix+'work/'+encodeURIComponent(p.slug)+'/#photo/'+encodeURIComponent(file);
      link.onclick=()=>{shelf.close();if(link.pathname===location.pathname)setTimeout(openPhoto,0)};
      const img=new Image();
      img.loading='lazy';img.alt=p.title;img.src=prefix+'assets/images/'+encodeURIComponent(file);
      link.append(img,make('span','',p.title));
      tile.append(link,heart(file));tiles.append(tile);
    }
    update();
  }
  window.addEventListener('storage',e=>{
    if(e.key===key){restore();if(shelf.open)renderShelf();else update()}
  });
  const frames=[...document.querySelectorAll('.frame-open[data-image-index]')];
  function fileOf(frame){return decodeURIComponent(frame.querySelector('img').src.split('/').pop().split('?')[0])}
  function openPhoto(){
    const frame=frames.find(f=>location.hash==='#photo/'+encodeURIComponent(fileOf(f)));
    if(frame && !$('#photo-lightbox').open)frame.click();
  }
  for(const frame of frames){
    const file=fileOf(frame);
    if(available.has(file))frame.after(heart(file));
  }
  if(frames.length){
    const large=heart(fileOf(frames[0]));
    $('.lightbox-tools').prepend(large);
    $('#photo-lightbox').addEventListener('framechange',e=>{large.dataset.file=e.detail;update()});
    window.addEventListener('hashchange',openPhoto);
    openPhoto();
  }
  update();

  const current=projectData.find(p=>location.pathname.endsWith('/work/'+p.slug+'/'));
  if(current && frames.length){
    const url=new URL('./',location.href).href;
    const links=make('div','share-links');
    const facebook=make('a','','Facebook ↗');
    facebook.target='_blank';facebook.rel='noopener noreferrer';
    facebook.href='https://www.facebook.com/sharer/sharer.php?u='+encodeURIComponent(url);
    async function copy(){
      try{await navigator.clipboard.writeText(url);notify('Link copied')}
      catch{window.prompt(document.documentElement.lang==='vi'?'Sao chép liên kết':'Copy link',url)}
    }
    const share=button('','Zalo · Messenger ↗',async()=>{
      if(!navigator.share){await copy();return}
      try{await navigator.share({title:current.title,url})}
      catch(e){if(e.name!=='AbortError')await copy()}
    });
    if(!navigator.share)share.textContent='Copy for Zalo · Messenger';
    else share.title='Zalo / Messenger · Share via device';
    links.append(make('span','mono','SHARE'),facebook,share,button('','Copy link',copy));
    $('.detail-heading').after(links);
  }

  if(home){
    const settings=window.RAGUNA_SITE_SETTINGS||{};
    const files=[...new Set([settings.heroImage||'photo-03.webp',...(settings.approach?.filmstrip||[]).filter(f=>available.has(f))])].slice(0,6);
    if(files.length<2)return;
    const hero=$('.hero');
    const layers=[make('div','cinema active'),make('div','cinema')];
    hero.prepend(...layers);
    const path=file=>'assets/images/'+encodeURIComponent(file);
    layers[0].style.backgroundImage='url("'+path(files[0])+'")';
    const motion=matchMedia('(prefers-reduced-motion: reduce)');
    let paused=motion.matches,idx=0,front=0,busy=false;
    const toggle=button('cinema-toggle','',()=>{paused=!paused;sync()});
    $('.hero-bottom').append(toggle);
    function sync(){
      toggle.textContent=paused?'▶ PLAY':'Ⅱ PAUSE';
      hero.classList.toggle('paused',paused);
    }
    motion.onchange=()=>{paused=motion.matches;sync()};
    sync();
    setInterval(async()=>{
      if(document.hidden||paused||busy||hero.getBoundingClientRect().bottom<=0)return;
      busy=true;
      idx=(idx+1)%files.length;
      const img=new Image();
      try{
        await new Promise((resolve,reject)=>{
          img.onload=resolve;
          img.onerror=reject;
          img.src=path(files[idx]);
        });
        if(paused||document.hidden)return;
        const next=1-front;
        layers[next].style.backgroundImage='url("'+img.src+'")';
        layers[next].classList.add('active');
        layers[front].classList.remove('active');
        front=next;
      }catch{/* Keep the last loaded image. */}finally{busy=false}
    },7000);
  }
})();

// Grid rows follow the actual image and caption heights, in portfolio order.
(() => {
  const grid=document.getElementById('project-grid');
  if(!grid || !window.ResizeObserver)return;
  const observer=new ResizeObserver(entries=>{
    for(const {target} of entries){
      target.style.gridRowEnd='span '+Math.ceil((target.offsetHeight+36)/4);
    }
  });
  const watch=()=>{
    observer.disconnect();
    const heights=Array.from(grid.children,el=>el.offsetHeight);
    Array.from(grid.children).forEach((el,i)=>{
      el.style.gridRowEnd='span '+Math.ceil((heights[i]+36)/4);
      observer.observe(el);
    });
  };
  grid.classList.add('masonry-ready');
  grid.addEventListener('load',watch,true);
  new MutationObserver(watch).observe(grid,{childList:true});
  watch();
})();
