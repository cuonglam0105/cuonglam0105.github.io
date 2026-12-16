'use strict';
function startStudio45(ctx){
 const {projects,settings,selected,photoURL,toast,namespace}=ctx;
 const $=id=>document.getElementById(id);
 const make=(tag,text,cls='')=>{
   const el=document.createElement(tag);
   if(text!=null)el.textContent=text;
   el.className=cls;
   return el;
 };
 function button(text,fn,cls='btn small'){
   const el=make('button',text,cls);
   el.type='button';
   el.onclick=fn;
   return el;
 }
 const photo=file=>{
   const img=new Image();
   img.alt=file;img.loading='lazy';img.src=photoURL(file);
   return img;
 };
 const size=n=>n==null?'—':n>=1048576?(n/1048576).toFixed(1)+' MB':Math.ceil(n/1024)+' KB';
 const note=text=>$('studio-note').textContent=text;
 document.querySelectorAll('[data-dismiss]').forEach(b=>b.onclick=()=>b.closest('dialog').close());
 const files=new Map(), memberships=new Map();
 let complete=false, picker=null, chosen=new Set();
 const trafficKey='raguna.traffic:'+namespace;
 let traffic=null;
 try{traffic=JSON.parse(localStorage.getItem(trafficKey))}catch{}
 function renderTraffic(){
   if(!traffic)return;
   $('stat-visits').textContent=traffic.total.toLocaleString('vi-VN')+' phiên';
   $('traffic-info').textContent='CSV · '+traffic.period;
 }
 $('traffic-clear').onclick=()=>{
   traffic=null;
   try{localStorage.removeItem(trafficKey)}catch{}
   $('traffic-info').textContent='';indexProjects();
 };
 $('traffic-file').onchange=async event=>{
   const file=event.target.files[0];if(!file)return;
   event.target.value='';
   try{
     const lines=(await file.text()).split(/\r?\n/).map(s=>s.trim()).filter(s=>s&&!s.startsWith('#'));
     const header=lines.findIndex(l=>/(date|ngày)/i.test(l)&&/(sessions|phiên)/i.test(l));
     if(header<0)throw Error('Không tìm thấy cột ngày và số phiên.');
     const separator=lines[header].includes(';')?';':',';
     const split=line=>line.split(separator).map(x=>x.trim().replace(/^"|"$/g,'').toLowerCase());
     const cols=split(lines[header]), date=cols.findIndex(c=>['date','ngày'].includes(c));
     const sessions=cols.findIndex(c=>['sessions','phiên','số phiên'].includes(c));
     const days=new Map();
     for(const row of lines.slice(header+1)){
       const fields=split(row),day=fields[date]?.replaceAll('-','');
       if(!/^\d{8}$/.test(day))continue;
       if(fields.length!==cols.length||!/^\d+$/.test(fields[sessions])||days.has(day))throw Error('Cần một dòng cho mỗi ngày, số phiên viết liền.');
       days.set(day,Number(fields[sessions]));
     }
     if(!days.size)throw Error('Không đọc được dữ liệu. Dùng ngày dạng YYYYMMDD.');
     const dates=[...days.keys()].sort();
     const format=d=>d.slice(6)+'/'+d.slice(4,6)+'/'+d.slice(0,4);
     traffic={total:[...days.values()].reduce((a,b)=>a+b,0),period:format(dates[0])+' – '+format(dates.at(-1))};
     renderTraffic();
     localStorage.setItem(trafficKey,JSON.stringify(traffic));
   }catch(err){$('traffic-info').textContent=err.message}
 };
 function indexProjects(){
   memberships.clear();
   function add(file,p){
     if(!file)return;
     if(!files.has(file))files.set(file,{name:file});
     if(!memberships.has(file))memberships.set(file,new Set());
     if(p)memberships.get(file).add(p);
   }
   for(const p of projects())for(const f of [p.cover,p.seoImage,...p.images])add(f,p);
   const s=settings();
   [s.heroImage,s.about?.image,s.seo?.image,...(s.approach?.filmstrip||[]),...(s.approach?.cards||[]).map(c=>c.image)].forEach(f=>add(f));
   $('stat-projects').textContent=projects().length;
   $('stat-public').textContent=projects().filter(p=>p.status==='published'&&p.published!==false&&!p.archived).length+' công khai';
   $('stat-images').textContent=files.size;
   $('stat-used').textContent=[...memberships.values()].filter(m=>m.size).length+' ảnh thuộc bộ';
   $('stat-size').textContent=complete?size([...files.values()].reduce((n,f)=>n+(f.size||0),0)):'—';
   $('stat-visits').textContent=s.analytics?.enabled&&s.analytics?.measurementId?'GA4 ↗':'Chưa bật';
   renderTraffic();
   const ga=$('stat-ga');
   ga.textContent='Cấu hình GA4 ↗';ga.href='#analytics-panel';
   if(s.analytics?.enabled&&s.analytics?.measurementId){
     ga.href='https://analytics.google.com/analytics/web/';ga.target='_blank';ga.rel='noopener';
     ga.textContent='Xem lượt truy cập tại GA4 ↗';
   }
 }
 async function refresh(){
   $('refresh-library').disabled=true;
   note('Đang kiểm tra thư viện GitHub…');
   try{
     const data=await ctx.tree();
     if(!Array.isArray(data.tree)||data.truncated)throw Error('Danh sách tệp chưa đầy đủ');
     files.clear();
     for(const f of data.tree){
       if(f.type!=='blob'||!/^assets\/images\/[^/]+\.(png|jpe?g|webp|gif|avif)$/i.test(f.path))continue;
       const name=f.path.slice(14);
       files.set(name,{name,size:f.size,sha:f.sha});
     }
     complete=true;note('Đã đồng bộ thư viện. Bản nháp biểu mẫu tự lưu trên trình duyệt này.');
   }catch(e){
     complete=false;note('Chỉ hiển thị ảnh đã biết. Không đọc được toàn bộ thư viện: '+e.message);
   }finally{
     indexProjects();$('refresh-library').disabled=false;
     if($('media-box').open)renderGrid();
   }
 }
 $('refresh-library').onclick=refresh;
 function destinations(select,placeholder){
   select.replaceChildren(new Option(placeholder,''));
   projects().forEach(p=>select.add(new Option(p.title+' · '+p.slug,p.slug)));
 }
 function showLibrary(target=null){
   picker=target;chosen.clear();indexProjects();
   $('media-heading').textContent=picker?'Chọn ảnh':'Media Library';
   $('media-search').value='';
   destinations($('media-filter'),'Tất cả bộ ảnh');
   $('media-filter').add(new Option('Không thuộc bộ nào',':free'));
   for(const id of ['media-all','media-clear','media-assign'])$(id).hidden=!!target;
   renderGrid();$('media-box').showModal();
 }
 function updateSelection(){
   const nodes=$('media-grid').children;
   for(const el of nodes){
     const active=picker?el.dataset.file===picker.value:chosen.has(el.dataset.file);
     el.classList.toggle('selected',active);
     el.firstChild.setAttribute('aria-pressed',String(active));
   }
   $('media-total').textContent=nodes.length+' ảnh'+(picker?'':' · '+chosen.size+' đã chọn');
   $('media-assign').disabled=$('media-clear').disabled=!chosen.size;
 }
 function renderGrid(){
   const filter=$('media-filter').value,query=$('media-search').value.toLowerCase().trim();
   const grid=$('media-grid');grid.replaceChildren();grid.scrollTop=0;
   const rows=[...files.values()].sort((a,b)=>$('media-sort').value==='size'?(b.size||0)-(a.size||0):a.name.localeCompare(b.name));
   for(const {name, size:bytes} of rows){
     const owners=[...(memberships.get(name)||[])];
     if(filter && (filter===':free'?owners.length:!owners.some(p=>p.slug===filter)))continue;
     const label=owners.map(p=>p.title).join(', ')||'Ngoài bộ ảnh';
     if(!(name+' '+label).toLowerCase().includes(query))continue;
     const tile=make('div',null,'media-tile');tile.dataset.file=name;
     const pick=button(name,()=>{
       if(picker){
         if(![...picker.options].some(o=>o.value===name))picker.add(new Option(name,name));
         picker.value=name;
         for(const type of ['input','change'])picker.dispatchEvent(new Event(type,{bubbles:true}));
         $('media-box').close();
       }else{
         if(chosen.has(name))chosen.delete(name);else chosen.add(name);
         updateSelection();
       }
     },'pick-media');
     pick.title=name;pick.prepend(photo(name));
     const zoom=button('Xem lớn ↗ · '+size(bytes),()=>{
       $('media-full').src=photoURL(name);$('media-full').alt=name;
       $('media-caption').textContent=name+' · '+label;
       $('media-large').showModal();
     },'zoom-media');
     tile.append(pick,make('small',label),zoom);grid.append(tile);
   }
   updateSelection();
 }
 $('open-library').onclick=()=>showLibrary();
 $('media-filter').onchange=$('media-sort').onchange=$('media-search').oninput=renderGrid;
 $('media-all').onclick=()=>{for(const row of $('media-grid').children)chosen.add(row.dataset.file);updateSelection()};
 $('media-clear').onclick=()=>{chosen.clear();updateSelection()};
 for(const id of ['site-seo-image','hero-image-select','about-image-select','approach-card1-image','approach-card2-image','approach-card3-image','seo-image']){
   const el=$(id);
   const launch=button('CHỌN ẢNH TỪ THƯ VIỆN',()=>showLibrary(el),'btn small picker-launch');
   (el.closest('label')||el).after(launch);
 }

 // Stage files locally; a single commit attaches all successful uploads.
 let batch=[],busy=false;
 function showBatch(){
   const prev=$('batch-default').value;
   destinations($('batch-default'),'Chọn bộ nhận ảnh');
   $('batch-default').value=prev||selected()||'';
   $('batch-area').hidden=false;renderBatch();
   $('batch-area').scrollIntoView({block:'center'});
 }
 function release(item){if(item.url)URL.revokeObjectURL(item.url)}
 function renderBatch(){
   const box=$('batch-list');box.replaceChildren();
   for(const item of batch){
     const row=make('div',null,'batch-row');
     const img=new Image();img.src=item.url||photoURL(item.name);img.alt=item.name;
     const dest=make('select');destinations(dest,'Chọn bộ nhận ảnh');dest.value=item.slug;
     dest.setAttribute('aria-label','Bộ nhận '+item.name);
     dest.onchange=()=>item.slug=dest.value;
     item.status=make('small',item.result||'Chờ');
     row.append(img,make('span',item.name),dest,item.status,button('BỎ',()=>{
       release(item);batch=batch.filter(x=>x!==item);renderBatch();
     }));
     box.append(row);
   }
   $('batch-start').disabled=!batch.length||busy;
   $('batch-start').textContent=batch.length?'TẢI LÊN & LƯU ('+batch.length+')':'TẢI LÊN & LƯU';
 }
 $('open-batch').onclick=showBatch;
 $('media-assign').onclick=()=>{
   $('media-box').close();showBatch();
   for(const name of chosen)batch.push({name,stored:name,slug:$('batch-default').value});
   renderBatch();
 };
 $('batch-files').onchange=e=>{
   for(const file of e.target.files){
     try{ctx.validate(file)}catch(err){toast(err.message);continue}
     batch.push({file,name:file.name,url:URL.createObjectURL(file),slug:$('batch-default').value});
   }
   e.target.value='';renderBatch();
 };
 $('batch-apply').onclick=()=>{
   if(!$('batch-default').value)return toast('Chọn bộ nhận ảnh trước.');
   batch.forEach(item=>item.slug=$('batch-default').value);renderBatch();
 };
 $('batch-cancel').onclick=()=>{
   if(batch.length&&!confirm('Bỏ danh sách ảnh đang chờ?'))return;
   batch.forEach(release);batch=[];$('batch-area').hidden=true;$('batch-status').textContent='';
 };
 async function store(item,i){
   if(item.stored)return;
   const file=item.file;
   const blob=new Blob(['blob '+file.size+'\0',file]);
   const digest=await crypto.subtle.digest('SHA-1',await blob.arrayBuffer());
   const sha=Array.from(new Uint8Array(digest),b=>b.toString(16).padStart(2,'0')).join('');
   const match=[...files.values()].find(f=>f.sha===sha);
   if(match){item.stored=match.name;return}
   item.stored=await ctx.upload(file,i,t=>item.status.textContent=t);
   files.set(item.stored,{name:item.stored,size:file.size,sha});
   ctx.preview(item.stored,file);
 }
 $('batch-start').onclick=async()=>{
   if(busy||!batch.length)return;
   if(batch.some(x=>!projects().some(p=>p.slug===x.slug)))return toast('Chọn bộ nhận cho từng ảnh.');
   if(ctx.saving())return toast('Đang lưu biểu mẫu. Đợi đồng bộ xong rồi tải ảnh.');
   if(batch.some(x=>x.file)){
     if($('refresh-library').disabled)return toast('Thư viện đang đồng bộ, hãy thử lại sau vài giây.');
     await refresh();
     if(!complete)return toast('Cần đồng bộ thư viện để kiểm tra ảnh trùng.');
   }
   if(busy||!batch.length||ctx.saving())return;
   if(batch.some(x=>!projects().some(p=>p.slug===x.slug)))return toast('Chọn bộ nhận cho từng ảnh.');
   busy=true;ctx.lock(true);
   const status=$('batch-status');
   const locks=[...$('manager').children].filter(el=>el.id!=='studio-overview');
   locks.push(...$('studio-overview').querySelectorAll('.studio-actions'),$('batch-list'),$('refresh-library'));
   locks.forEach(el=>el.inert=true);
   try{
     for(const [i,item] of batch.entries()){
       status.textContent='Đang xử lý '+(i+1)+' / '+batch.length;
       try{await store(item,i);item.status.textContent='Sẵn sàng'}
       catch(err){item.result=err.message;item.status.textContent=item.result}
     }
     const ready=batch.filter(x=>x.stored);
     if(ready.length){
       status.textContent='Đang lưu danh mục…';
       const count=await ctx.attach(ready);
       ready.forEach(release);batch=batch.filter(x=>!x.stored);
       status.textContent='Đã thêm '+count+' ảnh vào các bộ. Bỏ qua '+(ready.length-count)+' ảnh đã có. Còn '+batch.length+' ảnh lỗi.';
     }else status.textContent='Chưa tải được ảnh. Kiểm tra lỗi từng dòng và thử lại.';
   }catch(err){status.textContent='Chưa lưu danh mục. '+err.message+' Bấm lưu lại để dùng các tệp đã tải.'}
   finally{
     locks.forEach(el=>el.inert=false);
     busy=false;ctx.lock(false);renderBatch();indexProjects();
   }
 };
 window.addEventListener('beforeunload',e=>{if(batch.length){e.preventDefault();e.returnValue=''}});
 // Persist just the edited fields, never the connection form or selected file bytes.
 const drafts=new Map(),panels=new Map();
 const prefix='raguna.draft.v45:'+namespace+':';
 let restoring=false;
 for(const panel of document.querySelectorAll('#manager section.panel:not(#studio-overview)')){
   const id=panel.querySelector('button[id^="save-"]')?.id;
   if(!id)continue;
   panels.set(id,panel);
   const hint=make('small','','local-draft');
   panel.querySelector('.panel-head')?.after(hint);
 }
 function panelKey(id){return id==='save-project'?'project/'+selected():id}
 function drawDrafts(){
   $('open-drafts').textContent='BẢN NHÁP ('+drafts.size+')';
   for(const [id,panel] of panels){
     const el=panel.querySelector('.local-draft');
     if(el)el.textContent=drafts.has(panelKey(id))?'Có bản nháp trên máy · Mở Bản nháp để khôi phục':'';
   }
 }
 function removeDraft(key,version){
   if(!version || drafts.get(key)!==version)return;
   drafts.delete(key);
   try{localStorage.removeItem(prefix+key)}catch{}
   drawDrafts();
 }
 try{
   for(let i=0;i<localStorage.length;i++){
     const key=localStorage.key(i);
     if(!key?.startsWith(prefix))continue;
     try{
       const draft=JSON.parse(localStorage.getItem(key));
       if(draft?.fields && panels.has(draft.panel))drafts.set(key.slice(prefix.length),draft);
     }catch{}
   }
 }catch{toast('Trình duyệt không cho phép lưu nháp.')}
 function capture(event){
   if(restoring)return;
   const el=event.target;
   if(el.type==='file'||el.type==='password'||el.id==='site-seo-verification')return;
   const strip=el.closest('#filmstrip-image-choices');
   if(!strip&&(!el.id||!el.matches('select,textarea,input')))return;
   const panel=el.closest('.panel');
   const id=panel?.querySelector('button[id^="save-"]')?.id;
   if(!panels.has(id))return;
   const key=panelKey(id);
   const fields={...drafts.get(key)?.fields};
   if(strip)fields.filmstrip=[...strip.querySelectorAll(':checked')].map(x=>x.value);
   else fields[el.id]=el.type==='checkbox'?el.checked:el.value;
   const record={fields,panel:id,time:Date.now(),title:panel.querySelector('h2')?.textContent||id};
   drafts.set(key,record);
   try{localStorage.setItem(prefix+key,JSON.stringify(record));drawDrafts()}
   catch{note('Không thể lưu nháp trên máy. Hãy lưu lên GitHub trước khi đóng tab.')}
 }
 for(const type of ['input','change'])$('manager').addEventListener(type,capture);
 function recover(key,draft){
   const panel=panels.get(draft.panel);
   if(key.startsWith('project/')){
     const slug=key.slice(8);
     if(!projects().some(p=>p.slug===slug))return toast('Bộ ảnh đã đổi đường dẫn hoặc bị gỡ.');
     if(selected()!==slug){
       if($('photo-files').files.length)return toast('Hãy xử lý ảnh đang chờ trước khi đổi bộ.');
       ctx.select(slug);
     }
   }
   restoring=true;
   try{
     for(const [id,value] of Object.entries(draft.fields)){
       let el=$(id);
       if(id==='filmstrip'){
         el=$('filmstrip-image-choices');
         el.querySelectorAll('input').forEach(o=>o.checked=value.includes(o.value));
       }else{
         if(!el||!panel.contains(el)||!el.matches('input,textarea,select')||['file','password'].includes(el.type))continue;
         if(el.type==='checkbox')el.checked=!!value;
         else{
           if(el.tagName==='SELECT'&&value&&files.has(value)&&![...el.options].some(o=>o.value===value))el.add(new Option(value,value));
           el.value=value;
         }
       }
       for(const t of ['input','change'])el.dispatchEvent(new Event(t,{bubbles:true}));
     }
   }finally{restoring=false}
   $('draft-box').close();
   panel.scrollIntoView({block:'start'});
   toast('Đã khôi phục biểu mẫu. Kiểm tra rồi bấm lưu để đăng.');
 }
 $('open-drafts').onclick=()=>{
   const list=$('draft-list');list.replaceChildren();
   if(!drafts.size)list.textContent='Chưa có bản nháp.';
   for(const [key,draft] of [...drafts].sort((a,b)=>b[1].time-a[1].time)){
     const row=make('div',null,'draft-row');
     row.append(make('span',draft.title+' · '+new Date(draft.time).toLocaleString('vi-VN')),
       button('KHÔI PHỤC',()=>recover(key,draft)),
       button('XÓA NHÁP',()=>{if(confirm('Xóa bản nháp này trên máy?')){removeDraft(key,draft);row.remove()}}));
     list.append(row);
   }
   $('draft-box').showModal();
 };
 indexProjects();drawDrafts();refresh();
 return {
   update(){indexProjects();drawDrafts()},
   snapshot(id){
     const key=panelKey(id),version=drafts.get(key);
     if(version && Object.entries(version.fields).some(([field,value])=>{
       if(field==='filmstrip')return JSON.stringify(value)!==JSON.stringify([...$('filmstrip-image-choices').querySelectorAll(':checked')].map(x=>x.value));
       const input=$(field);
       return !input||value!==(input.type==='checkbox'?input.checked:input.value);
     }))return indexProjects;
     return ()=>{removeDraft(key,version);indexProjects()};
   }
 };
}
