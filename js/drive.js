// ---------- Google Drive (API de Google, sin Claude) ----------
// ⚙️ CONFIGURACIÓN: pega aquí el "ID de cliente" OAuth de tu proyecto de Google Cloud (ver README.md)
const CLIENT_ID = '635932702127-vjuscoapha0n5trcm04ld0t3nur3lvdt.apps.googleusercontent.com';
const SCOPE='https://www.googleapis.com/auth/drive', API='https://www.googleapis.com/drive/v3';
const FOLDER='application/vnd.google-apps.folder', LS='visor.driveFolder';
let token=null, tokenExp=0, tokenClient=null, source='none', driveFolder=null, loadedAt=null, pendingAuth=[];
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
  const c=e&&e.code||'';
  if(c==='no_client')return 'Falta configurar el ID de cliente de Google (CLIENT_ID en index.html). Mira el README.';
  if(c==='auth')return 'No se pudo iniciar sesión con Google ('+String(e.message||'')+'). Vuelve a pulsar «Google Drive».';
  if(c==='http_403')return 'Google no dio permiso: '+String(e.message||'').slice(0,200);
  if(c==='http_404')return 'No se encontró el archivo o la carpeta en Drive.';
  if(c==='http_429'||c.startsWith('http_5'))return 'Google Drive no respondió. Intenta de nuevo en un momento.';
  return 'Error con Drive'+(e&&e.message?': '+String(e.message).slice(0,200):'.');
}
const EXPORT={'application/vnd.google-apps.document':'text/plain','application/vnd.google-apps.spreadsheet':'text/csv','application/vnd.google-apps.presentation':'text/plain'};
async function gDownload(d){
  if(EXPORT[d.mime])return gfetch(`${API}/files/${encodeURIComponent(d.id)}/export?mimeType=${encodeURIComponent(EXPORT[d.mime])}`,true);
  return gfetch(`${API}/files/${encodeURIComponent(d.id)}?alt=media&supportsAllDrives=true`,true);
}
async function showDriveText(leaf){
  const v=$('#view'),d=leaf.drive;
  if(d.mime==='application/vnd.google-apps.spreadsheet')return showCsv(await (await gDownload(d)).text());
  if(EXPORT[d.mime]){const t=await (await gDownload(d)).text();
    v.innerHTML='<p class="note">Vista de texto exportada desde Google.</p>';const art=document.createElement('article');art.className='md';art.innerHTML=marked.parse(esc(t));v.appendChild(art);return}
  v.innerHTML='<div class="empty">Sin vista previa para este tipo de archivo.<p class="note">Usa «Abrir en Drive ↗» arriba.</p></div>';
}
// ---------- copia local de la estructura (carga instantánea) ----------
const IDB={db:null,open(){return this.db||(this.db=new Promise((res,rej)=>{const r=indexedDB.open('emerald',1);r.onupgradeneeded=()=>r.result.createObjectStore('kv');r.onsuccess=()=>res(r.result);r.onerror=()=>rej(r.error)}))},
  async get(k){try{const db=await this.open();return await new Promise(res=>{const q=db.transaction('kv').objectStore('kv').get(k);q.onsuccess=()=>res(q.result);q.onerror=()=>res(null)})}catch(e){return null}},
  async set(k,v){try{const db=await this.open();await new Promise(res=>{const t=db.transaction('kv','readwrite');t.objectStore('kv').put(v,k);t.oncomplete=res;t.onerror=res})}catch(e){}}};
let fromCache=false;
function cacheDrive(){if(source==='drive'&&driveFolder&&lastItems)IDB.set('drive:'+driveFolder.id,{items:lastItems,meta:META,metaId,at:loadedAt.getTime()})}
async function loadFromCache(folder){
  const c=await IDB.get('drive:'+folder.id);if(!c||!c.items)return false;
  if(source==='drive'&&root)return false; // ya llegó la versión de Drive
  driveFolder=folder;buildDrive(folder,c.items);lastItems=c.items;
  source='drive';fromCache=true;loadedAt=new Date(c.at);
  META=c.meta||{folders:{},order:{}};metaId=c.metaId||null;META.folders=META.folders||{};META.order=META.order||{};META.notes=META.notes||[];applyCanvas();
  driveStatus();finishLoad(false);return true;
}
function driveStatus(msg){
  const el=$('#dState');
  if(msg!=null){el.innerHTML=msg?`<span>${esc(msg)}</span>`:'';return}
  el.innerHTML=source==='drive'&&driveFolder?`<span class="dot"></span><span>${esc(driveFolder.name)}${loadedAt?' · '+(fromCache?'copia de ':'')+loadedAt.toLocaleTimeString('es',{hour:'2-digit',minute:'2-digit'}):''}</span>`:'';
  el.classList.toggle('stale',fromCache);el.title=fromCache?'Estructura guardada en este navegador. Pulsa «Actualizar» para traer los cambios de Drive.':'';
  $('#dBtn').innerHTML=source==='drive'?ic('refresh',15)+'Actualizar':ic('cloud',15)+'Google Drive';
}
const F='nextPageToken,files(id,name,mimeType,parents,size,webViewLink,modifiedTime,lastModifyingUser(displayName,me))';
async function listChildren(id){
  const out=[];let tok='';
  do{const q=encodeURIComponent(`'${id}' in parents and trashed = false`);
    const r=await gfetch(`${API}/files?q=${q}&pageSize=1000&fields=${encodeURIComponent(F)}&supportsAllDrives=true&includeItemsFromAllDrives=true${tok?'&pageToken='+encodeURIComponent(tok):''}`);
    out.push(...(r.files||[]));tok=r.nextPageToken||'';}while(tok);
  return out;
}
async function listAll(rootId){ // recorre carpeta por carpeta, 6 en paralelo
  const all=[],queue=[rootId];let active=0,done=0;
  await new Promise((res,rej)=>{
    const next=()=>{ if(!queue.length&&!active)return res();
      while(active<6&&queue.length){const id=queue.shift();active++;
        listChildren(id).then(fs=>{for(const f of fs){all.push(f);if(f.mimeType===FOLDER)queue.push(f.id)}
          done++;active--;driveStatus('Leyendo Drive… '+all.length+' elementos');next()}).catch(rej)}};
    next();});
  return all.map(f=>({id:f.id,title:f.name,mimeType:f.mimeType,parentId:(f.parents||[])[0],fileSize:f.size,viewUrl:f.webViewLink,mtime:f.modifiedTime,by:(f.lastModifyingUser||{}).displayName,me:!!(f.lastModifyingUser||{}).me}));
}
let lastItems=null;
function buildDrive(folder,items){
    const byId=new Map(items.map(f=>[f.id,f]));
    const nodes=new Map(); root={name:folder.name,kids:new Map(),path:'',drive:{id:folder.id}}; nodes.set(folder.id,root);
    const pathOf=id=>{
      if(nodes.has(id))return nodes.get(id);
      const f=byId.get(id); if(!f)return null;
      const par=pathOf(f.parentId); if(!par)return null;
      let nm=f.title; if(par.kids.has(nm))nm+=' ('+f.id.slice(-4)+')';
      const n={name:nm,kids:new Map(),path:(par.path?par.path+'/':'')+nm,drive:{id:f.id}}; par.kids.set(nm,n); nodes.set(id,n); return n;
    };
    byName.clear();
    for(const f of items){
      if(f.mimeType===FOLDER){pathOf(f.id);continue}
      if(HIDE(f.title))continue;
      const par=pathOf(f.parentId); if(!par)continue;
      let nm=f.title; if(par.kids.has(nm))nm+=' ('+f.id.slice(-4)+')';
      const leaf={name:nm,size:f.fileSize!=null?+f.fileSize:null,path:(par.path?par.path+'/':'')+nm,drive:{id:f.id,mime:f.mimeType,viewUrl:f.viewUrl,mtime:f.mtime,by:f.by,me:f.me}};
      par.kids.set(nm,leaf); indexLeaf(leaf);
    }
}
async function loadDrive(folder){
  driveFolder=folder; driveStatus(source==='drive'&&root?'Actualizando…':'Conectando con Drive…');
  try{
    const items=await listAll(folder.id);
    const keepOpen=source==='drive'&&!!root;
    buildDrive(folder,items);lastItems=items;
    source='drive'; fromCache=false; loadedAt=new Date(); await loadMeta(items); driveStatus(); cacheDrive();
    try{localStorage.setItem(LS,JSON.stringify(folder))}catch(e){}
    finishLoad(keepOpen);
  }catch(e){if(fromCache){driveStatus();toast('No se pudo actualizar desde Drive: '+driveMsg(e))}else{driveStatus('');showDialog(driveMsg(e))}}
}
function showDialog(msg){$('#dlg').classList.add('on');$('#dmsg').textContent=msg||'Busca la carpeta que quieres vincular. Queda guardada en este navegador.';$('#dres').innerHTML=''}
async function findFolders(name,exact){
  const n=name.replace(/\\/g,'').replace(/'/g,"\\'");
  const q=`mimeType = '${FOLDER}' and trashed = false`+(n?` and name ${exact?'=':'contains'} '${n}'`:'');
  const r=await gfetch(`${API}/files?q=${encodeURIComponent(q)}&pageSize=25&orderBy=modifiedTime desc&fields=${encodeURIComponent('files(id,name,modifiedTime)')}`);
  return r.files||[];
}
async function searchFolders(){
  $('#dmsg').textContent='Buscando…';$('#dres').innerHTML='';
  try{
    const fs=await findFolders($('#dq').value.trim());
    $('#dmsg').textContent=fs.length?'Elige la carpeta:':'No encontré carpetas con ese nombre.';
    fs.forEach(f=>{const li=document.createElement('li');
      const a=document.createElement('span');a.style.cssText='display:flex;gap:10px;align-items:center';a.innerHTML=ic('folder',16)+'<span></span>';a.lastChild.textContent=f.name;
      const s=document.createElement('small');s.textContent=f.modifiedTime?'modificada '+String(f.modifiedTime).slice(0,10):'';
      li.append(a,s);li.onclick=()=>{$('#dlg').classList.remove('on');loadDrive({id:f.id,name:f.name})};$('#dres').appendChild(li)});
  }catch(e){$('#dmsg').textContent=driveMsg(e)}
}
// Botón: conecta (requiere clic, por la ventana de Google) y abre la carpeta guardada, o la «Doctorado» si hay una sola
async function driveButton(){
  if(source==='drive'&&driveFolder)return loadDrive(driveFolder);
  let saved=null;try{saved=JSON.parse(localStorage.getItem(LS)||'null')}catch(e){}
  try{
    await getToken(true);
    if(saved&&saved.id)return loadDrive(saved);
    const fs=await findFolders('Doctorado',true);
    if(fs.length===1)return loadDrive({id:fs[0].id,name:fs[0].name});
    showDialog();
  }catch(e){showDialog(driveMsg(e))}
}
$('#dBtn').onclick=driveButton;$('#dBtn2').onclick=driveButton;
$('#dgo').onclick=searchFolders;$('#dq').addEventListener('keydown',e=>{if(e.key==='Enter')searchFolders()});
$('#dx').onclick=()=>$('#dlg').classList.remove('on');
$('#dState').ondblclick=()=>showDialog();
// ---------- Escritura en Drive ----------
const EDITABLE=/\.(md|txt|r|rmd|qmd|py|csv|tsv|json|tex|bib|ya?ml|sh|sql|js|css|html|canvas)$/i;
const UP='https://www.googleapis.com/upload/drive/v3/files';
function ask(title,value,okText){ // diálogo propio (el visor no usa prompt/confirm del navegador)
  return new Promise(res=>{
    const d=$('#ask');d.querySelector('header').textContent=title;
    const inp=d.querySelector('input');inp.hidden=value==null;inp.value=value||'';
    const ok=d.querySelector('[data-ok]');ok.textContent=okText||'Aceptar';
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
  try{driveStatus(label+'…');await fn();toast('✓ '+label);await refreshDrive()}
  catch(e){driveStatus();toast('No se pudo: '+driveMsg(e))}
}
async function newFolder(n){
  const name=await ask('Nueva carpeta dentro de «'+n.name+'»','');if(!name)return;
  writeOp('Carpeta creada',()=>gfetch(`${API}/files?fields=id`,false,{method:'POST',json:1,body:JSON.stringify({name,mimeType:FOLDER,parents:[n.drive.id]})}));
}
async function newNote(n){
  let name=await ask('Nuevo archivo en «'+n.name+'» (nota.md, script.R, datos.csv…)','nota.md');if(!name)return;
  if(!/\.\w+$/.test(name))name+='.md';
  const md=/\.md$/i.test(name),type=md?'text/markdown':'text/plain';
  writeOp('Archivo creado',()=>multipart({name,parents:[n.drive.id],mimeType:type},new Blob([md?'# '+name.replace(/\.\w+$/,'')+'\n\n':''],{type})));
}
function multipart(meta,blob){
  const fd=new FormData();fd.append('metadata',new Blob([JSON.stringify(meta)],{type:'application/json'}));fd.append('file',blob);
  return gfetch(`${UP}?uploadType=multipart&fields=id`,false,{method:'POST',body:fd});
}
function uploadFiles(n,fs){
  writeOp(fs.length+(fs.length>1?' archivos subidos a ':' archivo subido a ')+n.name,async()=>{
    for(let i=0;i<fs.length;i++){driveStatus('Subiendo '+(i+1)+'/'+fs.length+'…');await multipart({name:fs[i].name,parents:[n.drive.id]},fs[i])}});
}
function uploadTo(n){
  const inp=document.createElement('input');inp.type='file';inp.multiple=true;
  inp.onchange=()=>{const fs=[...inp.files];if(fs.length)uploadFiles(n,fs)};
  inp.click();
}
async function renameItem(x){
  const name=await ask('Renombrar',x.name);if(!name||name===x.name)return;
  writeOp('Renombrado',()=>gfetch(`${API}/files/${encodeURIComponent(x.drive.id)}?fields=id`,false,{method:'PATCH',json:1,body:JSON.stringify({name})}));
}
async function trashItem(x){
  const ok=await ask('¿Mover «'+x.name+'» a la papelera de Drive?'+(x.kids?' (con todo su contenido)':'')+' Se puede recuperar desde la papelera durante 30 días.',null,'Mover a la papelera');if(!ok)return;
  $('#pane').classList.remove('on');
  writeOp('Movido a la papelera',()=>gfetch(`${API}/files/${encodeURIComponent(x.drive.id)}?fields=id`,false,{method:'PATCH',json:1,body:JSON.stringify({trashed:true})}));
}
async function editFile(leaf){
  resetView();
  const v=$('#view');let txt;
  try{txt=await leafText(leaf)}catch(e){return toast('No se pudo: '+driveMsg(e))}
  v.innerHTML='';const wrap=document.createElement('div');wrap.className='editor';
  const ta=document.createElement('textarea');ta.value=txt;ta.spellcheck=false;
  const bar=document.createElement('div');bar.className='edbar';
  bar.innerHTML='<button class="btn pri" data-s>'+ic('save',14)+'Guardar</button><button class="btn" data-c>Cancelar</button><span class="note" style="margin:0">Ctrl/⌘ + S para guardar</span>';
  wrap.append(bar,ta);v.appendChild(wrap);ta.focus();
  const save=async()=>{
    try{driveStatus('Guardando…');
      await gfetch(`${UP}/${encodeURIComponent(leaf.drive.id)}?uploadType=media&fields=id,size`,false,{method:'PATCH',body:new Blob([ta.value],{type:leaf.drive.mime||'text/plain'})});
      blobCache.delete(leaf.drive.id);const u=urlCache.get(leaf.drive.id);if(u){URL.revokeObjectURL(u);urlCache.delete(leaf.drive.id)}
      leaf.size=new Blob([ta.value]).size;driveStatus();toast('✓ Guardado en Drive');openFile(leaf);pushRecent(leaf,'editado');
    }catch(e){driveStatus();toast('No se pudo: '+driveMsg(e))}
  };
  bar.querySelector('[data-s]').onclick=save;bar.querySelector('[data-c]').onclick=()=>openFile(leaf);
  ta.addEventListener('keydown',e=>{if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='s'){e.preventDefault();save()}
    if(e.key==='Tab'){e.preventDefault();const s=ta.selectionStart;ta.setRangeText('  ',s,ta.selectionEnd,'end')}});
}
// barra divisoria arrastrable
$('#split').addEventListener('pointerdown',e=>{const mv=ev=>document.getElementById('app').style.setProperty('--w',Math.max(200,Math.min(700,ev.clientX))+'px');
  addEventListener('pointermove',mv);addEventListener('pointerup',()=>removeEventListener('pointermove',mv),{once:true})});
