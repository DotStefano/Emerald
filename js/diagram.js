// ---------- Diagram view (top-down tree) ----------
let openSet=new Set(['']), zoom, svgSel;
const PAL=['#4F6BED','#8B5CF6','#D9467A','#E07A3F','#C99A1E','#2F9E6E','#1597A8','#6366F1','#B44FC2','#D64545','#5E9E32','#0F9488','#7C5AC7','#64748B'];
const W=212, HF=56, HR=62;
function setMode(m){
  $('#app').classList.toggle('dg',m==='dg');
  $('#pane').classList.remove('on');
  $('#hint').textContent=m==='dg'?'click: contents · double-click: expand · arrows: move · Enter: open · Space: expand · double-click canvas: note':'';
  if(m==='dg'&&root)drawDiagram(false);
}
const subs=n=>sorted(n).filter(k=>k.kids), files=n=>sorted(n).filter(k=>!k.kids);
const readme=n=>files(n).find(f=>/^readme.*\.md$/i.test(f.name)||f.name.toLowerCase()===n.name.toLowerCase()+'.md');
const isOpen=n=>filterQ?FVIS.has(n)&&subs(n).some(k=>FVIS.has(k)):openSet.has(n.path);
function shape(n,depth,color){
  const m=metaOf(n);if(m.color&&depth>0)color=m.color;
  const d={n,depth,color,kind:'dir'};
  if(isOpen(n)){
    let sf=subs(n);if(filterQ)sf=sf.filter(k=>FVIS.has(k));
    const ch=clusterSort(sf).map((k,i)=>shape(k,depth+1,depth===0?PAL[i%PAL.length]:color));
    const fl=filterQ?[]:files(n).filter(f=>f!==readme(n)||depth===0);
    if(fl.length)ch.push({kind:'stack',files:fl,color:depth===0?'#64748b':color,n,depth:depth+1});
    if(ch.length)d.children=ch;
  }
  return d;
}
function hOf(d){return d.data.kind==='stack'?Math.min(d.data.files.length,8)*22+(d.data.files.length>8?22:0)+12:(d.depth===0?HR:HF)}
function elbow(sx,sy,tx,ty){ // right-angle connector with rounded corners, like an org chart
  const my=sy+(ty-sy)/2,dx=tx-sx,s=Math.sign(dx),r=Math.min(10,Math.abs(dx)/2,(ty-sy)/4);
  if(Math.abs(dx)<1)return `M${sx},${sy}V${ty}`;
  return `M${sx},${sy}V${my-r}Q${sx},${my} ${sx+s*r},${my}H${tx-s*r}Q${tx},${my} ${tx},${my+r}V${ty}`;
}
function drawDiagram(fit){
  if(!root)return;
  svgSel=d3.select('#svg');
  if(!zoom){zoom=d3.zoom().scaleExtent([.15,2.5]).filter(e=>(!e.ctrlKey||e.type==='wheel')&&!e.button&&!(e.target.closest&&e.target.closest('[draggable="true"],.add,.sticky')))
      .on('zoom',e=>{d3.select('#vp').attr('transform',e.transform);if(e.sourceEvent)hidePop();miniView()});
    svgSel.call(zoom).on('dblclick.zoom',null).on('click.trunk',e=>{if(!e.target.closest('foreignObject'))setTrunk(null)})
      .on('dblclick.note',e=>{if(e.target.closest('foreignObject'))return;const [x,y]=d3.zoomTransform(svgSel.node()).invert(d3.pointer(e,svgSel.node()));addNote(x-100,y-20)})}
  const h=d3.hierarchy(shape(root,0,'#064E3B'));
  layoutTree(h);
  d3.select('#links').selectAll('path').data(h.links(),l=>l.target.data.kind+(l.target.data.n.path))
    .join('path').attr('class','lk').style('stroke',l=>l.source.depth===0?'var(--rootlink,var(--line2))':l.target.data.color)
    .style('stroke-opacity',l=>l.source.depth===0?1:.55)
    .attr('d',linkPath);
  const g=d3.select('#nodes').selectAll('foreignObject').data(h.descendants(),d=>d.data.kind+d.data.n.path)
    .join('foreignObject').attr('width',W+28).attr('x',d=>d.x-W/2).attr('y',d=>d.y-12).attr('height',d=>d.hh+40).classed('match',d=>d.data.kind==='dir'&&FMATCH.has(d.data.n));
  g.each(function(d){
    const el=this, D=d.data, c=D.color;
    const key=[D.kind,isOpen(D.n),D.files?D.files.length:'',metaRev,filterQ,d.hh,c,NEWREV].join('|');
    if(el._k===key)return; // skip re-render if unchanged
    el._k=key;
    el.innerHTML='';
    const div=document.createElement('div');div.style.setProperty('--c',c);div.style.width=W+'px';div.style.height=d.hh+'px';
    if(D.kind==='stack'){
      div.className='card stack';
      const shown=D.files.slice(0,8);
      div.innerHTML=shown.map((f,i)=>`<div class="f${NEWSET.has(f)?' nw':''}" data-i="${i}" title="${esc(f.name)}">${badge(f)}<span>${esc(f.name)}</span></div>`).join('')+
        (D.files.length>8?`<div class="f" data-more="1" style="color:var(--mut);font:11px var(--mono)">+ ${D.files.length-8} more</div>`:'');
      div.querySelectorAll('.f[data-i]').forEach(x=>{x.removeAttribute('title');quickLook(x,shown[+x.dataset.i]);x.onclick=e=>{e.stopPropagation();openFile(shown[+x.dataset.i])};if(shown[+x.dataset.i].drive)makeDraggable(x,shown[+x.dataset.i])});
      const more=div.querySelector('[data-more]');if(more)more.onclick=()=>listFolder(D.n);
    }else{
      const n=D.n,ns=subs(n).length,nf=files(n).length,op=isOpen(n),rd=readme(n),M=metaOf(n);
      div.className='card'+(d.depth===0?' root':'')+(op&&(ns||nf)?' open':'');
      const nm=n.name.replace(/^(\d+)_/,'$1 · ').replace(/_/g,' ');
      const meta=[ns?ns+(ns>1?' folders':' folder'):'',nf?nf+(nf>1?' files':' file'):''].filter(Boolean).join(' · ')||'empty';
      const tg=(M.tags||[]).map(t=>'#'+t).join(' ');
      div.innerHTML=`<span class="ic">${M.icon?`<span class="emo">${esc(M.icon)}</span>`:ic(d.depth===0?'cap':'folder',17)}</span><span class="tx"><span class="nm" title="${esc(n.name)}">${M.fav?`<span class="star">${ic('star',11)}</span>`:''}${esc(nm)}</span><span class="m">${M.status?stHtml(M.status,'stp sm')+' ':''}${tg?`<span class="tgs">${esc(tg)}</span> · `:''}${meta}</span></span>
        ${rd&&d.depth>0?`<button class="rd" title="Open README">${ic('book',15)}</button>`:''}${ns||nf?`<button class="tg" title="${op?'Collapse':'Expand'}">${ic('chev',15)}</button>`:''}`;
      const tog=()=>{op?closeDeep(n):openSet.add(n.path);hidePop();drawDiagram(false)};
      div.onclick=()=>showPop(n,div);
      div.ondblclick=e=>{e.preventDefault();if(ns||nf)tog()};
      const tb=div.querySelector('.tg');if(tb)tb.onclick=e=>{e.stopPropagation();tog()};
      if(rd&&d.depth>0)div.querySelector('.rd').onclick=e=>{e.stopPropagation();openFile(rd)};
      dropTarget(div,n);fileDrop(div,()=>n);
      const wrap=document.createElement('div');wrap.className='cw';wrap.style.width=W+'px';wrap.style.height=d.hh+'px';wrap.appendChild(div);if(M.due)wrap.insertAdjacentHTML('beforeend',dueHtml(M));
      if(n.drive){
        wrap.insertAdjacentHTML('beforeend',`<button class="add ad-d" title="New subfolder">${ic('plus',13)}</button>`+(d.depth>0?`<button class="add ad-s" title="New folder at the same level">${ic('plus',13)}</button>`:''));
        wrap.querySelector('.ad-d').onclick=e=>{e.stopPropagation();newFolder(n)};
        const s=wrap.querySelector('.ad-s');if(s)s.onclick=e=>{e.stopPropagation();newFolder(parentOf(n))};
      }
      el.appendChild(wrap);return;
    }
    el.appendChild(div);
  });
  lastH=h;drawClusters(h);paintTrunk();drawNotes();drawMini(h);
  if(fit)fitView(h);
}
// ---------- customization: favorites, icon, color, tags, groups and order ----------
// Saved in .emerald.json inside the cloud root folder (or in this browser for a local folder)
let META={folders:{},order:{}},metaId=null,metaP=null,metaRev=0,trunk=null,filterQ='',FVIS=new Set(),FMATCH=new Set(),dragX=null;
const mkey=n=>n.drive?n.drive.id:'p:'+n.path;
const metaOf=n=>META.folders[mkey(n)]||{};
const LSM=()=>'emerald.meta.'+(root?root.name:'');
const norm=s=>s.normalize('NFD').replace(/[̀-ͯ]/g,'').toLowerCase();
const parseTags=s=>[...new Set(s.split(/[\s,]+/).map(t=>t.replace(/^#+/,'').trim()).filter(Boolean))];
const allClusters=()=>[...new Set(Object.values(META.folders).map(m=>m.cluster).filter(Boolean))].sort(coll.compare);
const allTags=()=>[...new Set(Object.values(META.folders).flatMap(m=>m.tags||[]))].sort(coll.compare);
function sorted(n){
  const o=(META.order||{})[mkey(n)]||[],ix=k=>{const i=o.indexOf(k.name);return i<0?1e9:i};
  return [...n.kids.values()].sort((a,b)=>(!!b.kids-!!a.kids)||(ix(a)-ix(b))||coll.compare(a.name,b.name));
}
function setMeta(n,patch){
  const k=mkey(n),m={...metaOf(n),...patch};
  for(const x in m)if(m[x]==null||m[x]===''||m[x]===false||(Array.isArray(m[x])&&!m[x].length))delete m[x];
  if(Object.keys(m).length)META.folders[k]=m;else delete META.folders[k];
  metaChanged();
}
function metaChanged(){metaRev++;saveMeta();if(!root)return;computeFilter();drawDiagram(false);render($('#q').value.trim());favCount();tagList()}
let metaT;
function saveMeta(){clearTimeout(metaT);metaT=setTimeout(writeMeta,600)}
function flushMeta(){if(metaT){clearTimeout(metaT);metaT=null;writeMeta()}} // before switching tabs: save now, for this tab
async function writeMeta(){
  metaT=null;if(!root)return;
  const T=curTab,pv=P(),txt=JSON.stringify(META),blob=()=>new Blob([txt],{type:'application/json'});
  cacheDrive();if(source!=='drive'){try{localStorage.setItem(LSM(),txt)}catch(e){}return}
  try{
    if(metaId)await pv.update({id:metaId,p:metaP},blob());
    else{const r=await pv.upload(root.drive,'.emerald.json',blob(),'application/json');
      if(T===curTab){metaId=r.id;metaP=r.p||null}else if(T&&T.st){T.st.metaId=r.id;T.st.metaP=r.p||null}}
  }catch(e){toast('Could not save customization: '+driveMsg(e))}
}
async function loadMeta(items){
  META={folders:{},order:{}};metaId=null;metaP=null;
  try{
    if(items){const f=items.find(x=>x.title==='.emerald.json'&&x.parentId===root.drive.id);
      if(f){metaId=f.id;metaP=f.p||null;META=JSON.parse(await (await gDownload({id:f.id,p:f.p,mime:'application/json'})).text())}}
    else{const t=localStorage.getItem(LSM());if(t)META=JSON.parse(t)}
  }catch(e){}
  META.folders=META.folders||{};META.order=META.order||{};META.notes=META.notes||[];
  applyCanvas();
}
function folderIc(n,size){const m=metaOf(n);
  return m.icon?`<span class="emo" style="font-size:${size}px">${esc(m.icon)}</span>`:`<span class="fic" style="${m.color?'color:'+m.color:''}">${ic(n===root?'cap':'folder',size)}</span>`}
// trunk: the chosen folder and all its ancestors
function setTrunk(n){trunk=n||null;paintTrunk();crumbUpdate()}
function ancestors(n){const s=new Set();let p=n;while(p){s.add(p);p=p===root?null:parentOf(p)}return s}
function paintTrunk(){if(typeof drawMini==='function'&&lastH)setTimeout(()=>drawMini());
  const set=trunk?ancestors(trunk):new Set();
  d3.select('#diagram').classed('hastk',!!trunk&&trunk!==root);
  d3.selectAll('#nodes foreignObject').classed('tk',d=>d.data.kind==='dir'?set.has(d.data.n):d.data.n===trunk);
  d3.selectAll('#links path').classed('tk',l=>l.target.data.kind==='dir'?set.has(l.target.data.n):l.target.data.n===trunk);
}
// filter by name or #tag
function computeFilter(){
  filterQ=$('#dfq').value.trim();FVIS=new Set();FMATCH=new Set();
  if(filterQ&&root){
    const toks=norm(filterQ).split(/\s+/).filter(Boolean);
    const stOk=(m,t)=>{const k=t.replace(/^@|^(estado|status):/,'');return !!m.status&&(norm(m.status).startsWith(k)||norm(stOf(m.status)[1]).replace(/\s/g,'').startsWith(k)||norm(stOf(m.status)[1]).split(' ').some(w=>w.startsWith(k)))};
    walk(root,n=>{if(n===root)return;const m=metaOf(n),tags=(m.tags||[]).map(t=>'#'+norm(t)),nm=norm(n.name+' '+(m.cluster||''));
      if(toks.every(t=>/^(@|estado:|status:)/.test(t)?stOk(m,t):t.startsWith('#')?tags.some(x=>x.startsWith(t)):nm.includes(t)||tags.some(x=>x.includes(t)))){FMATCH.add(n);ancestors(n).forEach(a=>FVIS.add(a))}});
    FVIS.add(root);
  }
  $('#dfn').textContent=filterQ?FMATCH.size+(FMATCH.size===1?' folder':' folders'):'';
  $('#dfilter').classList.toggle('on',!!filterQ);
}
function applyFilter(){computeFilter();hidePop();if(root)drawDiagram(true)}
function setFilter(q){$('#dfq').value=q;if(!$('#app').classList.contains('dg'))setMode('dg');applyFilter()}
function tagList(){$('#tlist').innerHTML=allTags().map(t=>`<option value="#${esc(t)}">`).join('')+STATUS.map(x=>`<option value="@${x[1].toLowerCase().replace(/\s/g,'')}">${x[1]}</option>`).join('')}
// favorites
function favList(){const out=[];if(root)walk(root,n=>{if(metaOf(n).fav)out.push(n)});return out}
function favCount(){const k=favList().length;$('#favN').textContent=k;$('#favW').hidden=!root;$('#favBtn').classList.toggle('has',k>0);$('#favBtn').title=k?k+(k>1?' favorite folders':' favorite folder'):'Favorite folders: star a folder from its popover'}
function cardEl(n){const fo=[...document.querySelectorAll('#nodes foreignObject')].find(fo=>fo.__data__&&fo.__data__.data.kind==='dir'&&fo.__data__.data.n===n);return fo&&{fo,card:fo.querySelector('.card'),d:fo.__data__}}
function focusFolder(n,pop=true){
  if(!$('#app').classList.contains('dg'))setMode('dg');
  if(filterQ&&!FVIS.has(n)){$('#dfq').value='';computeFilter()}
  ancestors(n).forEach(a=>{if(a!==n)openSet.add(a.path)});
  hidePop();drawDiagram(false);setTrunk(n);
  const c=cardEl(n);if(!c)return;
  svgSel.transition().duration(400).call(zoom.translateTo,c.d.x,LAYOUT==='v'?c.d.y+$('#diagram').clientHeight/2-90:c.d.y+c.d.hh/2);setHash(n);
  if(pop)setTimeout(()=>{popFor=null;showPop(n,c.card)},430);
}
function reopenPop(n){popFor=null;const c=cardEl(n);if(c)showPop(n,c.card)}
// groups (clusters): siblings in the same group sit together inside a box
const clusterOf=d=>d.data.kind==='dir'?(metaOf(d.data.n).cluster||''):'§';
function clusterSort(list){const out=[],seen=new Set();
  for(const k of list){const c=metaOf(k).cluster;if(!c)out.push(k);else if(!seen.has(c)){seen.add(c);out.push(...list.filter(x=>metaOf(x).cluster===c))}}return out}
function clusterColor(name){let h=0;for(const ch of name)h=(h*31+ch.charCodeAt(0))>>>0;return PAL[h%PAL.length]}
function drawClusters(h){
  const runs=[];
  h.each(d=>{if(!d.children)return;let run=null;
    for(const c of d.children){const k=c.data.kind==='dir'?metaOf(c.data.n).cluster:null;
      if(k&&run&&run.k===k)run.items.push(c);else{run=k?{k,items:[c]}:null;if(run)runs.push(run)}}});
  d3.select('#clusters').selectAll('g').data(runs,r=>r.items[0].data.n.path+'|'+r.k)
    .join(en=>{const g=en.append('g');g.append('rect').attr('class','clr');g.append('text').attr('class','clt');return g})
    .each(function(r){
      const x0=Math.min(...r.items.map(i=>i.x))-W/2-10,x1=Math.max(...r.items.map(i=>i.x))+W/2+10,y0=Math.min(...r.items.map(i=>i.y))-24,y1=Math.max(...r.items.map(i=>i.y+i.hh))+12,col=clusterColor(r.k),g=d3.select(this);
      g.select('rect').attr('x',x0).attr('y',y0).attr('width',x1-x0).attr('height',y1-y0).attr('rx',14).style('fill',col).style('stroke',col);
      g.select('text').attr('x',x0+12).attr('y',y0+14).style('fill',col).text(r.k.toUpperCase());
    });
}
// drag: reorder inside a folder or move to another folder
function makeDraggable(el,item){
  el.draggable=true;
  el.addEventListener('dragstart',e=>{dragX=item;e.dataTransfer.effectAllowed='move';e.dataTransfer.setData('text/plain',item.name);setTimeout(()=>el.classList.add('dragging'))});
  el.addEventListener('dragend',()=>{dragX=null;el.classList.remove('dragging');clearDrop()});
}
function clearDrop(){document.querySelectorAll('.dropok,.dropb,.dropa').forEach(x=>x.classList.remove('dropok','dropb','dropa'))}
function canMove(x,to){return !!(x&&to&&to.kids&&x!==to&&parentOf(x)!==to&&!(x.kids&&(to.path+'/').startsWith(x.path+'/')))}
function dropTarget(el,folder){ // a folder card or row that accepts files or folders
  el.addEventListener('dragover',e=>{if(!canMove(dragX,folder))return;e.preventDefault();e.dataTransfer.dropEffect='move';el.classList.add('dropok')});
  el.addEventListener('dragleave',()=>el.classList.remove('dropok'));
  el.addEventListener('drop',e=>{if(!canMove(dragX,folder))return;e.preventDefault();e.stopPropagation();const x=dragX;clearDrop();moveItem(x,folder)});
}
function sortTarget(el,n,item){ // popover row: drop another of the same kind to reorder
  el.addEventListener('dragover',e=>{if(!dragX||dragX===item||parentOf(dragX)!==n||!!dragX.kids!==!!item.kids)return;e.preventDefault();
    const r=el.getBoundingClientRect(),after=e.clientY>r.top+r.height/2;el.classList.toggle('dropa',after);el.classList.toggle('dropb',!after)});
  el.addEventListener('dragleave',()=>el.classList.remove('dropa','dropb'));
  el.addEventListener('drop',e=>{if(!dragX||dragX===item||parentOf(dragX)!==n||!!dragX.kids!==!!item.kids)return;e.preventDefault();e.stopPropagation();
    const after=el.classList.contains('dropa'),x=dragX;clearDrop();reorder(n,x,item,after)});
}
function reorder(n,x,target,after){
  const same=sorted(n).filter(k=>!!k.kids===!!x.kids).map(k=>k.name).filter(s=>s!==x.name);
  let i=same.indexOf(target.name);if(after)i++;same.splice(i,0,x.name);
  const other=sorted(n).filter(k=>!!k.kids!==!!x.kids).map(k=>k.name);
  META.order[mkey(n)]=x.kids?[...same,...other]:[...other,...same];
  metaChanged();reopenPop(n);
}
async function moveItem(x,to){
  if(!x.drive||!to.drive)return toast('Moving files only works in a cloud folder');
  const from=parentOf(x);
  writeOp('Moved to “'+to.name+'”',()=>P().move(x.drive,from.drive,to.drive));
}
// customization dialog
const EMO=['📁','📂','🗂️','📚','📖','📝','✏️','📊','📈','🧪','🔬','🧬','🧫','💊','🩺','🏥','🎓','🏛️','💰','📅','✉️','💬','🎤','🖼️','💻','🐍','📦','⭐','🔥','✅','⚠️','🔒','🌍','💡','🎯','🧠','🗃️','🧾','📌','🚧'];
const COLS=['#4F6BED','#059669','#0EA5E9','#8B5CF6','#D9467A','#E07A3F','#C99A1E','#D64545','#64748B','#064E3B'];
function customize(n){
  const m=metaOf(n),box=document.createElement('div');box.className='modal on';box.id='cust';
  box.innerHTML=`<div class="box" style="width:min(520px,94vw)"><header>Customize “${esc(n.name)}”</header><div class="bd">
    <span class="lbl">Icon</span><div class="emos">${['',...EMO].map(e=>`<button class="ep${(m.icon||'')===e?' on':''}" data-e="${e}" title="${e?e:'No icon'}">${e||ic('x',14)}</button>`).join('')}</div>
    <input data-k="icon" placeholder="…or paste any emoji" value="${esc(m.icon||'')}" maxlength="12">
    <span class="lbl">Color</span><div class="cols">${['',...COLS].map(c=>`<button class="col${(m.color||'')===c?' on':''}" data-c="${c}" style="--c:${c||'transparent'}" title="${c||'Automatic'}"></button>`).join('')}<button class="col cus${m.color&&!COLS.includes(m.color)?' on':''}" style="--c:${m.color&&!COLS.includes(m.color)?m.color:'transparent'}" title="Pick from the color wheel"></button></div>
    <span class="lbl">Status</span><div class="sts">${[['','No status','transparent'],...STATUS].map(([k,n,c])=>`<button class="stb${(m.status||'')===k?' on':''}" data-st="${k}" style="--s:${c}">${esc(n)}</button>`).join('')}</div>
    <span class="lbl">Tags</span><input data-k="tags" placeholder="#methods #2026 #urgent" value="${esc((m.tags||[]).map(t=>'#'+t).join(' '))}">
    <span class="lbl">Deadline</span><div class="drow"><input type="date" data-k="due" value="${esc(m.due||'')}"><input data-k="dueLabel" placeholder="What is due (e.g. ANID application)" value="${esc(m.dueLabel||'')}"></div>
    <span class="lbl">Group</span><input data-k="cluster" list="clist" placeholder="E.g. Research (sibling folders in the same group are drawn together)" value="${esc(m.cluster||'')}">
    <datalist id="clist">${allClusters().map(c=>`<option value="${esc(c)}">`).join('')}</datalist>
    <label class="ck"><input type="checkbox" data-k="fav"${m.fav?' checked':''}> In favorites</label>
    </div><div class="r"><button class="btn" data-no>Cancel</button><button class="btn pri" data-ok>Save</button></div></div>`;
  document.body.appendChild(box);
  const q=s=>box.querySelector(s);let color=m.color||'',status=m.status||'';
  box.querySelectorAll('.stb').forEach(b=>b.onclick=()=>{status=b.dataset.st;box.querySelectorAll('.stb').forEach(x=>x.classList.toggle('on',x===b))});
  box.querySelectorAll('.ep').forEach(b=>b.onclick=()=>{q('[data-k=icon]').value=b.dataset.e;box.querySelectorAll('.ep').forEach(x=>x.classList.toggle('on',x===b))});
  box.querySelectorAll('.col:not(.cus)').forEach(b=>b.onclick=()=>{color=b.dataset.c;box.querySelectorAll('.col').forEach(x=>x.classList.toggle('on',x===b))});
  const cus=q('.col.cus');cus.onclick=()=>colorWheel(cus,color||'#059669',c=>{color=c;cus.style.setProperty('--c',c);box.querySelectorAll('.col').forEach(x=>x.classList.toggle('on',x===cus))},{title:'Folder color',left:1});
  const close=()=>box.remove();
  q('[data-no]').onclick=close;box.addEventListener('pointerdown',e=>{if(e.target===box&&!document.querySelector('.cwheel'))close()});
  q('[data-ok]').onclick=()=>{setMeta(n,{icon:q('[data-k=icon]').value.trim(),color,status,tags:parseTags(q('[data-k=tags]').value),cluster:q('[data-k=cluster]').value.trim(),due:q('[data-k=due]').value,dueLabel:q('[data-k=due]').value?q('[data-k=dueLabel]').value.trim():'',fav:q('[data-k=fav]').checked});close();reopenPop(n)};
  box.addEventListener('keydown',e=>{e.stopPropagation();if(e.key==='Escape')close();if(e.key==='Enter'&&e.target.tagName==='INPUT'&&e.target.type!=='checkbox')q('[data-ok]').click()});
  q('[data-k=tags]').focus();
}
$('#favBtn').onclick=e=>{const mn=$('#favMenu');if(!mn.classList.toggle('on'))return;const L=favList();
  mn.innerHTML=(L.length?`<p class="mh">Favorites · ${L.length}</p>`:'')+(L.length?L.map((n,i)=>`<button class="fv" data-i="${i}">${folderIc(n,16)}<span><b>${esc(n.name)}</b><small>${esc([root.name,...n.path.split('/').slice(0,-1)].join(' / '))}</small></span></button>`).join('')
    :`<p class="note" style="padding:8px">${root?'No favorites yet. Click a folder and press the ☆ in its window to add it here.':'Open a folder first.'}</p>`);
  mn.querySelectorAll('[data-i]').forEach(b=>b.onclick=()=>{mn.classList.remove('on');focusFolder(L[+b.dataset.i])})};
document.addEventListener('pointerdown',e=>{if(!e.target.closest('.favw'))$('#favMenu').classList.remove('on')});
let fqT;$('#dfq').addEventListener('input',()=>{clearTimeout(fqT);fqT=setTimeout(applyFilter,200)});
$('#dfq').addEventListener('keydown',e=>{if(e.key==='Escape'){e.stopPropagation();setFilter('')}});
$('#dfx').onclick=()=>setFilter('');

