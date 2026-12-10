// ---------- Google Drive (Google API, no Claude) ----------
// ⚙️ SETUP: paste your Google Cloud project's OAuth "Client ID" here (see README.md)
const CLIENT_ID = '635932702127-vjuscoapha0n5trcm04ld0t3nur3lvdt.apps.googleusercontent.com';
const SCOPE='https://www.googleapis.com/auth/drive', API='https://www.googleapis.com/drive/v3';
const FOLDER='application/vnd.google-apps.folder', LS='visor.driveFolder';
let token=null, tokenExp=0, tokenClient=null, source='none', driveFolder=null, loadedAt=null, pendingAuth=[];
// ---------- cloud providers: Google Drive here; Dropbox, OneDrive and WebDAV in js/cloud.js ----------
// source==='drive' means "a cloud folder is open"; P() is the provider that serves it.
const PROVS={};let prov='gdrive';
const P=()=>PROVS[prov]||PROVS.gdrive;
function setProv(id){prov=PROVS[id]?id:'gdrive'}
const LSC='emerald.cloud';
function savedCloud(){let s=null;try{s=JSON.parse(localStorage.getItem(LSC)||'null')}catch(e){}
  if(!s){try{const g=JSON.parse(localStorage.getItem(LS)||'null');if(g&&g.id)s={prov:'gdrive',folder:g}}catch(e){}}return s}
function saveCloud(folder){const s={prov,folder};if(prov==='webdav')s.url=(PROVS.webdav.load()||{}).url;
  try{localStorage.setItem(LSC,JSON.stringify(s));if(prov==='gdrive')localStorage.setItem(LS,JSON.stringify(folder))}catch(e){}}
function gisReady(){return new Promise(res=>{const t=setInterval(()=>{if(window.google&&google.accounts&&google.accounts.oauth2){clearInterval(t);res()}},100)})}
async function getToken(interactive){
  if(token&&Date.now()<tokenExp-60000)return token;
  if(!CLIENT_ID)throw {code:'no_client'};
  await gisReady();
  if(!tokenClient)tokenClient=google.accounts.oauth2.initTokenClient({client_id:CLIENT_ID,scope:SCOPE,callback:()=>{}});
  return new Promise((res,rej)=>{
    tokenClient.callback=r=>{if(r.error)return rej({code:'auth',message:r.error});token=r.access_token;tokenExp=Date.now()+r.expires_in*1000;
      try{sessionStorage.setItem('visor.tok',JSON.stringify([token,tokenExp]))}catch(e){}res(token)};
    tokenClient.error_callback=e=>rej({code:'auth',message:e&&e.type});
    tokenClient.requestAccessToken({prompt:interactive?'':'none'});
  });
}
try{const t=JSON.parse(sessionStorage.getItem('visor.tok')||'null');if(t&&Date.now()<t[1]-60000){token=t[0];tokenExp=t[1]}}catch(e){}
async function gfetch(url,asBlob,opt={}){
  const go=tk=>fetch(url,{method:opt.method||'GET',body:opt.body,headers:{Authorization:'Bearer '+tk,...(opt.json?{'Content-Type':'application/json'}:{}),...(opt.headers||{})}});
  let tk=await getToken(true);
  let r=await go(tk);
  if(r.status===401){token=null;tk=await getToken(true);r=await go(tk)}
  if(!r.ok){let m='';try{m=(await r.json()).error.message}catch(e){}throw {code:'http_'+r.status,message:m}}
  return asBlob?r.blob():r.json();
}
function driveMsg(e){
  const c=e&&e.code||'',L=P().label,m=String(e&&e.message||'').slice(0,200);
  if(c==='no_client')return 'The Google Client ID is not set (CLIENT_ID in js/drive.js). See the README.';
  if(c==='auth')return 'Could not sign in to '+L+(m?' ('+m+')':'')+'. Click “Cloud” to try again.';
  if(c==='cors')return 'Could not reach the server. Check the address; if it is right, the server does not allow connections from '+location.origin+' (CORS): see the README.';
  if(c==='net')return 'Could not reach '+L+'. Check your connection.';
  if(c==='big')return m;
  if(c==='http_403')return L+' denied permission'+(m?': '+m:'.');
  if(c==='http_404')return 'File or folder not found in '+L+'.';
  if(c==='http_409'||c==='http_412')return L+' refused: '+(m||'an item with that name already exists')+'.';
  if(c==='http_429'||c.startsWith('http_5'))return L+' did not respond. Try again in a moment.';
  return L+' error'+(m?': '+m:'.');
}
const EXPORT={'application/vnd.google-apps.document':'text/plain','application/vnd.google-apps.spreadsheet':'text/csv','application/vnd.google-apps.presentation':'text/plain'};
function gDownload(d){return P().download(d)}
async function gdDownload(d){
  if(EXPORT[d.mime])return gfetch(`${API}/files/${encodeURIComponent(d.id)}/export?mimeType=${encodeURIComponent(EXPORT[d.mime])}`,true);
  return gfetch(`${API}/files/${encodeURIComponent(d.id)}?alt=media&supportsAllDrives=true`,true);
}
async function showDriveText(leaf){
  const v=$('#view'),d=leaf.drive;if(prov!=='gdrive'){v.innerHTML=`<div class="empty">No preview for this file type.<p class="note">${d.viewUrl?'Use the '+esc(P().short)+' ↗ button above.':'Download it from '+esc(P().label)+'.'}</p></div>`;return}
  if(d.mime==='application/vnd.google-apps.spreadsheet')return showCsv(await (await gDownload(d)).text());
  if(EXPORT[d.mime]){const t=await (await gDownload(d)).text();
    v.innerHTML='<p class="note">Text view exported from Google.</p>';const art=document.createElement('article');art.className='md';art.innerHTML=marked.parse(esc(t));v.appendChild(art);return}
  v.innerHTML='<div class="empty">No preview for this file type.<p class="note">Use the Drive ↗ button above.</p></div>';
}
// ---------- local copy of the structure (instant load) ----------
const IDB={db:null,open(){return this.db||(this.db=new Promise((res,rej)=>{const r=indexedDB.open('emerald',1);r.onupgradeneeded=()=>r.result.createObjectStore('kv');r.onsuccess=()=>res(r.result);r.onerror=()=>rej(r.error)}))},
  async get(k){try{const db=await this.open();return await new Promise(res=>{const q=db.transaction('kv').objectStore('kv').get(k);q.onsuccess=()=>res(q.result);q.onerror=()=>res(null)})}catch(e){return null}},
  async set(k,v){try{const db=await this.open();await new Promise(res=>{const t=db.transaction('kv','readwrite');t.objectStore('kv').put(v,k);t.oncomplete=res;t.onerror=res})}catch(e){}}};
let fromCache=false;
const cacheKey=id=>(prov==='gdrive'?'drive':prov)+':'+id;
function cacheDrive(){if(source==='drive'&&driveFolder&&lastItems)IDB.set(cacheKey(driveFolder.id),{items:lastItems,meta:META,metaId,at:loadedAt.getTime()})}
async function loadFromCache(folder){
  const T=curTab,c=await IDB.get(cacheKey(folder.id));if(T!==curTab||!c||!c.items)return false;
  if(source==='drive'&&root)return false; // the Drive version already arrived
  driveFolder=folder;buildDrive(folder,c.items);lastItems=c.items;
  source='drive';fromCache=true;loadedAt=new Date(c.at);
  META=c.meta||{folders:{},order:{}};metaId=c.metaId||null;META.folders=META.folders||{};META.order=META.order||{};META.notes=META.notes||[];applyCanvas();
  driveStatus();finishLoad(false);return true;
}
function driveStatus(msg){
  const el=$('#dState');
  if(msg!=null){el.innerHTML=msg?`<span>${esc(msg)}</span>`:'';return}
  el.innerHTML=source==='drive'&&driveFolder?`<span class="dot"></span><span>${prov!=='gdrive'?esc(P().short)+' · ':''}${esc(driveFolder.name)}${loadedAt?' · '+(fromCache?'cached ':'')+loadedAt.toLocaleTimeString('en-GB',{hour:'2-digit',minute:'2-digit'}):''}</span>`:'';
  el.classList.toggle('stale',fromCache);el.title=fromCache?'Structure saved in this browser. Click “Refresh” to fetch changes from '+P().label+'.':'Double-click: switch folder';
  $('#dBtn').innerHTML=source==='drive'?ic('refresh',15)+'Refresh':ic('cloud',15)+'Cloud';
  $('#dBtn').title=source==='drive'?'Fetch the latest changes from '+P().label:'Connect Google Drive, Dropbox, OneDrive or your own cloud';
}
const F='nextPageToken,files(id,name,mimeType,parents,size,webViewLink,modifiedTime,lastModifyingUser(displayName,me))';
async function listChildren(id){
  const out=[];let tok='';
  do{const q=encodeURIComponent(`'${id}' in parents and trashed = false`);
    const r=await gfetch(`${API}/files?q=${q}&pageSize=1000&fields=${encodeURIComponent(F)}&supportsAllDrives=true&includeItemsFromAllDrives=true${tok?'&pageToken='+encodeURIComponent(tok):''}`);
    out.push(...(r.files||[]));tok=r.nextPageToken||'';}while(tok);
  return out;
}
async function listAll(rootId){ // walks folder by folder, 6 in parallel
  const all=[],queue=[rootId];let active=0,done=0;
  await new Promise((res,rej)=>{
    const next=()=>{ if(!queue.length&&!active)return res();
      while(active<6&&queue.length){const id=queue.shift();active++;
        listChildren(id).then(fs=>{for(const f of fs){all.push(f);if(f.mimeType===FOLDER)queue.push(f.id)}
          done++;active--;driveStatus('Reading Drive… '+all.length+' items');next()}).catch(rej)}};
    next();});
  return all.map(f=>({id:f.id,title:f.name,mimeType:f.mimeType,parentId:(f.parents||[])[0],fileSize:f.size,viewUrl:f.webViewLink,mtime:f.modifiedTime,by:(f.lastModifyingUser||{}).displayName,me:!!(f.lastModifyingUser||{}).me}));
}
let lastItems=null;
function buildDrive(folder,items){
    const byId=new Map(items.map(f=>[f.id,f]));
    const nodes=new Map(); root={name:folder.name,kids:new Map(),path:'',drive:{id:folder.id,p:folder.p,t:folder.name}}; nodes.set(folder.id,root);
    const pathOf=id=>{
      if(nodes.has(id))return nodes.get(id);
      const f=byId.get(id); if(!f)return null;
      const par=pathOf(f.parentId); if(!par)return null;
      let nm=f.title; if(par.kids.has(nm))nm+=' ('+f.id.slice(-4)+')';
      const n={name:nm,kids:new Map(),path:(par.path?par.path+'/':'')+nm,drive:{id:f.id,p:f.p,t:f.title}}; par.kids.set(nm,n); nodes.set(id,n); return n;
    };
    byName.clear();
    for(const f of items){
      if(f.mimeType===FOLDER){pathOf(f.id);continue}
      if(HIDE(f.title))continue;
      const par=pathOf(f.parentId); if(!par)continue;
      let nm=f.title; if(par.kids.has(nm))nm+=' ('+f.id.slice(-4)+')';
      const leaf={name:nm,size:f.fileSize!=null?+f.fileSize:null,path:(par.path?par.path+'/':'')+nm,drive:{id:f.id,p:f.p,t:f.title,mime:f.mimeType,viewUrl:f.viewUrl,mtime:f.mtime,by:f.by,me:f.me}};
      par.kids.set(nm,leaf); indexLeaf(leaf);
    }
}
async function loadDrive(folder){
  const dup=tabWith(prov,folder);
  if(dup){const empty=!root&&curTab;switchTab(dup);if(empty&&TABS.length>1){TABS.splice(TABS.indexOf(empty),1);drawTabs();saveTabs()}toast('“'+folder.name+'” is already open in another tab');return}
  const T=curTab;if(!root){T.prov=prov;T.folder={...folder}} // so the tab can reload it if you leave before it finishes
  driveFolder=folder; driveStatus(source==='drive'&&root?'Refreshing…':'Connecting to '+P().label+'…');
  try{
    const items=await P().listAll(folder);
    if(T!==curTab)return; // you switched tabs meanwhile: that tab loads it again when you come back
    const keepOpen=source==='drive'&&!!root;
    buildDrive(folder,items);lastItems=items;
    source='drive'; fromCache=false; loadedAt=new Date(); await loadMeta(items); driveStatus(); cacheDrive();
    saveCloud(folder);
    finishLoad(keepOpen);
  }catch(e){if(T!==curTab)return;if(fromCache){driveStatus();toast('Could not refresh: '+driveMsg(e))}else{driveStatus('');if(prov==='gdrive')showDialog(driveMsg(e));else toast(driveMsg(e))}}
}
function showDialog(msg){$('#dlg').classList.add('on');$('#dmsg').textContent=msg||'Search for the folder to link. It is remembered in this browser.';$('#dres').innerHTML=''}
async function findFolders(name,exact){
  const n=name.replace(/\\/g,'').replace(/'/g,"\\'");
  const q=`mimeType = '${FOLDER}' and trashed = false`+(n?` and name ${exact?'=':'contains'} '${n}'`:'');
  const r=await gfetch(`${API}/files?q=${encodeURIComponent(q)}&pageSize=25&orderBy=modifiedTime desc&fields=${encodeURIComponent('files(id,name,modifiedTime)')}`);
  return r.files||[];
}
async function searchFolders(){
  $('#dmsg').textContent='Searching…';$('#dres').innerHTML='';
  try{
    const fs=await findFolders($('#dq').value.trim());
    $('#dmsg').textContent=fs.length?($('#dq').value.trim()?'Pick the folder:':'Recently changed folders. Pick one, or search by name:'):'No folders with that name.';
    fs.forEach(f=>{const li=document.createElement('li');
      const a=document.createElement('span');a.style.cssText='display:flex;gap:10px;align-items:center';a.innerHTML=ic('folder',16)+'<span></span>';a.lastChild.textContent=f.name;
      const s=document.createElement('small');s.textContent=tabWith('gdrive',f)?'open in another tab':f.modifiedTime?'modified '+String(f.modifiedTime).slice(0,10):'';
      li.append(a,s);li.onclick=()=>{$('#dlg').classList.remove('on');loadDrive({id:f.id,name:f.name})};$('#dres').appendChild(li)});
  }catch(e){$('#dmsg').textContent=driveMsg(e)}
}
// Google: connects (needs a click, for the Google popup) and opens the saved folder, or “Doctorado” if there is only one
async function driveButton(){
  newTabIfBusy();setProv('gdrive');const saved=savedCloud();
  try{
    await getToken(true);
    if(saved&&saved.prov==='gdrive'&&saved.folder&&saved.folder.id&&!tabWith('gdrive',saved.folder))return loadDrive(saved.folder);
    const other=TABS.some(t=>t!==curTab&&t.prov==='gdrive'&&t.folder); // Drive is already open in another tab: let them pick a different folder
    if(!other){const fs=await findFolders('Doctorado',true);
      if(fs.length===1)return loadDrive({id:fs[0].id,name:fs[0].name})}
    showDialog(other?'Pick another Drive folder for this tab. Recently changed folders are listed; search to find others.':null);
    if(other){$('#dq').value='';searchFolders()}
  }catch(e){showDialog(driveMsg(e))}
}
// Header button: refresh; reconnect the last cloud; or choose one
function cloudButton(){
  if(source==='drive'&&driveFolder)return loadDrive(driveFolder);
  const s=savedCloud(),pv=s&&PROVS[s.prov];
  if(!pv||!pv.ready())return showConnect();
  if(pv.id==='gdrive')return driveButton();
  if(pv.id==='webdav'&&!pv.hasLogin())return davForm();
  const t=pv.oauth&&tokLoad(pv.id),need=pv.oauth&&!(t&&(t.r||Date.now()<t.exp-60000));
  connectProv(pv.id,need?openAuthWindow():null);
}
$('#dBtn').onclick=cloudButton;$('#dBtn2').onclick=cloudButton;
$('#dgo').onclick=searchFolders;$('#dq').addEventListener('keydown',e=>{if(e.key==='Enter')searchFolders()});
$('#dx').onclick=()=>$('#dlg').classList.remove('on');
$('#dState').ondblclick=()=>{if(source==='drive')pickFolder()};
// ---------- Writing to Drive ----------
const EDITABLE=/\.(md|txt|r|rmd|qmd|py|csv|tsv|json|tex|bib|ya?ml|sh|sql|js|css|html|canvas)$/i;
const UP='https://www.googleapis.com/upload/drive/v3/files';
function ask(title,value,okText){ // own dialog (the viewer doesn't use the browser's prompt/confirm)
  return new Promise(res=>{
    const d=$('#ask');d.querySelector('header').textContent=title;
    const inp=d.querySelector('input');inp.hidden=value==null;inp.value=value||'';
    const ok=d.querySelector('[data-ok]');ok.textContent=okText||'OK';
    const done=v=>{d.classList.remove('on');ok.onclick=null;res(v)};
    ok.onclick=()=>done(value==null?true:inp.value.trim()||null);
    d.querySelector('[data-no]').onclick=()=>done(null);
    inp.onkeydown=e=>{if(e.key==='Enter')ok.click();if(e.key==='Escape')done(null)};
    d.classList.add('on');setTimeout(()=>(value==null?ok:inp).focus(),30);
  });
}
function toast(msg){const t=$('#toast');t.textContent=msg;t.classList.add('on');clearTimeout(t._t);t._t=setTimeout(()=>t.classList.remove('on'),3500)}
async function refreshDrive(){hidePop();await loadDrive(driveFolder)}
async function writeOp(label,fn){
  try{driveStatus(label+'…');if(!busyOn())busy(label.replace(/^\d+ files? uploaded.*/,'Uploading')+'…');await fn();busyDone();toast('✓ '+label);await refreshDrive()}
  catch(e){busyDone();driveStatus();toast('Failed: '+driveMsg(e))}
}
async function newFolder(n){
  const name=await ask('New folder inside “'+n.name+'”','');if(!name)return;
  writeOp('Folder created',()=>P().mkdir(n.drive,name));
}
async function newNote(n){
  let name=await ask('New file in “'+n.name+'” (note.md, script.R, data.csv…)','note.md');if(!name)return;
  if(!/\.\w+$/.test(name))name+='.md';
  const md=/\.md$/i.test(name),type=md?'text/markdown':'text/plain';
  writeOp('File created',()=>P().upload(n.drive,name,new Blob([md?'# '+name.replace(/\.\w+$/,'')+'\n\n':''],{type}),type));
}
function multipart(meta,blob){
  const fd=new FormData();fd.append('metadata',new Blob([JSON.stringify(meta)],{type:'application/json'}));fd.append('file',blob);
  return gfetch(`${UP}?uploadType=multipart&fields=id`,false,{method:'POST',body:fd});
}
function uploadFiles(n,fs){
  writeOp(fs.length+(fs.length>1?' files uploaded to ':' file uploaded to ')+n.name,async()=>{
    const tot=fs.reduce((a,f)=>a+(f.size||0),0);let done=0;
    for(let i=0;i<fs.length;i++){driveStatus('Uploading '+(i+1)+'/'+fs.length+'…');
      busy(`Uploading ${fs.length>1?(i+1)+' of '+fs.length+' · ':''}${fs[i].name} → ${n.name}`,tot?done/tot:i/fs.length,true);
      await P().upload(n.drive,fs[i].name,fs[i]);done+=fs[i].size||0}
    busy('Uploaded. Refreshing…',1)});
}
function uploadTo(n){
  const inp=document.createElement('input');inp.type='file';inp.multiple=true;
  inp.onchange=()=>{const fs=[...inp.files];if(fs.length)uploadFiles(n,fs)};
  inp.click();
}
async function renameItem(x){
  const name=await ask('Rename',x.name);if(!name||name===x.name)return;
  writeOp('Renamed',()=>P().rename(x.drive,name));
}
async function trashItem(x){
  const dav=prov==='webdav',ok=await ask((dav?'Delete “':'Move “')+x.name+'”'+(dav?'':' to the trash')+'?'+(x.kids?' (with everything inside)':'')+' '+P().trashNote,null,dav?'Delete':'Move to trash');if(!ok)return;
  $('#pane').classList.remove('on');
  writeOp(dav?'Deleted':'Moved to trash',()=>P().trash(x.drive));
}
async function editFile(leaf){
  resetView();
  const v=$('#view');let txt;
  try{txt=await leafText(leaf)}catch(e){return toast('Failed: '+driveMsg(e))}
  v.innerHTML='';const wrap=document.createElement('div');wrap.className='editor';
  const ta=document.createElement('textarea');ta.value=txt;ta.spellcheck=false;
  const bar=document.createElement('div');bar.className='edbar';
  bar.innerHTML='<button class="btn pri" data-s>'+ic('save',14)+'Save</button><button class="btn" data-c>Cancel</button><span class="note" style="margin:0">Ctrl/⌘ + S to save</span>';
  wrap.append(bar,ta);v.appendChild(wrap);ta.focus();
  const save=async()=>{
    try{driveStatus('Saving…');
      await P().update(leaf.drive,new Blob([ta.value],{type:leaf.drive.mime||'text/plain'}));
      blobCache.delete(leaf.drive.id);const u=urlCache.get(leaf.drive.id);if(u){URL.revokeObjectURL(u);urlCache.delete(leaf.drive.id)}
      leaf.size=new Blob([ta.value]).size;driveStatus();toast('✓ Saved to '+P().label);openFile(leaf);pushRecent(leaf,'edited');
    }catch(e){driveStatus();toast('Failed: '+driveMsg(e))}
  };
  bar.querySelector('[data-s]').onclick=save;bar.querySelector('[data-c]').onclick=()=>openFile(leaf);
  ta.addEventListener('keydown',e=>{if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='s'){e.preventDefault();save()}
    if(e.key==='Tab'){e.preventDefault();const s=ta.selectionStart;ta.setRangeText('  ',s,ta.selectionEnd,'end')}});
}
// draggable splitter
$('#split').addEventListener('pointerdown',e=>{const mv=ev=>document.getElementById('app').style.setProperty('--w',Math.max(200,Math.min(700,ev.clientX))+'px');
  addEventListener('pointermove',mv);addEventListener('pointerup',()=>removeEventListener('pointermove',mv),{once:true})});

// ---------- Google Drive as a provider ----------
PROVS.gdrive={id:'gdrive',label:'Google Drive',short:'Drive',ready:()=>!!CLIENT_ID,blurb:'Your Google Drive, shared drives included.',
  caps:{history:1,trash:1,news:1},trashNote:'It can be restored from the Drive trash for 30 days.',
  listAll:f=>listAll(f.id),download:gdDownload,
  upload:async(par,name,blob,type)=>({id:(await multipart({name,parents:[par.id],...(type?{mimeType:type}:{})},blob)).id}),
  update:(d,blob)=>gfetch(`${UP}/${encodeURIComponent(d.id)}?uploadType=media&fields=id`,false,{method:'PATCH',body:blob,headers:blob.type?{'Content-Type':blob.type}:{}}),
  mkdir:(par,name)=>gfetch(`${API}/files?fields=id`,false,{method:'POST',json:1,body:JSON.stringify({name,mimeType:FOLDER,parents:[par.id]})}),
  rename:(d,name)=>gfetch(`${API}/files/${encodeURIComponent(d.id)}?fields=id`,false,{method:'PATCH',json:1,body:JSON.stringify({name})}),
  move:(d,from,to)=>gfetch(`${API}/files/${encodeURIComponent(d.id)}?addParents=${encodeURIComponent(to.id)}&removeParents=${encodeURIComponent(from.id)}&fields=id`,false,{method:'PATCH',json:1,body:'{}'}),
  trash:d=>gfetch(`${API}/files/${encodeURIComponent(d.id)}?fields=id`,false,{method:'PATCH',json:1,body:JSON.stringify({trashed:true})})};
