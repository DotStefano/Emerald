const APP_VERSION='1.2.0';
const $=s=>document.querySelector(s);
const SV={
 folder:'<path d="M3 7a2 2 0 0 1 2-2h4l2 2h8a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/>',
 cap:'<path d="M22 10 12 5 2 10l10 5z"/><path d="M6 12v5c3 2 9 2 12 0v-5"/>',
 cloud:'<path d="M17.5 19a4.5 4.5 0 1 0-1.4-8.78A6 6 0 0 0 4 12.5 4 4 0 0 0 7 19z"/>',
 refresh:'<path d="M21 12a9 9 0 1 1-3-6.7L21 8"/><path d="M21 3v5h-5"/>',
 book:'<path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20V3H6.5A2.5 2.5 0 0 0 4 5.5z"/>',
 chev:'<path d="m6 9 6 6 6-6"/>',
 x:'<path d="M18 6 6 18M6 6l12 12"/>',dl:'<path d="M12 4v11M7 10l5 5 5-5M5 20h14"/>',plus:'<path d="M12 5v14M5 12h14"/>',
 fplus:'<path d="M3 7a2 2 0 0 1 2-2h4l2 2h8a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/><path d="M12 10v6M9 13h6"/>',
 nplus:'<path d="M14 3H6a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V9z"/><path d="M14 3v6h6M12 12v6M9 15h6"/>',
 up:'<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4M17 8l-5-5-5 5M12 3v12"/>',
 pen:'<path d="M17 3a2.8 2.8 0 0 1 4 4L7.5 20.5 2 22l1.5-5.5z"/>',
 ren:'<path d="M4 7V4h16v3M9 20h6M12 4v16"/>',
 trash:'<path d="M3 6h18M8 6V4h8v2M19 6l-1 14H6L5 6"/>',
 ext:'<path d="M15 3h6v6M10 14 21 3M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"/>',
 save:'<path d="M5 3h11l5 5v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2z"/><path d="M7 3v5h8M7 21v-7h10v7"/>',
 side:'<rect x="3" y="4" width="18" height="16" rx="2"/><path d="M9 4v16"/>',
 left:'<path d="m15 18-6-6 6-6"/>',right:'<path d="m9 18 6-6-6-6"/>',
 minus:'<path d="M5 12h14"/>',plus:'<path d="M12 5v14M5 12h14"/>',search:'<circle cx="11" cy="11" r="7"/><path d="m21 21-4.3-4.3"/>',
 down:'<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4M7 10l5 5 5-5M12 15V3"/>',
 rotate:'<path d="M21 12a9 9 0 1 1-3-6.7L21 8"/><path d="M21 3v5h-5"/>',
 full:'<path d="M8 3H5a2 2 0 0 0-2 2v3M21 8V5a2 2 0 0 0-2-2h-3M3 16v3a2 2 0 0 0 2 2h3M16 21h3a2 2 0 0 0 2-2v-3"/>',
 bg:'<rect x="3" y="3" width="18" height="18" rx="2"/><path d="M3 9h6V3M9 15h6V9h6M15 21v-6M3 15h6v6"/>',
 copy:'<rect x="9" y="9" width="12" height="12" rx="2"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/>',
 clock:'<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
 link:'<path d="M10 13a5 5 0 0 0 7.5.5l3-3a5 5 0 0 0-7-7l-1.7 1.7"/><path d="M14 11a5 5 0 0 0-7.5-.5l-3 3a5 5 0 0 0 7 7l1.7-1.7"/>',
 star:'<path d="m12 3 2.9 5.9 6.5.9-4.7 4.6 1.1 6.5L12 17.8l-5.8 3.1 1.1-6.5L2.6 9.8l6.5-.9z"/>',
 palette:'<circle cx="13.5" cy="6.5" r="1"/><circle cx="17.5" cy="10.5" r="1"/><circle cx="8.5" cy="7.5" r="1"/><circle cx="6.5" cy="12.5" r="1"/><path d="M12 2a10 10 0 0 0 0 20c1 0 1.7-.8 1.7-1.7 0-.4-.2-.8-.4-1.1-.3-.3-.4-.7-.4-1.1 0-1 .8-1.7 1.7-1.7h2A5.5 5.5 0 0 0 22 11c0-5-4.5-9-10-9z"/>',
 group:'<rect x="3" y="3" width="18" height="18" rx="4" stroke-dasharray="3 3"/>',
 expand:'<path d="m7 6 5 5 5-5M7 13l5 5 5-5"/>',collapse:'<path d="m17 18-5-5-5 5M17 11l-5-5-5 5"/>'};
const ic=(k,s)=>`<svg class="i" viewBox="0 0 24 24"${s?` style="width:${s}px;height:${s}px"`:''}>${SV[k]}</svg>`;
const FT={md:'#475569',txt:'#64748B',r:'#2563EB',rmd:'#2563EB',qmd:'#2563EB',py:'#CA8A04',ipynb:'#EA580C',pdf:'#DC2626',xlsx:'#16A34A',xls:'#16A34A',csv:'#16A34A',tsv:'#16A34A',
  png:'#9333EA',jpg:'#9333EA',jpeg:'#9333EA',gif:'#9333EA',svg:'#9333EA',webp:'#9333EA',docx:'#1D4ED8',doc:'#1D4ED8',pptx:'#EA580C',ppt:'#EA580C',json:'#0F766E',tex:'#0D9488',bib:'#0D9488',
  canvas:'#7C3AED',html:'#E11D48',zip:'#78716C'};
const GN={'application/vnd.google-apps.document':['doc','#1D4ED8'],'application/vnd.google-apps.spreadsheet':['sheet','#16A34A'],'application/vnd.google-apps.presentation':['slide','#EA580C']};
function badge(leaf){
  const g=leaf&&leaf.drive&&GN[leaf.drive.mime];if(g)return `<span class="ft" style="--t:${g[1]}">${g[0]}</span>`;
  const name=typeof leaf==='string'?leaf:leaf.name;const e=name.includes('.')?ext(name):'';
  return `<span class="ft" style="--t:${FT[e]||'#64748B'}">${esc((e||'file').slice(0,4))}</span>`;
}
const ICON=new Proxy({},{get:()=>''}); // compatibility
const HIDE=n=>n.startsWith('.')||n==='node_modules';
let root=null, byName=new Map(), selEl=null, urls=[];
const ext=n=>(n.split('.').pop()||'').toLowerCase();
const esc=s=>s.replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const coll=new Intl.Collator('en',{numeric:true,sensitivity:'base'});

$('#pick').addEventListener('change',e=>loadFiles([...e.target.files]));
function loadFiles(files){ if(!files.length)return; newTabIfBusy();
  source='local'; driveStatus();
  root={name:files[0].webkitRelativePath.split('/')[0],kids:new Map(),path:''}; byName.clear();
  for(const f of files){
    const parts=f.webkitRelativePath.split('/'); if(parts.some(HIDE))continue;
    let node=root;
    for(let i=1;i<parts.length-1;i++){
      if(!node.kids.has(parts[i]))node.kids.set(parts[i],{name:parts[i],kids:new Map(),path:parts.slice(1,i+1).join('/')});
      node=node.kids.get(parts[i]);
    }
    const leaf={name:f.name,file:f,size:f.size,path:parts.slice(1).join('/')}; node.kids.set(f.name,leaf); indexLeaf(leaf);
  }
  loadMeta(null).then(()=>finishLoad());
}
function indexLeaf(leaf){
  const k=leaf.name.toLowerCase(); byName.set(k,leaf); byName.set(k.replace(/\.md$/,''),byName.get(k.replace(/\.md$/,''))||leaf);
  byName.set(leaf.path.toLowerCase(),leaf); byName.set(leaf.path.toLowerCase().replace(/\.md$/,''),leaf);
}
function finishLoad(keepOpen){
  if(!$('#view').innerHTML.trim())$('#view').innerHTML='<div class="empty">Pick a file to view it here.</div>';
  $('#welcome').classList.add('off');crumbUpdate();
  count(root); computeFilter(); render($('#q').value.trim()); if(!keepOpen){openSet=new Set(['']);trunk=null} favCount(); tagList();
  computeNews(); setMode('dg'); drawDiagram(!keepOpen);
  if(!keepOpen&&location.hash)setTimeout(applyHash,450);
  tabLoaded();
}
function count(n){if(!n.kids)return 1;let c=0;for(const k of n.kids.values())c+=count(k);return n.count=c}

function render(filter=''){
  const t=$('#tree'); t.innerHTML=''; if(!root)return;
  const f=filter.toLowerCase();
  const ul=document.createElement('ul'); t.appendChild(ul);
  ul.appendChild(mk(root,0,f,true));
}
function matches(n,f){return !f||(n.kids?[...n.kids.values()].some(k=>matches(k,f)):n.path.toLowerCase().includes(f))}
function mk(n,d,f,open){
  const li=document.createElement('li'); if(!matches(n,f))return li;
  const row=document.createElement('div'); row.className='n'; n.el=row;
  if(n.kids){
    row.innerHTML=`<span class="tw${open?'':' c'}">${ic('chev')}</span><span class="fi">${folderIc(n,15)}</span><span>${esc(n.name)}</span><span class="cnt">${n.count}</span>`;
    const sub=document.createElement('ul'); let built=false;
    const build=()=>{if(built)return;built=true;for(const k of sorted(n))sub.appendChild(mk(k,d+1,f,!!f))};
    sub.hidden=!open; if(open)build();
    row.onclick=()=>{sub.hidden=!sub.hidden;if(!sub.hidden)build();row.firstChild.classList.toggle('c',sub.hidden);n.open=!sub.hidden};
    n.toggle=o=>{if(o)build();sub.hidden=!o;row.firstChild.classList.toggle('c',!o)};
    n.build=build;
    li.append(row,sub);
  }else{
    row.innerHTML=`<span class="tw"></span>${badge(n)}<span>${esc(n.name)}</span>`;
    row.onclick=()=>openFile(n); quickLook(row,n); li.append(row);
  }
  return li;
}
let qt;$('#q').addEventListener('input',e=>{clearTimeout(qt);qt=setTimeout(()=>render(e.target.value.trim()),150)});
function walk(n,fn){if(n.kids){fn(n);for(const k of n.kids.values())walk(k,fn)}}
$('#ex').onclick=()=>{if(!root)return;const go=n=>{if(n.kids&&n.toggle){n.toggle(true);for(const k of n.kids.values())go(k)}};go(root)};
$('#co').onclick=()=>{if(!root)return;walk(root,n=>n!==root&&n.toggle&&n.toggle(false))};

function reveal(leaf){ // expands the folders down to the file
  const parts=leaf.path.split('/');let n=root;
  for(let i=0;i<parts.length-1;i++){n.toggle&&n.toggle(true);n=n.kids.get(parts[i]);if(n&&n.build)n.build()}
  n&&n.toggle&&n.toggle(true);
  if(leaf.el){selEl&&selEl.classList.remove('sel');selEl=leaf.el;selEl.classList.add('sel');leaf.el.scrollIntoView({block:'nearest'})}
}
const blobUrl=f=>{const u=URL.createObjectURL(f);urls.push(u);return u};
const GOOGLE_NATIVE=/^application\/vnd\.google-apps\./;
const blobCache=new Map();
async function leafBlob(leaf){
  if(leaf.file)return leaf.file;
  if(blobCache.has(leaf.drive.id))return blobCache.get(leaf.drive.id);
  const b=await gDownload(leaf.drive);
  if(b.size<8e6)blobCache.set(leaf.drive.id,b);
  return b;
}
async function leafText(leaf){return (await leafBlob(leaf)).text()}
async function leafBuf(leaf){return (await leafBlob(leaf)).arrayBuffer()}
const urlCache=new Map();
async function leafUrl(leaf){
  const key=leaf.file||leaf.drive.id; if(urlCache.has(key))return urlCache.get(key);
  const u=URL.createObjectURL(await leafBlob(leaf)); urlCache.set(key,u); return u;
}
function kb(b){return b>1048576?(b/1048576).toFixed(1)+' MB':Math.ceil(b/1024)+' KB'}

async function openFile(leaf){
  resetView(); if(root&&$('#app').classList.contains('dg'))setTrunk(parentOf(leaf));
  reveal(leaf); urls.forEach(URL.revokeObjectURL); urls=[];
  const e=ext(leaf.name),v=$('#view'),dv=leaf.drive;
  const link=dv&&/^https:\/\//.test(dv.viewUrl||'')?`<a class="btn" href="${esc(dv.viewUrl)}" target="_blank" rel="noopener" title="Open in ${esc(P().label)}">${ic('ext',14)}${esc(P().short)}</a>`:'';
  $('#bar').innerHTML=`<button class="btn icon ghost" id="close" title="Close">${ic('x')}</button><button class="btn icon ghost" id="wide" title="Full width">${ic('full',15)}</button>${badge(leaf)}
    <div class="ttl"><b>${esc(leaf.name)}</b><small>${esc(leaf.path)}</small></div>
    <div class="acts"><span class="sz">${leaf.size!=null?kb(leaf.size):''}</span>
    ${dv&&EDITABLE.test(leaf.name)?`<button class="btn" id="fEdit">${ic('pen',14)}Edit</button>`:''}
    ${compiledOf(leaf)?`<button class="btn" id="fOut" title="Open ${esc(compiledOf(leaf).name)}">${ic('ext',14)}View output</button>`:''}<button class="btn icon ghost" id="fDl" title="Download this file">${ic('dl',15)}</button><button class="btn icon ghost" id="fCp" title="Copy the path of this file">${ic('copy',15)}</button><button class="btn icon ghost" id="fLnk" title="Copy direct link">${ic('link',15)}</button>${dv&&P().caps.history?`<button class="btn icon ghost" id="fHist" title="Version history">${ic('clock',15)}</button>`:''}
    ${dv?`<button class="btn icon ghost" id="fRen" title="Rename">${ic('ren')}</button><button class="btn icon ghost danger" id="fDel" title="Move to trash">${ic('trash')}</button>`:''}${link}</div>`;
  $('#close').onclick=()=>{$('#pane').classList.remove('on','wide');setHash(null)}; $('#pane').classList.add('on');
  $('#wide').onclick=()=>$('#pane').classList.toggle('wide');
  $('#fLnk').onclick=()=>copyLink(leaf);$('#fCp').onclick=()=>copyPath(leaf);$('#fDl').onclick=()=>downloadItem(leaf);{const o=$('#fOut');if(o)o.onclick=()=>openFile(compiledOf(leaf))}{const h=$('#fHist');if(h)h.onclick=()=>showHistory(leaf)}setHash(leaf);pushRecent(leaf,'opened');
  if(dv){const ed=$('#fEdit');if(ed)ed.onclick=()=>editFile(leaf);$('#fRen').onclick=()=>renameItem(leaf);$('#fDel').onclick=()=>trashItem(leaf)}
  v.innerHTML='<p class="note">Loading…</p>'; v.scrollTop=0;
  try{
    if(dv&&(GOOGLE_NATIVE.test(dv.mime)||['docx','doc','pptx','ppt','odt'].includes(e)))return showDriveText(leaf);
    if(['rmd','qmd','rmarkdown'].includes(e))return showRmd(await leafText(leaf),leaf);
    if(e==='md'){const t=await leafText(leaf);return /```+\s*\{\w/.test(t)?showRmd(t,leaf):showMd(t,leaf)}
    if(['png','jpg','jpeg','gif','webp','svg','bmp'].includes(e))return showImage(leaf);
    if(e==='pdf')return showPdf(await leafBuf(leaf),leaf).catch(err=>dv?showDriveText(leaf):Promise.reject(err));
    if(['xlsx','xls','xlsm'].includes(e))return showXlsx(await leafBuf(leaf));
    if(e==='csv'||e==='tsv')return showCsv(await leafText(leaf));
    if(e==='canvas')return showCanvas(await leafText(leaf));
    if(e==='bib')return showBib(await leafText(leaf));
    if(e==='rnw'||e==='snw')return showRnw(await leafText(leaf),leaf);
    if(e==='ipynb')return showIpynb(await leafText(leaf));
    if(e==='html'||e==='htm')return showHtmlPage(await leafText(leaf));
    if(leaf.size>3e6)return v.innerHTML='<p class="note">Large file, no preview.</p>';
    const txt=await leafText(leaf);
    if(/\u0000/.test(txt.slice(0,2000)))return v.innerHTML=`<div class="empty">No preview for .${esc(e)}<p class="note">Open it in its own app.</p></div>`;
    if(e==='r')return showRScript(txt);
    const lang={r:'r',py:'python',json:'json',js:'javascript',sh:'bash',tex:'latex',yml:'yaml',yaml:'yaml',html:'xml',css:'css',sql:'sql'}[e];
    const html=lang&&hljs.getLanguage(lang)?hljs.highlight(txt,{language:lang}).value:esc(txt);
    v.innerHTML=`<pre class="code hljs"><code>${html}</code></pre>`;if(lang)addThemeButton();
  }catch(err){
    v.innerHTML=`<p class="note">Could not display: ${esc(err&&err.code?driveMsg(err):String(err))}</p>`}
}

function find(name){const k=name.trim().toLowerCase().split('|')[0].split('#')[0];return byName.get(k)||byName.get(k.split('/').pop())}
