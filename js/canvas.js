// ---------- popover with a folder's contents ----------
let popFor=null;
const IMG=/\.(png|jpe?g|gif|webp|svg)$/i;
function hidePop(){$('#pop').classList.remove('on');popFor=null}
function showPop(n,anchor){
  if(popFor===n)return hidePop(); popFor=n; setTrunk(n);
  const pop=$('#pop'),dg=$('#diagram').getBoundingClientRect(),r=anchor.getBoundingClientRect();
  const c=getComputedStyle(anchor).getPropertyValue('--c')||'#64748b';pop.style.setProperty('--c',c);
  const sf=subs(n),fl=files(n),rd=readme(n),imgs=fl.filter(f=>IMG.test(f.name)),other=fl.filter(f=>!IMG.test(f.name));
  const meta=[sf.length?sf.length+(sf.length>1?' folders':' folder'):'',fl.length?fl.length+(fl.length>1?' files':' file'):''].filter(Boolean).join(' · ')||'empty';
  const M=metaOf(n);
  pop.querySelector('.ph').innerHTML=`<span class="ic">${M.icon?`<span class="emo">${esc(M.icon)}</span>`:ic(n===root?'cap':'folder',17)}</span><span class="tx"><b>${esc(n.name)}</b><small>${meta}</small></span>
    <button class="x${M.fav?' on':''}" data-a="fav" title="${M.fav?'Remove from favorites':'Add to favorites'}">${ic('star',15)}</button><button class="x" data-a="cus" title="Icon, color, tags and group">${ic('palette',15)}</button><button class="x" data-a="close" title="Close">${ic('x')}</button>`;
  let b='<div class="acts">'+(rd?`<button class="btn" data-a="rd">${ic('book',14)}README</button>`:'')+
    (sf.length||fl.length?`<button class="btn" data-a="tg">${ic(openSet.has(n.path)?'collapse':'expand',14)}${openSet.has(n.path)?'Collapse':'Expand'}</button>`:'')+
    (n.drive?`<button class="btn icon" data-a="nf" title="New folder">${ic('fplus',15)}</button><button class="btn icon" data-a="nm" title="New file">${ic('nplus',15)}</button><button class="btn icon" data-a="up" title="Upload files">${ic('up',15)}</button>`+(n!==root?`<button class="btn icon" data-a="rn" title="Rename">${ic('ren',15)}</button><button class="btn icon danger" data-a="del" title="Move to trash">${ic('trash',15)}</button>`:''):'')+'</div>';
  b=b.replace(/<\/div>$/,'')+`<button class="btn icon" data-a="dl" title="Download this folder as a ZIP">${ic('dl',15)}</button><button class="btn icon" data-a="cp" title="Copy the path of this folder">${ic('copy',15)}</button><button class="btn icon" data-a="lnk" title="Copy direct link">${ic('link',15)}</button></div>`;
  const actsHtml=b;b='';
  if(M.status)b+=`<div class="pst">${stHtml(M.status)}<button class="tagc" data-t="@${esc(M.status)}" title="Show folders with this status">show all</button></div>`;
  {const i=dueInfo(M);if(i)b+=`<div class="pdue ${i.cls}">${ic('clock',14)}<span><b>${esc(i.label||'Deadline')}</b><small>${esc(i.date)}</small></span><span class="due ${i.cls}">${esc(i.txt)}</span></div>`}
  if(M.tags||M.cluster)b+='<div class="ptags">'+(M.cluster?`<button class="tagc cl" data-t="${esc(M.cluster)}" title="Group">${ic('group',11)}${esc(M.cluster)}</button>`:'')+(M.tags||[]).map(t=>`<button class="tagc" data-t="#${esc(t)}" title="Show folders with this tag">#${esc(t)}</button>`).join('')+'</div>';
  if(sf.length)b+='<h4>Folders · '+sf.length+'</h4>'+sf.map((k,i)=>`<div class="it" data-s="${i}"><span class="fo">${folderIc(k,15)}</span><span class="nm">${esc(k.name)}</span><small>${k.count}</small><button class="dlr" title="Download as ZIP">${ic('dl',13)}</button><button class="cpr" title="Copy path">${ic('copy',13)}</button></div>`).join('');
  if(imgs.length)b+='<h4>Images · '+imgs.length+'</h4><div class="th">'+imgs.slice(0,9).map((f,i)=>`<img data-g="${i}" title="${esc(f.name)}" alt="">`).join('')+'</div>';
  if(other.length)b+='<h4>Files · '+other.length+'</h4>'+other.map((f,i)=>`<div class="it" data-f="${i}">${badge(f)}<span class="nm">${esc(f.name)}</span><small>${f.size!=null?kb(f.size):''}</small><button class="dlr" title="Download">${ic('dl',13)}</button><button class="cpr" title="Copy path">${ic('copy',13)}</button></div>`).join('');
  {const NS=notesOf(n);if(NS.length)b+='<h4>Notes · '+NS.length+'</h4>'+NS.map((x,i)=>`<div class="it nrow" data-n="${i}"><span class="nsw" style="background:${esc(x.color)}"></span><span class="nm">${esc(x.text.split('\n')[0]||'(empty note)')}</span></div>`).join('');}
  if(!sf.length&&!fl.length&&!notesOf(n).length)b+='<p class="note" style="padding:0 6px">Empty folder</p>';
  else b+=`<p class="phint">${n.drive?'Drag to reorder, or drop on a folder to move.':'Drag to reorder.'}</p>`;
  pop.querySelector('.acts')?.remove();pop.querySelector('.ph').insertAdjacentHTML('afterend',actsHtml);
  const pb=pop.querySelector('.pb');pb.innerHTML=b;pb.scrollTop=0;const pa=pop.querySelector('.acts');
  pb.querySelectorAll('img[data-g]').forEach(im=>{const f=imgs[+im.dataset.g];leafUrl(f).then(u=>im.src=u).catch(()=>{});im.onclick=()=>openFile(f)});
  pb.querySelectorAll('[data-f]').forEach(x=>{const f=other[+x.dataset.f];quickLook(x,f);x.onclick=()=>openFile(f);makeDraggable(x,f);sortTarget(x,n,f)});
  pb.querySelectorAll('img[data-g]').forEach(x=>{makeDraggable(x,imgs[+x.dataset.g]);quickLook(x,imgs[+x.dataset.g]);x.removeAttribute('title')});
  pb.querySelectorAll('[data-s]').forEach(x=>{const k=sf[+x.dataset.s];makeDraggable(x,k);sortTarget(x,n,k);dropTarget(x,k);fileDrop(x,()=>k)});if(!pop._fd){pop._fd=1;fileDrop(pop.querySelector('.ph'),()=>popFor)}
  pb.querySelectorAll('.tagc').forEach(x=>x.onclick=()=>setFilter(x.dataset.t));
  {const NS=notesOf(n);pb.querySelectorAll('[data-n]').forEach(x=>x.onclick=()=>centerNote(NS[+x.dataset.n]))}
  pb.querySelectorAll('[data-s]').forEach(x=>x.addEventListener('click',()=>focusFolder(sf[+x.dataset.s])));
  const ra=pa.querySelector('[data-a=rd]');if(ra)ra.onclick=()=>openFile(rd);
  const ta=pa.querySelector('[data-a=tg]');if(ta)ta.onclick=()=>{openSet.has(n.path)?closeDeep(n):openSet.add(n.path);hidePop();drawDiagram(false)};
  const act=(a,fn)=>{const x=pa.querySelector('[data-a='+a+']');if(x)x.onclick=fn};
  act('lnk',()=>copyLink(n));act('cp',()=>copyPath(n));act('dl',()=>downloadItem(n));
  pb.querySelectorAll('.dlr').forEach(x=>x.onclick=e=>{e.stopPropagation();const r=x.closest('.it');downloadItem(r.dataset.s!=null?sf[+r.dataset.s]:other[+r.dataset.f])});
  pb.querySelectorAll('.cpr').forEach(x=>x.onclick=e=>{e.stopPropagation();const r=x.closest('.it');copyPath(r.dataset.s!=null?sf[+r.dataset.s]:other[+r.dataset.f])});act('nf',()=>newFolder(n));act('nm',()=>newNote(n));act('up',()=>uploadTo(n));act('rn',()=>renameItem(n));act('del',()=>trashItem(n));
  pop.querySelector('[data-a=close]').onclick=hidePop;
  pop.querySelector('[data-a=fav]').onclick=()=>{setMeta(n,{fav:!M.fav});reopenPop(n)};
  pop.querySelector('[data-a=cus]').onclick=()=>customize(n);
  // position: below the card, kept inside the area
  let left=r.left-dg.left+r.width/2-150; left=Math.max(8,Math.min(left,dg.width-308));
  pop.style.left=left+'px'; pop.style.top=(r.bottom-dg.top+12)+'px';
  pop.style.setProperty('--ax',(r.left-dg.left+r.width/2-left-7)+'px');
  pop.classList.add('on');
  const pr=pop.getBoundingClientRect(); if(pr.bottom>dg.bottom-8){pop.style.top=Math.max(8,r.top-dg.top-pr.height-12)+'px';pop.style.setProperty('--ax','-100px')}
}
addEventListener('keydown',e=>{if(e.key==='Escape')hidePop()});
document.addEventListener('pointerdown',e=>{if(popFor&&!e.target.closest('#pop')&&!e.target.closest('.card'))hidePop()});
function closeDeep(n){walk(n,k=>openSet.delete(k.path))}
function listFolder(n){ // full file list in the panel
  resetView();
  $('#bar').innerHTML=`<button class="btn icon ghost" id="close">${ic('x')}</button><span class="fi" style="color:var(--mut)">${ic('folder')}</span><div class="ttl"><b>${esc(n.name)}</b><small>${files(n).length} files</small></div>`;
  $('#close').onclick=()=>$('#pane').classList.remove('on');$('#pane').classList.add('on');
  const v=$('#view');v.innerHTML='<article class="md"><ul>'+files(n).map((f,i)=>`<li style="list-style:none;margin:4px 0">${badge(f)} <a class="wl" data-i="${i}">${esc(f.name)}</a></li>`).join('')+'</ul></article>';
  v.querySelectorAll('a').forEach(a=>a.onclick=()=>openFile(files(n)[+a.dataset.i]));
}
function fitView(h){
  const box=$('#diagram').getBoundingClientRect();let x0=1e9,x1=-1e9,y0=1e9,y1=-1e9;
  h.each(d=>{x0=Math.min(x0,d.x-W/2);x1=Math.max(x1,d.x+W/2);y0=Math.min(y0,d.y);y1=Math.max(y1,d.y+d.hh)});
  const minK=LAYOUT==='v'?.7:.3,k=Math.max(minK,Math.min(1.2,(box.width-60)/(x1-x0),(box.height-60)/(y1-y0+20)));
  if(LAYOUT==='v'){const cx=k*(x1-x0)>box.width-60?h.x:(x0+x1)/2; // if it doesn't fit, center on the root and pan sideways
    svgSel.transition().duration(400).call(zoom.transform,d3.zoomIdentity.translate(box.width/2-k*cx,30-k*y0).scale(k));return}
  const fits=k*(y1-y0)<=box.height-60,cy=fits?(y0+y1)/2:h.y+h.hh/2,cx=LAYOUT==='h'&&k*(x1-x0)>box.width-60?x0+(box.width/2-30)/k:(x0+x1)/2;
  svgSel.transition().duration(400).call(zoom.transform,d3.zoomIdentity.translate(box.width/2-k*cx,box.height/2-k*cy).scale(k));
}
// ---------- sticky notes and canvas color ----------
const NOTE_COLS=['#FDE68A','#FBCFE8','#BFDBFE','#BBF7D0','#DDD6FE','#FED7AA','#E5E7EB'];
const hex2rgb=h=>{h=h.replace('#','');if(h.length===3)h=[...h].map(c=>c+c).join('');const v=parseInt(h,16);return [v>>16&255,v>>8&255,v&255]};
const rgb2hex=(r,g,b)=>'#'+[r,g,b].map(v=>Math.round(Math.max(0,Math.min(255,v))).toString(16).padStart(2,'0')).join('').toUpperCase();
const luma=h=>{const [r,g,b]=hex2rgb(h).map(v=>{v/=255;return v<=.03928?v/12.92:((v+.055)/1.055)**2.4});return .2126*r+.7152*g+.0722*b};
function hsv2rgb(h,s,v){const f=n=>{const k=(n+h/60)%6;return v-v*s*Math.max(0,Math.min(k,4-k,1))};return [f(5)*255,f(3)*255,f(1)*255]}
function rgb2hsv(r,g,b){r/=255;g/=255;b/=255;const M=Math.max(r,g,b),m=Math.min(r,g,b),d=M-m;let h=0;
  if(d)h=M===r?((g-b)/d)%6:M===g?(b-r)/d+2:(r-g)/d+4;return [(h*60+360)%360,M?d/M:0,M]}
// RGB color wheel: hue by angle, saturation by radius, brightness with the slider
function colorWheel(anchor,initial,onChange,opts={}){
  document.querySelector('.cwheel')?.remove();
  const box=document.createElement('div');box.className='cwheel';
  box.innerHTML=`<div class="cwh">${opts.title||'Color'}</div><div class="wheel"><div class="wdark"></div><span class="wk"></span></div>
    <input type="range" class="wv" min="0" max="100"><div class="wsw">${(opts.presets||[]).map(c=>`<button style="background:${c}" data-c="${c}" title="${c}"></button>`).join('')}</div>
    <div class="wrow"><input class="whex" maxlength="7" spellcheck="false"><input class="wn" data-i="0" type="number" min="0" max="255" title="R"><input class="wn" data-i="1" type="number" min="0" max="255" title="G"><input class="wn" data-i="2" type="number" min="0" max="255" title="B"></div>
    <div class="wrow wl"><small>HEX</small><small>R</small><small>G</small><small>B</small></div>
    ${opts.reset?`<button class="btn wreset">${opts.reset}</button>`:''}`;
  document.body.appendChild(box);
  const r=anchor.getBoundingClientRect(),bw=232,bh=box.offsetHeight;
  box.style.left=Math.max(8,Math.min(innerWidth-bw-8,r.left+(opts.left?r.width-bw:-bw-10)))+'px';
  box.style.top=Math.max(8,Math.min(innerHeight-bh-8,r.top+(opts.left?r.height+8:r.height-bh)))+'px';
  const q=s=>box.querySelector(s),wh=q('.wheel'),wk=q('.wk'),wv=q('.wv');
  let [h,s,v]=rgb2hsv(...hex2rgb(initial||'#FFFFFF'));
  const paint=(emit=true,from='')=>{const rgb=hsv2rgb(h,s,v),hx=rgb2hex(...rgb);
    const a=h*Math.PI/180,R=wh.clientWidth/2;wk.style.left=R+Math.cos(a)*s*R+'px';wk.style.top=R+Math.sin(a)*s*R+'px';wk.style.background=hx;
    q('.wdark').style.opacity=1-v;wv.value=Math.round(v*100);wv.style.setProperty('--top',rgb2hex(...hsv2rgb(h,s,1)));
    if(from!=='hex')q('.whex').value=hx;if(from!=='rgb')box.querySelectorAll('.wn').forEach(x=>x.value=Math.round(rgb[+x.dataset.i]));
    if(emit)onChange(hx)};
  const pick=e=>{const b=wh.getBoundingClientRect(),R=b.width/2,x=e.clientX-b.left-R,y=e.clientY-b.top-R;
    h=(Math.atan2(y,x)*180/Math.PI+360)%360;s=Math.min(1,Math.hypot(x,y)/R);if(v<.05)v=1;paint()};
  wh.addEventListener('pointerdown',e=>{wh.setPointerCapture(e.pointerId);pick(e);wh.onpointermove=pick});
  wh.addEventListener('pointerup',()=>wh.onpointermove=null);
  wv.oninput=()=>{v=wv.value/100;paint()};
  q('.whex').oninput=e=>{const t=e.target.value.trim();if(/^#?[0-9a-f]{6}$/i.test(t)){[h,s,v]=rgb2hsv(...hex2rgb(t));paint(true,'hex')}};
  box.querySelectorAll('.wn').forEach(x=>x.oninput=()=>{const c=[...box.querySelectorAll('.wn')].map(y=>+y.value||0);[h,s,v]=rgb2hsv(...c);paint(true,'rgb')});
  box.querySelectorAll('.wsw button').forEach(b=>b.onclick=()=>{[h,s,v]=rgb2hsv(...hex2rgb(b.dataset.c));paint()});
  if(opts.reset)q('.wreset').onclick=()=>{box.remove();opts.onReset()};
  box.addEventListener('keydown',e=>{e.stopPropagation();if(e.key==='Escape'||e.key==='Enter')box.remove()});
  setTimeout(()=>document.addEventListener('pointerdown',function f(e){if(!box.contains(e.target)&&e.target!==anchor&&!anchor.contains(e.target)){box.remove();document.removeEventListener('pointerdown',f)}}));
  paint(false);return box;
}
function applyCanvas(){
  const bg=(META.canvas||{}).bg,d=$('#diagram');
  d.style.backgroundColor=bg||'';
  d.classList.toggle('cbg',!!bg);d.classList.toggle('cdark',!!bg&&luma(bg)<.25);
  // text, lines and labels drawn straight on the canvas follow a custom colour, whatever the theme
  const dk=bg&&luma(bg)<.25,V={'--oncanvas':dk?'#F1F5F3':'#0D1B17','--oncanvas2':dk?'#A3B1AB':'#64756F','--rootlink':dk?'rgba(255,255,255,.5)':'rgba(0,0,0,.28)','--cltf':dk?'brightness(1.7)':'none'};
  for(const k in V)bg?d.style.setProperty(k,V[k]):d.style.removeProperty(k);
}
$('#zBg').onclick=e=>{const cur=(META.canvas||{}).bg||getComputedStyle($('#diagram')).backgroundColor.replace(/rgba?\((\d+),\s*(\d+),\s*(\d+).*/,(m,r,g,b)=>rgb2hex(+r,+g,+b));
  colorWheel($('#zBg'),cur,c=>{META.canvas={...(META.canvas||{}),bg:c};applyCanvas();saveMeta()},
    {title:'Canvas color',presets:['#F4F5F7','#FFFFFF','#FBF7EF','#EEF6F1','#EEF2FB','#1F2430','#0B0F14'],reset:'Default color',onReset:()=>{if(META.canvas)delete META.canvas.bg;applyCanvas();saveMeta()}})};
// notes: stored in META.notes with their position in the diagram
const noteById=id=>(META.notes||[]).find(n=>n.id===id);
function addNote(x,y){
  if(!root)return toast('Open a folder first');
  if(x==null){const t=d3.zoomTransform($('#svg')),b=$('#svg').getBoundingClientRect();[x,y]=t.invert([b.width/2,b.height/2]);x-=100;y-=70}
  const n={id:Date.now().toString(36)+Math.random().toString(36).slice(2,5),x:Math.round(x),y:Math.round(y),w:200,h:140,text:'',color:NOTE_COLS[(META.notes||[]).length%NOTE_COLS.length]};
  (META.notes=META.notes||[]).push(n);saveMeta();drawNotes();
  setTimeout(()=>document.querySelector(`.sticky[data-id="${n.id}"] textarea`)?.focus(),30);
}
function drawNotes(){setTimeout(()=>drawMini());
  const L=filterQ?[]:(META.notes||[]);
  d3.select('#sticky').selectAll('foreignObject').data(L,d=>d.id).join(en=>{
    const fo=en.append('foreignObject');
    fo.each(function(d){
      const el=document.createElement('div');el.className='sticky';el.dataset.id=d.id;
      el.innerHTML=`<div class="sh"><button class="sc" title="Color">${ic('palette',13)}</button><button class="sl" title="Attach to a folder">${ic('link',13)}</button><span class="sg"></span><button class="sx" title="Delete note">${ic('x',13)}</button></div><textarea placeholder="Write here…"></textarea><span class="sr" title="Resize"></span>`;
      const ta=el.querySelector('textarea');ta.value=d.text;
      ta.oninput=()=>{noteById(d.id).text=ta.value;saveMeta()};
      ta.addEventListener('keydown',e=>e.stopPropagation());
      el.querySelector('.sx').onclick=async()=>{if(ta.value.trim()&&!confirmDel())return;META.notes=META.notes.filter(n=>n.id!==d.id);saveMeta();drawNotes()};
      el.querySelector('.sl').onclick=e=>{e.stopPropagation();const nt=noteById(d.id);
        if(!nt.folder)return startLink(d.id);
        const f=nodeByKey(nt.folder),r=e.currentTarget.getBoundingClientRect(),m=document.createElement('div');m.className='menu on nmenu';
        m.style.cssText=`position:fixed;left:${r.left}px;top:${r.bottom+6}px;width:230px`;
        m.innerHTML=`<p class="mh">Attached to “${esc(f?f.name:'deleted folder')}”</p>${f?`<button class="fv" data-a="go">${ic('folder',15)}<span>Go to folder</span></button>`:''}<button class="fv" data-a="ch">${ic('link',15)}<span>Attach to another folder</span></button><button class="fv" data-a="rm">${ic('x',15)}<span>Detach</span></button>`;
        document.body.appendChild(m);
        const off=ev=>{if(!m.contains(ev.target)){m.remove();document.removeEventListener('pointerdown',off,true)}};setTimeout(()=>document.addEventListener('pointerdown',off,true));
        m.onclick=ev=>{const a=ev.target.closest('[data-a]')?.dataset.a;if(!a)return;m.remove();
          if(a==='go')focusFolder(f);if(a==='ch')startLink(d.id);if(a==='rm'){delete nt.folder;saveMeta();metaRev++;drawNotes()}}};
      el.querySelector('.sc').onclick=e=>colorWheel(e.currentTarget,noteById(d.id).color,c=>{noteById(d.id).color=c;saveMeta();drawNotes()},{title:'Note color',presets:NOTE_COLS,left:1});
      const drag=(handle,fn)=>handle.addEventListener('pointerdown',e=>{if(e.target.closest('button'))return;e.preventDefault();e.stopPropagation();
        handle.setPointerCapture(e.pointerId);const k=d3.zoomTransform($('#svg')).k,n=noteById(d.id),o={x:e.clientX,y:e.clientY,n:{...n}};el.classList.add('moving');
        handle.onpointermove=ev=>{fn(n,o.n,(ev.clientX-o.x)/k,(ev.clientY-o.y)/k);place(this,n);drawNoteLinks()};
        handle.onpointerup=()=>{handle.onpointermove=null;el.classList.remove('moving');saveMeta()}});
      drag(el.querySelector('.sh'),(n,o,dx,dy)=>{n.x=Math.round(o.x+dx);n.y=Math.round(o.y+dy)});
      drag(el.querySelector('.sr'),(n,o,dx,dy)=>{n.w=Math.max(140,Math.round(o.w+dx));n.h=Math.max(90,Math.round(o.h+dy))});
      this.appendChild(el);
    });return fo})
  .each(function(d){place(this,d);const el=this.firstChild;el.style.setProperty('--n',d.color);el.classList.toggle('dk',luma(d.color)<.3);el.classList.toggle('linked',!!d.folder)});
  drawNoteLinks();
}
function place(fo,d){d3.select(fo).attr('x',d.x).attr('y',d.y).attr('width',d.w).attr('height',d.h)}
const confirmDel=()=>confirm('Delete this note?');
$('#zNote').onclick=()=>addNote();
// ---------- attaching notes to folders ----------
let linkFrom=null;
function nodeByKey(k){let f=null;if(root)walk(root,n=>{if(!f&&n.kids&&mkey(n)===k)f=n});return f}
function edgePt(r,tx,ty){ // point on the edge of rectangle r toward (tx,ty)
  const cx=r.x+r.w/2,cy=r.y+r.h/2,dx=tx-cx,dy=ty-cy;if(!dx&&!dy)return [cx,cy];
  const s=Math.min(Math.abs((r.w/2)/(dx||1e-9)),Math.abs((r.h/2)/(dy||1e-9)));return [cx+dx*s,cy+dy*s]}
function drawNoteLinks(){
  const L=[];
  if(lastH&&!filterQ)for(const nt of META.notes||[]){if(!nt.folder)continue;
    const n=nodeByKey(nt.folder);if(!n)continue;
    let d=null,a=n,direct=true;
    while(a&&!(d=lastH.descendants().find(x=>x.data.kind==='dir'&&x.data.n===a))){a=a===root?null:parentOf(a);direct=false}
    if(!d)continue;
    const rc={x:d.x-W/2,y:d.y,w:W,h:d.hh},rn={x:nt.x,y:nt.y,w:nt.w,h:nt.h};
    const [x1,y1]=edgePt(rn,rc.x+rc.w/2,rc.y+rc.h/2),[x2,y2]=edgePt(rc,rn.x+rn.w/2,rn.y+rn.h/2);
    const mx=(x1+x2)/2;L.push({id:nt.id,c:nt.color,direct,p:`M${x1},${y1}C${mx},${y1} ${mx},${y2} ${x2},${y2}`,x2,y2});
  }
  const g=d3.select('#nlinks').selectAll('g').data(L,d=>d.id).join(en=>{const g=en.append('g');g.append('path').attr('class','nlp');g.append('circle').attr('r',4.5).attr('class','nld');return g});
  g.classed('ind',d=>!d.direct);const dk=c=>`color-mix(in srgb,${c} 55%,#334155)`;g.select('path').attr('d',d=>d.p).style('stroke',d=>dk(d.c));g.select('circle').attr('cx',d=>d.x2).attr('cy',d=>d.y2).style('fill',d=>dk(d.c));
}
function startLink(id){
  linkFrom=id;$('#diagram').classList.add('linking');
  toast('Click the folder to attach the note to · Esc to cancel');
}
function endLink(){linkFrom=null;$('#diagram').classList.remove('linking');d3.select('#nltmp').attr('d',null)}
$('#diagram').addEventListener('pointermove',e=>{if(!linkFrom)return;const nt=noteById(linkFrom);if(!nt)return endLink();
  const r=$('#svg').getBoundingClientRect(),[wx,wy]=d3.zoomTransform($('#svg')).invert([e.clientX-r.left,e.clientY-r.top]),[x1,y1]=edgePt({x:nt.x,y:nt.y,w:nt.w,h:nt.h},wx,wy);
  d3.select('#nltmp').attr('d',`M${x1},${y1}L${wx},${wy}`).style('stroke',nt.color)});
$('#diagram').addEventListener('click',e=>{if(!linkFrom)return;
  const fo=e.target.closest('#nodes foreignObject'),d=fo&&fo.__data__;
  e.stopPropagation();e.preventDefault();
  if(d&&d.data.kind==='dir'){const nt=noteById(linkFrom);nt.folder=mkey(d.data.n);saveMeta();toast('Note attached to “'+d.data.n.name+'”');endLink();drawNotes();metaRev++}
  else if(!e.target.closest('.sticky'))endLink()},true);
addEventListener('keydown',e=>{if(e.key==='Escape'&&linkFrom)endLink()});
function notesOf(n){const k=mkey(n);return (META.notes||[]).filter(x=>x.folder===k)}
function centerNote(nt){if(filterQ)setFilter('');hidePop();svgSel.transition().duration(450).call(zoom.translateTo,nt.x+nt.w/2,nt.y+nt.h/2);
  setTimeout(()=>{const el=document.querySelector(`.sticky[data-id="${nt.id}"]`);if(el){el.classList.add('flash');setTimeout(()=>el.classList.remove('flash'),900)}},460)}


// ---------- quick look on hovering a file ----------
let qlOn=(()=>{try{return localStorage.getItem('emerald.ql')!=='0'}catch(e){return true}})(),qlT=null,qlHideT=null,qlTok=0,qlFor=null;
const QL_TXT=/\.(txt|r|rmd|qmd|py|ipynb|js|ts|json|tex|bib|ya?ml|toml|sh|sql|html?|css|xml|log|ini|cfg|do|sas|m|jl|c|cpp|h|java|tsv|csv|md)$/i;
function qlBox(){let b=$('#ql');if(!b){b=document.createElement('div');b.id='ql';document.body.appendChild(b);
  b.addEventListener('mouseenter',()=>clearTimeout(qlHideT));b.addEventListener('mouseleave',qlHide)}return b}
function qlHide(){clearTimeout(qlT);clearTimeout(qlHideT);qlHideT=setTimeout(()=>{qlTok++;qlFor=null;$('#ql')?.classList.remove('on')},120)}
function quickLook(el,leaf){
  el.addEventListener('mouseenter',()=>{if(!qlOn||dragX)return;clearTimeout(qlHideT);clearTimeout(qlT);
    qlT=setTimeout(()=>showQl(el,leaf),qlFor?80:450)});
  el.addEventListener('mouseleave',qlHide);
  el.addEventListener('pointerdown',()=>{clearTimeout(qlT);qlTok++;$('#ql')?.classList.remove('on');qlFor=null});
}
function qlPlace(b,el){
  const r=el.getBoundingClientRect(),w=b.offsetWidth,h=b.offsetHeight;
  let x=r.right+12;if(x+w>innerWidth-8)x=r.left-w-12;if(x<8)x=Math.max(8,Math.min(innerWidth-w-8,r.left));
  let y=r.top+r.height/2-h/2;y=Math.max(8,Math.min(innerHeight-h-8,y));
  if(x===r.left){y=r.bottom+8;if(y+h>innerHeight-8)y=r.top-h-8}
  b.style.left=x+'px';b.style.top=y+'px';
}
async function showQl(el,leaf){
  if(!el.isConnected)return;
  const tok=++qlTok,b=qlBox(),e=ext(leaf.name),big=leaf.size!=null&&leaf.size>15e6,native=leaf.drive&&GOOGLE_NATIVE.test(leaf.drive.mime||'');
  qlFor=leaf;
  b.innerHTML=`<div class="qh">${badge(leaf)}<b title="${esc(leaf.name)}">${esc(leaf.name)}</b><small>${leaf.size!=null?kb(leaf.size):''}</small></div><div class="qb"><div class="qload"></div></div><div class="qf">Click to open</div>`;
  b.classList.add('on');qlPlace(b,el);
  const body=b.querySelector('.qb'),put=html=>{if(tok!==qlTok)return false;body.innerHTML=html;qlPlace(b,el);return true};
  try{
    if(big)return put('<p class="qn">Large file: open it to view.</p>');
    if(IMG.test(leaf.name)){const u=await leafUrl(leaf);if(tok!==qlTok)return;
      const img=new Image();img.onload=()=>{if(put('')){body.appendChild(img);body.classList.add('qimg');qlPlace(b,el);
        b.querySelector('.qh small').textContent=img.naturalWidth+' × '+img.naturalHeight+' px'+(leaf.size!=null?' · '+kb(leaf.size):'')}};img.src=u;return}
    body.classList.remove('qimg');
    if(e==='pdf'&&!native){
      pdfjsLib.GlobalWorkerOptions.workerSrc=pdfjsLib.GlobalWorkerOptions.workerSrc||'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js';
      const pdf=await pdfjsLib.getDocument({data:await leafBuf(leaf)}).promise;if(tok!==qlTok)return;
      const pg=await pdf.getPage(1),v0=pg.getViewport({scale:1}),sc=300/v0.width*devicePixelRatio,vp=pg.getViewport({scale:sc});
      const c=document.createElement('canvas');c.width=vp.width;c.height=vp.height;c.style.width='300px';
      await pg.render({canvasContext:c.getContext('2d'),viewport:vp}).promise;
      if(put(`<div class="qpdf"></div><p class="qn">${pdf.numPages} ${pdf.numPages>1?'pages':'page'}</p>`))body.querySelector('.qpdf').appendChild(c);
      qlPlace(b,el);return}
    if(['xlsx','xls','xlsm'].includes(e)){const wb=XLSX.read(await leafBuf(leaf));const sh=wb.Sheets[wb.SheetNames[0]];
      const rows=XLSX.utils.sheet_to_json(sh,{header:1,blankrows:false}).slice(0,10);
      return put(`<p class="qn">Sheet “${esc(wb.SheetNames[0])}”${wb.SheetNames.length>1?' · '+wb.SheetNames.length+' sheets':''}</p>`+qlTable(rows))}
    if(native&&leaf.drive.mime.endsWith('.presentation')||(!native&&!QL_TXT.test(leaf.name)))return put('<p class="qn">No quick look for this file type.</p>');
    let t=await leafText(leaf);if(tok!==qlTok)return;t=t.slice(0,6000);
    if(e==='csv'||e==='tsv'||(native&&leaf.drive.mime.endsWith('.spreadsheet')))return put(qlTable(Papa.parse(t.trim(),{skipEmptyLines:true}).data.slice(0,10)));
    if(e==='md'||native)return put(`<article class="md qmd">${marked.parse(native?esc(t.slice(0,2500)):t.slice(0,2500))}</article>`);
    if(e==='ipynb'){try{t=JSON.parse(t).cells.map(c=>[].concat(c.source).join('')).join('\n\n')}catch(_){}}
    const lines=t.split('\n').slice(0,28).join('\n');
    put(`<pre class="qcode hljs"><code>${esc(lines)}</code></pre>`);
    try{const co=body.querySelector('code');hljs.highlightElement(co)}catch(_){}
  }catch(err){console.warn('quick look',err);put('<p class="qn">Could not build the quick look.</p>')}
}
function qlTable(rows){if(!rows.length)return '<p class="qn">Empty</p>';
  return '<div class="qtab"><table>'+rows.map((r,i)=>'<tr>'+[...r].slice(0,8).map(c=>`<${i?'td':'th'}>${esc(c==null?'':String(c)).slice(0,40)}</${i?'td':'th'}>`).join('')+'</tr>').join('')+'</table></div>'}
function qlToggle(){qlOn=!qlOn;try{localStorage.setItem('emerald.ql',qlOn?'1':'0')}catch(e){}
  $('#qlBtn').classList.toggle('on',qlOn);$('#qlBtn').title=qlOn?'Quick look on: hover over a file':'Quick look off';if(!qlOn)qlHide()}
$('#qlBtn').onclick=qlToggle;$('#qlBtn').classList.toggle('on',qlOn);
addEventListener('wheel',()=>{if(qlFor)qlHide()},{passive:true});

// ---------- floating list, centering and zoom ----------
function setList(on){$('#app').classList.toggle('lst',on);$('#listBtn').classList.toggle('on',on);try{localStorage.setItem('emerald.list',on?'1':'0')}catch(e){}}
$('#listBtn').onclick=()=>setList(!$('#app').classList.contains('lst'));
$('#lstX').onclick=()=>setList(false);
$('#lstW').onclick=()=>{const w=$('#app').classList.toggle('lstw');$('#lstW').title=w?'Shrink':'Expand'};
try{if(localStorage.getItem('emerald.list')==='1')setList(true)}catch(e){}
$('#zCenter').onclick=()=>{
  if(!root||!svgSel)return;const n=trunk||popFor||root,c=cardEl(n);
  if(!c){if(n!==root)focusFolder(n,false);return}
  hidePop();setTrunk(n);
  svgSel.transition().duration(450).call(zoom.translateTo,c.d.x,c.d.y+c.d.hh/2);
  if(n===root&&!trunk)toast('Select a folder to center it');
};

// ---------- deadlines ----------
function dueInfo(m){
  if(!m||!m.due)return null;
  const [y,mo,d]=m.due.split('-').map(Number),t=new Date(y,mo-1,d),now=new Date();now.setHours(0,0,0,0);
  const n=Math.round((t-now)/864e5);
  const txt=n<0?`${-n} d overdue`:n===0?'today':n===1?'tomorrow':n<=60?`in ${n} d`:t.toLocaleDateString('en-GB',{day:'numeric',month:'short'});
  const cls=n<=0?'late':n<=3?'s3':n<=14?'s14':'far';
  return {n,txt,cls,date:t.toLocaleDateString('en-GB',{weekday:'short',day:'numeric',month:'long',year:'numeric'}),label:m.dueLabel||''};
}
function dueHtml(m){const i=dueInfo(m);return i?`<span class="due ${i.cls}" title="${esc((i.label?i.label+' · ':'')+i.date)}">${ic('clock',11)}${esc(i.txt)}</span>`:''}
function upcoming(){const out=[];if(root)walk(root,n=>{const i=dueInfo(metaOf(n));if(i)out.push({n,i})});return out.sort((a,b)=>a.i.n-b.i.n)}
// ---------- global search (Ctrl/⌘ K) ----------
const isMac=/Mac|iPhone|iPad/.test(navigator.platform);
$('#kBtn').querySelector('kbd').textContent=isMac?'⌘K':'Ctrl K';
function openCmdk(){
  if(!root)return toast('Open a folder first');
  if($('#cmdk'))return $('#cmdk input').focus();
  const bg=document.createElement('div');bg.id='cmdk';
  bg.innerHTML=`<div class="kbox"><label class="kin">${ic('search',17)}<input placeholder="Search folders, files, #tags or notes" spellcheck="false"><kbd>Esc</kbd></label><div class="kres"></div>
    <div class="kft"><span><kbd>↑</kbd><kbd>↓</kbd> move</span><span><kbd>↵</kbd> open</span><span><kbd>#</kbd> tags only</span></div></div>`;
  document.body.appendChild(bg);
  const inp=bg.querySelector('input'),res=bg.querySelector('.kres');let items=[],sel=0;
  const close=()=>bg.remove();
  const go=it=>{close();it.act()};
  const draw=()=>{
    const q=norm(inp.value.trim()),toks=q.split(/\s+/).filter(Boolean),groups=[];
    const score=(name,path)=>{const nm=norm(name),pt=norm(path);if(!toks.every(t=>pt.includes(t)||nm.includes(t)))return -1;
      return (nm.startsWith(toks[0])?0:nm.includes(toks[0])?1:2)*1000+pt.length};
    if(!q){
      const up=upcoming().filter(x=>x.i.n>=-7).slice(0,6);
      if(up.length)groups.push(['Upcoming deadlines',up.map(({n,i})=>({ic:folderIc(n,16),label:n.name,sub:(i.label?i.label+' · ':'')+i.date,right:`<span class="due ${i.cls}">${esc(i.txt)}</span>`,act:()=>focusFolder(n)}))]);
      const rec=recentItems().slice(0,8);
      if(rec.length)groups.push(['Recent',rec.map(r=>({ic:badge(r.leaf),label:r.leaf.name,sub:recK(r.k)+' '+ago(r.t),act:()=>{const p=parentOf(r.leaf);if(p&&p!==root)focusFolder(p,false);openFile(r.leaf)}}))]);
      const fav=favList().slice(0,8);
      if(fav.length)groups.push(['Favorites',fav.map(n=>({ic:folderIc(n,16),label:n.name,sub:root.name+'/'+n.path,act:()=>focusFolder(n)}))]);
      if(!groups.length)groups.push(['',[]]);
    }else if(q.startsWith('#')){
      const t=q.slice(1),tags=allTags().filter(x=>norm(x).includes(t));
      groups.push(['Tags',tags.slice(0,12).map(x=>{const k=[];walk(root,n=>{if((metaOf(n).tags||[]).includes(x))k.push(n)});
        return {ic:`<span class="kt">#</span>`,label:'#'+x,sub:k.length+(k.length===1?' folder':' folders'),act:()=>setFilter('#'+x)}})]);
    }else{
      const F=[],L=[];
      walk(root,n=>{if(n===root)return;const s=score(n.name+' '+(metaOf(n).tags||[]).join(' '),n.path);if(s>=0)F.push([s,n])});
      (function w(n){for(const k of n.kids.values()){if(k.kids)w(k);else{const s=score(k.name,k.path);if(s>=0)L.push([s,k])}}})(root);
      F.sort((a,b)=>a[0]-b[0]);L.sort((a,b)=>a[0]-b[0]);
      if(F.length)groups.push(['Folders',F.slice(0,8).map(([,n])=>({ic:folderIc(n,16),label:n.name,sub:root.name+'/'+n.path,right:dueHtml(metaOf(n)),act:()=>focusFolder(n)}))]);
      if(L.length)groups.push(['Files',L.slice(0,10).map(([,f])=>({ic:badge(f),label:f.name,sub:root.name+'/'+f.path.split('/').slice(0,-1).join('/'),right:f.size!=null?`<small>${kb(f.size)}</small>`:'',act:()=>{const p=parentOf(f);if(p&&p!==root)focusFolder(p,false);openFile(f)}}))]);
      const tg=allTags().filter(x=>toks.every(t=>norm(x).includes(t)));
      if(tg.length)groups.push(['Tags',tg.slice(0,5).map(x=>({ic:'<span class="kt">#</span>',label:'#'+x,sub:'filter the diagram',act:()=>setFilter('#'+x)}))]);
      const ns=(META.notes||[]).filter(n=>toks.every(t=>norm(n.text).includes(t)));
      if(ns.length)groups.push(['Sticky notes',ns.slice(0,5).map(n=>({ic:`<span class="kn" style="background:${esc(n.color)}"></span>`,label:n.text.split('\n')[0].slice(0,60)||'(empty note)',sub:n.text.split('\n').slice(1).join(' ').slice(0,80),
        act:()=>{if(filterQ)setFilter('');svgSel.transition().duration(450).call(zoom.translateTo,n.x+n.w/2,n.y+n.h/2)}}))]);
    }
    items=groups.flatMap(g=>g[1]);sel=Math.min(sel,Math.max(0,items.length-1));let i=0;
    res.innerHTML=items.length?groups.filter(g=>g[1].length).map(([t,L])=>(t?`<h5>${t}</h5>`:'')+L.map(it=>`<button class="kit${i===sel?' on':''}" data-i="${i++}"><span class="kic">${it.ic}</span><span class="ktx"><b>${esc(it.label)}</b>${it.sub?`<small>${esc(it.sub)}</small>`:''}</span>${it.right||''}</button>`).join('')).join('')
      :`<p class="kempty">${q?'No results for “'+esc(inp.value.trim())+'”':'Type to search “'+esc(root.name)+'”'}</p>`;
    res.querySelectorAll('.kit').forEach(b=>{b.onclick=()=>go(items[+b.dataset.i]);b.onmousemove=()=>{if(sel!==+b.dataset.i){sel=+b.dataset.i;mark()}}});
  };
  const mark=()=>res.querySelectorAll('.kit').forEach(b=>{const on=+b.dataset.i===sel;b.classList.toggle('on',on);if(on)b.scrollIntoView({block:'nearest'})});
  inp.oninput=()=>{sel=0;draw()};
  inp.onkeydown=e=>{e.stopPropagation();
    if(e.key==='ArrowDown'){e.preventDefault();sel=(sel+1)%Math.max(1,items.length);mark()}
    else if(e.key==='ArrowUp'){e.preventDefault();sel=(sel-1+items.length)%Math.max(1,items.length);mark()}
    else if(e.key==='Enter'){if(items[sel])go(items[sel])}
    else if(e.key==='Escape')close()};
  bg.addEventListener('pointerdown',e=>{if(e.target===bg)close()});
  draw();inp.focus();
}
$('#kBtn').onclick=openCmdk;
addEventListener('keydown',e=>{
  if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='k'){e.preventDefault();openCmdk()}
  else if(e.key==='/'&&!/INPUT|TEXTAREA/.test(document.activeElement.tagName)&&!document.activeElement.isContentEditable){e.preventDefault();openCmdk()}
});

// ---------- minimap ----------
let lastH=null,miniOn=(()=>{try{return localStorage.getItem('emerald.mini')!=='0'}catch(e){return true}})(),miniS=null;
const MW=210,MH=136;
function drawMini(h){
  if(h)lastH=h;const box=$('#mini');
  box.classList.toggle('on',miniOn&&!!root&&!!lastH);$('#zMini').classList.toggle('on',miniOn);
  if(!miniOn||!lastH||!root)return;
  const N=lastH.descendants(),notes=filterQ?[]:(META.notes||[]);
  let x0=Infinity,y0=Infinity,x1=-Infinity,y1=-Infinity;
  const grow=(a,b,c,d)=>{x0=Math.min(x0,a);y0=Math.min(y0,b);x1=Math.max(x1,c);y1=Math.max(y1,d)};
  N.forEach(d=>grow(d.x-W/2,d.y,d.x+W/2,d.y+d.hh));notes.forEach(n=>grow(n.x,n.y,n.x+n.w,n.y+n.h));
  const pad=60;x0-=pad;y0-=pad;x1+=pad;y1+=pad;
  const s=Math.min(MW/(x1-x0),MH/(y1-y0)),ox=(MW-(x1-x0)*s)/2-x0*s,oy=(MH-(y1-y0)*s)/2-y0*s;
  miniS={s,ox,oy};
  const set=trunk?ancestors(trunk):new Set();
  const g=d3.select('#miniG');g.attr('transform',`translate(${ox},${oy}) scale(${s})`);
  g.select('.ml').selectAll('path').data(lastH.links()).join('path')
    .attr('d',linkPath)
    .attr('stroke',l=>l.target.data.color||'#94A3B8').attr('stroke-width',3/s>6?6:3/s);
  g.select('.mn').selectAll('rect').data(N).join('rect')
    .attr('x',d=>d.x-W/2).attr('y',d=>d.y).attr('width',W).attr('height',d=>d.hh).attr('rx',10)
    .attr('fill',d=>d.depth===0?'var(--acc)':d.data.kind==='stack'?'var(--line2)':(metaOf(d.data.n).color||d.data.color||'#64748B'))
    .attr('opacity',d=>d.depth===0||set.has(d.data.n)||FMATCH.has(d.data.n)?1:.55);
  g.select('.mt').selectAll('rect').data(notes).join('rect').attr('x',n=>n.x).attr('y',n=>n.y).attr('width',n=>n.w).attr('height',n=>n.h).attr('rx',6).attr('fill',n=>n.color);
  miniView();
}
function miniView(){
  if(!miniS||!miniOn||!svgSel)return;
  const t=d3.zoomTransform(svgSel.node()),b=svgSel.node().getBoundingClientRect(),[ax,ay]=t.invert([0,0]),[bx,by]=t.invert([b.width,b.height]),{s,ox,oy}=miniS;
  const x=Math.max(-2,ax*s+ox),y=Math.max(-2,ay*s+oy),w=Math.min(MW+2,bx*s+ox)-x,h=Math.min(MH+2,by*s+oy)-y;
  d3.select('#miniV').attr('x',x).attr('y',y).attr('width',Math.max(4,w)).attr('height',Math.max(4,h));
}
{const m=$('#mini'),go=e=>{if(!miniS)return;const r=m.querySelector('svg').getBoundingClientRect(),{s,ox,oy}=miniS;
    svgSel.call(zoom.translateTo,(e.clientX-r.left-ox)/s,(e.clientY-r.top-oy)/s);hidePop()};
  m.addEventListener('pointerdown',e=>{if(e.target.closest('button'))return;e.preventDefault();m.setPointerCapture(e.pointerId);go(e);m.onpointermove=go});
  m.addEventListener('pointerup',()=>m.onpointermove=null);
  m.addEventListener('wheel',e=>{e.preventDefault();svgSel.call(zoom.scaleBy,e.deltaY<0?1.15:1/1.15)},{passive:false});}
$('#zMini').onclick=()=>{miniOn=!miniOn;try{localStorage.setItem('emerald.mini',miniOn?'1':'0')}catch(e){}drawMini()};
$('#miniX').onclick=()=>$('#zMini').click();
addEventListener('resize',miniView);

$('#zIn').onclick=()=>svgSel&&svgSel.transition().call(zoom.scaleBy,1.25);
$('#zOut').onclick=()=>svgSel&&svgSel.transition().call(zoom.scaleBy,.8);
$('#zFit').onclick=()=>root&&drawDiagram(true);
function expandLevel(){if(!root)return;const add=[];walk(root,n=>{if(openSet.has(n.path))subs(n).forEach(k=>add.push(k.path))});add.forEach(p=>openSet.add(p));drawDiagram(true)}
function collapseAll(){if(!root)return;openSet=new Set(['']);drawDiagram(true)}
