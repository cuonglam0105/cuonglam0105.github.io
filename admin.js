(() => {
const $ = id => document.getElementById(id);
const API = 'https://api.github.com';
let owner='', repo='', token='', branch='main', projects=[], selectedSlug=null, pendingFiles=[], localPreviewUrls={}, siteSettings={heroImage:'photo-03.webp',heroPosition:{x:50,y:38},about:{image:'photo-06.webp',imagePosition:{x:50,y:35},sectionLabel:'03 / WHO AM I',eyebrow:'// A PERSONAL POINT OF VIEW',titleLine1:'Seeing the',titleLine2:'unseen.',lead:"I'm Raguna — an independent photographer drawn to characters, atmosphere and expressive light.",body:'My work lives somewhere between cinematic portraiture and fantasy. I enjoy building a mood through color grading while keeping the person and the original moment at the heart of every frame.',caption:'BEHIND THE LENS / VIETNAM',signature:'RAGUNA',signatureSub:'PHOTOGRAPHY'},contact:{heading:'MORE WAYS TO CONNECT',tiktok:'https://www.tiktok.com/@ragunaofficalchannel',facebook:'https://www.facebook.com/cuong.lam.473846/',website:'https://cuonglam0105.github.io/'},portfolio:{titleLine1:'Selected',titleLine2:'frames.',description:'A collection of characters, colors and fleeting moments — captured with a cinematic eye.'},approach:{sectionLabel:'01 / THE APPROACH',kicker:'THREE ELEMENTS',eyebrow:'// THE PHOTOGRAPHER',titleLine1:'More than a frame.',titleLine2:'A world to feel.',description:"I use light, color and composition to translate a character's presence into a visual story. Every photograph is a small world of its own.",cards:[{label:'01 / LIGHT',title:'Shape the light.',description:'Finding the balance between highlights, shadows and atmosphere.',image:'photo-03.webp'},{label:'02 / CHARACTER',title:'Honor the character.',description:'Keeping the details, expression and personality in focus.',image:'photo-02.webp'},{label:'03 / EMOTION',title:'Keep the feeling.',description:'Turning a passing moment into an image worth returning to.',image:'photo-04.webp'}],filmstrip:['photo-01.webp','photo-05.webp','photo-08.webp','photo-11.webp','photo-03.webp']},tools:{sectionLabel:'04 / TOOLS & PROCESS',kicker:'THE CREATIVE KIT',titleLine1:'Made with',titleLine2:'intention.',rows:[{label:'01 / CAMERA',value:'Canon EOS R50'},{label:'02 / LENSES',value:'RF 35mm · RF 85mm'},{label:'03 / COLOR',value:'Lightroom · Photoshop'},{label:'04 / APPROACH',value:'Light · Character · Emotion'}]}}, pendingHeroFile=null, pendingAboutFile=null;
const headers = () => ({'Authorization':`Bearer ${token}`,'Accept':'application/vnd.github+json','X-GitHub-Api-Version':'2022-11-28'});
const toast = (msg, duration=5200, type='info') => {
  const el=$('toast');
  el.textContent=msg;
  el.dataset.state=type;
  el.classList.add('show');
  clearTimeout(toast.t);
  if(duration>0) toast.t=setTimeout(()=>el.classList.remove('show'),duration);
};
let publishMonitorId=0;
const publishWait = ms => new Promise(resolve=>setTimeout(resolve,ms));
function monitorPagesPublish(label='thay đổi'){
  const monitorId=++publishMonitorId;
  const startedAt=Date.now();
  toast(`Đã lưu ${label} lên GitHub. Đang chờ GitHub Pages bắt đầu publish…`,0,'working');
  (async()=>{
    const deadline=startedAt+180000;
    let sawRun=false;
    while(Date.now()<deadline && monitorId===publishMonitorId){
      try{
        const data=await api(`/repos/${owner}/${repo}/actions/runs?per_page=15`);
        const runs=(data.workflow_runs||[]).filter(run=>{
          const created=Date.parse(run.created_at||'');
          const name=String(run.name||'').toLowerCase();
          const title=String(run.display_title||'').toLowerCase();
          const isPages=name.includes('pages')||title.includes('pages')||name.includes('deploy');
          return created>=startedAt-15000 && (run.head_branch===branch || isPages) && isPages;
        });
        const run=runs.sort((a,b)=>Date.parse(b.created_at)-Date.parse(a.created_at))[0];
        if(run){
          sawRun=true;
          if(run.status!=='completed'){
            toast(`Đã lưu ${label}. GitHub Pages đang build và deploy…`,0,'working');
          }else if(run.conclusion==='success'){
            toast(`Published! ${label} đã được cập nhật thành công trên website.`,8500,'success');
            return;
          }else if(['failure','cancelled','timed_out','action_required'].includes(run.conclusion)){
            toast(`Đã lưu ${label} lên GitHub nhưng GitHub Pages publish không thành công (${run.conclusion}). Anh kiểm tra tab Actions nhé.`,12000,'error');
            return;
          }else{
            toast(`GitHub Pages đã kết thúc build (${run.conclusion||'unknown'}). Anh kiểm tra website giúp em nhé.`,9000,'info');
            return;
          }
        }else if(Date.now()-startedAt>25000){
          toast(`Đã lưu ${label} lên GitHub. GitHub Pages đang chờ khởi chạy build…`,0,'working');
        }
      }catch(error){
        console.warn('Cannot read GitHub Pages deployment status:',error);
        toast(`Đã lưu ${label} lên GitHub. Không đọc được trạng thái Actions; anh có thể kiểm tra tiến trình trong tab Actions.`,10000,'info');
        return;
      }
      await publishWait(7000);
    }
    if(monitorId===publishMonitorId){
      toast(sawRun?`GitHub Pages vẫn đang xử lý ${label}. Anh có thể kiểm tra tab Actions để xem tiến trình mới nhất.`:`Đã lưu ${label} lên GitHub. Chưa tìm thấy build tương ứng; anh kiểm tra tab Actions nếu website chưa cập nhật.`,12000,'info');
    }
  })();
}
const api = async (path, options={}) => {
  const r=await fetch(`${API}${path}`,{...options,headers:{...headers(),...(options.headers||{})}});
  const data=await r.json().catch(()=>({}));
  if(!r.ok) throw new Error(data.message || `GitHub API error ${r.status}`);
  return data;
};
const b64utf8 = str => btoa(unescape(encodeURIComponent(str)));
const decodeB64 = str => decodeURIComponent(escape(atob(str.replace(/\n/g,''))));
const repoPath = path => `/repos/${owner}/${repo}/contents/${path.split('/').map(encodeURIComponent).join('/')}`;
async function getFile(path){
  const d=await api(`${repoPath(path)}?ref=${encodeURIComponent(branch)}`);
  return {text:decodeB64(d.content),sha:d.sha};
}
async function putFile(path, content, message, sha, alreadyBase64=false){
  const body={message,content:alreadyBase64?content:b64utf8(content),branch};
  if(sha) body.sha=sha;
  return api(repoPath(path),{method:'PUT',headers:{'Content-Type':'application/json'},body:JSON.stringify(body)});
}
async function loadProjects(){
  const f=await getFile('projects.js');
  const match=f.text.match(/window\.RAGUNA_PROJECTS\s*=\s*([\s\S]*?)\s*;?\s*$/);
  if(!match) throw new Error('Không đọc được projects.js. Hãy kiểm tra file catalog.');
  projects=(new Function(`return (${match[1]})`))();
  return f;
}
async function saveCatalog(message='Update portfolio projects'){
  const f=await getFile('projects.js');
  const text='window.RAGUNA_PROJECTS = '+JSON.stringify(projects,null,2)+';\n';
  await putFile('projects.js',text,message,f.sha);
}
async function loadSiteSettings(){
  try{
    const f=await getFile('site-settings.js');
    const match=f.text.match(/window\.RAGUNA_SITE_SETTINGS\s*=\s*([\s\S]*?)\s*;?\s*$/);
    if(match) siteSettings={...siteSettings,...(new Function(`return (${match[1]})`))()};
  }catch(e){ if(!String(e.message).includes('Not Found')) throw e; }
  siteSettings.about={...(siteSettings.about||{})};
  siteSettings.tools={...(siteSettings.tools||{})};
  siteSettings.contact={...(siteSettings.contact||{})};
  siteSettings.portfolio={...(siteSettings.portfolio||{})};
  siteSettings.approach={...(siteSettings.approach||{})};
  renderHeroSettings();
  renderAboutSettings();
  renderToolsSettings();
  renderContactSettings();
  renderPortfolioSettings();
  renderApproachSettings();
}
async function saveSiteSettings(){
  let sha;
  try{sha=(await getFile('site-settings.js')).sha;}catch(e){if(!String(e.message).includes('Not Found'))throw e;}
  const content='window.RAGUNA_SITE_SETTINGS = '+JSON.stringify(siteSettings,null,2)+';\n';
  await putFile('site-settings.js',content,'Update homepage hero cover',sha);
}
function allAvailableImages(){
  return [...new Set(projects.flatMap(p=>p.images||[]))].sort((a,b)=>a.localeCompare(b));
}
function clampCrop(value){return Math.max(0,Math.min(100,Number(value)||0));}
function cropPosition(kind){
  if(kind==='hero') return {x:clampCrop(siteSettings.heroPosition?.x??50),y:clampCrop(siteSettings.heroPosition?.y??38)};
  return {x:clampCrop(siteSettings.about?.imagePosition?.x??50),y:clampCrop(siteSettings.about?.imagePosition?.y??35)};
}
function applyCropPreview(kind){
  const isHero=kind==='hero', el=$(isHero?'hero-preview':'about-preview'), pos=cropPosition(kind);
  if(!el)return;
  el.style.backgroundPosition=`center, ${pos.x}% ${pos.y}%`;
  el.style.backgroundSize='cover, cover';
  const prefix=isHero?'hero':'about';
  [`x`,`y`].forEach(axis=>{const slider=$(`${prefix}-position-${axis}`),out=$(`${prefix}-position-${axis}-value`);if(slider)slider.value=pos[axis];if(out)out.textContent=`${pos[axis]}%`;});
}
function setHeroPreview(file,localUrl=null){
  const preview=$('hero-preview'),pos=cropPosition('hero');
  const src=localUrl|| (file?`assets/images/${encodeURIComponent(file)}`:null);
  preview.style.backgroundImage=src?`linear-gradient(90deg,rgba(16,16,15,.35),rgba(16,16,15,.08)),url("${src}")`:'none';
  preview.style.backgroundPosition=`center, ${pos.x}% ${pos.y}%`;preview.style.backgroundSize='cover, cover';
  applyCropPreview('hero');
}
function renderHeroSettings(){
  const select=$('hero-image-select'); if(!select)return;
  const images=allAvailableImages();
  if(siteSettings.heroImage&&!images.includes(siteSettings.heroImage)) images.unshift(siteSettings.heroImage);
  select.innerHTML=images.map(file=>`<option value="${esc(file)}">${esc(file)}</option>`).join('') || '<option value="">No project images yet</option>';
  if(siteSettings.heroImage) select.value=siteSettings.heroImage;
  setHeroPreview(siteSettings.heroImage);
  $('hero-save-state').textContent='CURRENT COVER';
}
$('hero-image-select').addEventListener('change',()=>{pendingHeroFile=null;$('hero-image-upload').value='';setHeroPreview($('hero-image-select').value);$('hero-save-state').textContent='UNSAVED CHANGES';});
$('hero-image-upload').addEventListener('change',e=>{
  pendingHeroFile=e.target.files?.[0]||null;
  if(!pendingHeroFile)return;
  if(!/^image\/(jpeg|png|webp|avif)$/.test(pendingHeroFile.type)){toast('Định dạng ảnh không hỗ trợ.');pendingHeroFile=null;return;}
  if(pendingHeroFile.size>15*1024*1024){toast('Ảnh lớn hơn 15 MB. Hãy resize ảnh trước khi upload.');pendingHeroFile=null;return;}
  const url=URL.createObjectURL(pendingHeroFile);
  setHeroPreview(null,url);
  $('hero-upload-status').textContent=`Selected: ${pendingHeroFile.name}`;
  $('hero-save-state').textContent='UNSAVED CHANGES';
});
$('save-hero').addEventListener('click',async()=>{
  const button=$('save-hero');button.disabled=true;button.textContent='SAVING…';
  try{
    let filename=$('hero-image-select').value;
    if(pendingHeroFile){
      $('hero-upload-status').textContent='Uploading homepage cover…';
      filename=await uploadPhoto(pendingHeroFile,Math.floor(Math.random()*100000));
    }
    if(!filename)throw new Error('Hãy chọn hoặc upload một ảnh bìa.');
    siteSettings.heroImage=filename;
    siteSettings.heroPosition=cropPosition('hero');
    await saveSiteSettings();
    pendingHeroFile=null;$('hero-image-upload').value='';$('hero-upload-status').textContent='';
    renderHeroSettings();
    monitorPagesPublish('ảnh bìa homepage');
  }catch(e){console.error(e);toast(`Không cập nhật được ảnh bìa: ${e.message}`);$('hero-save-state').textContent='SAVE FAILED';}
  finally{button.disabled=false;button.textContent='SAVE HOMEPAGE COVER ↗';}
});
function aboutDefaults(){
 return {image:'photo-06.webp',imagePosition:{x:50,y:35},sectionLabel:'03 / WHO AM I',eyebrow:'// A PERSONAL POINT OF VIEW',titleLine1:'Seeing the',titleLine2:'unseen.',lead:"I'm Raguna — an independent photographer drawn to characters, atmosphere and expressive light.",body:'My work lives somewhere between cinematic portraiture and fantasy. I enjoy building a mood through color grading while keeping the person and the original moment at the heart of every frame.',caption:'BEHIND THE LENS / VIETNAM',signature:'RAGUNA',signatureSub:'PHOTOGRAPHY'};
}
function aboutImagePreview(file,localUrl=null){
 const preview=$('about-preview'),pos=cropPosition('about'),src=localUrl||(file?`assets/images/${encodeURIComponent(file)}`:null);
 preview.style.backgroundImage=src?`linear-gradient(0deg,rgba(16,16,15,.25),transparent),url("${src}")`:'none';
 preview.style.backgroundPosition=`center, ${pos.x}% ${pos.y}%`;preview.style.backgroundSize='cover, cover';applyCropPreview('about');
}
function renderAboutSettings(){
 const a={...aboutDefaults(),...(siteSettings.about||{})};
 const images=allAvailableImages(); if(a.image&&!images.includes(a.image))images.unshift(a.image);
 $('about-image-select').innerHTML=images.map(file=>`<option value="${esc(file)}">${esc(file)}</option>`).join('')||'<option value="">No project images yet</option>';
 $('about-image-select').value=a.image||''; aboutImagePreview(a.image);
 const map={'about-section-label':'sectionLabel','about-eyebrow':'eyebrow','about-title-line1':'titleLine1','about-title-line2':'titleLine2','about-lead':'lead','about-body':'body','about-caption':'caption','about-signature':'signature','about-signature-sub':'signatureSub'};
 Object.entries(map).forEach(([id,key])=>$(id).value=a[key]||'');
 $('about-save-state').textContent='CURRENT CONTENT';
}
$('about-image-select').addEventListener('change',()=>{pendingAboutFile=null;$('about-image-upload').value='';aboutImagePreview($('about-image-select').value);$('about-save-state').textContent='UNSAVED CHANGES';});
$('about-image-upload').addEventListener('change',e=>{
 pendingAboutFile=e.target.files?.[0]||null;if(!pendingAboutFile)return;
 if(!/^image\/(jpeg|png|webp|avif)$/.test(pendingAboutFile.type)){toast('Định dạng ảnh không hỗ trợ.');pendingAboutFile=null;return;}
 if(pendingAboutFile.size>15*1024*1024){toast('Ảnh lớn hơn 15 MB. Hãy resize ảnh trước khi upload.');pendingAboutFile=null;return;}
 const url=URL.createObjectURL(pendingAboutFile);aboutImagePreview(null,url);
 $('about-upload-status').textContent=`Selected: ${pendingAboutFile.name}`;$('about-save-state').textContent='UNSAVED CHANGES';
});
['about-section-label','about-eyebrow','about-title-line1','about-title-line2','about-lead','about-body','about-caption','about-signature','about-signature-sub'].forEach(id=>$(id).addEventListener('input',()=>$('about-save-state').textContent='UNSAVED CHANGES'));
$('save-about').addEventListener('click',async()=>{
 const button=$('save-about');button.disabled=true;button.textContent='SAVING…';
 try{
  const a={...aboutDefaults(),...(siteSettings.about||{})};
  const map={'about-section-label':'sectionLabel','about-eyebrow':'eyebrow','about-title-line1':'titleLine1','about-title-line2':'titleLine2','about-lead':'lead','about-body':'body','about-caption':'caption','about-signature':'signature','about-signature-sub':'signatureSub'};
  Object.entries(map).forEach(([id,key])=>a[key]=$(id).value.trim());
  let filename=$('about-image-select').value;
  if(pendingAboutFile){$('about-upload-status').textContent='Uploading about portrait…';filename=await uploadPhoto(pendingAboutFile,Math.floor(Math.random()*100000));}
  if(!filename)throw new Error('Hãy chọn hoặc upload ảnh cho phần giới thiệu.');
  a.image=filename;a.imagePosition=cropPosition('about');siteSettings.about=a;await saveSiteSettings();
  pendingAboutFile=null;$('about-image-upload').value='';$('about-upload-status').textContent='';renderAboutSettings();
  monitorPagesPublish('phần giới thiệu photographer');
 }catch(e){console.error(e);toast(`Không cập nhật được phần giới thiệu: ${e.message}`);$('about-save-state').textContent='SAVE FAILED';}
 finally{button.disabled=false;button.textContent='SAVE ABOUT SECTION ↗';}
});

// Drag directly on each crop frame, or fine-tune with the X/Y sliders.
function bindCropEditor(kind){
 const prefix=kind==='hero'?'hero':'about', frame=$(prefix+'-preview');
 const update=(x,y)=>{
  const pos={x:Math.round(clampCrop(x)),y:Math.round(clampCrop(y))};
  if(kind==='hero')siteSettings.heroPosition=pos;else{siteSettings.about={...(siteSettings.about||{}),imagePosition:pos};}
  applyCropPreview(kind);
  $(`${prefix}-save-state`).textContent='UNSAVED CHANGES';
 };
 ['x','y'].forEach(axis=>$(`${prefix}-position-${axis}`).addEventListener('input',e=>{const p=cropPosition(kind);p[axis]=Number(e.target.value);update(p.x,p.y);}));
 $(`${prefix}-position-reset`).addEventListener('click',()=>update(50,kind==='hero'?38:35));
 let drag=null;
 frame.addEventListener('pointerdown',e=>{if(e.button!==0&&e.pointerType==='mouse')return;const p=cropPosition(kind);drag={id:e.pointerId,x:e.clientX,y:e.clientY,start:p};frame.setPointerCapture(e.pointerId);frame.classList.add('is-dragging');e.preventDefault();});
 frame.addEventListener('pointermove',e=>{if(!drag||drag.id!==e.pointerId)return;const r=frame.getBoundingClientRect();const nx=drag.start.x-(e.clientX-drag.x)/Math.max(1,r.width)*100;const ny=drag.start.y-(e.clientY-drag.y)/Math.max(1,r.height)*100;update(nx,ny);});
 const stop=e=>{if(drag&&drag.id===e.pointerId){drag=null;frame.classList.remove('is-dragging');}};
 frame.addEventListener('pointerup',stop);frame.addEventListener('pointercancel',stop);frame.addEventListener('lostpointercapture',()=>{drag=null;frame.classList.remove('is-dragging');});
}
bindCropEditor('hero');bindCropEditor('about');

function toolsDefaults(){
 return {sectionLabel:'04 / TOOLS & PROCESS',kicker:'THE CREATIVE KIT',titleLine1:'Made with',titleLine2:'intention.',rows:[{label:'01 / CAMERA',value:'Canon EOS R50'},{label:'02 / LENSES',value:'RF 35mm · RF 85mm'},{label:'03 / COLOR',value:'Lightroom · Photoshop'},{label:'04 / APPROACH',value:'Light · Character · Emotion'}]};
}
function renderToolsSettings(){
 const t={...toolsDefaults(),...(siteSettings.tools||{})};
 const rows=Array.isArray(t.rows)?t.rows:toolsDefaults().rows;
 const fields={'tools-section-label':t.sectionLabel,'tools-kicker':t.kicker,'tools-title-line1':t.titleLine1,'tools-title-line2':t.titleLine2};
 Object.entries(fields).forEach(([id,value])=>$(id).value=value||'');
 rows.forEach((row,i)=>{$(`tools-row${i+1}-label`).value=row.label||'';$(`tools-row${i+1}-value`).value=row.value||'';});
 $('tools-save-state').textContent='CURRENT CONTENT';
}
['tools-section-label','tools-kicker','tools-title-line1','tools-title-line2',...Array.from({length:4},(_,i)=>[`tools-row${i+1}-label`,`tools-row${i+1}-value`]).flat()].forEach(id=>$(id).addEventListener('input',()=>$('tools-save-state').textContent='UNSAVED CHANGES'));
$('save-tools').addEventListener('click',async()=>{
 const button=$('save-tools');button.disabled=true;button.textContent='SAVING…';
 try{
  const t={...toolsDefaults(),...(siteSettings.tools||{})};
  t.sectionLabel=$('tools-section-label').value.trim();t.kicker=$('tools-kicker').value.trim();
  t.titleLine1=$('tools-title-line1').value.trim();t.titleLine2=$('tools-title-line2').value.trim();
  t.rows=Array.from({length:4},(_,i)=>({label:$(`tools-row${i+1}-label`).value.trim(),value:$(`tools-row${i+1}-value`).value.trim()}));
  siteSettings.tools=t;await saveSiteSettings();renderToolsSettings();
  monitorPagesPublish('Tools & Process');
 }catch(e){console.error(e);toast(`Không cập nhật được Tools & Process: ${e.message}`);$('tools-save-state').textContent='SAVE FAILED';}
 finally{button.disabled=false;button.textContent='SAVE TOOLS & PROCESS ↗';}
});

function portfolioDefaults(){
 return {titleLine1:'Selected',titleLine2:'frames.',description:'A collection of characters, colors and fleeting moments — captured with a cinematic eye.'};
}
function renderPortfolioSettings(){
 const p={...portfolioDefaults(),...(siteSettings.portfolio||{})};
 $('portfolio-title-line1').value=p.titleLine1||'';
 $('portfolio-title-line2').value=p.titleLine2||'';
 $('portfolio-description').value=p.description||'';
 $('portfolio-save-state').textContent='CURRENT CONTENT';
}
['portfolio-title-line1','portfolio-title-line2','portfolio-description'].forEach(id=>$(id).addEventListener('input',()=>$('portfolio-save-state').textContent='UNSAVED CHANGES'));
$('save-portfolio').addEventListener('click',async()=>{
 const button=$('save-portfolio');button.disabled=true;button.textContent='SAVING…';
 try{
  const p={...portfolioDefaults(),...(siteSettings.portfolio||{})};
  p.titleLine1=$('portfolio-title-line1').value.trim();
  p.titleLine2=$('portfolio-title-line2').value.trim();
  p.description=$('portfolio-description').value.trim();
  if(!p.titleLine1||!p.titleLine2||!p.description) throw new Error('Vui lòng nhập đủ hai dòng tiêu đề và mô tả.');
  siteSettings.portfolio=p;await saveSiteSettings();renderPortfolioSettings();
  monitorPagesPublish('Portfolio intro');
 }catch(e){console.error(e);toast(`Không cập nhật được Portfolio intro: ${e.message}`);$('portfolio-save-state').textContent='SAVE FAILED';}
 finally{button.disabled=false;button.textContent='SAVE PORTFOLIO INTRO ↗';}
});

function approachDefaults(){
 return {sectionLabel:'01 / THE APPROACH',kicker:'THREE ELEMENTS',eyebrow:'// THE PHOTOGRAPHER',titleLine1:'More than a frame.',titleLine2:'A world to feel.',description:"I use light, color and composition to translate a character's presence into a visual story. Every photograph is a small world of its own.",cards:[{label:'01 / LIGHT',title:'Shape the light.',description:'Finding the balance between highlights, shadows and atmosphere.',image:'photo-03.webp'},{label:'02 / CHARACTER',title:'Honor the character.',description:'Keeping the details, expression and personality in focus.',image:'photo-02.webp'},{label:'03 / EMOTION',title:'Keep the feeling.',description:'Turning a passing moment into an image worth returning to.',image:'photo-04.webp'}],filmstrip:['photo-01.webp','photo-05.webp','photo-08.webp','photo-11.webp','photo-03.webp']};
}
function renderApproachSettings(){
 const a={...approachDefaults(),...(siteSettings.approach||{})};
 $('approach-section-label').value=a.sectionLabel||'';$('approach-section-kicker').value=a.kicker||'';$('approach-eyebrow').value=a.eyebrow||'';
 $('approach-title-line1').value=a.titleLine1||'';$('approach-title-line2').value=a.titleLine2||'';$('approach-description').value=a.description||'';
 const images=allAvailableImages();
 (a.cards||approachDefaults().cards).forEach((card,i)=>{
  const n=i+1;['label','title','description'].forEach(key=>{const el=$(`approach-card${n}-${key}`);if(el)el.value=card[key]||'';});
  const select=$(`approach-card${n}-image`);if(select){const opts=[...new Set([card.image,...images].filter(Boolean))];select.innerHTML=opts.map(file=>`<option value="${esc(file)}">${esc(file)}</option>`).join('');select.value=card.image||opts[0]||'';}
 });
 const chosen=new Set(a.filmstrip||approachDefaults().filmstrip);const wrap=$('filmstrip-image-choices');
 wrap.innerHTML=images.map(file=>`<label class="filmstrip-choice"><input type="checkbox" value="${esc(file)}" ${chosen.has(file)?'checked':''}><img src="assets/images/${encodeURIComponent(file)}" alt=""><span>${esc(file)}</span></label>`).join('');
 $('approach-save-state').textContent='CURRENT CONTENT';
}
['approach-section-label','approach-section-kicker','approach-eyebrow','approach-title-line1','approach-title-line2','approach-description',...Array.from({length:3},(_,i)=>['label','title','description','image'].map(k=>`approach-card${i+1}-${k}`)).flat()].forEach(id=>$(id)?.addEventListener('input',()=>$('approach-save-state').textContent='UNSAVED CHANGES'));
['approach-card1-image','approach-card2-image','approach-card3-image'].forEach(id=>$(id)?.addEventListener('change',()=>$('approach-save-state').textContent='UNSAVED CHANGES'));
$('filmstrip-image-choices').addEventListener('change',()=>$('approach-save-state').textContent='UNSAVED CHANGES');
$('save-approach').addEventListener('click',async()=>{
 const button=$('save-approach');button.disabled=true;button.textContent='SAVING…';
 try{
  const a={...approachDefaults(),...(siteSettings.approach||{})};a.sectionLabel=$('approach-section-label').value.trim();a.kicker=$('approach-section-kicker').value.trim();a.eyebrow=$('approach-eyebrow').value.trim();a.titleLine1=$('approach-title-line1').value.trim();a.titleLine2=$('approach-title-line2').value.trim();a.description=$('approach-description').value.trim();
  a.cards=Array.from({length:3},(_,i)=>({label:$(`approach-card${i+1}-label`).value.trim(),title:$(`approach-card${i+1}-title`).value.trim(),description:$(`approach-card${i+1}-description`).value.trim(),image:$(`approach-card${i+1}-image`).value}));
  a.filmstrip=[...$('filmstrip-image-choices').querySelectorAll('input:checked')].map(el=>el.value);
  if(!a.titleLine1||!a.titleLine2||!a.description||a.cards.some(c=>!c.label||!c.title||!c.description||!c.image))throw new Error('Vui lòng điền đủ nội dung và chọn ảnh cho cả 3 thẻ.');
  if(a.filmstrip.length<2)throw new Error('Hãy chọn ít nhất 2 ảnh cho slideshow ngang.');
  siteSettings.approach=a;await saveSiteSettings();renderApproachSettings();monitorPagesPublish('Approach và slideshow');
 }catch(e){console.error(e);toast(`Không cập nhật được Approach: ${e.message}`);$('approach-save-state').textContent='SAVE FAILED';}
 finally{button.disabled=false;button.textContent='SAVE APPROACH & SLIDESHOW ↗';}
});

function contactDefaults(){
 return {heading:'MORE WAYS TO CONNECT',tiktok:'https://www.tiktok.com/@ragunaofficalchannel',facebook:'https://www.facebook.com/cuong.lam.473846/',website:'https://cuonglam0105.github.io/'};
}
function renderContactSettings(){
 const c={...contactDefaults(),...(siteSettings.contact||{})};
 $('contact-heading').value=c.heading||'';
 $('contact-tiktok').value=c.tiktok||'';
 $('contact-facebook').value=c.facebook||'';
 $('contact-website').value=c.website||'';
 $('contact-save-state').textContent='CURRENT LINKS';
}
['contact-heading','contact-tiktok','contact-facebook','contact-website'].forEach(id=>$(id).addEventListener('input',()=>$('contact-save-state').textContent='UNSAVED CHANGES'));
$('save-contact').addEventListener('click',async()=>{
 const button=$('save-contact');button.disabled=true;button.textContent='SAVING…';
 try{
  const c={...contactDefaults(),...(siteSettings.contact||{})};
  c.heading=$('contact-heading').value.trim();
  c.tiktok=$('contact-tiktok').value.trim();
  c.facebook=$('contact-facebook').value.trim();
  c.website=$('contact-website').value.trim();
  for(const key of ['tiktok','facebook','website']){
   if(c[key] && !/^https:\/\//i.test(c[key])) throw new Error(`${key} phải bắt đầu bằng https://`);
  }
  siteSettings.contact=c;await saveSiteSettings();renderContactSettings();
  monitorPagesPublish('các liên kết liên hệ');
 }catch(e){console.error(e);toast(`Không cập nhật được liên hệ: ${e.message}`);$('contact-save-state').textContent='SAVE FAILED';}
 finally{button.disabled=false;button.textContent='SAVE CONTACT LINKS ↗';}
});

function slugify(s){return s.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'');}
function esc(s=''){return String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));}
function renderList(){
 $('project-list').innerHTML=projects.map(p=>`<button class="project-item ${p.slug===selectedSlug?'active':''}" data-slug="${esc(p.slug)}"><img src="assets/images/${encodeURIComponent(p.cover)}" onerror="this.style.visibility='hidden'" alt=""><span><b>${esc(p.title)}</b><small>${p.images.length} PHOTOS · ${esc(p.slug)}</small></span></button>`).join('');
 $('project-list').querySelectorAll('[data-slug]').forEach(b=>b.addEventListener('click',()=>selectProject(b.dataset.slug)));
}
function selectProject(slug){
 selectedSlug=slug; const p=projects.find(x=>x.slug===slug); if(!p)return;
 $('empty-state').hidden=true; $('project-form').hidden=false; $('editor-heading').textContent=p.title;
 $('title').value=p.title; $('slug').value=p.slug; $('subtitle').value=p.subtitle||''; $('category').value=p.category||''; $('story').value=p.story||''; ['concept','location','camera','lens','lighting','editing'].forEach(k=>{if($(k))$(k).value=p[k]||'';});
 pendingFiles=[]; $('photo-files').value=''; $('upload-queue').textContent=''; renderCompareSelectors(p,true); renderPhotos(); renderList(); if($('image-library-panel')&&!$('image-library-panel').hidden&&imageLibraryFiles.length)renderImageLibrary(); $('save-state').textContent='LOADED';
}
function renderCompareSelectors(project,reset=false){
 const before=$('compare-before'),after=$('compare-after');if(!before||!after)return;
 const options=['<option value="">DISABLED</option>',...(project.images||[]).map(file=>`<option value="${esc(file)}">${esc(file)}</option>`)];
 const beforeValue=reset?(project.compareBefore||''):(before.value||project.compareBefore||''),afterValue=reset?(project.compareAfter||''):(after.value||project.compareAfter||'');
 before.innerHTML=options.join('');after.innerHTML=options.join('');
 before.value=beforeValue;after.value=afterValue;
}
function moveProjectPhoto(from,to){
 const p=projects.find(x=>x.slug===selectedSlug);if(!p||from===to||from<0||to<0||from>=p.images.length||to>=p.images.length)return;
 const [photo]=p.images.splice(from,1);p.images.splice(to,0,photo);renderPhotos();dirty();
}
function renderPhotos(){
 const p=projects.find(x=>x.slug===selectedSlug); if(!p)return;
 renderCompareSelectors(p);
 $('photo-count').textContent=`(${p.images.length})`;
 $('photo-grid').innerHTML=p.images.map((file,i)=>`<div class="photo-card ${p.cover===file?'is-cover':''}" draggable="true" data-photo-index="${i}" aria-label="${esc(file)}, vị trí ${i+1}"><span class="photo-order">${String(i+1).padStart(2,'0')}</span><button type="button" class="drag-handle" aria-label="Kéo để sắp xếp ${esc(file)}" title="Kéo để đổi vị trí">⠿</button><img src="${localPreviewUrls[file]||`assets/images/${encodeURIComponent(file)}`}" loading="lazy" decoding="async" alt="" onerror="this.classList.add('image-load-error')"><span class="cover-badge" ${p.cover===file?'':'hidden'}>COVER</span><div class="photo-controls"><span class="filename" title="${esc(file)}">${esc(file)}</span><div class="photo-reorder"><button type="button" data-move-up="${i}" ${i===0?'disabled':''} aria-label="Move ${esc(file)} earlier">↑</button><button type="button" data-move-down="${i}" ${i===p.images.length-1?'disabled':''} aria-label="Move ${esc(file)} later">↓</button><span>DRAG TO REORDER</span></div><label class="cover-choice"><input type="radio" name="cover" value="${esc(file)}" ${p.cover===file?'checked':''}> Homepage cover</label><button type="button" class="remove-photo" data-remove="${esc(file)}">REMOVE FROM PROJECT ×</button></div></div>`).join('');
 const grid=$('photo-grid');let draggedIndex=null;
 grid.querySelectorAll('.photo-card').forEach(card=>{
  card.addEventListener('dragstart',e=>{draggedIndex=Number(card.dataset.photoIndex);card.classList.add('is-dragging');e.dataTransfer.effectAllowed='move';e.dataTransfer.setData('text/plain',String(draggedIndex));});
  card.addEventListener('dragend',()=>{draggedIndex=null;grid.querySelectorAll('.photo-card').forEach(c=>c.classList.remove('is-dragging','drop-before','drop-after'));});
  card.addEventListener('dragover',e=>{e.preventDefault();if(draggedIndex===null)return;const rect=card.getBoundingClientRect();const after=e.clientX>rect.left+rect.width/2;card.classList.toggle('drop-after',after);card.classList.toggle('drop-before',!after);e.dataTransfer.dropEffect='move';});
  card.addEventListener('dragleave',()=>card.classList.remove('drop-before','drop-after'));
  card.addEventListener('drop',e=>{e.preventDefault();const from=draggedIndex;if(from===null)return;const rect=card.getBoundingClientRect();let to=Number(card.dataset.photoIndex);if(e.clientX>rect.left+rect.width/2)to+=1;if(from<to)to-=1;to=Math.max(0,Math.min(p.images.length-1,to));moveProjectPhoto(from,to);});
 });
 grid.querySelectorAll('[data-move-up]').forEach(b=>b.addEventListener('click',()=>moveProjectPhoto(Number(b.dataset.moveUp),Number(b.dataset.moveUp)-1)));
 grid.querySelectorAll('[data-move-down]').forEach(b=>b.addEventListener('click',()=>moveProjectPhoto(Number(b.dataset.moveDown),Number(b.dataset.moveDown)+1)));
 grid.querySelectorAll('input[name=cover]').forEach(r=>r.addEventListener('change',()=>{p.cover=r.value;renderPhotos();dirty();}));
 grid.querySelectorAll('[data-remove]').forEach(b=>b.addEventListener('click',()=>{if(!confirm('Gỡ ảnh này khỏi project? File ảnh vẫn được giữ trong repository.'))return;p.images=p.images.filter(x=>x!==b.dataset.remove);if(p.cover===b.dataset.remove)p.cover=p.images[0]||'';renderPhotos();dirty();}));
}
function dirty(){$('save-state').textContent='UNSAVED CHANGES';}
['title','slug','subtitle','category','story','concept','location','camera','lens','lighting','editing','compare-before','compare-after'].forEach(id=>$(id)?.addEventListener('input',dirty));
['compare-before','compare-after'].forEach(id=>$(id)?.addEventListener('change',dirty));
$('photo-files').addEventListener('change',e=>{pendingFiles=[...e.target.files];$('upload-queue').textContent=pendingFiles.length?`${pendingFiles.length} file(s) selected — ${pendingFiles.map(f=>f.name).join(', ')}`:'';});
function validateImageFile(file){
 const allowed=['image/jpeg','image/png','image/webp','image/avif','image/gif'];
 if(!allowed.includes(file.type)) throw new Error(`Định dạng không hỗ trợ: ${file.name}`);
 // Keep the original bytes untouched. GitHub's Contents API and browser previews
 // work with PNG/JPEG/WebP/AVIF/GIF; no canvas conversion or lossy recompression.
 if(file.size>50*1024*1024) throw new Error(`${file.name} vượt quá giới hạn 50 MB cho một lần upload qua GitHub API.`);
}
function readOriginalAsBase64(file){
 return new Promise((resolve,reject)=>{
  const reader=new FileReader();
  reader.onload=()=>resolve(String(reader.result).split(',')[1]);
  reader.onerror=()=>reject(new Error(`Không đọc được file ${file.name}.`));
  reader.readAsDataURL(file); // byte-for-byte original file; deliberately no image processing
 });
}
const wait=ms=>new Promise(resolve=>setTimeout(resolve,ms));
async function uploadPhoto(file, index, onStatus=()=>{}){
 validateImageFile(file);
 // Decode once before upload to catch corrupt files while preserving the original file.
 let bitmap;
 try{bitmap=await createImageBitmap(file);if(!bitmap.width||!bitmap.height)throw new Error('Ảnh không có kích thước hợp lệ.');bitmap.close();}
 catch(e){throw new Error(`${file.name} không phải ảnh hợp lệ hoặc trình duyệt không đọc được: ${e.message}`);}
 const ext=(file.name.split('.').pop()||'jpg').toLowerCase().replace(/[^a-z0-9]/g,'');
 const safeBase=slugify(file.name.replace(/\.[^.]+$/,''))||'photo';
 const filename=`${Date.now()}-${index+1}-${crypto.randomUUID().slice(0,8)}-${safeBase}.${ext}`;
 const base64=await readOriginalAsBase64(file);
 let lastError;
 for(let attempt=1;attempt<=3;attempt++){
  try{
   onStatus(attempt===1?'Uploading original file…':`Retry ${attempt-1}/2…`);
   const result=await putFile(`assets/images/${filename}`,base64,`Add original ${filename} to portfolio`,undefined,true);
   if(result?.content?.size!==undefined&&result.content.size!==file.size) throw new Error(`Kiểm tra dung lượng không khớp (${result.content.size}/${file.size} bytes).`);
   return filename;
  }catch(e){lastError=e;if(attempt<3)await wait(900*attempt);}
 }
 throw new Error(`Upload thất bại: ${lastError?.message||'Unknown error'}`);
}
async function saveProject(){
 const p=projects.find(x=>x.slug===selectedSlug); if(!p)return;
 const newTitle=$('title').value.trim(), newSlug=slugify($('slug').value.trim());
 if(!newTitle||!newSlug){toast('Project title và slug không được để trống.');return;}
 if(projects.some(x=>x.slug===newSlug&&x.slug!==p.slug)){toast('Slug này đã được project khác sử dụng.');return;}
 const oldSlug=p.slug; const button=$('save-project');button.disabled=true;button.textContent='SAVING…';
 try{
  p.title=newTitle;p.slug=newSlug;p.subtitle=$('subtitle').value.trim();p.category=$('category').value.trim();p.story=$('story').value.trim();['concept','location','camera','lens','lighting','editing'].forEach(k=>{p[k]=$(k)?.value.trim()||'';});p.compareBefore=$('compare-before')?.value||'';p.compareAfter=$('compare-after')?.value||'';
  if(pendingFiles.length){
   const queue=[...pendingFiles];let completed=0;const failures=[];
   $('upload-queue').innerHTML=`<div class="upload-summary">Uploading ${queue.length} original photo(s) — no compression or format conversion.</div><div class="upload-progress"><span id="upload-progress-fill"></span></div><div class="upload-items" id="upload-items"></div>`;
   const items=$('upload-items');
   queue.forEach((f,i)=>{const row=document.createElement('div');row.className='upload-item';row.innerHTML=`<span class="upload-state">QUEUED</span><span class="upload-name" title="${esc(f.name)}">${esc(f.name)}</span><span class="upload-size">${(f.size/1024/1024).toFixed(2)} MB</span>`;items.appendChild(row);});
   for(let i=0;i<queue.length;i++){
    const f=queue[i],row=items.children[i],state=row.querySelector('.upload-state');
    try{
     state.textContent='CHECKING';row.classList.add('is-uploading');
     const filename=await uploadPhoto(f,i,status=>{state.textContent=status.toUpperCase();});
     // Show the just-uploaded original locally right away; GitHub Pages/CDN may take a moment to publish it.
     localPreviewUrls[filename]=URL.createObjectURL(f);
     p.images.push(filename);if(!p.cover)p.cover=filename;
     pendingFiles=pendingFiles.filter(file=>file!==f);completed++;row.classList.remove('is-uploading');row.classList.add('is-done');state.textContent='UPLOADED';
     renderPhotos();
    }catch(err){row.classList.remove('is-uploading');row.classList.add('is-error');state.textContent='FAILED';row.title=err.message;failures.push(`${f.name}: ${err.message}`);}
    $('upload-progress-fill').style.width=`${Math.round((i+1)/queue.length*100)}%`;
    $('upload-queue').querySelector('.upload-summary').textContent=`${completed}/${queue.length} uploaded · ${queue.length-completed} remaining or failed · originals preserved`;
   }
   $('photo-files').value='';
   if(failures.length) throw new Error(`${completed} ảnh đã upload thành công; ${failures.length} ảnh lỗi và vẫn nằm trong hàng chờ để anh thử lại. ${failures.slice(0,2).join(' | ')}`);
   pendingFiles=[];
  }
  if(!p.images.includes(p.cover))p.cover=p.images[0]||'';
  if(oldSlug!==newSlug){
    const template=await getFile('work/_template/index.html');
    await putFile(`work/${newSlug}/index.html`,template.text,`Create project page: ${newTitle}`);
    // Keep old URL working as a redirect to the renamed project.
    const redirect=`<!doctype html><html><head><meta charset="utf-8"><meta http-equiv="refresh" content="0;url=../${newSlug}/"><link rel="canonical" href="../${newSlug}/"></head><body><a href="../${newSlug}/">Project moved</a></body></html>`;
    const old=await api(repoPath(`work/${oldSlug}/index.html`)).catch(()=>null);
    if(old) await putFile(`work/${oldSlug}/index.html`,redirect,`Redirect renamed project: ${oldSlug}`,old.sha);
  }
  await saveCatalog(`Update project: ${newTitle}`);
  selectedSlug=newSlug;renderList();selectProject(newSlug);monitorPagesPublish(`project ${newTitle}`);
 }catch(e){console.error(e);toast(`Không lưu được: ${e.message}`);$('save-state').textContent='SAVE FAILED';}
 finally{button.disabled=false;button.textContent='SAVE PROJECT CHANGES ↗';}
}
$('project-form').addEventListener('submit',e=>{e.preventDefault();saveProject();});
$('new-project').addEventListener('click',async()=>{
 const title=prompt('Tên project mới:');if(!title)return;
 const slug=slugify(title);if(!slug){toast('Tên project chưa hợp lệ.');return;}if(projects.some(p=>p.slug===slug)){toast('Project slug đã tồn tại.');return;}
 const p={slug,number:String(projects.length+1).padStart(2,'0'),title,subtitle:'NEW COLLECTION',category:'COSPLAY PHOTOGRAPHY',story:'',cover:'',images:[]};
 projects.push(p);selectedSlug=slug;
 try{const template=await getFile('work/_template/index.html');await putFile(`work/${slug}/index.html`,template.text,`Create project page: ${title}`);await saveCatalog(`Create project: ${title}`);renderList();selectProject(slug);monitorPagesPublish(`project ${title}`);}
 catch(e){projects=projects.filter(x=>x.slug!==slug);selectedSlug=null;renderList();toast(`Không tạo được project: ${e.message}`);}
});
$('delete-project').addEventListener('click',async()=>{
 const p=projects.find(x=>x.slug===selectedSlug);if(!p)return;
 if(!confirm(`Xóa project "${p.title}" khỏi portfolio? File ảnh sẽ không bị xóa.`))return;
 const oldSlug=p.slug;projects=projects.filter(x=>x.slug!==oldSlug);
 try{await saveCatalog(`Remove project: ${p.title}`);selectedSlug=null;$('project-form').hidden=true;$('empty-state').hidden=false;$('editor-heading').textContent='Choose a project';renderList();monitorPagesPublish(`project ${p.title} khỏi portfolio`);}
 catch(e){toast(`Không xóa được: ${e.message}`);}
});

// V20 — Image Library: scan repository assets and reuse originals without re-uploading.
let imageLibraryFiles=[];
async function loadImageLibrary(force=false){
 const status=$('library-status'), grid=$('library-grid');
 if(!grid)return;
 status.textContent='Đang quét assets/images trong repository…';
 $('refresh-library').disabled=true;
 try{
  if(force||!imageLibraryFiles.length){
   const listing=await api(`/contents/assets/images?ref=${encodeURIComponent(branch)}`);
   imageLibraryFiles=(Array.isArray(listing)?listing:[]).filter(item=>item.type==='file'&&/\.(png|jpe?g|webp|avif|gif)$/i.test(item.name)).map(item=>item.name).sort((a,b)=>a.localeCompare(b));
  }
  renderImageLibrary();
  $('library-count').textContent=`${imageLibraryFiles.length} ORIGINAL FILES`;
  status.textContent=`Đã tìm thấy ${imageLibraryFiles.length} ảnh trong repository. Ảnh được sử dụng trực tiếp, không upload lại.`;
 }catch(error){status.textContent=`Không tải được Image Library: ${error.message}`;toast(`Image Library: ${error.message}`,8000,'error');}
 finally{$('refresh-library').disabled=false;}
}
function renderImageLibrary(){
 const query=($('library-search')?.value||'').trim().toLowerCase();
 const files=imageLibraryFiles.filter(file=>file.toLowerCase().includes(query));
 const grid=$('library-grid');
 if(!files.length){grid.innerHTML='<div class="library-empty">Không tìm thấy ảnh phù hợp.</div>';return;}
 const active=projects.find(p=>p.slug===selectedSlug);
 grid.innerHTML=files.map(file=>{
  const used=!!active?.images?.includes(file);
  return `<article class="library-card"><img loading="lazy" decoding="async" src="assets/images/${encodeURIComponent(file)}" alt="" onerror="this.style.opacity='.2'"><span class="library-name">${esc(file)}</span><button type="button" class="btn ${used?'':'primary'}" data-library-add="${esc(file)}" ${!active||used?'disabled':''}>${used?'ALREADY IN PROJECT':active?'ADD TO PROJECT +':'SELECT A PROJECT'}</button></article>`;
 }).join('');
 grid.querySelectorAll('[data-library-add]').forEach(button=>button.addEventListener('click',()=>{
  const p=projects.find(item=>item.slug===selectedSlug);if(!p){toast('Hãy chọn project trước.');return;}
  const file=button.dataset.libraryAdd;if(p.images.includes(file))return;
  p.images.push(file);if(!p.cover)p.cover=file;
  renderPhotos();renderImageLibrary();dirty();toast(`Đã thêm ${file} vào collection. Nhấn Save Project Changes để xuất bản.`);
 }));
}
$('open-library')?.addEventListener('click',()=>{
 const panel=$('image-library-panel');panel.hidden=!panel.hidden;
 if(!panel.hidden){panel.scrollIntoView({behavior:'smooth',block:'start'});if(!imageLibraryFiles.length)loadImageLibrary();}
});
$('refresh-library')?.addEventListener('click',()=>loadImageLibrary(true));
$('library-search')?.addEventListener('input',renderImageLibrary);

// V20 — Draft preview. Drafts are stored only in this browser tab's sessionStorage.
function buildDraftSnapshot(){
 const settings=JSON.parse(JSON.stringify(siteSettings||{}));
 const read=(id)=>$(id)?.value?.trim()??'';
 settings.heroImage=read('hero-image-select')||settings.heroImage;
 settings.about={...(settings.about||{}),sectionLabel:read('about-section-label'),eyebrow:read('about-eyebrow'),titleLine1:read('about-title-line1'),titleLine2:read('about-title-line2'),lead:read('about-lead'),body:read('about-body'),caption:read('about-caption'),signature:read('about-signature'),signatureSub:read('about-signature-sub'),image:read('about-image-select')||settings.about?.image};
 settings.tools={...(settings.tools||{}),sectionLabel:read('tools-section-label'),kicker:read('tools-kicker'),titleLine1:read('tools-title-line1'),titleLine2:read('tools-title-line2'),rows:Array.from({length:4},(_,i)=>({label:read(`tools-row${i+1}-label`),value:read(`tools-row${i+1}-value`)}))};
 settings.portfolio={...(settings.portfolio||{}),titleLine1:read('portfolio-title-line1'),titleLine2:read('portfolio-title-line2'),description:read('portfolio-description')};
 settings.contact={...(settings.contact||{}),heading:read('contact-heading'),tiktok:read('contact-tiktok'),facebook:read('contact-facebook'),website:read('contact-website')};
 const oldApproach=settings.approach||{};
 settings.approach={...oldApproach,sectionLabel:read('approach-section-label'),kicker:read('approach-section-kicker'),eyebrow:read('approach-eyebrow'),titleLine1:read('approach-title-line1'),titleLine2:read('approach-title-line2'),description:read('approach-description'),cards:Array.from({length:3},(_,i)=>({label:read(`approach-card${i+1}-label`),title:read(`approach-card${i+1}-title`),description:read(`approach-card${i+1}-description`),image:$(`approach-card${i+1}-image`)?.value||oldApproach.cards?.[i]?.image||''})),filmstrip:[...($('filmstrip-image-choices')?.querySelectorAll('input:checked')||[])].map(el=>el.value)};
 const draftProjects=JSON.parse(JSON.stringify(projects));
 const p=draftProjects.find(item=>item.slug===selectedSlug);
 if(p){p.title=read('title')||p.title;p.subtitle=read('subtitle');p.category=read('category');p.story=read('story');['concept','location','camera','lens','lighting','editing'].forEach(key=>p[key]=read(key));p.compareBefore=read('compare-before');p.compareAfter=read('compare-after');}
 return {siteSettings:settings,projects:draftProjects,createdAt:new Date().toISOString()};
}
function openDraftPreview(projectMode=false){
 const snapshot=buildDraftSnapshot();
 sessionStorage.setItem('raguna-draft-preview',JSON.stringify(snapshot));
 if(projectMode&&selectedSlug){window.open(`work/${encodeURIComponent(selectedSlug)}/?draftPreview=1`,'_blank');}
 else window.open('./?draftPreview=1#work','_blank');
 if(pendingFiles.length)toast('Lưu ý: ảnh mới đang nằm trong hàng chờ upload sẽ chưa xuất hiện trong Preview. Hãy upload và lưu project trước để xem các ảnh đó.',9000,'info');
}
$('preview-home')?.addEventListener('click',()=>openDraftPreview(false));
$('preview-project')?.addEventListener('click',()=>{
 if(!selectedSlug){toast('Hãy chọn một project trước.');return;}
 openDraftPreview(true);
});

$('disconnect').addEventListener('click',()=>{sessionStorage.removeItem('raguna-gh-token');sessionStorage.removeItem('raguna-gh-owner');sessionStorage.removeItem('raguna-gh-repo');location.reload();});
$('connect').addEventListener('click',async()=>{
 owner=$('owner').value.trim();repo=$('repo').value.trim();token=$('token').value.trim();
 if(!owner||!repo||!token){toast('Điền đủ username, repository và token.');return;}
 $('connect').disabled=true;$('connect').textContent='CONNECTING…';
 try{const r=await api(`/repos/${owner}/${repo}`);branch=r.default_branch||'main';await loadProjects();await loadSiteSettings();sessionStorage.setItem('raguna-gh-token',token);sessionStorage.setItem('raguna-gh-owner',owner);sessionStorage.setItem('raguna-gh-repo',repo);$('auth-panel').hidden=true;$('manager').hidden=false;$('connection-status').textContent=`CONNECTED · ${owner}/${repo} · ${branch}`;renderList();if(projects[0])selectProject(projects[0].slug);toast(`Đã kết nối ${projects.length} project.`);}
 catch(e){toast(`Kết nối thất bại: ${e.message}`);}
 finally{$('connect').disabled=false;$('connect').textContent='CONNECT REPOSITORY ↗';}
});
(async()=>{
 const saved=sessionStorage.getItem('raguna-gh-token');if(!saved)return;
 token=saved;owner=sessionStorage.getItem('raguna-gh-owner')||'cuonglam0105';repo=sessionStorage.getItem('raguna-gh-repo')||'cuonglam0105.github.io';$('owner').value=owner;$('repo').value=repo;$('token').value=token;
 try{const r=await api(`/repos/${owner}/${repo}`);branch=r.default_branch||'main';await loadProjects();await loadSiteSettings();$('auth-panel').hidden=true;$('manager').hidden=false;$('connection-status').textContent=`CONNECTED · ${owner}/${repo} · ${branch}`;renderList();if(projects[0])selectProject(projects[0].slug);}
 catch(e){sessionStorage.clear();toast('Phiên kết nối hết hạn hoặc token không hợp lệ. Hãy kết nối lại.');}
})();
})();