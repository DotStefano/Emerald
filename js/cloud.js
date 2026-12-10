// ---------- Other clouds: Dropbox, OneDrive and WebDAV (Nextcloud, ownCloud, Seafile, Synology…) ----------
// ⚙️ SETUP: each hosted copy of Emerald needs its own app keys (see README.md → "Connect other clouds").
// Leave a key empty to show that option as "not set up".
const DROPBOX_APP_KEY = '';      // Dropbox App Console → your app → App key
const ONEDRIVE_CLIENT_ID = '';   // Azure portal → App registrations → Application (client) ID
const REDIRECT_URI = location.origin + location.pathname;  // register this exact URL with Dropbox and Microsoft

// ----- OAuth with PKCE, in a popup (or a full-page redirect if popups are blocked) -----
const b64u = buf => btoa(String.fromCharCode(...new Uint8Array(buf))).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,'');
const rnd = n => b64u(crypto.getRandomValues(new Uint8Array(n)));
async function pkcePair(){const v=rnd(48);return [v,b64u(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(v)))]}
const TOKS={};
function tokLoad(p){if(TOKS[p])return TOKS[p];try{TOKS[p]=JSON.parse(sessionStorage.getItem('emerald.tok.'+p)||'null')}catch(e){}return TOKS[p]}
function tokSave(p,r){const t={a:r.access_token,exp:Date.now()+(+r.expires_in||3600)*1000,r:r.refresh_token||(TOKS[p]&&TOKS[p].r)||null};
  TOKS[p]=t;try{sessionStorage.setItem('emerald.tok.'+p,JSON.stringify(t))}catch(e){}return t}
function tokDrop(p){delete TOKS[p];try{sessionStorage.removeItem('emerald.tok.'+p)}catch(e){}}
async function tokenPost(url,body){
  const r=await fetch(url,{method:'POST',headers:{'Content-Type':'application/x-www-form-urlencoded'},body:new URLSearchParams(body)});
  const j=await r.json().catch(()=>({}));if(!r.ok||!j.access_token)throw {code:'auth',message:j.error_description||j.error||('HTTP '+r.status)};
  return j;
}
// Must be called straight from a click (before any await), so the browser lets the popup open.
function openAuthWindow(){return window.open('about:blank','emauth','width=520,height=700')}
async function oauthLogin(pv,win){
  const [ver,chal]=await pkcePair(),st=(win?'p.':'r.')+pv.id+'.'+rnd(12);
  const url=pv.authUrl(chal,st);
  if(!win){try{sessionStorage.setItem('emerald.pkce',JSON.stringify({ver,st,p:pv.id}))}catch(e){}location.href=url;return new Promise(()=>{})}
  try{localStorage.removeItem('emerald.authres')}catch(e){}
  win.location.href=url;
  const q=await new Promise((res,rej)=>{
    const done=s=>{clearInterval(t);removeEventListener('message',onMsg);removeEventListener('storage',onSt);res(s)};
    const onMsg=e=>{if(e.origin===location.origin&&e.data&&e.data.emeraldAuth)done(e.data.emeraldAuth)};
    const onSt=e=>{if(e.key==='emerald.authres'&&e.newValue)done(JSON.parse(e.newValue).s)};
    addEventListener('message',onMsg);addEventListener('storage',onSt);
    let closedAt=0;const t=setInterval(()=>{
      try{const v=JSON.parse(localStorage.getItem('emerald.authres')||'null');if(v&&v.s)return done(v.s)}catch(e){}
      if(win.closed){closedAt=closedAt||Date.now();if(Date.now()-closedAt>1500){clearInterval(t);removeEventListener('message',onMsg);removeEventListener('storage',onSt);rej({code:'auth',message:'the sign-in window was closed'})}}},400);
  });
  try{localStorage.removeItem('emerald.authres')}catch(e){}
  const p=new URLSearchParams(q);
  if(p.get('state')!==st)throw {code:'auth',message:'unexpected answer from the sign-in page'};
  if(p.get('error'))throw {code:'auth',message:p.get('error_description')||p.get('error')};
  return tokSave(pv.id,await pv.exchange(p.get('code'),ver));
}
// Back from a full-page redirect: finish the sign-in, then open the folder picker
async function finishRedirect(){
  const p=new URLSearchParams(location.search);if(!p.get('state')||!/^r\./.test(p.get('state')))return false;
  history.replaceState(null,'',location.pathname+location.hash);
  let s=null;try{s=JSON.parse(sessionStorage.getItem('emerald.pkce')||'null');sessionStorage.removeItem('emerald.pkce')}catch(e){}
  if(!s||s.st!==p.get('state')||!PROVS[s.p])return false;
  const pv=PROVS[s.p];
  try{if(p.get('error'))throw {code:'auth',message:p.get('error_description')||p.get('error')};
    tokSave(pv.id,await pv.exchange(p.get('code'),s.ver));setProv(pv.id);pickFolder()}
  catch(e){setProv(pv.id);toast(driveMsg(e))}
  return true;
}
async function oauthToken(pv){ // a valid access token, refreshed silently if possible
  const t=tokLoad(pv.id);
  if(t&&t.a&&Date.now()<t.exp-60000)return t.a;
  if(t&&t.r){try{return tokSave(pv.id,await pv.refresh(t.r)).a}catch(e){tokDrop(pv.id)}}
  throw {code:'auth',message:'not signed in'};
}
async function pfetch(pv,url,opt={},raw){
  const go=tk=>fetch(url,{method:opt.method||'GET',body:opt.body,headers:{Authorization:'Bearer '+tk,...(opt.json?{'Content-Type':'application/json'}:{}),...(opt.headers||{})}});
  let r;try{r=await go(await oauthToken(pv))}catch(e){if(e&&e.code)throw e;throw {code:'net',message:String(e&&e.message||e)}}
  if(r.status===401){const t=tokLoad(pv.id);if(t){t.exp=0}r=await go(await oauthToken(pv))}
  if(!r.ok){let m='';try{const j=await r.json();m=(j.error&&(j.error.message||j.error['.tag']))||j.error_summary||''}catch(e){}throw {code:'http_'+r.status,message:m}}
  if(raw)return r;return r.status===204?null:r.json();
}
const base=p=>p.slice(p.lastIndexOf('/')+1);
const dirOf=p=>p.slice(0,p.lastIndexOf('/'));

// ======================= Dropbox =======================
const DBX='https://api.dropboxapi.com/2',DBC='https://content.dropboxapi.com/2';
const dbxArg=o=>JSON.stringify(o).replace(/[\u007f-￿]/g,c=>'\\u'+('000'+c.charCodeAt(0).toString(16)).slice(-4));
const PV_DROPBOX={id:'dropbox',label:'Dropbox',short:'Dropbox',oauth:1,ready:()=>!!DROPBOX_APP_KEY,
  blurb:'Your Dropbox, or any folder in it.',caps:{},
  trashNote:'Dropbox keeps deleted files for at least 30 days; restore them from dropbox.com → Deleted files.',
  authUrl:(chal,st)=>'https://www.dropbox.com/oauth2/authorize?'+new URLSearchParams({client_id:DROPBOX_APP_KEY,response_type:'code',redirect_uri:REDIRECT_URI,code_challenge:chal,code_challenge_method:'S256',state:st,token_access_type:'offline'}),
  exchange:(code,ver)=>tokenPost('https://api.dropboxapi.com/oauth2/token',{code,grant_type:'authorization_code',code_verifier:ver,client_id:DROPBOX_APP_KEY,redirect_uri:REDIRECT_URI}),
  refresh:r=>tokenPost('https://api.dropboxapi.com/oauth2/token',{grant_type:'refresh_token',refresh_token:r,client_id:DROPBOX_APP_KEY}),
  api(ep,body){return pfetch(this,DBX+ep,{method:'POST',json:1,body:JSON.stringify(body)})},
  async listRaw(path,recursive){const out=[];let r=await this.api('/files/list_folder',{path,recursive,include_deleted:false,limit:2000});out.push(...r.entries);
    while(r.has_more){r=await this.api('/files/list_folder/continue',{cursor:r.cursor});out.push(...r.entries);driveStatus('Reading Dropbox… '+out.length+' items')}return out},
  view:p=>'https://www.dropbox.com/home'+encodeURI(dirOf(p))+'?preview='+encodeURIComponent(base(p)),
  async listAll(folder){
    const rp=(folder.p||'').toLowerCase(),E=(await this.listRaw(folder.p||'',true)).filter(e=>e.path_lower!==rp);
    const ids=new Map([[rp,folder.id]]);E.forEach(e=>{if(e['.tag']==='folder')ids.set(e.path_lower,e.id)});
    return E.map(e=>({id:e.id,title:e.name,p:e.path_display,mimeType:e['.tag']==='folder'?FOLDER:'',parentId:ids.get(dirOf(e.path_lower)),
      fileSize:e.size,mtime:e.server_modified,viewUrl:e['.tag']==='file'?this.view(e.path_display):null}));
  },
  async rootFolder(){return {id:'dbx:root',name:'Dropbox',p:''}},
  async folders(h){return (await this.listRaw(h.p||'',false)).filter(e=>e['.tag']==='folder').map(e=>({id:e.id,name:e.name,p:e.path_display}))},
  async download(d){return (await pfetch(this,DBC+'/files/download',{method:'POST',headers:{'Dropbox-API-Arg':dbxArg({path:d.p||d.id})}},true)).blob()},
  async upload(par,name,blob){const r=await pfetch(this,DBC+'/files/upload',{method:'POST',body:blob,headers:{'Content-Type':'application/octet-stream','Dropbox-API-Arg':dbxArg({path:(par.p||'')+'/'+name,mode:'add',autorename:true,mute:true})}});return {id:r.id,p:r.path_display}},
  update(d,blob){return pfetch(this,DBC+'/files/upload',{method:'POST',body:blob,headers:{'Content-Type':'application/octet-stream','Dropbox-API-Arg':dbxArg({path:d.p,mode:'overwrite',mute:true})}})},
  mkdir(par,name){return this.api('/files/create_folder_v2',{path:(par.p||'')+'/'+name,autorename:true})},
  rename(d,name){return this.api('/files/move_v2',{from_path:d.p,to_path:dirOf(d.p)+'/'+name})},
  move(d,from,to){return this.api('/files/move_v2',{from_path:d.p,to_path:(to.p||'')+'/'+base(d.p),autorename:true})},
  trash(d){return this.api('/files/delete_v2',{path:d.p})},
};

// ======================= OneDrive (Microsoft Graph) =======================
const GR='https://graph.microsoft.com/v1.0/me/drive',MSS='Files.ReadWrite User.Read offline_access',MSA='https://login.microsoftonline.com/common/oauth2/v2.0';
const PV_ONEDRIVE={id:'onedrive',label:'OneDrive',short:'OneDrive',oauth:1,ready:()=>!!ONEDRIVE_CLIENT_ID,
  blurb:'Personal, work or school OneDrive.',caps:{news:1},myId:null,
  trashNote:'It goes to the OneDrive recycle bin, where it can be restored.',
  authUrl:(chal,st)=>MSA+'/authorize?'+new URLSearchParams({client_id:ONEDRIVE_CLIENT_ID,response_type:'code',redirect_uri:REDIRECT_URI,response_mode:'query',scope:MSS,state:st,code_challenge:chal,code_challenge_method:'S256',prompt:'select_account'}),
  exchange:(code,ver)=>tokenPost(MSA+'/token',{client_id:ONEDRIVE_CLIENT_ID,scope:MSS,code,redirect_uri:REDIRECT_URI,grant_type:'authorization_code',code_verifier:ver}),
  refresh:r=>tokenPost(MSA+'/token',{client_id:ONEDRIVE_CLIENT_ID,scope:MSS,refresh_token:r,grant_type:'refresh_token'}),
  async kids(id){const out=[];let u=`${GR}/items/${encodeURIComponent(id)}/children?$top=999&$select=id,name,folder,file,size,webUrl,lastModifiedDateTime,lastModifiedBy`;
    while(u){const r=await pfetch(this,u);out.push(...(r.value||[]));u=r['@odata.nextLink']||''}return out},
  async listAll(folder){
    if(!this.myId){try{this.myId=((await pfetch(this,GR+'?$select=owner')).owner.user||{}).id}catch(e){}}
    const all=[];await walkQueue(folder.id,async id=>{const fs=await this.kids(id);
      for(const f of fs)all.push({id:f.id,title:f.name,mimeType:f.folder?FOLDER:((f.file||{}).mimeType||''),parentId:id,fileSize:f.size,viewUrl:f.webUrl,mtime:f.lastModifiedDateTime,
        by:((f.lastModifiedBy||{}).user||{}).displayName,me:!!this.myId&&((f.lastModifiedBy||{}).user||{}).id===this.myId});
      driveStatus('Reading OneDrive… '+all.length+' items');return fs.filter(f=>f.folder).map(f=>f.id)});
    return all;
  },
  async rootFolder(){const r=await pfetch(this,GR+'/root?$select=id');return {id:r.id,name:'OneDrive'}},
  async folders(h){return (await this.kids(h.id)).filter(f=>f.folder).map(f=>({id:f.id,name:f.name}))},
  async download(d){const r=await pfetch(this,`${GR}/items/${encodeURIComponent(d.id)}`);const u=r['@microsoft.graph.downloadUrl'];
    if(!u)throw {code:'http_404',message:'no download link'};const x=await fetch(u);if(!x.ok)throw {code:'http_'+x.status};return x.blob()},
  async upload(par,name,blob){if(blob.size>250e6)throw {code:'big',message:'files over 250 MB must be uploaded from OneDrive itself'};
    const r=await pfetch(this,`${GR}/items/${encodeURIComponent(par.id)}:/${encodeURIComponent(name)}:/content?@microsoft.graph.conflictBehavior=rename`,{method:'PUT',body:blob});return {id:r.id}},
  update(d,blob){return pfetch(this,`${GR}/items/${encodeURIComponent(d.id)}/content`,{method:'PUT',body:blob})},
  mkdir(par,name){return pfetch(this,`${GR}/items/${encodeURIComponent(par.id)}/children`,{method:'POST',json:1,body:JSON.stringify({name,folder:{},'@microsoft.graph.conflictBehavior':'rename'})})},
  rename(d,name){return pfetch(this,`${GR}/items/${encodeURIComponent(d.id)}`,{method:'PATCH',json:1,body:JSON.stringify({name})})},
  move(d,from,to){return pfetch(this,`${GR}/items/${encodeURIComponent(d.id)}`,{method:'PATCH',json:1,body:JSON.stringify({parentReference:{id:to.id}})})},
  trash(d){return pfetch(this,`${GR}/items/${encodeURIComponent(d.id)}`,{method:'DELETE'},true)},
};

// ======================= WebDAV: Nextcloud, ownCloud, Seafile, Synology, any server =======================
const DAVP='<?xml version="1.0"?><d:propfind xmlns:d="DAV:"><d:prop><d:displayname/><d:resourcetype/><d:getcontentlength/><d:getlastmodified/><d:getcontenttype/></d:prop></d:propfind>';
const DAV_PRESETS=[['Nextcloud','https://cloud.example.org/remote.php/dav/files/USERNAME/'],['ownCloud','https://cloud.example.org/remote.php/webdav/'],
  ['Seafile','https://seafile.example.org/seafdav/'],['Synology','https://nas.example.org:5006/'],['Other','https://server.example.org/dav/']];
const PV_WEBDAV={id:'webdav',ready:()=>true,
  blurb:'Your own cloud: Nextcloud, ownCloud, Seafile, Synology or any WebDAV server.',caps:{},conf:null,
  trashNote:'On Nextcloud and ownCloud it goes to the server’s trash bin. On other servers it may be deleted for good.',
  get label(){const c=this.conf;return c&&c.name||'WebDAV'},get short(){return this.label},
  load(){if(this.conf)return this.conf;let s=null,pw=null;try{s=JSON.parse(localStorage.getItem('emerald.dav')||'null');pw=sessionStorage.getItem('emerald.davpw')}catch(e){}
    if(s&&s.url)this.conf={...s,pass:pw||''};return this.conf},
  save(c){this.conf=c;try{localStorage.setItem('emerald.dav',JSON.stringify({url:c.url,user:c.user,name:c.name}));sessionStorage.setItem('emerald.davpw',c.pass)}catch(e){}},
  hasLogin(){const c=this.load();return !!(c&&c.pass)},
  async req(method,path,opt={}){
    const c=this.load();if(!c||!c.pass)throw {code:'auth',message:'not signed in'};
    const u=new URL(c.url);let r;
    try{r=await fetch(u.origin+path,{method,body:opt.body,headers:{Authorization:'Basic '+btoa(unescape(encodeURIComponent(c.user+':'+c.pass))),...(opt.headers||{})}})}
    catch(e){throw {code:'cors'}}
    if(r.status===401)throw {code:'auth',message:'user name or password not accepted'};
    if(!r.ok&&r.status!==207)throw {code:'http_'+r.status,message:r.status===412?'an item with that name already exists':''};
    return r;
  },
  async ls(path){
    const r=await this.req('PROPFIND',path,{body:DAVP,headers:{Depth:'1','Content-Type':'application/xml'}});
    const x=new DOMParser().parseFromString(await r.text(),'application/xml'),T=(el,n)=>{const e=el.getElementsByTagNameNS('DAV:',n)[0];return e?e.textContent:''};
    const me=decodeURIComponent(path).replace(/\/$/,''),out=[];
    for(const el of x.getElementsByTagNameNS('DAV:','response')){
      let h=new URL(T(el,'href'),location.origin).pathname;const dir=el.getElementsByTagNameNS('DAV:','collection').length>0;
      if(dir&&!h.endsWith('/'))h+='/';if(decodeURIComponent(h).replace(/\/$/,'')===me)continue;
      const name=decodeURIComponent(h.replace(/\/$/,'').split('/').pop());
      out.push({id:h,name,dir,size:T(el,'getcontentlength'),mtime:T(el,'getlastmodified'),mime:T(el,'getcontenttype')});
    }
    return out;
  },
  async listAll(folder){
    const all=[];await walkQueue(folder.id,async id=>{const fs=await this.ls(id);
      for(const f of fs)all.push({id:f.id,title:f.name,mimeType:f.dir?FOLDER:f.mime,parentId:id,fileSize:f.size||null,mtime:f.mtime?new Date(f.mtime).toISOString():null});
      driveStatus('Reading '+this.label+'… '+all.length+' items');return fs.filter(f=>f.dir).map(f=>f.id)});
    return all;
  },
  async rootFolder(){const c=this.load(),p=new URL(c.url).pathname;return {id:p.endsWith('/')?p:p+'/',name:c.name||new URL(c.url).hostname}},
  async folders(h){return (await this.ls(h.id)).filter(f=>f.dir).map(f=>({id:f.id,name:f.name}))},
  async download(d){return (await this.req('GET',d.id)).blob()},
  async upload(par,name,blob){const id=par.id+encodeURIComponent(name);await this.req('PUT',id,{body:blob,headers:{'If-None-Match':'*'}});return {id}},
  update(d,blob){return this.req('PUT',d.id,{body:blob})},
  mkdir(par,name){return this.req('MKCOL',par.id+encodeURIComponent(name)+'/')},
  dest(p){return new URL(this.load().url).origin+p},
  rename(d,name){const dir=d.id.endsWith('/'),p=dirOf(d.id.replace(/\/$/,''))+'/'+encodeURIComponent(name)+(dir?'/':'');
    return this.req('MOVE',d.id,{headers:{Destination:this.dest(p),Overwrite:'F'}})},
  move(d,from,to){const dir=d.id.endsWith('/');return this.req('MOVE',d.id,{headers:{Destination:this.dest(to.id+base(d.id.replace(/\/$/,''))+(dir?'/':'')),Overwrite:'F'}})},
  trash(d){return this.req('DELETE',d.id)},
};
// walks a tree folder by folder, 6 requests at a time; fn(id) returns the subfolder ids
function walkQueue(rootId,fn){
  const queue=[rootId];let active=0;
  return new Promise((res,rej)=>{const next=()=>{if(!queue.length&&!active)return res();
    while(active<6&&queue.length){const id=queue.shift();active++;fn(id).then(sub=>{queue.push(...sub);active--;next()}).catch(rej)}};next()});
}
PROVS.dropbox=PV_DROPBOX;PROVS.onedrive=PV_ONEDRIVE;PROVS.webdav=PV_WEBDAV;

// ======================= “Connect a cloud” =======================
const PIC={gdrive:'<svg viewBox="0 0 24 24" class="pi"><path d="M8 3h8l6 10.5-4 7H6l-4-7z" fill="none"/><path d="m8 3 6 10.5M16 3l-8 14M2 13.5h20"/></svg>',
  dropbox:'<svg viewBox="0 0 24 24" class="pi"><path d="m6 3 6 4-6 4-6-4zM18 3l6 4-6 4-6-4zM6 11l6 4-6 4-6-4zM18 11l6 4-6 4-6-4z" transform="translate(1.2 1) scale(.9)"/></svg>',
  onedrive:'<svg viewBox="0 0 24 24" class="pi"><path d="M7 18h11a4 4 0 0 0 .6-7.95A6 6 0 0 0 7.2 9 4.5 4.5 0 0 0 7 18z"/></svg>',
  webdav:'<svg viewBox="0 0 24 24" class="pi"><rect x="3" y="4" width="18" height="7" rx="2"/><rect x="3" y="13" width="18" height="7" rx="2"/><path d="M7 7.5h.01M7 16.5h.01"/></svg>',
  local:'<svg viewBox="0 0 24 24" class="pi"><rect x="3" y="4" width="18" height="12" rx="2"/><path d="M2 20h20"/></svg>'};
function showConnect(){
  const L=[PROVS.gdrive,PV_DROPBOX,PV_ONEDRIVE,PV_WEBDAV];
  const m=modal('Connect a cloud',`<div class="cgrid">${L.map(p=>`<button class="cpv${p.ready()?'':' off'}" data-p="${p.id}">${PIC[p.id]}<span><b>${p.id==='webdav'?'Your own cloud (WebDAV)':esc(p.label)}</b><small>${p.ready()?esc(p.blurb):'Not set up in this copy of Emerald yet. See the README.'}</small></span></button>`).join('')}
    <label class="cpv" for="pick">${PIC.local}<span><b>Folder on this computer</b><small>Read-only. Nothing leaves your computer.</small></span></label></div>
    <p class="note">Files go straight from your cloud to this browser. Emerald has no server of its own.</p>`,520);
  m.body.querySelector('label[for=pick]').addEventListener('click',()=>m.close());
  m.body.querySelectorAll('[data-p]').forEach(b=>b.onclick=()=>{const pv=PROVS[b.dataset.p];
    if(!pv.ready())return toast(pv.label+' is not set up here yet: its app key is missing in js/cloud.js');
    if(pv.id==='webdav'){m.close();return davForm()}
    const win=pv.oauth&&!tokLoad(pv.id)?openAuthWindow():null; // open before any await, or the browser blocks it
    m.close();connectProv(pv.id,win)});
}
async function connectProv(id,win){
  const nt=newTabIfBusy();setProv(id);const pv=P();
  if(id==='gdrive')return driveButton(true);
  try{
    if(pv.oauth){if(win)await oauthLogin(pv,win);else{try{await oauthToken(pv)}catch(e){await oauthLogin(pv,null)}}}
    const saved=savedCloud();
    if(saved&&saved.prov===id&&saved.folder&&!tabWith(id,saved.folder))return loadDrive(saved.folder);
    pickFolder();
  }catch(e){if(win&&!win.closed)win.close();driveStatus('');toast(driveMsg(e));if(nt&&curTab===nt&&!root&&!nt.folder)closeTab(nt)}
}
function davForm(){
  const c=PV_WEBDAV.load()||{};
  const m=modal('Connect your own cloud (WebDAV)',`<div class="dform">
    <label><span>Type</span><select data-k="preset">${DAV_PRESETS.map(([n])=>`<option${c.name===n?' selected':''}>${n}</option>`).join('')}</select></label>
    <label><span>WebDAV address</span><input data-k="url" type="url" spellcheck="false" placeholder="${esc(DAV_PRESETS[0][1])}" value="${esc(c.url||'')}"></label>
    <label><span>User name</span><input data-k="user" autocomplete="username" spellcheck="false" value="${esc(c.user||'')}"></label>
    <label><span>App password</span><input data-k="pass" type="password" autocomplete="current-password"></label>
    <p class="note" data-k="tip"></p>
    <p class="note">Use an <b>app password</b> (Nextcloud: Settings → Security; Seafile: Settings → WebDAV password), not your main password. It is kept only in this tab and sent only to your server.</p>
    <p class="note">The server must allow requests from <code>${esc(location.origin)}</code> (CORS). If the connection fails for that reason, see the README.</p></div>`,520);
  const g=k=>m.body.querySelector(`[data-k=${k}]`),tip=()=>{const p=DAV_PRESETS.find(x=>x[0]===g('preset').value);g('url').placeholder=p[1];
    g('tip').textContent={Nextcloud:'Address: Files → Settings (bottom left) → WebDAV.',ownCloud:'Address: Files → Settings → WebDAV.',Seafile:'Address: your server followed by /seafdav/. WebDAV must be enabled by the administrator.',Synology:'Enable WebDAV Server in the DSM Package Center; HTTPS port 5006 by default.',Other:'The full WebDAV address of the folder.'}[p[0]]};
  g('preset').onchange=tip;tip();
  m.box.querySelector('.r').insertAdjacentHTML('afterbegin','<button class="btn pri" data-go>Connect</button>');
  const go=m.box.querySelector('[data-go]');
  const run=async()=>{let url=g('url').value.trim();if(!/^https?:\/\//i.test(url))return toast('Write the full address, starting with https://');
    if(!url.endsWith('/'))url+='/';
    if(/^http:/i.test(url)&&location.protocol==='https:')return toast('The address must start with https://');
    PV_WEBDAV.save({url,user:g('user').value.trim(),pass:g('pass').value,name:g('preset').value==='Other'?new URL(url).hostname:g('preset').value});
    go.disabled=true;go.textContent='Connecting…';
    const old=prov;
    try{setProv('webdav');await PV_WEBDAV.ls(new URL(url).pathname);m.close();
      setProv(old);newTabIfBusy();setProv('webdav');
      const s=savedCloud();if(s&&s.prov==='webdav'&&s.folder&&s.url===url&&!tabWith('webdav',s.folder))return loadDrive(s.folder);pickFolder()}
    catch(e){go.disabled=false;go.textContent='Connect';toast(driveMsg(e));setProv(old)}};
  go.onclick=run;m.body.querySelectorAll('input').forEach(i=>i.onkeydown=e=>{if(e.key==='Enter')run()});
  setTimeout(()=>(c.url?g('pass'):g('url')).focus(),40);
}
// Folder picker for the providers without search: browse folder by folder
async function pickFolder(){
  const pv=P();if(pv.id==='gdrive')return showDialog();
  const m=modal('Pick a folder in '+pv.label,'<p class="note">Loading…</p>',520);
  let stack=[];
  const show=async h=>{m.body.innerHTML='<p class="note">Loading…</p>';
    try{const fs=(await pv.folders(h)).sort((a,b)=>coll.compare(a.name,b.name));
      m.body.innerHTML=`<div class="fcrumb">${stack.map((s,i)=>`<button data-c="${i}">${esc(s.name)}</button>`).join('<span>/</span>')}</div>
        <div class="hlist fpick">${fs.length?fs.map((f,i)=>`<div class="hrow" data-i="${i}"><span class="kic">${ic('folder',16)}</span><span class="ht"><b>${esc(f.name)}</b></span><span class="chev">›</span></div>`).join(''):'<p class="note">No subfolders here.</p>'}</div>`;
      m.body.querySelectorAll('[data-c]').forEach(b=>b.onclick=()=>{stack=stack.slice(0,+b.dataset.c+1);show(stack[stack.length-1])});
      m.body.querySelectorAll('[data-i]').forEach(r=>r.onclick=()=>{const f=fs[+r.dataset.i];stack.push(f);show(f)});
    }catch(e){m.body.innerHTML=`<p class="note">${esc(driveMsg(e))}</p>`}};
  m.box.querySelector('.r').insertAdjacentHTML('afterbegin','<button class="btn pri" data-use>Open this folder</button>');
  m.box.querySelector('[data-use]').onclick=()=>{const h=stack[stack.length-1];if(!h)return;m.close();loadDrive({...h})};
  try{const r=await pv.rootFolder();stack=[r];show(r)}catch(e){m.body.innerHTML=`<p class="note">${esc(driveMsg(e))}</p>`}
}
