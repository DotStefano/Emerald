// ======================= Sweave (.Rnw) =======================
function latexToMd(t){
  const meta={};
  const g=(re)=>{const m=t.match(re);return m?m[1]:''};
  meta.title=g(/\\title\{([^}]*)\}/);meta.author=g(/\\author\{([^}]*)\}/);meta.date=g(/\\date\{([^}]*)\}/);
  t=texAcc(t);
  const b=t.indexOf('\\begin{document}');if(b>=0)t=t.slice(b+16);t=t.replace(/\\end\{document\}[\s\S]*$/,'');
  t=t.replace(/(^|[^\\])%.*$/gm,'$1');
  const arg='\\{((?:[^{}]|\\{[^{}]*\\})*)\\}';
  const R=(re,f)=>{t=t.replace(new RegExp(re,'g'),f)};
  R('\\\\(maketitle|tableofcontents|newpage|clearpage|noindent|centering|small|footnotesize|large|Large|bigskip|medskip|smallskip)\\b','');
  R('\\\\section\\*?'+arg,(m,x)=>'\n## '+x+'\n');R('\\\\subsection\\*?'+arg,(m,x)=>'\n### '+x+'\n');R('\\\\subsubsection\\*?'+arg,(m,x)=>'\n#### '+x+'\n');R('\\\\paragraph\\*?'+arg,(m,x)=>'\n**'+x+'** ');
  R('\\\\textbf'+arg,'**$1**');R('\\\\(?:emph|textit)'+arg,'*$1*');R('\\\\texttt'+arg,'`$1`');R('\\\\url'+arg,'<$1>');R('\\\\href\\{([^}]*)\\}'+arg,'[$2]($1)');
  R('\\\\Sexpr'+arg,(m,x)=>'`r '+x+'`');R('\\\\(?:cite[pt]?|citep|citet)(?:\\[[^\\]]*\\])*'+arg,'[$1]');R('\\\\(?:ref|eqref|autoref)'+arg,'$1');R('\\\\label'+arg,'');
  R('\\\\caption'+arg,(m,x)=>'\n*'+x+'*\n');
  R('\\\\begin\\{enumerate\\}','\n<!--ol-->');R('\\\\end\\{enumerate\\}','<!--/ol-->\n');
  t=t.replace(/<!--ol-->([\s\S]*?)<!--\/ol-->/g,(m,x)=>x.replace(/\\item\s*/g,'\n1. '));
  R('\\\\item\\s*','\n- ');R('\\\\begin\\{[^}]*\\}(\\[[^\\]]*\\])?(\\{[^}]*\\})?','\n');R('\\\\end\\{[^}]*\\}','\n');
  R('\\\\\\\\','  \n');R('~',' ');R('``|\'\'','"');R('---','—');R('--','–');
  R('\\\\[a-zA-Z]+\\*?(\\[[^\\]]*\\])?'+arg,'$2');R('\\\\[a-zA-Z]+\\*?','');R('\\\\([%&$#_{}])','$1');
  return {md:t.replace(/\n{3,}/g,'\n\n'),meta};
}
function showRnw(src,leaf){
  const v=$('#view');let mode='doc';
  const draw=()=>{
    if(mode==='src'){v.innerHTML=`<pre class="code hljs"><code>${hl(src,'latex')}</code></pre>`;addThemeButton()}
    else{
      const chunks=[];
      let t=src.replace(/^<<(.*?)>>=[ \t]*\r?\n([\s\S]*?)^@[ \t]*$/gm,(m,head,code)=>{chunks.push(chunkHtml('r',head,code.replace(/\s+$/,'')));return '\n\n\u0000'+(chunks.length-1)+'\u0000\n\n'});
      const {md,meta}=latexToMd(t.replace(/\u0000(\d+)\u0000/g,'CHUNK§$1§'));
      showMd(md.replace(/CHUNK§(\d+)§/g,'\n\n<div data-chunk="$1"></div>\n\n').replace(/`r ([^`\n]+)`/g,(m,e)=>`<code class="inr" title="Inline R">${esc(e)}</code>`),leaf);
      v.querySelectorAll('[data-chunk]').forEach(d=>{d.outerHTML=chunks[+d.dataset.chunk]});
      if(meta.title||meta.author){const hd=document.createElement('header');hd.className='rmdh';
        hd.innerHTML=`<h1>${esc(texClean(meta.title||leaf.name))}</h1><p class="mt">${[meta.author,meta.date].filter(Boolean).map(x=>esc(texClean(x.replace(/\s*(\\\\|\\and)\s*/g,', ')))).join(' · ')} · Sweave</p>`;
        const a=v.querySelector('article');if(a)a.prepend(hd)}
      wireChunks(v);
    }
    const bar=document.createElement('div');bar.className='vbar rnwbar';
    bar.innerHTML=`<button class="btn${mode==='doc'?' on':''}" data-m="doc">Document</button><button class="btn${mode==='src'?' on':''}" data-m="src">LaTeX source</button><span class="note" style="margin-left:8px">Approximate view: the real output is the compiled PDF.</span>`;
    v.prepend(bar);bar.querySelectorAll('[data-m]').forEach(b=>b.onclick=()=>{mode=b.dataset.m;draw()});
  };
  draw();
}
// ======================= view compiled output =======================
const SRC_EXT=['rmd','qmd','rmarkdown','rnw','snw','tex','ipynb','md','r'];
function compiledOf(leaf){
  const e=ext(leaf.name);if(!SRC_EXT.includes(e))return null;const p=parentOf(leaf);if(!p)return null;
  const base=leaf.name.slice(0,leaf.name.length-e.length-1).toLowerCase();
  for(const x of ['html','pdf','docx','nb.html']){const k=[...p.kids.values()].find(k=>!k.kids&&k.name.toLowerCase()===base+'.'+x);if(k)return k}
  return null;
}
// ======================= what's new =======================
let NEW=[],NEWSET=new Set(),NEWREV=0;
const SK=()=>'emerald.seen.'+(prov==='gdrive'?'':prov+':')+(driveFolder?driveFolder.id:'');
function computeNews(){
  NEW=[];NEWSET=new Set();
  if(source!=='drive'||!root||!driveFolder||!P().caps.news){$('#newBtn').hidden=true;return}
  let seen=0;try{seen=+localStorage.getItem(SK())||0}catch(e){}
  if(!seen){try{localStorage.setItem(SK(),String(Date.now()))}catch(e){}$('#newBtn').hidden=true;return}
  (function w(n){for(const k of n.kids.values()){if(k.kids)w(k);else{const d=k.drive;if(d&&d.mtime&&!d.me&&Date.parse(d.mtime)>seen)NEW.push(k)}}})(root);
  NEW.sort((a,b)=>b.drive.mtime.localeCompare(a.drive.mtime));NEWSET=new Set(NEW);NEWREV++;
  const b=$('#newBtn');b.hidden=!NEW.length;b.querySelector('span').textContent=NEW.length+' new';
}
function markSeen(){try{localStorage.setItem(SK(),String(Date.now()))}catch(e){}computeNews();drawDiagram(false)}
function showNews(){
  if(!NEW.length)return;
  const m=modal('What’s new in “'+root.name+'”',`<span class="lbl">${NEW.length} ${NEW.length===1?'file changed':'files changed'} since your last visit (changes by other people)</span><div class="hlist">${NEW.map((f,i)=>`<div class="hrow nrow2" data-i="${i}"><span class="kic">${badge(f)}</span><span class="ht"><b>${esc(f.name)}</b><small>${esc(f.drive.by||'Someone')} · ${esc(ago(Date.parse(f.drive.mtime)))} · ${esc(root.name+'/'+(parentOf(f).path||''))}</small></span></div>`).join('')}</div>`,600);
  m.box.querySelector('.r').insertAdjacentHTML('afterbegin','<button class="btn pri" data-seen>Mark all as seen</button>');
  m.box.querySelector('[data-seen]').onclick=()=>{m.close();markSeen();toast('Done: nothing new left')};
  m.body.querySelectorAll('[data-i]').forEach(r=>r.onclick=()=>{const f=NEW[+r.dataset.i];m.close();const p=parentOf(f);if(p&&p!==root)focusFolder(p,false);openFile(f)});
}
$('#newBtn').onclick=showNews;
// ======================= status board =======================
function showBoard(){
  if(!root)return toast('Open a folder first');hidePop();
  const cols=[['','No status','#94A3B8'],...STATUS];
  const all=[];walk(root,n=>{if(n!==root&&n.kids)all.push(n)});
  const by=k=>all.filter(n=>(metaOf(n).status||'')===k&&(k||parentOf(n)===root));
  const bg=document.createElement('div');bg.id='board';
  const card=n=>{const M=metaOf(n),di=dueInfo(M),par=parentOf(n);
    return `<div class="bc" draggable="true" data-k="${esc(mkey(n))}" style="--c:${esc(colorOf(n))}"><span class="ic">${M.icon?`<span class="emo">${esc(M.icon)}</span>`:ic('folder',15)}</span><span class="tx"><b>${esc(n.name)}</b><small>${esc(par&&par!==root?par.path:root.name)}</small>${(M.tags||[]).length?`<small class="tgs">${esc(M.tags.map(t=>'#'+t).join(' '))}</small>`:''}</span>${di?`<span class="due ${di.cls}">${esc(di.txt)}</span>`:''}</div>`};
  const draw=()=>{
    bg.innerHTML=`<div class="bhd"><b>Status board</b><span class="note">Drag a folder to another column to change its status. “No status” only shows top-level folders.</span><span class="sp"></span><button class="btn" data-x>${ic('x',15)}Close</button></div>
      <div class="bcols">${cols.map(([k,nm,c])=>{const L=by(k);return `<section class="bcol" data-st="${k}" style="--s:${c}"><h3><i></i>${esc(nm)}<small>${L.length}</small></h3><div class="bl">${L.map(card).join('')||'<p class="note">—</p>'}</div></section>`}).join('')}</div>`;
    bg.querySelector('[data-x]').onclick=()=>bg.remove();
    const byKey=k=>all.find(n=>mkey(n)===k);
    bg.querySelectorAll('.bc').forEach(c=>{c.onclick=()=>{bg.remove();focusFolder(byKey(c.dataset.k))};
      c.ondragstart=e=>{e.dataTransfer.setData('text/emerald-board',c.dataset.k);e.dataTransfer.effectAllowed='move';c.classList.add('drag')};c.ondragend=()=>c.classList.remove('drag')});
    bg.querySelectorAll('.bcol').forEach(col=>{
      col.ondragover=e=>{if([...e.dataTransfer.types].includes('text/emerald-board')){e.preventDefault();col.classList.add('over')}};
      col.ondragleave=e=>{if(!col.contains(e.relatedTarget))col.classList.remove('over')};
      col.ondrop=e=>{e.preventDefault();col.classList.remove('over');const n=byKey(e.dataTransfer.getData('text/emerald-board'));if(n){setMeta(n,{status:col.dataset.st});draw()}}});
  };
  draw();$('#diagram').appendChild(bg);
}
addEventListener('keydown',e=>{if(e.key==='Escape'&&$('#board'))$('#board').remove()});
// ======================= keyboard in the diagram =======================
function navTarget(cur,key){
  const pts=[];lastH.each(d=>{if(d.data.kind==='dir')pts.push(d)});
  const c=pts.find(d=>d.data.n===cur);if(!c)return null;
  const cx=c.x,cy=c.y+c.hh/2,[ux,uy]={ArrowRight:[1,0],ArrowLeft:[-1,0],ArrowDown:[0,1],ArrowUp:[0,-1]}[key];
  let best=null,bs=1e18;
  for(const d of pts){if(d===c)continue;const dx=d.x-cx,dy=d.y+d.hh/2-cy,along=dx*ux+dy*uy;if(along<8)continue;
    const perp=Math.abs(dx*uy-dy*ux),s=along+perp*3;if(s<bs){bs=s;best=d}}
  return best&&best.data.n;
}
function keepVisible(n){const c=cardEl(n);if(!c)return;const r=c.card.getBoundingClientRect(),b=$('#diagram').getBoundingClientRect();
  if(r.left<b.left+20||r.right>b.right-70||r.top<b.top+60||r.bottom>b.bottom-20)svgSel.transition().duration(300).call(zoom.translateTo,c.d.x,c.d.y+c.d.hh/2)}
addEventListener('keydown',e=>{
  if(!root||!lastH||e.ctrlKey||e.metaKey||e.altKey)return;
  const a=document.activeElement;if(a&&(/INPUT|TEXTAREA|SELECT/.test(a.tagName)||a.isContentEditable))return;
  if(document.querySelector('.modal.on,#cmdk,#board')||$('#pane').classList.contains('on'))return;
  if(/^Arrow/.test(e.key)){e.preventDefault();const cur=trunk&&cardEl(trunk)?trunk:root,nx=cur===trunk?navTarget(cur,e.key):root;
    if(nx){hidePop();setTrunk(nx);keepVisible(nx);setHash(nx)}}
  else if(e.key==='Enter'&&trunk){e.preventDefault();const c=cardEl(trunk);if(c){popFor=null;showPop(trunk,c.card)}}
  else if(e.key===' '&&trunk){e.preventDefault();const n=trunk;if(!subs(n).length&&!files(n).length)return;
    isOpen(n)?closeDeep(n):openSet.add(n.path);hidePop();drawDiagram(false);setTrunk(n);keepVisible(n)}
});
function colorOf(n){let c=metaOf(n).color||'#64748B';if(lastH)lastH.each(d=>{if(d.data.kind==='dir'&&d.data.n===n)c=d.data.color});return c}
// ======================= “More” menu =======================
$('#moreBtn').onclick=()=>{const mn=$('#moreMenu');if(!mn.classList.toggle('on'))return;
  mn.innerHTML=`<p class="mh">View</p><button class="fv" data-v="board">${ic('group',15)}<span>Status board</span></button><button class="fv" data-v="lvl">${ic('expand',15)}<span>Expand one more level</span></button><button class="fv" data-v="col">${ic('collapse',15)}<span>Collapse all</span></button>
    <p class="mh">Diagram layout</p>${LAYOUTS.map(([k,n])=>`<button class="fv${k===LAYOUT?' on':''}" data-l="${k}"><span class="ck2">${k===LAYOUT?'✓':''}</span><span>${n}</span></button>`).join('')}
    <p class="mh">Export the diagram</p><button class="fv" data-x="png">${ic('down',15)}<span>PNG image</span></button><button class="fv" data-x="svg">${ic('down',15)}<span>SVG (editable in Illustrator or Inkscape)</span></button>
    <p class="mh">Appearance</p><button class="fv" data-thp>${ic('palette',15)}<span>Theme<small>${esc(thName(appTheme))}</small></span></button>
    <button class="fv${qlOn?' on':''}" data-q><span class="ck2">${qlOn?'✓':''}</span><span>Quick look on hover<small>Preview files without opening them</small></span></button>
    <p class="mh">Folders</p><button class="fv" data-nt>${ic('plus',15)}<span>New tab<small>Open another folder next to this one</small></span></button><button class="fv" data-c>${ic('cloud',15)}<span>Connect a cloud<small>Google Drive, Dropbox, OneDrive, WebDAV</small></span></button>${source==='drive'?`<button class="fv" data-f>${ic('folder',15)}<span>Switch folder in ${esc(P().label)}</span></button>`:''}${source==='drive'&&P().caps.trash?`<button class="fv" data-t>${ic('trash',15)}<span>Trash</span></button>`:''}
    <a class="ver" href="https://github.com/DotStefano/Emerald/blob/main/CHANGELOG.md" target="_blank" rel="noopener" title="What changed in each version">Emerald v${APP_VERSION}</a>`;
  const V={board:showBoard,lvl:expandLevel,col:collapseAll};mn.querySelectorAll('[data-v]').forEach(b=>b.onclick=()=>{mn.classList.remove('on');V[b.dataset.v]()});
  mn.querySelector('[data-thp]').onclick=()=>{mn.classList.remove('on');showThemes()};
  mn.querySelector('[data-q]').onclick=()=>{mn.classList.remove('on');qlToggle();toast(qlOn?'Quick look on':'Quick look off')};
  mn.querySelectorAll('[data-l]').forEach(b=>b.onclick=()=>{mn.classList.remove('on');setLayout(b.dataset.l)});
  mn.querySelectorAll('[data-x]').forEach(b=>b.onclick=()=>{mn.classList.remove('on');exportDiagram(b.dataset.x)});
  const T=mn.querySelector('[data-t]');if(T)T.onclick=()=>{mn.classList.remove('on');showTrash()};mn.querySelector('[data-nt]').onclick=()=>{mn.classList.remove('on');newTab()};mn.querySelector('[data-c]').onclick=()=>{mn.classList.remove('on');showConnect()};const Fd=mn.querySelector('[data-f]');if(Fd)Fd.onclick=()=>{mn.classList.remove('on');pickFolder()}};
