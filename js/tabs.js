// ---------- Tabs: several folders open at once, one per tab ----------
// Each tab keeps its own folder, provider, customization, open branches, filter, zoom and open file.
// Only the active tab lives in the global variables; the others are kept in tab.st.
// Cloud tabs are remembered in this browser; local folders cannot be reopened after a reload.
let TABS=[],curTab=null,tabSeq=0;
const LST='emerald.tabs';
const tabKey=t=>t&&t.folder&&t.prov?t.prov+':'+t.folder.id:null;
function snapTab(){
  const zt=root&&svgSel?d3.zoomTransform(svgSel.node()):null;
  return {source,prov,driveFolder,root,byName,META,metaId,metaP,lastItems,loadedAt,fromCache,openSet,trunk,filterQ,
    dfq:$('#dfq').value,q:$('#q').value,hash:location.hash,pane:$('#pane').classList.contains('on'),wide:$('#pane').classList.contains('wide'),zt};
}
function blankState(){ // an empty tab: the welcome screen
  source='none';root=null;driveFolder=null;byName=new Map();META={folders:{},order:{},notes:[]};metaId=null;metaP=null;lastItems=null;loadedAt=null;fromCache=false;
  openSet=new Set(['']);trunk=null;filterQ='';$('#dfq').value='';$('#q').value='';
  $('#welcome').classList.remove('off');$('#tree').innerHTML='';$('#pane').classList.remove('on','wide');hidePop();setHash(null);
  $('#crumb').textContent='no folder';applyCanvas();computeNews();driveStatus();favCount();$('#favMenu').classList.remove('on');
}
function restoreTab(st){
  ({source,prov,driveFolder,root,byName,META,metaId,metaP,lastItems,loadedAt,fromCache,openSet,trunk,filterQ}=st);
  $('#dfq').value=st.dfq||'';$('#q').value=st.q||'';hidePop();
  applyCanvas();driveStatus();finishLoad(true);
  if(st.zt&&svgSel&&zoom)svgSel.call(zoom.transform,st.zt);
  try{history.replaceState(null,'',location.pathname+location.search+(st.hash||''))}catch(e){}
  $('#pane').classList.toggle('wide',!!st.wide);
  if(st.pane&&st.hash)applyHash();else $('#pane').classList.remove('on','wide');
}
function leaveTab(){if(!curTab)return;flushMeta();curTab.st=root?snapTab():null}
function showTab(t){
  curTab=t;
  if(t.st)restoreTab(t.st);
  else{blankState();if(t.folder&&t.prov)openStored(t)}
  t.st=null;drawTabs();saveTabs();
}
function switchTab(t){if(t===curTab)return;leaveTab();showTab(t)}
function newTab(){leaveTab();const t={id:++tabSeq,name:'New tab',prov:null,folder:null,st:null};TABS.splice(TABS.indexOf(curTab)+1,0,t);showTab(t);return t}
// Before opening another folder: if this tab already shows one, open a new tab for it
function newTabIfBusy(){if(curTab&&(root||curTab.folder))return newTab();return null}
function closeTab(t){
  const i=TABS.indexOf(t);if(i<0)return;
  if(t===curTab){flushMeta();TABS.splice(i,1);curTab=null;
    if(!TABS.length)TABS.push({id:++tabSeq,name:'New tab',prov:null,folder:null,st:null});
    showTab(TABS[Math.min(i,TABS.length-1)])}
  else{TABS.splice(i,1);drawTabs();saveTabs()}
}
// Called when a folder has loaded into the active tab
function tabLoaded(){
  if(!curTab||!root)return;
  curTab.name=root.name;curTab.prov=source==='drive'?prov:'local';curTab.folder=source==='drive'&&driveFolder?{...driveFolder}:null;curTab.url=prov==='webdav'?(PROVS.webdav.load()||{}).url:undefined;
  drawTabs();saveTabs();
}
// Is this cloud folder open in another tab? Then go there instead of opening it twice
function tabWith(pv,folder){return TABS.find(t=>t!==curTab&&t.prov===pv&&t.folder&&t.folder.id===folder.id)}
// A remembered cloud tab, first shown after a reload: the local copy at once, then the cloud if its session is still open
async function openStored(t){
  const pv=PROVS[t.prov];if(!pv||!pv.ready())return;
  setProv(t.prov);
  const cached=await loadFromCache(t.folder);if(curTab!==t)return;
  let live=false;
  if(pv.id==='gdrive')live=!!token;
  else if(pv.id==='webdav')live=pv.hasLogin()&&(pv.load()||{}).url&&(!t.url||t.url===pv.load().url);
  else{try{await oauthToken(pv);live=true}catch(e){}}
  if(curTab!==t)return;
  if(live)loadDrive(t.folder);
  else if(!cached)driveStatus('Click “Cloud” to open “'+t.folder.name+'” ('+pv.label+')');
}
function saveTabs(){
  const keep=TABS.filter(t=>t.folder&&t.prov&&t.prov!=='local');
  try{localStorage.setItem(LST,JSON.stringify({tabs:keep.map(t=>({prov:t.prov,folder:t.folder,name:t.name,url:t.url})),active:keep.indexOf(curTab)}))}catch(e){}
}
function initTabs(){
  let s=null;try{s=JSON.parse(localStorage.getItem(LST)||'null')}catch(e){}
  if(s&&Array.isArray(s.tabs))for(const x of s.tabs)if(x&&x.folder&&x.folder.id&&PROVS[x.prov])TABS.push({id:++tabSeq,name:x.name||x.folder.name,prov:x.prov,folder:x.folder,url:x.url,st:null});
  if(!TABS.length){const c=savedCloud();if(c&&c.folder&&c.folder.id&&PROVS[c.prov])TABS.push({id:++tabSeq,name:c.folder.name,prov:c.prov,folder:c.folder,st:null})}
  if(!TABS.length)TABS.push({id:++tabSeq,name:'New tab',prov:null,folder:null,st:null});
  return TABS[s&&s.active>=0&&s.active<TABS.length?s.active:0];
}
function drawTabs(){
  const bar=$('#tabs'),show=TABS.length>1||!!root||!!(curTab&&curTab.folder);
  document.body.classList.toggle('hastabs',show);
  bar.querySelector('.tl').innerHTML=TABS.map(t=>{const pv=t.prov==='local'?null:PROVS[t.prov],lbl=t.prov==='local'?'This computer':pv?pv.label:'';
    return `<div class="tab${t===curTab?' on':''}${!t.folder&&t.prov!=='local'&&t!==curTab?' empty':''}" data-t="${t.id}" title="${esc((lbl?lbl+' · ':'')+t.name)}" role="tab" aria-selected="${t===curTab}">
      ${t.prov?PIC[t.prov==='local'?'local':t.prov]||'':ic('plus',13)}<span>${esc(t.name)}</span><button class="tx" data-x title="Close tab">${ic('x',12)}</button></div>`}).join('');
  bar.querySelectorAll('.tab').forEach(el=>{const t=TABS.find(x=>x.id===+el.dataset.t);
    el.onclick=e=>{if(e.target.closest('[data-x]'))return closeTab(t);switchTab(t)};
    el.onauxclick=e=>{if(e.button===1){e.preventDefault();closeTab(t)}}});
  const on=bar.querySelector('.tab.on');if(on)on.scrollIntoView({block:'nearest',inline:'nearest'});
}
$('#tabAdd').onclick=()=>newTab();
// keyboard: Alt + 1…9 jumps to a tab; Alt + W closes the current one
addEventListener('keydown',e=>{if(!e.altKey||e.ctrlKey||e.metaKey||/^(INPUT|TEXTAREA|SELECT)$/.test((e.target.tagName||'')))return;
  if(/^Digit[1-9]$/.test(e.code)){const t=TABS[+e.code.slice(5)-1];if(t){e.preventDefault();switchTab(t)}}
  else if(e.code==='KeyW'&&curTab){e.preventDefault();closeTab(curTab)}});
