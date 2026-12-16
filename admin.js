(() => {
const $ = id => document.getElementById(id);
const API = 'https://api.github.com';
let owner='', repo='', token='', branch='main', projects=[], selectedSlug=null, pendingFiles=[], localPreviewUrls={}, siteSettings={heroImage:'photo-03.webp',about:{image:'photo-06.webp',sectionLabel:'03 / WHO AM I',eyebrow:'// A PERSONAL POINT OF VIEW',titleLine1:'Seeing the',titleLine2:'unseen.',lead:"I'm Raguna — an independent photographer drawn to characters, atmosphere and expressive light.",body:'My work lives somewhere between cinematic portraiture and fantasy. I enjoy building a mood through color grading while keeping the person and the original moment at the heart of every frame.',caption:'BEHIND THE LENS / VIETNAM',signature:'RAGUNA',signatureSub:'PHOTOGRAPHY'},contact:{heading:'MORE WAYS TO CONNECT',tiktok:'https://www.tiktok.com/@ragunaofficalchannel',facebook:'https://www.facebook.com/cuong.lam.473846/',website:'https://cuonglam0105.github.io/'},portfolio:{titleLine1:'Selected',titleLine2:'frames.',description:'A collection of characters, colors and fleeting moments — captured with a cinematic eye.'},approach:{sectionLabel:'01 / THE APPROACH',kicker:'THREE ELEMENTS',eyebrow:'// THE PHOTOGRAPHER',titleLine1:'More than a frame.',titleLine2:'A world to feel.',description:"I use light, color and composition to translate a character's presence into a visual story. Every photograph is a small world of its own.",cards:[{label:'01 / LIGHT',title:'Shape the light.',description:'Finding the balance between highlights, shadows and atmosphere.',image:'photo-03.webp'},{label:'02 / CHARACTER',title:'Honor the character.',description:'Keeping the details, expression and personality in focus.',image:'photo-02.webp'},{label:'03 / EMOTION',title:'Keep the feeling.',description:'Turning a passing moment into an image worth returning to.',image:'photo-04.webp'}],filmstrip:['photo-01.webp','photo-05.webp','photo-08.webp','photo-11.webp','photo-03.webp']},seo:{title:'RAGUNA Photography — Cinematic Cosplay Portraits',description:'RAGUNA Photography — cinematic cosplay portraits, character studies and visual storytelling by Raguna.',url:'https://cuonglam0105.github.io/',author:'Raguna',keywords:'cosplay photography, cinematic portrait, cosplay portrait, Raguna Photography',image:'',verification:'',indexing:true},analytics:{enabled:false,measurementId:'',trackProject:true,trackLightbox:true,trackContact:true},inquiry:{enabled:false,endpoint:'',heading:'Tell me about your project.',description:'Share a few details about the character, concept or event. I will get back to you to discuss the next steps.',availability:'OPEN FOR SELECTED PROJECTS',responseTime:'Usually replies within 2–3 days'},tools:{sectionLabel:'04 / TOOLS & PROCESS',kicker:'THE CREATIVE KIT',titleLine1:'Made with',titleLine2:'intention.',rows:[{label:'01 / CAMERA',value:'Canon EOS R50'},{label:'02 / LENSES',value:'RF 35mm · RF 85mm'},{label:'03 / COLOR',value:'Lightroom · Photoshop'},{label:'04 / APPROACH',value:'Light · Character · Emotion'}]}}, pendingHeroFile=null, pendingAboutFile=null;
const headers = () => ({'Authorization':`Bearer ${token}`,'Accept':'application/vnd.github+json','X-GitHub-Api-Version':'2022-11-28'});
const toast = msg => { const el=$('toast'); el.textContent=msg; el.classList.add('show'); clearTimeout(toast.t); toast.t=setTimeout(()=>el.classList.remove('show'),4200); };
const api = async (path, options={}) => {
  const r=await fetch(`${API}${path}`,{cache:"no-store",...options,headers:{...headers(),...(options.headers||{})}});
  const data=await r.json().catch(()=>({}));
  if(!r.ok) throw Object.assign(new Error(data.message || `GitHub API error ${r.status}`),{status:r.status});
  return data;
};
const b64utf8 = str => btoa(unescape(encodeURIComponent(str)));
const decodeB64 = str => decodeURIComponent(escape(atob(str.replace(/\n/g,''))));
const repoPath = path => `/repos/${owner}/${repo}/contents/${path.split('/').map(encodeURIComponent).join('/')}`;
async function getFile(path){
  const d=await api(`${repoPath(path)}?ref=${encodeURIComponent(branch)}&ts=${Date.now()}`);
  return {text:decodeB64(d.content),sha:d.sha};
}
let tail = Promise.resolve(), pendingWrites = 0, runningForms = 0;
const versions = new Map(), queued = new Map();
const revisions = new WeakMap();
const panelOf = el => el.closest('.panel');
const revision = panel => revisions.get(panel) || 0;
const sync = document.createElement('div');
sync.setAttribute('role','status');
sync.style.cssText = 'position:fixed;bottom:18px;left:18px;background:#24231f;color:#fff;padding:12px 16px;z-index:9999;font:13px sans-serif;pointer-events:none';
document.body.append(sync);
function progress(){
  sync.hidden = !pendingWrites && !runningForms;
  sync.textContent = pendingWrites > 1 ? 'Đang lưu · '+(pendingWrites-1)+' bản chờ' : 'Đang đồng bộ GitHub…';
  $('disconnect').disabled = !sync.hidden;
}
progress();
for(const type of ['input','change']) document.addEventListener(type, e=>{
  const panel=panelOf(e.target);
  if(panel) revisions.set(panel,revision(panel)+1);
},true);
window.addEventListener('beforeunload', e=>{
  if(pendingWrites || runningForms || orderDraft){e.preventDefault();e.returnValue='';}
});

// Only one branch mutation at a time. A failed request must not stall later saves.
function enqueue(write){
  pendingWrites++;
  progress();
  const result=tail.then(write).finally(()=>{pendingWrites--;progress();});
  tail=result.catch(()=>{});
  return result;
}
function putFile(...args){return enqueue(()=>writeFile(...args));}

const snapshots = new Map();
function readDocument(text){
  return JSON.parse(text.slice(text.indexOf('=')+1).trim().replace(/;$/, ''));
}
function remember(path,file){
  versions.set(path,file.sha);
  snapshots.set(path,{local:file.text,remote:file.text});
}
const same=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
function mergeFields(base,local,remote,key){
  if(same(base,local)) return remote;
  if(same(base,remote) || same(local,remote)) return local;
  if([base,local,remote].every(x=>x && typeof x==='object' && !Array.isArray(x))){
    const merged={...remote};
    for(const field of new Set([...Object.keys(base),...Object.keys(local)])){
      const value=mergeFields(base[field],local[field],remote[field],key+'.'+field);
      if(value===undefined) delete merged[field];
      else merged[field]=value;
    }
    return merged;
  }
  throw new Error('Hai phiên cùng sửa '+key+'. Đã giữ nội dung trong biểu mẫu, chưa ghi đè GitHub.');
}
function mergeDocument(path,baseText,localText,remoteText){
  if(baseText===remoteText) return localText;
  const [base,local,remote]=[baseText,localText,remoteText].map(readDocument);
  let result;
  if(path==='projects.js'){
    const index=list=>Object.fromEntries(list.map(p=>[p.slug,p]));
    const merged=mergeFields(index(base),index(local),index(remote),'project');
    const shared=base.map(p=>p.slug).filter(slug=>local.some(p=>p.slug===slug) && remote.some(p=>p.slug===slug));
    const sequence=list=>list.map(p=>p.slug).filter(slug=>shared.includes(slug));
    const mine=sequence(local), theirs=sequence(remote);
    if(!same(shared,mine) && !same(shared,theirs) && !same(mine,theirs))
      throw new Error('Hai phiên cùng đổi thứ tự. Kiểm tra danh sách mới trước khi lưu.');
    const source=same(shared,mine)?[...remote,...local]:[...local,...remote];
    const order=new Set(source.map(p=>p.slug));
    result=[...order].map(slug=>merged[slug]).filter(Boolean);
    if(result.filter(p=>p.featured).length>1) throw new Error('Hai phiên chọn hai project nổi bật khác nhau.');
  }else result=mergeFields(base,local,remote,'settings');
  return localText.slice(0,localText.indexOf('=')+2)+JSON.stringify(result,null,2)+';\n';
}

// Retain the local baseline separately. Queued snapshots may not yet contain
// other tabs' changes, even after a successful merge.
async function commitSnapshot(path,job){
  const previous=snapshots.get(path);
  let remote=previous?.remote, sha=versions.get(path);
  for(let attempt=0;attempt<5;attempt++){
    const text=previous ? mergeDocument(path,previous.local,job.content,remote) : job.content;
    try{
      if(text!==remote){
        const result=await writeFile(path,text,job.message,sha);
        sha=result.content.sha;
      }
      versions.set(path,sha);
      snapshots.set(path,{local:job.content,remote:text});
      return;
    }catch(error){
      if(error.status!==409 && !/does not match|sha/i.test(error.message)) throw error;
      if(!previous) throw new Error('Tệp vừa được tạo ở phiên khác. Hãy kiểm tra bản mới trước khi lưu.');
      await new Promise(resolve=>setTimeout(resolve,250*(attempt+1)));
      const fresh=await getFile(path);
      remote=fresh.text;
      sha=fresh.sha;
    }
  }
  throw new Error('GitHub chưa đồng bộ xong. Nội dung vẫn còn trong biểu mẫu, hãy bấm Save lại.');
}

// Each snapshot includes the entire document. Replace only a waiting snapshot,
// never the one GitHub is processing. Chain the returned SHA across writes.
function saveDocument(path,content,message){
  const waiting=queued.get(path);
  if(waiting){
    waiting.content=content;
    waiting.message=message;
    return waiting.promise;
  }
  const job={content,message};
  queued.set(path,job);
  job.promise=enqueue(async()=>{
    queued.delete(path);
    return commitSnapshot(path,job);
  });
  return job.promise;
}

// Uploads and multi-file operations keep their own UI until finished.
// An additional click schedules one follow-up using the latest form values.
const busyForms=new Map();
async function runForm(button,action,exclusive=false){
  const active=busyForms.get(button);
  if(active?.exclusive){
    active.again=true;
    button.textContent='ĐÃ XẾP HÀNG';
    return;
  }
  const panel=panelOf(button), start=revision(panel);
  const job={exclusive,label:active?.label || button.textContent};
  busyForms.set(button,job);
  runningForms++;
  progress();
  button.textContent=active?'ĐÃ XẾP HÀNG':'ĐANG LƯU…';
  const current=()=>busyForms.get(button)===job && revision(panel)===start && !job.again;
  try{await action(current);}
  finally{
    runningForms--;
    if(busyForms.get(button)===job){
      button.textContent=job.label;
      busyForms.delete(button);
      if(job.again) button.click();
    }
    progress();
  }
}
function bindSettings(id,action){
  const button=$(id);
  button.addEventListener('click',()=>runForm(button,action,['save-hero','save-about','save-site-seo'].includes(id)));
}

async function writeFile(path, content, message, sha, alreadyBase64=false){
  const body={message,content:alreadyBase64?content:b64utf8(content),branch};
  if(sha) body.sha=sha;
  return api(repoPath(path),{method:'PUT',headers:{'Content-Type':'application/json'},body:JSON.stringify(body)});
}
async function loadProjects(){
  const f=await getFile('projects.js');
    remember('projects.js',f);
  const match=f.text.match(/window\.RAGUNA_PROJECTS\s*=\s*([\s\S]*?)\s*;?\s*$/);
  if(!match) throw new Error('Không đọc được projects.js. Hãy kiểm tra file catalog.');
  projects=(new Function(`return (${match[1]})`))();
  projects.forEach(p=>{ if(!p.status) p.status=(p.published===false?'draft':(p.archived?'archived':'published')); if(typeof p.featured!=='boolean') p.featured=false; });
  return f;
}
async function saveCatalog(message='Update portfolio projects'){
  const text='window.RAGUNA_PROJECTS = '+JSON.stringify(projects,null,2)+';\n';
  return saveDocument('projects.js',text,message);
}
async function loadSiteSettings(){
  try{
    const f=await getFile('site-settings.js');
    remember('site-settings.js',f);
    const match=f.text.match(/window\.RAGUNA_SITE_SETTINGS\s*=\s*([\s\S]*?)\s*;?\s*$/);
    if(match) siteSettings={...siteSettings,...(new Function(`return (${match[1]})`))()};
  }catch(e){ if(!String(e.message).includes('Not Found')) throw e; }
  siteSettings.about={...(siteSettings.about||{})};
  siteSettings.tools={...(siteSettings.tools||{})};
  siteSettings.contact={...(siteSettings.contact||{})};
  siteSettings.portfolio={...(siteSettings.portfolio||{})};
  siteSettings.approach={...(siteSettings.approach||{})};
  siteSettings.seo={title:'RAGUNA Photography — Cinematic Cosplay Portraits',description:'RAGUNA Photography — cinematic cosplay portraits, character studies and visual storytelling by Raguna.',url:'https://cuonglam0105.github.io/',author:'Raguna',keywords:'cosplay photography, cinematic portrait, cosplay portrait, Raguna Photography',indexing:true,...(siteSettings.seo||{})};
  siteSettings.analytics={enabled:false,measurementId:'',trackProject:true,trackLightbox:true,trackContact:true,...(siteSettings.analytics||{})};
  siteSettings.inquiry={enabled:false,endpoint:'',heading:'Tell me about your project.',description:'Share a few details about the character, concept or event. I will get back to you to discuss the next steps.',availability:'OPEN FOR SELECTED PROJECTS',responseTime:'Usually replies within 2–3 days',...(siteSettings.inquiry||{})};
  renderInquirySettings();
  renderAnalyticsSettings();
  renderSiteSeoSettings();
  renderHeroSettings();
  renderAboutSettings();
  renderToolsSettings();
  renderContactSettings();
  renderPortfolioSettings();
  renderApproachSettings();
}
async function saveSiteSettings(){
  const content='window.RAGUNA_SITE_SETTINGS = '+JSON.stringify(siteSettings,null,2)+';\n';
  return saveDocument('site-settings.js',content,'Update homepage settings');
}
function allAvailableImages(){
  return [...new Set(projects.flatMap(p=>p.images||[]))].sort((a,b)=>a.localeCompare(b));
}
function siteSeoDefaults(){return {title:'RAGUNA Photography — Cinematic Cosplay Portraits',description:'RAGUNA Photography — cinematic cosplay portraits, character studies and visual storytelling by Raguna.',url:'https://cuonglam0105.github.io/',author:'Raguna',keywords:'cosplay photography, cinematic portrait, cosplay portrait, Raguna Photography',image:'',verification:'',indexing:true};}
function renderSiteSeoSettings(){
 const seo={...siteSeoDefaults(),...(siteSettings.seo||{})};
 $('site-seo-title').value=seo.title||'';$('site-seo-description').value=seo.description||'';$('site-seo-url').value=seo.url||'';$('site-seo-author').value=seo.author||'';$('site-seo-keywords').value=seo.keywords||'';$('site-seo-verification').value=seo.verification||'';$('site-seo-indexing').checked=seo.indexing!==false;
 const images=allAvailableImages();if(siteSettings.heroImage&&!images.includes(siteSettings.heroImage))images.unshift(siteSettings.heroImage);if(seo.image&&!images.includes(seo.image))images.unshift(seo.image);
 $('site-seo-image').innerHTML='<option value="">Use homepage hero image</option>'+images.map(file=>`<option value="${esc(file)}">${esc(file)}</option>`).join('');$('site-seo-image').value=seo.image||'';
 updateSiteSeoPreview();$('site-seo-state').textContent='CURRENT SETTINGS';
}
function updateSiteSeoPreview(){
 const title=$('site-seo-title').value.trim()||'RAGUNA Photography';const desc=$('site-seo-description').value.trim()||'Your website description will appear here.';const url=$('site-seo-url').value.trim()||'https://cuonglam0105.github.io/';
 $('site-title-count').textContent=`${$('site-seo-title').value.length} / 60`;$('site-description-count').textContent=`${$('site-seo-description').value.length} / 160`;
 $('seo-preview-title').textContent=title;$('seo-preview-description').textContent=desc;
 try{$('seo-preview-url').textContent=new URL(url).hostname;}catch(_){$('seo-preview-url').textContent=url;}
 $('og-preview-title').textContent=title; $('og-preview-domain').textContent=$('seo-preview-url').textContent;
 const file=$('site-seo-image').value||siteSettings.heroImage||'';$('site-seo-image-preview').src=file?`assets/images/${encodeURIComponent(file)}`:'';$('site-seo-image-preview').style.display=file?'block':'none';
}
['site-seo-title','site-seo-description','site-seo-url','site-seo-author','site-seo-keywords','site-seo-verification','site-seo-indexing','site-seo-image'].forEach(id=>$(id)?.addEventListener('input',()=>{$('site-seo-state').textContent='UNSAVED CHANGES';updateSiteSeoPreview();}));
$('site-seo-image')?.addEventListener('change',()=>{$('site-seo-state').textContent='UNSAVED CHANGES';updateSiteSeoPreview();});
function xmlEscape(value){return String(value||'').replace(/[<>&"']/g,c=>({'<':'&lt;','>':'&gt;','&':'&amp;','"':'&quot;',"'":'&apos;'}[c]));}
function buildSitemap(baseUrl){
 const root=baseUrl.replace(/\/+$/,'')+'/';const urls=[root,...projects.filter(p=>(p.status||'published')==='published'&&p.published!==false&&!p.archived).map(p=>root+'work/'+encodeURIComponent(p.slug)+'/')];
 const today=new Date().toISOString().slice(0,10);return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.map((url,i)=>`  <url><loc>${xmlEscape(url)}</loc><lastmod>${today}</lastmod><changefreq>${i===0?'weekly':'monthly'}</changefreq><priority>${i===0?'1.0':'0.7'}</priority></url>`).join('\n')}\n</urlset>\n`;
}
bindSettings('save-site-seo',async current=>{
 const clearDraft=studio?.snapshot('save-site-seo');
 try{
  const rawUrl=$('site-seo-url').value.trim();let parsed;try{parsed=new URL(rawUrl);}catch(_){throw new Error('Website canonical URL chưa hợp lệ.');}if(!['https:','http:'].includes(parsed.protocol))throw new Error('Website URL phải dùng HTTP hoặc HTTPS.');
  const seo={title:$('site-seo-title').value.trim(),description:$('site-seo-description').value.trim(),url:parsed.origin+parsed.pathname.replace(/\/*$/,'/'),author:$('site-seo-author').value.trim(),keywords:$('site-seo-keywords').value.trim(),image:$('site-seo-image').value,verification:$('site-seo-verification').value.trim(),indexing:$('site-seo-indexing').checked};
  if(!seo.title)throw new Error('Website title không được để trống.');if(!seo.description)throw new Error('Meta description không được để trống.');
  siteSettings.seo=seo;await saveSiteSettings();clearDraft?.();
  const base=seo.url.replace(/\/+$/,'');const robots=seo.indexing?`User-agent: *\nAllow: /\nDisallow: /admin.html\nSitemap: ${base}/sitemap.xml\n`:`User-agent: *\nDisallow: /\n`;
  let sitemapSha;try{sitemapSha=(await getFile('sitemap.xml')).sha;}catch(e){if(!String(e.message).includes('Not Found'))throw e;}
  await putFile('sitemap.xml',buildSitemap(base),'Generate SEO sitemap',sitemapSha);
  let robotsSha;try{robotsSha=(await getFile('robots.txt')).sha;}catch(e){if(!String(e.message).includes('Not Found'))throw e;}
  await putFile('robots.txt',robots,'Update robots.txt',robotsSha);
  if(current()) renderSiteSeoSettings();$('site-seo-result').textContent=`Đã lưu SEO, tạo sitemap.xml với ${projects.filter(p=>(p.status||'published')==='published'&&p.published!==false&&!p.archived).length+1} URL và cập nhật robots.txt.`;
  toast('Đã lưu SEO và tạo sitemap.xml / robots.txt. GitHub Pages sẽ publish sau khi build xong.');
 }catch(e){console.error(e);$('site-seo-state').textContent='SAVE FAILED';toast(`Không lưu được SEO: ${e.message}`);}

});
function renderAnalyticsSettings(){
 const a={enabled:false,measurementId:'',trackProject:true,trackLightbox:true,trackContact:true,...(siteSettings.analytics||{})};
 $('analytics-measurement-id').value=a.measurementId||'';$('analytics-enabled').checked=!!a.enabled;
 $('analytics-track-project').checked=a.trackProject!==false;$('analytics-track-lightbox').checked=a.trackLightbox!==false;$('analytics-track-contact').checked=a.trackContact!==false;
 updateAnalyticsPreview();$('analytics-save-state').textContent=a.enabled?'TRACKING ENABLED':(a.measurementId?'READY TO ENABLE':'NOT CONFIGURED');
}
function updateAnalyticsPreview(){
 const id=$('analytics-measurement-id').value.trim().toUpperCase();const enabled=$('analytics-enabled').checked&&/^G-[A-Z0-9]+$/.test(id);
 $('analytics-id-preview').textContent=id||'—';$('analytics-event-count').textContent=[ $('analytics-track-project').checked,$('analytics-track-lightbox').checked,$('analytics-track-contact').checked].filter(Boolean).length+' ENABLED';
 $('analytics-health-dot').classList.toggle('is-on',enabled);$('analytics-health-title').textContent=enabled?'READY TO TRACK':'NOT ACTIVE';
 $('analytics-health-copy').textContent=enabled?'GA4 will load after the website deploys.':'Nhập Measurement ID hợp lệ và bật tracking để kích hoạt.';
}
['analytics-measurement-id','analytics-enabled','analytics-track-project','analytics-track-lightbox','analytics-track-contact'].forEach(id=>$(id)?.addEventListener('input',()=>{$('analytics-save-state').textContent='UNSAVED CHANGES';updateAnalyticsPreview();}));
bindSettings('save-analytics',async current=>{
 const clearDraft=studio?.snapshot('save-analytics');
 try{
  const measurementId=$('analytics-measurement-id').value.trim().toUpperCase();const enabled=$('analytics-enabled').checked;
  if(enabled&&!/^G-[A-Z0-9]+$/.test(measurementId))throw new Error('Measurement ID không hợp lệ. Định dạng đúng: G-XXXXXXXXXX.');
  if(measurementId&&!/^G-[A-Z0-9]+$/.test(measurementId))throw new Error('Measurement ID phải có định dạng G-XXXXXXXXXX.');
  siteSettings.analytics={enabled,measurementId,trackProject:$('analytics-track-project').checked,trackLightbox:$('analytics-track-lightbox').checked,trackContact:$('analytics-track-contact').checked};
  await saveSiteSettings();clearDraft?.();if(current()) renderAnalyticsSettings();$('analytics-save-result').textContent=enabled?'Đã lưu cấu hình GA4. Tracking sẽ hoạt động sau khi GitHub Pages deploy hoàn tất.':'Đã lưu. Analytics hiện đang tắt; website không tải Google Analytics.';
  toast(enabled?'Đã lưu cấu hình Google Analytics 4.':'Đã tắt website analytics.');
 }catch(e){$('analytics-save-state').textContent='SAVE FAILED';toast(`Không lưu được Analytics: ${e.message}`);}

});
$('test-analytics')?.addEventListener('click',()=>{
 const id=$('analytics-measurement-id').value.trim().toUpperCase();if(!/^G-[A-Z0-9]+$/.test(id)){toast('Nhập Measurement ID hợp lệ trước khi gửi test event.');return;}
 if(!window.gtag){toast('Test event chỉ gửi được từ website đã deploy và đã bật GA4. Hãy mở website public sau khi publish.');return;}
 window.gtag('event','studio_test_event',{event_category:'studio_manager',event_label:'RAGUNA V28 test'});toast('Đã gửi studio_test_event. Kiểm tra GA4 Realtime / DebugView.');
});
function inquiryDefaults(){return {enabled:false,endpoint:'',heading:'Tell me about your project.',description:'Share a few details about the character, concept or event. I will get back to you to discuss the next steps.',availability:'OPEN FOR SELECTED PROJECTS',responseTime:'Usually replies within 2–3 days'};}
function renderInquirySettings(){
 const c={...inquiryDefaults(),...(siteSettings.inquiry||{})};
 $('inquiry-enabled').checked=!!c.enabled;$('inquiry-endpoint').value=c.endpoint||'';$('inquiry-heading').value=c.heading||'';$('inquiry-description').value=c.description||'';$('inquiry-availability').value=c.availability||'';$('inquiry-response-time').value=c.responseTime||'';
 updateInquiryPreview();$('inquiry-save-state').textContent=c.enabled?'FORM ENABLED':(c.endpoint?'READY TO ENABLE':'NOT CONFIGURED');
}
function updateInquiryPreview(){
 const endpoint=$('inquiry-endpoint').value.trim();const enabled=$('inquiry-enabled').checked&&/^https:\/\/formspree\.io\/f\/[A-Za-z0-9]+$/.test(endpoint);
 $('inquiry-preview-heading').textContent=$('inquiry-heading').value.trim()||'Tell me about your project.';
 $('inquiry-preview-description').textContent=$('inquiry-description').value.trim()||'Share a few details about the character, concept or event.';
 $('inquiry-preview-response').textContent=$('inquiry-response-time').value.trim()||'Usually replies within 2–3 days';
 $('inquiry-preview-status').textContent=enabled?'READY TO RECEIVE REQUESTS':($('inquiry-enabled').checked?'ENDPOINT REQUIRED':'FORM DISABLED');
 $('inquiry-preview-status').classList.toggle('is-ready',enabled);
}
['inquiry-enabled','inquiry-endpoint','inquiry-heading','inquiry-description','inquiry-availability','inquiry-response-time'].forEach(id=>$(id)?.addEventListener('input',()=>{$('inquiry-save-state').textContent='UNSAVED CHANGES';updateInquiryPreview();}));
bindSettings('save-inquiry',async current=>{
 const clearDraft=studio?.snapshot('save-inquiry');
 try{
  const endpoint=$('inquiry-endpoint').value.trim();const enabled=$('inquiry-enabled').checked;
  if(endpoint&&!/^https:\/\/formspree\.io\/f\/[A-Za-z0-9]+$/.test(endpoint))throw new Error('Endpoint không hợp lệ. Dùng URL dạng https://formspree.io/f/xxxxxxxx.');
  if(enabled&&!endpoint)throw new Error('Anh cần nhập Formspree endpoint trước khi bật form.');
  siteSettings.inquiry={enabled,endpoint,heading:$('inquiry-heading').value.trim(),description:$('inquiry-description').value.trim(),availability:$('inquiry-availability').value.trim(),responseTime:$('inquiry-response-time').value.trim()};
  await saveSiteSettings();clearDraft?.();if(current()) renderInquirySettings();$('inquiry-save-result').textContent=enabled?'Đã lưu. Form inquiry sẽ hiển thị sau khi GitHub Pages deploy hoàn tất.':'Đã lưu. Form inquiry hiện đang tắt.';
  toast(enabled?'Đã bật Client Inquiry Form.':'Đã lưu cấu hình inquiry form.');
 }catch(e){$('inquiry-save-state').textContent='SAVE FAILED';toast(`Không lưu được inquiry settings: ${e.message}`);}

});

function setHeroPreview(file){
  const preview=$('hero-preview');
  preview.style.backgroundImage=file?`linear-gradient(90deg,rgba(16,16,15,.35),rgba(16,16,15,.08)),url("assets/images/${encodeURIComponent(file)}")`:'none';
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
  $('hero-preview').style.backgroundImage=`linear-gradient(90deg,rgba(16,16,15,.35),rgba(16,16,15,.08)),url("${url}")`;
  $('hero-upload-status').textContent=`Selected: ${pendingHeroFile.name}`;
  $('hero-save-state').textContent='UNSAVED CHANGES';
});
bindSettings('save-hero',async current=>{
 const clearDraft=studio?.snapshot('save-hero');
 const originalFile=pendingHeroFile;
  try{
    let filename=$('hero-image-select').value;
    if(pendingHeroFile){
      $('hero-upload-status').textContent='Uploading homepage cover…';
      filename=await uploadPhoto(pendingHeroFile,Math.floor(Math.random()*100000));
    }
    if(!filename)throw new Error('Hãy chọn hoặc upload một ảnh bìa.');
    siteSettings.heroImage=filename;
    await saveSiteSettings();clearDraft?.();
    if(pendingHeroFile===originalFile){pendingHeroFile=null;$('hero-image-upload').value='';$('hero-upload-status').textContent='';if(originalFile) $('hero-image-select').add(new Option(filename,filename,true,true));}
    if(current()) renderHeroSettings();
    toast('Đã cập nhật ảnh bìa homepage. GitHub Pages sẽ publish sau khi build xong.');
  }catch(e){console.error(e);toast(`Không cập nhật được ảnh bìa: ${e.message}`);$('hero-save-state').textContent='SAVE FAILED';}

});
function aboutDefaults(){
 return {image:'photo-06.webp',sectionLabel:'03 / WHO AM I',eyebrow:'// A PERSONAL POINT OF VIEW',titleLine1:'Seeing the',titleLine2:'unseen.',lead:"I'm Raguna — an independent photographer drawn to characters, atmosphere and expressive light.",body:'My work lives somewhere between cinematic portraiture and fantasy. I enjoy building a mood through color grading while keeping the person and the original moment at the heart of every frame.',caption:'BEHIND THE LENS / VIETNAM',signature:'RAGUNA',signatureSub:'PHOTOGRAPHY'};
}
function aboutImagePreview(file){
 $('about-preview').style.backgroundImage=file?`linear-gradient(0deg,rgba(16,16,15,.25),transparent),url("assets/images/${encodeURIComponent(file)}")`:'none';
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
 const url=URL.createObjectURL(pendingAboutFile);$('about-preview').style.backgroundImage=`url("${url}")`;
 $('about-upload-status').textContent=`Selected: ${pendingAboutFile.name}`;$('about-save-state').textContent='UNSAVED CHANGES';
});
['about-section-label','about-eyebrow','about-title-line1','about-title-line2','about-lead','about-body','about-caption','about-signature','about-signature-sub'].forEach(id=>$(id).addEventListener('input',()=>$('about-save-state').textContent='UNSAVED CHANGES'));
bindSettings('save-about',async current=>{
 const clearDraft=studio?.snapshot('save-about');
 const originalFile=pendingAboutFile;
 try{
  const a={...aboutDefaults(),...(siteSettings.about||{})};
  const map={'about-section-label':'sectionLabel','about-eyebrow':'eyebrow','about-title-line1':'titleLine1','about-title-line2':'titleLine2','about-lead':'lead','about-body':'body','about-caption':'caption','about-signature':'signature','about-signature-sub':'signatureSub'};
  Object.entries(map).forEach(([id,key])=>a[key]=$(id).value.trim());
  let filename=$('about-image-select').value;
  if(pendingAboutFile){$('about-upload-status').textContent='Uploading about portrait…';filename=await uploadPhoto(pendingAboutFile,Math.floor(Math.random()*100000));}
  if(!filename)throw new Error('Hãy chọn hoặc upload ảnh cho phần giới thiệu.');
  a.image=filename;siteSettings.about=a;await saveSiteSettings();clearDraft?.();
  if(pendingAboutFile===originalFile){pendingAboutFile=null;$('about-image-upload').value='';$('about-upload-status').textContent='';if(originalFile) $('about-image-select').add(new Option(filename,filename,true,true));}if(current()) renderAboutSettings();
  toast('Đã cập nhật phần giới thiệu photographer. GitHub Pages sẽ publish sau khi build xong.');
 }catch(e){console.error(e);toast(`Không cập nhật được phần giới thiệu: ${e.message}`);$('about-save-state').textContent='SAVE FAILED';}

});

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
bindSettings('save-tools',async current=>{
 const clearDraft=studio?.snapshot('save-tools');
 try{
  const t={...toolsDefaults(),...(siteSettings.tools||{})};
  t.sectionLabel=$('tools-section-label').value.trim();t.kicker=$('tools-kicker').value.trim();
  t.titleLine1=$('tools-title-line1').value.trim();t.titleLine2=$('tools-title-line2').value.trim();
  t.rows=Array.from({length:4},(_,i)=>({label:$(`tools-row${i+1}-label`).value.trim(),value:$(`tools-row${i+1}-value`).value.trim()}));
  siteSettings.tools=t;await saveSiteSettings();clearDraft?.();if(current()) renderToolsSettings();
  toast('Đã cập nhật Tools & Process. GitHub Pages sẽ publish sau khi build xong.');
 }catch(e){console.error(e);toast(`Không cập nhật được Tools & Process: ${e.message}`);$('tools-save-state').textContent='SAVE FAILED';}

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
bindSettings('save-portfolio',async current=>{
 const clearDraft=studio?.snapshot('save-portfolio');
 try{
  const p={...portfolioDefaults(),...(siteSettings.portfolio||{})};
  p.titleLine1=$('portfolio-title-line1').value.trim();
  p.titleLine2=$('portfolio-title-line2').value.trim();
  p.description=$('portfolio-description').value.trim();
  if(!p.titleLine1||!p.titleLine2||!p.description) throw new Error('Vui lòng nhập đủ hai dòng tiêu đề và mô tả.');
  siteSettings.portfolio=p;await saveSiteSettings();clearDraft?.();if(current()) renderPortfolioSettings();
  toast('Đã cập nhật Portfolio intro. GitHub Pages sẽ publish sau khi build xong.');
 }catch(e){console.error(e);toast(`Không cập nhật được Portfolio intro: ${e.message}`);$('portfolio-save-state').textContent='SAVE FAILED';}

});

function approachDefaults(){
 return {sectionLabel:'01 / THE APPROACH',kicker:'THREE ELEMENTS',eyebrow:'// THE PHOTOGRAPHER',titleLine1:'More than a frame.',titleLine2:'A world to feel.',description:"I use light, color and composition to translate a character's presence into a visual story. Every photograph is a small world of its own.",cards:[{label:'01 / LIGHT',title:'Shape the light.',description:'Finding the balance between highlights, shadows and atmosphere.',image:'photo-03.webp'},{label:'02 / CHARACTER',title:'Honor the character.',description:'Keeping the details, expression and personality in focus.',image:'photo-02.webp'},{label:'03 / EMOTION',title:'Keep the feeling.',description:'Turning a passing moment into an image worth returning to.',image:'photo-04.webp'}],filmstrip:['photo-01.webp','photo-05.webp','photo-08.webp','photo-11.webp','photo-03.webp']};
}
function previewApproachImage(select){
 const box=$(select.id+'-preview');
 const file=select.value;
 if(!file){box.textContent='Chưa chọn ảnh';return;}
 const photo=new Image();
 photo.alt='Ảnh đã chọn: '+file;
 photo.onerror=()=>{
   if(photo.parentNode===box) box.textContent='Chưa tải được ảnh. Hãy kiểm tra lại tệp đã chọn.';
 };
 box.replaceChildren(photo);
 photo.src=localPreviewUrls[file] || 'assets/images/'+encodeURIComponent(file);
}
function renderApproachSettings(){
 const a={...approachDefaults(),...(siteSettings.approach||{})};
 $('approach-section-label').value=a.sectionLabel||'';$('approach-section-kicker').value=a.kicker||'';$('approach-eyebrow').value=a.eyebrow||'';
 $('approach-title-line1').value=a.titleLine1||'';$('approach-title-line2').value=a.titleLine2||'';$('approach-description').value=a.description||'';
 const images=allAvailableImages();
 (a.cards||approachDefaults().cards).forEach((card,i)=>{
  const n=i+1;['label','title','description'].forEach(key=>{const el=$(`approach-card${n}-${key}`);if(el)el.value=card[key]||'';});
  const select=$(`approach-card${n}-image`);if(select){const opts=[...new Set([card.image,...images].filter(Boolean))];select.innerHTML=opts.map(file=>`<option value="${esc(file)}">${esc(file)}</option>`).join('');select.value=card.image||opts[0]||'';previewApproachImage(select);}
 });
 const chosen=new Set(a.filmstrip||approachDefaults().filmstrip);const wrap=$('filmstrip-image-choices');
 wrap.innerHTML=images.map(file=>`<label class="filmstrip-choice"><input type="checkbox" value="${esc(file)}" ${chosen.has(file)?'checked':''}><img src="assets/images/${encodeURIComponent(file)}" alt=""><span>${esc(file)}</span></label>`).join('');
 updateFilmstripCount();
 $('approach-save-state').textContent='CURRENT CONTENT';
}
['approach-section-label','approach-section-kicker','approach-eyebrow','approach-title-line1','approach-title-line2','approach-description',...Array.from({length:3},(_,i)=>['label','title','description','image'].map(k=>`approach-card${i+1}-${k}`)).flat()].forEach(id=>$(id)?.addEventListener('input',()=>$('approach-save-state').textContent='UNSAVED CHANGES'));
['approach-card1-image','approach-card2-image','approach-card3-image'].forEach(id=>{
 $(id).addEventListener('change',event=>{
   previewApproachImage(event.target);
   $('approach-save-state').textContent='UNSAVED CHANGES';
 });
});
const filmstripGrid=$('filmstrip-image-choices');
function updateFilmstripCount(){
 const total=filmstripGrid.querySelectorAll('input').length;
 const selected=filmstripGrid.querySelectorAll('input:checked').length;
 $('filmstrip-count').textContent=`Đã chọn ${selected} / ${total} ảnh`;
 $('filmstrip-all').disabled=selected===total;
 $('filmstrip-none').disabled=selected===0;
}
filmstripGrid.addEventListener('change',()=>{
 updateFilmstripCount();
 $('approach-save-state').textContent='UNSAVED CHANGES';
});
function selectFilmstrip(checked){
 filmstripGrid.querySelectorAll('input').forEach(box=>box.checked=checked);
 filmstripGrid.dispatchEvent(new Event('change',{bubbles:true}));
}
$('filmstrip-all').onclick=()=>selectFilmstrip(true);
$('filmstrip-none').onclick=()=>selectFilmstrip(false);
bindSettings('save-approach',async current=>{
 const clearDraft=studio?.snapshot('save-approach');
 try{
  const a={...approachDefaults(),...(siteSettings.approach||{})};a.sectionLabel=$('approach-section-label').value.trim();a.kicker=$('approach-section-kicker').value.trim();a.eyebrow=$('approach-eyebrow').value.trim();a.titleLine1=$('approach-title-line1').value.trim();a.titleLine2=$('approach-title-line2').value.trim();a.description=$('approach-description').value.trim();
  a.cards=Array.from({length:3},(_,i)=>({label:$(`approach-card${i+1}-label`).value.trim(),title:$(`approach-card${i+1}-title`).value.trim(),description:$(`approach-card${i+1}-description`).value.trim(),image:$(`approach-card${i+1}-image`).value}));
  a.filmstrip=[...$('filmstrip-image-choices').querySelectorAll('input:checked')].map(el=>el.value);
  if(!a.titleLine1||!a.titleLine2||!a.description||a.cards.some(c=>!c.label||!c.title||!c.description||!c.image))throw new Error('Vui lòng điền đủ nội dung và chọn ảnh cho cả 3 thẻ.');
  if(a.filmstrip.length<2)throw new Error('Hãy chọn ít nhất 2 ảnh cho slideshow ngang.');
  siteSettings.approach=a;await saveSiteSettings();clearDraft?.();if(current()) renderApproachSettings();toast('Đã cập nhật Approach và slideshow ngang. GitHub Pages sẽ publish sau khi build xong.');
 }catch(e){console.error(e);toast(`Không cập nhật được Approach: ${e.message}`);$('approach-save-state').textContent='SAVE FAILED';}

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
bindSettings('save-contact',async current=>{
 const clearDraft=studio?.snapshot('save-contact');
 try{
  const c={...contactDefaults(),...(siteSettings.contact||{})};
  c.heading=$('contact-heading').value.trim();
  c.tiktok=$('contact-tiktok').value.trim();
  c.facebook=$('contact-facebook').value.trim();
  c.website=$('contact-website').value.trim();
  for(const key of ['tiktok','facebook','website']){
   if(c[key] && !/^https:\/\//i.test(c[key])) throw new Error(`${key} phải bắt đầu bằng https://`);
  }
  siteSettings.contact=c;await saveSiteSettings();clearDraft?.();if(current()) renderContactSettings();
  toast('Đã cập nhật các liên kết liên hệ. GitHub Pages sẽ publish sau khi build xong.');
 }catch(e){console.error(e);toast(`Không cập nhật được liên hệ: ${e.message}`);$('contact-save-state').textContent='SAVE FAILED';}

});

function slugify(s){return s.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'');}
function esc(s=''){return String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));}
function statusLabel(p){return (p.status||'published').toUpperCase();}
let orderDraft=null, dragged=null;
const list=$('project-list'), orderButton=$('save-order');
function moveCollection(from,to){
 const rows=[...list.children];
 if(from===to || !rows[from] || !rows[to]) return;
 orderDraft=orderDraft || projects.slice();
 orderDraft.splice(to,0,...orderDraft.splice(from,1));
 renderList();
 orderButton.disabled=false;
 $('order-state').textContent='Đã đổi thứ tự · Chưa lưu';
 const buttons=list.children[to].querySelectorAll('.order-controls button');
 const index=to<from?0:1;
 buttons[buttons[index].disabled?1-index:index].focus({preventScroll:true});
 list.children[to].scrollIntoView({block:'nearest'});
}
function renderList(){
 studio?.update();
 if(orderDraft){
   orderDraft=orderDraft.filter(p=>projects.includes(p));
   orderDraft.push(...projects.filter(p=>!orderDraft.includes(p)));
 }
 const items=orderDraft || projects;
 list.replaceChildren();
 items.forEach((p,i)=>{
   const row=document.createElement('div');
   row.className='collection-row';
   row.draggable=true;
   row.innerHTML=`<button class="project-item ${p.slug===selectedSlug?'active':''}" data-slug="${esc(p.slug)}"><img src="assets/images/${encodeURIComponent(p.cover||'')}" onerror="this.style.visibility='hidden'" alt=""><span><b>${esc(p.title)}</b><small>${(p.images||[]).length} PHOTOS · ${esc(p.slug)}</small><i class="v26-list-status ${esc(p.status||'published')}">${statusLabel(p)}${p.featured?' · FEATURED':''}</i></span></button>
     <div class="order-controls">
       <button type="button" aria-label="Đưa ${esc(p.title)} lên" ${i===0?'disabled':''}>↑</button>
       <button type="button" aria-label="Đưa ${esc(p.title)} xuống" ${i===items.length-1?'disabled':''}>↓</button>
     </div>`;
   row.querySelector('.project-item').onclick=()=>selectProject(p.slug);
   row.querySelector('img').draggable=false;
   row.querySelectorAll('.order-controls button').forEach((button,n)=>{
     button.onclick=()=>moveCollection(i,i+(n?1:-1));
   });
   row.ondragstart=e=>{
     dragged=p;
     e.dataTransfer.setData('text/plain',p.slug);
     e.dataTransfer.effectAllowed='move';
   };
   row.ondragover=e=>{
     if(!dragged)return;
     e.preventDefault();
     row.classList.add('drop-target');
   };
   row.ondragleave=()=>row.classList.remove('drop-target');
   row.ondragend=()=>{dragged=null;list.querySelectorAll('.drop-target').forEach(el=>el.classList.remove('drop-target'));};
   row.ondrop=e=>{
     e.preventDefault();
     row.classList.remove('drop-target');
     moveCollection(items.indexOf(dragged),i);
     dragged=null;
   };
   list.append(row);
 });
}
orderButton.onclick=async()=>{
 if(!orderDraft)return;
 const submitted=orderDraft.slice();
 const original=projects.slice();
 const rank=new Map(submitted.map((p,i)=>[p.slug,i]));
 projects.splice(0,projects.length,...submitted);
 orderButton.disabled=true;
 $('order-state').textContent='Đang lưu thứ tự…';
 try{
   // Use the last committed fields so sorting cannot publish pending photo edits.
   await enqueue(()=>{
     const path='projects.js';
     const catalog=readDocument(snapshots.get(path).local);
     const position=p=>rank.get(p.slug) ?? Infinity;
     catalog.sort((a,b)=>position(a)-position(b));
     const content='window.RAGUNA_PROJECTS = '+JSON.stringify(catalog,null,2)+';\n';
     return commitSnapshot(path,{content,message:'Reorder portfolio collections'});
   });
   if(submitted.every((p,i)=>orderDraft?.[i]===p)){
     orderDraft=null;
     $('order-state').textContent='Đã lưu thứ tự trên GitHub';
   }
 }catch(error){
   if(projects.length===submitted.length && submitted.every((p,i)=>projects[i]===p)){
     projects.splice(0,projects.length,...original);
   }
   orderButton.disabled=false;
   $('order-state').textContent='Chưa lưu được. Bấm lưu lại.';
   toast(error.message);
 }
};
function renderProjectControls(p){
 $('project-status').value=p.status||'published';$('project-featured').checked=!!p.featured;
 $('project-status-badge').textContent=statusLabel(p);$('project-status-badge').className=`v26-status-badge ${p.status||'published'}`;
 const options=[...new Set([...(p.images||[]),p.cover,p.seoImage].filter(Boolean))];
 $('seo-image').innerHTML='<option value="">Use project cover</option>'+options.map(file=>`<option value="${esc(file)}">${esc(file)}</option>`).join('');
 $('seo-title').value=p.seoTitle||'';$('seo-description').value=p.seoDescription||'';$('seo-image').value=p.seoImage||'';$('seo-og-title').value=p.ogTitle||'';$('seo-og-description').value=p.ogDescription||'';$('seo-twitter-title').value=p.twitterTitle||'';$('seo-canonical').value=p.canonicalUrl||'';$('seo-image-alt').value=p.seoImageAlt||'';
 $('publish-project').textContent=(p.status==='published'?'PUBLISHED ✓':'PUBLISH');
 $('archive-project').textContent=(p.status==='archived'?'UNARCHIVE':'ARCHIVE');
}
function selectProject(slug){
 const panel=panelOf($('save-project'));revisions.set(panel,revision(panel)+1);
 selectedSlug=slug; const p=projects.find(x=>x.slug===slug); if(!p)return;
 $('empty-state').hidden=true; $('project-form').hidden=false; $('editor-heading').textContent=p.title;
 $('title').value=p.title; $('slug').value=p.slug; $('subtitle').value=p.subtitle||''; $('category').value=p.category||''; $('story').value=p.story||''; ['concept','location','camera','lens','lighting','editing','journalTitle','journalBody'].forEach(k=>{if($(k))$(k).value=p[k]||'';});
 renderProjectControls(p);pendingFiles=[]; $('photo-files').value=''; $('upload-queue').textContent=''; renderPhotos(); renderList(); $('save-state').textContent='LOADED';
}
async function commitProjectControl(message){
 const p=projects.find(x=>x.slug===selectedSlug);if(!p)return;
 try{await saveCatalog(message||`Update project settings: ${p.title}`);renderList();toast('Đã cập nhật trạng thái project trên GitHub.');}
 catch(e){toast(`Không cập nhật được: ${e.message}`);}
}
$('project-status').addEventListener('change',()=>{const p=projects.find(x=>x.slug===selectedSlug);if(!p)return;p.status=$('project-status').value;p.published=p.status==='published';p.archived=p.status==='archived';renderProjectControls(p);dirty();});
$('project-featured').addEventListener('change',()=>{const p=projects.find(x=>x.slug===selectedSlug);if(!p)return;p.featured=$('project-featured').checked;if(p.featured)projects.forEach(other=>{if(other!==p)other.featured=false;});renderList();dirty();});
$('preview-project').addEventListener('click',()=>{const p=projects.find(x=>x.slug===selectedSlug);if(!p)return;window.open(`work/${encodeURIComponent(p.slug)}/?preview=1`,'_blank','noopener');});
$('publish-project').addEventListener('click',async()=>{const p=projects.find(x=>x.slug===selectedSlug);if(!p)return;p.status='published';p.published=true;p.archived=false;$('project-status').value='published';renderProjectControls(p);await commitProjectControl(`Publish project: ${p.title}`);});
$('archive-project').addEventListener('click',async()=>{const p=projects.find(x=>x.slug===selectedSlug);if(!p)return;const next=p.status==='archived'?'published':'archived';if(next==='archived'&&!confirm(`Archive project "${p.title}"? Project sẽ ẩn khỏi portfolio nhưng không xóa ảnh.`))return;p.status=next;p.archived=next==='archived';p.published=next==='published';$('project-status').value=next;renderProjectControls(p);await commitProjectControl(`${next==='archived'?'Archive':'Restore'} project: ${p.title}`);});
$('duplicate-project').addEventListener('click',async()=>{const source=projects.find(x=>x.slug===selectedSlug);if(!source)return;const title=prompt('Tên project bản sao:',`${source.title} — Copy`);if(!title)return;let slug=slugify(title);if(!slug)return;if(projects.some(x=>x.slug===slug)){toast('Slug đã tồn tại. Hãy đổi tên bản sao.');return;}const copy=JSON.parse(JSON.stringify(source));copy.title=title;copy.slug=slug;copy.number=String(Math.max(0,...projects.map(x=>Number(x.number)||0))+1).padStart(2,'0');copy.status='draft';copy.published=false;copy.archived=false;copy.featured=false;copy.seoTitle='';copy.seoDescription='';copy.seoImage='';projects.push(copy);try{const template=await getFile('work/_template/index.html');await putFile(`work/${slug}/index.html`,template.text,`Duplicate project: ${title}`);await saveCatalog(`Duplicate project: ${title}`);selectProject(slug);toast('Đã nhân bản project dưới dạng Draft. Ảnh dùng lại file gốc, không tạo bản sao dung lượng.');}catch(e){projects=projects.filter(x=>x!==copy);toast(`Không nhân bản được: ${e.message}`);}});
function moveProjectPhoto(from,to){
 const p=projects.find(x=>x.slug===selectedSlug);if(!p||from===to||from<0||to<0||from>=p.images.length||to>=p.images.length)return;
 const [photo]=p.images.splice(from,1);p.images.splice(to,0,photo);renderPhotos();dirty();
}
function renderPhotos(){
 const p=projects.find(x=>x.slug===selectedSlug); if(!p)return;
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
function dirty(){
 const panel=panelOf($('save-project'));
 revisions.set(panel,revision(panel)+1);
 $('save-state').textContent='UNSAVED CHANGES';
}
$('project-form').addEventListener('input',e=>{
 if(e.target.id.startsWith('seo-')) dirty();
});
['title','slug','subtitle','category','story','concept','location','camera','lens','lighting','editing','journalTitle','journalBody'].forEach(id=>$(id)?.addEventListener('input',dirty));
$('photo-files').addEventListener('change',e=>{dirty();pendingFiles=[...e.target.files];$('upload-queue').textContent=pendingFiles.length?`${pendingFiles.length} file(s) selected — ${pendingFiles.map(f=>f.name).join(', ')}`:'';});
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
async function saveProject(current){
 const p=projects.find(x=>x.slug===selectedSlug); if(!p)return;
 const newTitle=$('title').value.trim(), newSlug=slugify($('slug').value.trim());
 if(!newTitle||!newSlug){toast('Project title và slug không được để trống.');return;}
 if(projects.some(x=>x.slug===newSlug&&x.slug!==p.slug)){toast('Slug này đã được project khác sử dụng.');return;}
 const clearDraft=studio?.snapshot('save-project');
 const oldSlug=p.slug;
 const special=!!pendingFiles.length || oldSlug!==newSlug;
 const locks=['project-list','new-project','duplicate-project','delete-project','photo-files','publish-project','archive-project'].map($);
 if(special) locks.forEach(el=>el.inert=true);
 $('save-state').textContent='SAVING…';
 try{
  p.title=newTitle;p.subtitle=$('subtitle').value.trim();p.category=$('category').value.trim();p.story=$('story').value.trim();['concept','location','camera','lens','lighting','editing','journalTitle','journalBody'].forEach(k=>{p[k]=$(k)?.value.trim()||'';});
  p.status=$('project-status').value||p.status||'published';p.published=p.status==='published';p.archived=p.status==='archived';p.featured=$('project-featured').checked;p.seoTitle=$('seo-title').value.trim();p.seoDescription=$('seo-description').value.trim();p.seoImage=$('seo-image').value||'';p.ogTitle=$('seo-og-title').value.trim();p.ogDescription=$('seo-og-description').value.trim();p.twitterTitle=$('seo-twitter-title').value.trim();p.canonicalUrl=$('seo-canonical').value.trim();p.seoImageAlt=$('seo-image-alt').value.trim();if(p.featured)projects.forEach(other=>{if(other!==p)other.featured=false;});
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
  if(oldSlug!==newSlug){p.slug=newSlug;selectedSlug=newSlug;}
  await saveCatalog(`Update project: ${newTitle}`);
  clearDraft?.();
  renderList();
  if(selectedSlug===newSlug && current()){
    $('editor-heading').textContent=p.title;
    $('slug').value=newSlug;
    $('save-state').textContent='SAVED';
    toast('Đã lưu '+newTitle+' trên GitHub.');
  } else if(selectedSlug===newSlug && $('save-state').textContent==='SAVING…') $('save-state').textContent='ĐANG ĐỒNG BỘ…';
 }catch(e){console.error(e);toast(`Không lưu được: ${e.message}`);if(current() && selectedSlug===p.slug) $('save-state').textContent='SAVE FAILED';}
 finally{if(special) locks.forEach(el=>el.inert=false);}

}
$('project-form').addEventListener('submit',e=>{e.preventDefault();
 const exclusive=!!pendingFiles.length || slugify($('slug').value.trim())!==selectedSlug;
 runForm($('save-project'),saveProject,exclusive);});
$('new-project').addEventListener('click',async()=>{
 const title=prompt('Tên project mới:');if(!title)return;
 const slug=slugify(title);if(!slug){toast('Tên project chưa hợp lệ.');return;}if(projects.some(p=>p.slug===slug)){toast('Project slug đã tồn tại.');return;}
 const p={slug,number:String(Math.max(0,...projects.map(x=>Number(x.number)||0))+1).padStart(2,'0'),title,subtitle:'NEW COLLECTION',category:'COSPLAY PHOTOGRAPHY',story:'',cover:'',images:[],status:'draft',published:false,archived:false,featured:false,seoTitle:'',seoDescription:'',seoImage:''};
 projects.push(p);selectedSlug=slug;
 try{const template=await getFile('work/_template/index.html');await putFile(`work/${slug}/index.html`,template.text,`Create project page: ${title}`);await saveCatalog(`Create project: ${title}`);renderList();selectProject(slug);toast('Đã tạo project mới. Hãy thêm ảnh và lưu lại.');}
 catch(e){projects=projects.filter(x=>x.slug!==slug);selectedSlug=null;renderList();toast(`Không tạo được project: ${e.message}`);}
});
$('delete-project').addEventListener('click',async()=>{
 const p=projects.find(x=>x.slug===selectedSlug);if(!p)return;
 if(!confirm(`Xóa project "${p.title}" khỏi portfolio? File ảnh sẽ không bị xóa.`))return;
 const oldSlug=p.slug;projects=projects.filter(x=>x.slug!==oldSlug);
 try{await saveCatalog(`Remove project: ${p.title}`);selectedSlug=null;$('project-form').hidden=true;$('empty-state').hidden=false;$('editor-heading').textContent='Choose a project';renderList();toast('Đã gỡ project khỏi portfolio.');}
 catch(e){toast(`Không xóa được: ${e.message}`);}
});
let studio;
function launchStudio(){
 if(studio)return;
 studio=startStudio45({
   projects:()=>projects,settings:()=>siteSettings,selected:()=>selectedSlug,
   namespace:[owner,repo,branch].join('/'),select:selectProject,toast,
   tree:()=>api(`/repos/${owner}/${repo}/git/trees/${encodeURIComponent(branch)}?recursive=1`),
   photoURL:file=>localPreviewUrls[file]||'assets/images/'+encodeURIComponent(file),
   upload:uploadPhoto,validate:validateImageFile,
   preview(name,file){localPreviewUrls[name]=URL.createObjectURL(file)},
   saving:()=>!!(pendingWrites||runningForms),
   lock(on){runningForms+=on?1:-1;progress()},
   attach:items=>enqueue(async()=>{
     const path='projects.js';
     const catalog=readDocument(snapshots.get(path).local);
     let count=0;
     for(const item of items){
       const p=catalog.find(p=>p.slug===item.slug);
       if(!p)throw new Error('Bộ ảnh đã thay đổi. Chọn lại bộ nhận.');
       if(!p.images.includes(item.stored)){p.images.push(item.stored);count++}
       if(!p.cover)p.cover=item.stored;
     }
     if(count){
       const content='window.RAGUNA_PROJECTS = '+JSON.stringify(catalog,null,2)+';\n';
       await commitSnapshot(path,{content,message:'Add photos to selected collections'});
     }
     for(const item of items){
       const p=projects.find(p=>p.slug===item.slug);
       if(!p)continue;
       if(!p.images.includes(item.stored))p.images.push(item.stored);
       if(!p.cover)p.cover=item.stored;
     }
     renderList();
     if(selectedSlug)renderPhotos();
     return count;
   })
 });
}
$('disconnect').addEventListener('click',()=>{sessionStorage.removeItem('raguna-gh-token');sessionStorage.removeItem('raguna-gh-owner');sessionStorage.removeItem('raguna-gh-repo');location.reload();});
$('connect').addEventListener('click',async()=>{
 owner=$('owner').value.trim();repo=$('repo').value.trim();token=$('token').value.trim();
 if(!owner||!repo||!token){toast('Điền đủ username, repository và token.');return;}
 $('connect').disabled=true;$('connect').textContent='CONNECTING…';
 try{const r=await api(`/repos/${owner}/${repo}`);branch=r.default_branch||'main';await loadProjects();await loadSiteSettings();sessionStorage.setItem('raguna-gh-token',token);sessionStorage.setItem('raguna-gh-owner',owner);sessionStorage.setItem('raguna-gh-repo',repo);$('auth-panel').hidden=true;$('manager').hidden=false;$('connection-status').textContent=`CONNECTED · ${owner}/${repo} · ${branch}`;renderList();if(projects[0])selectProject(projects[0].slug);launchStudio();toast(`Đã kết nối ${projects.length} project.`);}
 catch(e){toast(`Kết nối thất bại: ${e.message}`);}
 finally{$('connect').disabled=false;$('connect').textContent='CONNECT REPOSITORY ↗';}
});
(async()=>{
 const saved=sessionStorage.getItem('raguna-gh-token');if(!saved)return;
 token=saved;owner=sessionStorage.getItem('raguna-gh-owner')||'cuonglam0105';repo=sessionStorage.getItem('raguna-gh-repo')||'cuonglam0105.github.io';$('owner').value=owner;$('repo').value=repo;$('token').value=token;
 try{const r=await api(`/repos/${owner}/${repo}`);branch=r.default_branch||'main';await loadProjects();await loadSiteSettings();$('auth-panel').hidden=true;$('manager').hidden=false;$('connection-status').textContent=`CONNECTED · ${owner}/${repo} · ${branch}`;renderList();if(projects[0])selectProject(projects[0].slug);launchStudio();}
 catch(e){sessionStorage.clear();toast('Phiên kết nối hết hạn hoặc token không hợp lệ. Hãy kết nối lại.');}
})();
})();