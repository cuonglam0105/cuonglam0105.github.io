(() => {
const $ = id => document.getElementById(id);
const API = 'https://api.github.com';
let owner='', repo='', token='', branch='main', projects=[], selectedSlug=null, pendingFiles=[];
const headers = () => ({'Authorization':`Bearer ${token}`,'Accept':'application/vnd.github+json','X-GitHub-Api-Version':'2022-11-28'});
const toast = msg => { const el=$('toast'); el.textContent=msg; el.classList.add('show'); clearTimeout(toast.t); toast.t=setTimeout(()=>el.classList.remove('show'),4200); };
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
function slugify(s){return s.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'');}
function esc(s=''){return String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));}
function renderList(){
 $('project-list').innerHTML=projects.map(p=>`<button class="project-item ${p.slug===selectedSlug?'active':''}" data-slug="${esc(p.slug)}"><img src="assets/images/${encodeURIComponent(p.cover)}" onerror="this.style.visibility='hidden'" alt=""><span><b>${esc(p.title)}</b><small>${p.images.length} PHOTOS · ${esc(p.slug)}</small></span></button>`).join('');
 $('project-list').querySelectorAll('[data-slug]').forEach(b=>b.addEventListener('click',()=>selectProject(b.dataset.slug)));
}
function selectProject(slug){
 selectedSlug=slug; const p=projects.find(x=>x.slug===slug); if(!p)return;
 $('empty-state').hidden=true; $('project-form').hidden=false; $('editor-heading').textContent=p.title;
 $('title').value=p.title; $('slug').value=p.slug; $('subtitle').value=p.subtitle||''; $('category').value=p.category||''; $('story').value=p.story||'';
 pendingFiles=[]; $('photo-files').value=''; $('upload-queue').textContent=''; renderPhotos(); renderList(); $('save-state').textContent='LOADED';
}
function renderPhotos(){
 const p=projects.find(x=>x.slug===selectedSlug); if(!p)return;
 $('photo-count').textContent=`(${p.images.length})`;
 $('photo-grid').innerHTML=p.images.map((file,i)=>`<div class="photo-card ${p.cover===file?'is-cover':''}"><img src="assets/images/${encodeURIComponent(file)}" alt=""><span class="cover-badge" ${p.cover===file?'':'hidden'}>COVER</span><div class="photo-controls"><span class="filename" title="${esc(file)}">${esc(file)}</span><label class="cover-choice"><input type="radio" name="cover" value="${esc(file)}" ${p.cover===file?'checked':''}> Homepage cover</label><button type="button" class="remove-photo" data-remove="${esc(file)}">REMOVE FROM PROJECT ×</button></div></div>`).join('');
 $('photo-grid').querySelectorAll('input[name=cover]').forEach(r=>r.addEventListener('change',()=>{p.cover=r.value;renderPhotos();dirty();}));
 $('photo-grid').querySelectorAll('[data-remove]').forEach(b=>b.addEventListener('click',()=>{if(!confirm('Gỡ ảnh này khỏi project? File ảnh vẫn được giữ trong repository.'))return;p.images=p.images.filter(x=>x!==b.dataset.remove);if(p.cover===b.dataset.remove)p.cover=p.images[0]||'';renderPhotos();dirty();}));
}
function dirty(){$('save-state').textContent='UNSAVED CHANGES';}
['title','slug','subtitle','category','story'].forEach(id=>$(id).addEventListener('input',dirty));
$('photo-files').addEventListener('change',e=>{pendingFiles=[...e.target.files];$('upload-queue').textContent=pendingFiles.length?`${pendingFiles.length} file(s) selected — ${pendingFiles.map(f=>f.name).join(', ')}`:'';});
async function uploadPhoto(file, index){
 const ext=(file.name.split('.').pop()||'jpg').toLowerCase().replace(/[^a-z0-9]/g,'');
 const safeBase=slugify(file.name.replace(/\.[^.]+$/,''))||'photo';
 const filename=`${Date.now()}-${index+1}-${safeBase}.${ext}`;
 const dataUrl=await new Promise((resolve,reject)=>{const r=new FileReader();r.onload=()=>resolve(r.result);r.onerror=reject;r.readAsDataURL(file);});
 const base64=String(dataUrl).split(',')[1];
 await putFile(`assets/images/${filename}`,base64,`Add ${filename} to portfolio`,undefined,true);
 return filename;
}
async function saveProject(){
 const p=projects.find(x=>x.slug===selectedSlug); if(!p)return;
 const newTitle=$('title').value.trim(), newSlug=slugify($('slug').value.trim());
 if(!newTitle||!newSlug){toast('Project title và slug không được để trống.');return;}
 if(projects.some(x=>x.slug===newSlug&&x.slug!==p.slug)){toast('Slug này đã được project khác sử dụng.');return;}
 const oldSlug=p.slug; const button=$('save-project');button.disabled=true;button.textContent='SAVING…';
 try{
  p.title=newTitle;p.slug=newSlug;p.subtitle=$('subtitle').value.trim();p.category=$('category').value.trim();p.story=$('story').value.trim();
  if(pendingFiles.length){
   $('upload-queue').textContent=`Uploading ${pendingFiles.length} photo(s)…`;
   for(let i=0;i<pendingFiles.length;i++){
    const f=pendingFiles[i];
    if(!/^image\/(jpeg|png|webp|avif)$/.test(f.type)) throw new Error(`Định dạng không hỗ trợ: ${f.name}`);
    if(f.size>15*1024*1024) throw new Error(`${f.name} lớn hơn 15 MB. Hãy resize ảnh trước khi upload.`);
    const filename=await uploadPhoto(f,i);p.images.push(filename);
    if(!p.cover)p.cover=filename;
    $('upload-queue').textContent=`Uploaded ${i+1}/${pendingFiles.length}: ${f.name}`;
   }
   pendingFiles=[];$('photo-files').value='';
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
  selectedSlug=newSlug;renderList();selectProject(newSlug);toast('Đã lưu project và cập nhật GitHub. Website sẽ publish sau khi GitHub Pages build xong.');
 }catch(e){console.error(e);toast(`Không lưu được: ${e.message}`);$('save-state').textContent='SAVE FAILED';}
 finally{button.disabled=false;button.textContent='SAVE PROJECT CHANGES ↗';}
}
$('project-form').addEventListener('submit',e=>{e.preventDefault();saveProject();});
$('new-project').addEventListener('click',async()=>{
 const title=prompt('Tên project mới:');if(!title)return;
 const slug=slugify(title);if(!slug){toast('Tên project chưa hợp lệ.');return;}if(projects.some(p=>p.slug===slug)){toast('Project slug đã tồn tại.');return;}
 const p={slug,number:String(projects.length+1).padStart(2,'0'),title,subtitle:'NEW COLLECTION',category:'COSPLAY PHOTOGRAPHY',story:'',cover:'',images:[]};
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
$('disconnect').addEventListener('click',()=>{sessionStorage.removeItem('raguna-gh-token');sessionStorage.removeItem('raguna-gh-owner');sessionStorage.removeItem('raguna-gh-repo');location.reload();});
$('connect').addEventListener('click',async()=>{
 owner=$('owner').value.trim();repo=$('repo').value.trim();token=$('token').value.trim();
 if(!owner||!repo||!token){toast('Điền đủ username, repository và token.');return;}
 $('connect').disabled=true;$('connect').textContent='CONNECTING…';
 try{const r=await api(`/repos/${owner}/${repo}`);branch=r.default_branch||'main';await loadProjects();sessionStorage.setItem('raguna-gh-token',token);sessionStorage.setItem('raguna-gh-owner',owner);sessionStorage.setItem('raguna-gh-repo',repo);$('auth-panel').hidden=true;$('manager').hidden=false;$('connection-status').textContent=`CONNECTED · ${owner}/${repo} · ${branch}`;renderList();if(projects[0])selectProject(projects[0].slug);toast(`Đã kết nối ${projects.length} project.`);}
 catch(e){toast(`Kết nối thất bại: ${e.message}`);}
 finally{$('connect').disabled=false;$('connect').textContent='CONNECT REPOSITORY ↗';}
});
(async()=>{
 const saved=sessionStorage.getItem('raguna-gh-token');if(!saved)return;
 token=saved;owner=sessionStorage.getItem('raguna-gh-owner')||'cuonglam0105';repo=sessionStorage.getItem('raguna-gh-repo')||'cuonglam0105.github.io';$('owner').value=owner;$('repo').value=repo;$('token').value=token;
 try{const r=await api(`/repos/${owner}/${repo}`);branch=r.default_branch||'main';await loadProjects();$('auth-panel').hidden=true;$('manager').hidden=false;$('connection-status').textContent=`CONNECTED · ${owner}/${repo} · ${branch}`;renderList();if(projects[0])selectProject(projects[0].slug);}
 catch(e){sessionStorage.clear();toast('Phiên kết nối hết hạn hoặc token không hợp lệ. Hãy kết nối lại.');}
})();
})();