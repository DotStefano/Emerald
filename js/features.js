// ======================= diagram layout =======================
let LAYOUT=(()=>{try{const l=localStorage.getItem('emerald.layout');return l==='h'?'h':'v'}catch(e){return 'v'}})();
const LAYOUTS=[['v','Vertical tree'],['h','Left to right']];
function elbowH(sx,sy,tx,ty){const mx=sx+(tx-sx)/2,dy=ty-sy,s=Math.sign(dy),r=Math.min(10,Math.abs(dy)/2,(tx-sx)/4);
  if(Math.abs(dy)<1)return `M${sx},${sy}H${tx}`;
  return `M${sx},${sy}H${mx-r}Q${mx},${sy} ${mx},${sy+s*r}V${ty-s*r}Q${mx},${ty} ${mx+r},${ty}H${tx}`}
function linkPath(l){const s=l.source,t=l.target;
  if(LAYOUT==='h')return elbowH(s.x+W/2,s.y+s.hh/2,t.x-W/2,t.y+t.hh/2);
  return elbow(s.x,s.y+s.hh,t.x,t.y)}
function layoutTree(h){
  h.each(d=>d.hh=hOf(d));
  const cdiff=(a,b)=>clusterOf(a)!==clusterOf(b)&&(clusterOf(a)||clusterOf(b))&&clusterOf(a)!=='§'&&clusterOf(b)!=='§';
  if(LAYOUT==='h'){
    d3.tree().nodeSize([1,1]).separation((a,b)=>(a.hh+b.hh)/2+(a.parent===b.parent?(cdiff(a,b)?34:14):34))(h);
    h.each(d=>{const cy=d.x;d.x=d.depth*(W+84)+W/2;d.y=cy-d.hh/2});
  }else{
    d3.tree().nodeSize([W+22,1]).separation((a,b)=>a.parent===b.parent?(cdiff(a,b)?1.18:1):1.12)(h);
    const lvl=[];h.each(d=>{lvl[d.depth]=Math.max(lvl[d.depth]||0,d.hh)});
    const top=[0];for(let i=1;i<lvl.length;i++)top[i]=top[i-1]+lvl[i-1]+56;
    h.each(d=>{d.y=top[d.depth]});
  }
  $('#diagram').dataset.layout=LAYOUT;
}
function setLayout(l){LAYOUT=l;try{localStorage.setItem('emerald.layout',l)}catch(e){}hidePop();if(root)drawDiagram(true)}
// ======================= PNG / SVG export =======================
function exportSvg(){
  const h=lastH;if(!h)return null;
  const cs=getComputedStyle($('#diagram')),v=(k,d)=>cs.getPropertyValue(k).trim()||(d?v(d):''),bw=document.documentElement.dataset.theme==='bw';
  const panel=v('--card'),fg=v('--fg'),mut=v('--mut'),line=v('--cardline'),line2=v('--rootlink','--line2'),acc=v('--rootbg','--acc'),onAcc=v('--rootfg','--bg');
  const bg=getComputedStyle($('#diagram')).backgroundColor;
  const X=s=>String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');
  const cut=(s,n)=>s.length>n?s.slice(0,n-1)+'…':s;
  const SANS="'Geist',Inter,'Segoe UI',system-ui,sans-serif",MONO="'Geist Mono',ui-monospace,Menlo,monospace";
  let x0=1e9,y0=1e9,x1=-1e9,y1=-1e9;const grow=(a,b,c,d)=>{x0=Math.min(x0,a);y0=Math.min(y0,b);x1=Math.max(x1,c);y1=Math.max(y1,d)};
  h.each(d=>grow(d.x-W/2,d.y-12,d.x+W/2,d.y+d.hh));const notes=filterQ?[]:(META.notes||[]);notes.forEach(n=>grow(n.x,n.y,n.x+n.w,n.y+n.h));
  document.querySelectorAll('#clusters rect').forEach(r=>{const b=r.getBBox();grow(b.x,b.y,b.x+b.width,b.y+b.height)});
  const P=40;x0-=P;y0-=P;x1+=P;y1+=P;const w=x1-x0,ht=y1-y0;
  let o=`<svg xmlns="http://www.w3.org/2000/svg" width="${Math.ceil(w)}" height="${Math.ceil(ht)}" viewBox="${x0} ${y0} ${w} ${ht}"><rect x="${x0}" y="${y0}" width="${w}" height="${ht}" fill="${bg}"/>`;
  document.querySelectorAll('#clusters g').forEach(g=>{const r=g.querySelector('rect'),t=g.querySelector('text'),c=r.style.fill;
    o+=`<rect x="${r.getAttribute('x')}" y="${r.getAttribute('y')}" width="${r.getAttribute('width')}" height="${r.getAttribute('height')}" rx="14" fill="${c}" fill-opacity=".06" stroke="${c}" stroke-opacity=".45" stroke-dasharray="5 4"/><text x="${t.getAttribute('x')}" y="${t.getAttribute('y')}" fill="${c}" font-family="${MONO}" font-size="10.5" font-weight="600" letter-spacing=".8">${X(t.textContent)}</text>`});
  h.links().forEach(l=>{o+=`<path d="${linkPath(l)}" fill="none" stroke="${l.source.depth===0?line2:bw?'#9A9A9A':l.target.data.color}" stroke-opacity="${l.source.depth===0?1:.55}" stroke-width="1.6"/>`});
  document.querySelectorAll('#nlinks path').forEach(p=>{o+=`<path d="${p.getAttribute('d')}" fill="none" stroke="${p.style.stroke}" stroke-width="2.2" stroke-dasharray="6 5"/>`});
  h.each(d=>{const D=d.data,x=d.x-W/2,y=d.y,c=bw?'#262626':D.color;
    if(D.kind==='stack'){o+=`<rect x="${x}" y="${y}" width="${W}" height="${d.hh}" rx="10" fill="${panel}" stroke="${line}"/><rect x="${x}" y="${y+6}" width="3" height="${d.hh-12}" rx="1.5" fill="${c}" opacity=".55"/>`;
      D.files.slice(0,8).forEach((f,i)=>{o+=`<text x="${x+14}" y="${y+21+i*22}" font-family="${MONO}" font-size="9.5" font-weight="700" fill="${FT[ext(f.name)]||'#64748B'}">${X(ext(f.name).toUpperCase().slice(0,4))}</text><text x="${x+52}" y="${y+21+i*22}" font-family="${SANS}" font-size="12" fill="${fg}">${X(cut(f.name,24))}</text>`});
      if(D.files.length>8)o+=`<text x="${x+14}" y="${y+21+8*22}" font-family="${MONO}" font-size="11" fill="${mut}">+ ${D.files.length-8} more</text>`;return}
    const n=D.n,M=metaOf(n),isR=d.depth===0,ns=subs(n).length,nf=files(n).length;
    const nm=n.name.replace(/^(\d+)_/,'$1 · ').replace(/_/g,' ');
    const meta=[M.status?(STATUS.find(s=>s[0]===M.status)||[])[1]:'',(M.tags||[]).map(t=>'#'+t).join(' '),[ns?ns+(ns>1?' folders':' folder'):'',nf?nf+(nf>1?' files':' file'):''].filter(Boolean).join(' · ')||'empty'].filter(Boolean).join(' · ');
    o+=`<rect x="${x}" y="${y}" width="${W}" height="${d.hh}" rx="12" fill="${isR?acc:panel}" stroke="${isR?acc:line}"/>`;
    if(!isR)o+=`<rect x="${x}" y="${y+8}" width="4" height="${d.hh-16}" rx="2" fill="${c}"/>`;
    o+=`<rect x="${x+14}" y="${y+d.hh/2-15}" width="30" height="30" rx="8" fill="${isR?'#ffffff22':c}" fill-opacity="${isR?1:.12}"/>`;
    o+=M.icon?`<text x="${x+29}" y="${y+d.hh/2+6}" text-anchor="middle" font-size="16">${X(M.icon)}</text>`:`<path transform="translate(${x+21},${y+d.hh/2-8}) scale(.67)" d="M3 6a2 2 0 0 1 2-2h4l2 2h8a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" fill="none" stroke="${isR?onAcc:c}" stroke-width="2.2"/>`;
    o+=`<text x="${x+54}" y="${y+d.hh/2-2}" font-family="${SANS}" font-size="${isR?14:12.5}" font-weight="600" fill="${isR?onAcc:fg}">${X(cut((M.fav?'★ ':'')+nm,isR?20:22))}</text>`;
    o+=`<text x="${x+54}" y="${y+d.hh/2+14}" font-family="${MONO}" font-size="10" fill="${isR?onAcc:mut}"${isR?' fill-opacity=".7"':''}>${X(cut(meta,30))}</text>`;
    const di=dueInfo(M);if(di){const col=di.cls==='far'?'#475569':di.cls==='s14'?'#92400E':'#B91C1C',bgc=di.cls==='far'?'#F1F5F9':di.cls==='s14'?'#FEF3C7':'#FEE2E2',tw=di.txt.length*6.2+16;
      o+=`<rect x="${x+W-12-tw}" y="${y-9}" width="${tw}" height="18" rx="9" fill="${bgc}" stroke="${bg}" stroke-width="2"/><text x="${x+W-12-tw/2}" y="${y+4}" text-anchor="middle" font-family="${MONO}" font-size="10" font-weight="600" fill="${col}">${X(di.txt)}</text>`}
  });
  notes.forEach(n=>{const dk=luma(n.color)<.3;o+=`<rect x="${n.x}" y="${n.y}" width="${n.w}" height="${n.h}" rx="4" fill="${n.color}"/><rect x="${n.x}" y="${n.y}" width="${n.w}" height="24" fill="#000" fill-opacity=".05"/>`;
    const per=Math.max(8,Math.floor((n.w-24)/7.4)),lines=[];n.text.split('\n').forEach(p=>{let s=p;if(!s)lines.push('');while(s.length){lines.push(s.slice(0,per));s=s.slice(per)}});
    lines.slice(0,Math.floor((n.h-40)/20)).forEach((l,i)=>{o+=`<text x="${n.x+12}" y="${n.y+46+i*20}" font-family="${SANS}" font-size="14" fill="${dk?'#F9FAFB':'#1F2937'}">${X(l)}</text>`})});
  return {svg:o+'</svg>',w,h:ht};
}
function download(blob,name){const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download=name;document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),4000)}
function exportDiagram(fmt){
  if(!root||!lastH)return toast('Open a folder first');
  const r=exportSvg(),name='Emerald - '+root.name.replace(/[\\/:*?"<>|]/g,'');
  if(fmt==='svg')return download(new Blob([r.svg],{type:'image/svg+xml'}),name+'.svg');
  const sc=Math.min(2,8000/Math.max(r.w,r.h)),img=new Image(),u=URL.createObjectURL(new Blob([r.svg],{type:'image/svg+xml'}));
  img.onload=()=>{const c=document.createElement('canvas');c.width=Math.round(r.w*sc);c.height=Math.round(r.h*sc);const x=c.getContext('2d');x.scale(sc,sc);x.drawImage(img,0,0,r.w,r.h);URL.revokeObjectURL(u);
    c.toBlob(b=>b?download(b,name+'.png'):toast('Could not create the PNG'),'image/png')};
  img.onerror=()=>{URL.revokeObjectURL(u);toast('Could not create the PNG')};img.src=u;
}
// ======================= direct links =======================
function hashOf(x){return '#'+(x.kids?'d':'f')+'='+encodeURIComponent(x.path).replace(/%2F/g,'/')}
function linkFor(x){return location.origin+location.pathname+hashOf(x)}
function setHash(x){try{history.replaceState(null,'',x&&x!==root?hashOf(x):location.pathname+location.search)}catch(e){}}
function nodeByPath(p){if(!p)return root;let n=root;for(const part of p.split('/')){n=n&&n.kids&&n.kids.get(part);if(!n)return null}return n}
function applyHash(){const m=location.hash.match(/^#([df])=(.*)$/);if(!m||!root)return;const p=decodeURIComponent(m[2]),x=nodeByPath(p);
  if(!x)return toast('Could not find “'+p+'” in '+root.name);
  if(x.kids)focusFolder(x);else{const par=parentOf(x);if(par&&par!==root)focusFolder(par,false);openFile(x)}}
// the path of a folder or file, from the root folder: Doctorado/04_Datos/Orina
const pathOf=x=>root?[root.name,...(x&&x.path?x.path.split('/'):[])].join('/'):'';
function copyPath(x){const t=pathOf(x);if(!t)return;
  (navigator.clipboard?navigator.clipboard.writeText(t):Promise.reject()).then(()=>toast('Path copied: '+t),()=>ask('Copy the path',t))}
// header: where you are (the selected folder), with a copy button
function crumbUpdate(){
  const c=$('#crumb'),b=$('#crumbCp');
  if(!root){c.textContent='no folder';c.title='';b.hidden=true;return}
  const n=trunk||root,t=(source==='drive'?P().label:'Local')+' / '+pathOf(n).split('/').join(' / ');
  c.textContent=t;c.title=t;b.hidden=false;b.title='Copy the path: '+pathOf(n);
}
$('#crumbCp').onclick=()=>copyPath(trunk||root);
function copyLink(x){navigator.clipboard.writeText(linkFor(x)).then(()=>toast('Link copied'),()=>ask('Copy the link',linkFor(x)))}
addEventListener('hashchange',applyHash);
// ======================= recent =======================
const RK=()=>'emerald.recent.'+(root?root.name:'');
function getRecent(){try{return JSON.parse(localStorage.getItem(RK())||'[]')}catch(e){return []}}
function pushRecent(leaf,k){if(!root||!leaf)return;let L=getRecent().filter(r=>r.p!==leaf.path);L.unshift({p:leaf.path,t:Date.now(),k});try{localStorage.setItem(RK(),JSON.stringify(L.slice(0,25)))}catch(e){}}
function ago(t){const s=(Date.now()-t)/1000;return s<60?'just now':s<3600?Math.floor(s/60)+' min ago':s<86400?Math.floor(s/3600)+' h ago':s<86400*7?Math.floor(s/86400)+' d ago':new Date(t).toLocaleDateString('en-GB',{day:'numeric',month:'short'})}
const recK=k=>({abierto:'opened',editado:'edited'}[k]||k);
function recentItems(){return getRecent().map(r=>({...r,leaf:nodeByPath(r.p)})).filter(r=>r.leaf&&!r.leaf.kids)}
$('#recBtn').onclick=()=>{const mn=$('#recMenu');if(!mn.classList.toggle('on'))return;const L=recentItems();
  mn.innerHTML='<p class="mh">Recent</p>'+(L.length?L.slice(0,15).map((r,i)=>`<button class="fv" data-i="${i}">${badge(r.leaf)}<span><b>${esc(r.leaf.name)}</b><small>${esc(recK(r.k))} ${ago(r.t)} · ${esc(r.p.split('/').slice(0,-1).join('/')||root.name)}</small></span></button>`).join('')+'<button class="fv clr" data-c>Clear the list</button>'
    :`<p class="note" style="padding:8px">${root?'Files you open or edit will show up here.':'Open a folder first.'}</p>`);
  mn.querySelectorAll('[data-i]').forEach(b=>b.onclick=()=>{mn.classList.remove('on');const r=L[+b.dataset.i];const p=parentOf(r.leaf);if(p&&p!==root)focusFolder(p,false);openFile(r.leaf)});
  const c=mn.querySelector('[data-c]');if(c)c.onclick=()=>{try{localStorage.removeItem(RK())}catch(e){}mn.classList.remove('on')}};
document.addEventListener('pointerdown',e=>{if(!e.target.closest('#recW'))$('#recMenu').classList.remove('on');if(!e.target.closest('#moreW'))$('#moreMenu').classList.remove('on')});
// ======================= status =======================
const STATUS=[['borrador','Draft','#64748B'],['revision','In review','#D97706'],['enviado','Submitted','#2563EB'],['aceptado','Accepted','#0E9F6E'],['rechazado','Rejected','#DC2626']];
const stOf=k=>STATUS.find(s=>s[0]===k);
function stHtml(k,cls='stp'){const s=stOf(k);return s?`<span class="${cls}" style="--s:${s[2]}">${esc(s[1])}</span>`:''}
// ======================= BibTeX =======================
const ACC={"'":'\u0301','`':'\u0300','^':'\u0302','"':'\u0308','~':'\u0303','c':'\u0327'};
function texAcc(s){return s.replace(/\\([`'^"~])\s*\{?\s*\\?([a-zA-Z])\}?/g,(m,a,c)=>c+ACC[a]).replace(/\\c\s*\{\s*([a-zA-Z])\s*\}/g,(m,c)=>c+ACC.c).normalize('NFC')}
function texClean(s){return texAcc(s).replace(/\\[a-zA-Z]+\s*/g,'').replace(/[{}]/g,'').replace(/\s+/g,' ').trim().normalize('NFC')}
function parseBib(t){
  const out=[],re=/@(\w+)\s*\{\s*([^,\s]*)\s*,/g;let m;
  while((m=re.exec(t))){const type=m[1].toLowerCase();let i=re.lastIndex,dep=1;const st=i;
    while(i<t.length&&dep>0){const c=t[i];if(c==='{')dep++;else if(c==='}')dep--;i++}
    re.lastIndex=i;if(['comment','string','preamble'].includes(type))continue;
    const body=t.slice(st,i-1),f={type,key:m[2]},fr=/([A-Za-z][\w-]*)\s*=\s*/g;let fm;
    while((fm=fr.exec(body))){let j=fr.lastIndex,v='';
      if(body[j]==='{'){let d=1,k=j+1;while(k<body.length&&d>0){if(body[k]==='{')d++;else if(body[k]==='}')d--;k++}v=body.slice(j+1,k-1);fr.lastIndex=k}
      else if(body[j]==='"'){let k=j+1;while(k<body.length&&body[k]!=='"')k++;v=body.slice(j+1,k);fr.lastIndex=k+1}
      else{const mm=body.slice(j).match(/^[^,\n}]+/);v=mm?mm[0].trim():'';fr.lastIndex=j+v.length}
      f[fm[1].toLowerCase()]=texClean(v)}
    out.push(f)}
  return out;
}
function authShort(a){if(!a)return '';const L=a.split(/\s+and\s+/i).map(x=>x.includes(',')?x.split(',')[0].trim():x.trim().split(' ').pop());return L.length>2?L[0]+' et al.':L.join(' & ')}
function showBib(t){
  const R=parseBib(t),v=$('#view');let sortK='year',dir=-1,q='';
  v.innerHTML=`<div class="bibbar"><b>${R.length} references</b><label class="search"><svg class="i" viewBox="0 0 24 24"><circle cx="11" cy="11" r="7"/><path d="m21 21-4.3-4.3"/></svg><input placeholder="Search author, title, journal…"></label></div><div class="bibt"></div>`;
  const draw=()=>{const toks=norm(q).split(/\s+/).filter(Boolean);
    const L=R.filter(r=>toks.every(t=>norm([r.author,r.title,r.journal||r.booktitle,r.year,r.key].join(' ')).includes(t)))
      .sort((a,b)=>dir*String(a[sortK]||'').localeCompare(String(b[sortK]||''),'en',{numeric:true}));
    const th=(k,n)=>`<th data-k="${k}">${n}${sortK===k?(dir<0?' ↓':' ↑'):''}</th>`;
    v.querySelector('.bibt').innerHTML=`<table class="grid bib"><thead><tr>${th('author','Authors')}${th('year','Year')}${th('title','Title')}${th('journal','Journal')}<th>DOI</th>${th('key','Key')}</tr></thead><tbody>`+
      L.map(r=>{const doi=(r.doi||'').replace(/^https?:\/\/(dx\.)?doi\.org\//,'');return `<tr><td title="${esc(r.author||'')}">${esc(authShort(r.author))}</td><td>${esc(r.year||'')}</td><td class="bt" title="${esc(r.title||'')}">${esc(r.title||'')}</td><td title="${esc(r.journal||r.booktitle||'')}"><i>${esc(r.journal||r.booktitle||r.publisher||'')}</i></td><td>${doi?`<a href="https://doi.org/${esc(doi)}" target="_blank" rel="noopener">${esc(doi)}</a>`:r.url?`<a href="${esc(r.url)}" target="_blank" rel="noopener">link</a>`:''}</td><td><code class="bk" title="Copy \\cite{${esc(r.key)}}">${esc(r.key)}</code></td></tr>`}).join('')+'</tbody></table>';
    v.querySelectorAll('th[data-k]').forEach(x=>x.onclick=()=>{if(sortK===x.dataset.k)dir=-dir;else{sortK=x.dataset.k;dir=x.dataset.k==='year'?-1:1}draw()});
    v.querySelectorAll('.bk').forEach(x=>x.onclick=()=>navigator.clipboard.writeText('\\cite{'+x.textContent+'}').then(()=>toast('\\cite{'+x.textContent+'} copied')));
  };
  v.querySelector('input').oninput=e=>{q=e.target.value;draw()};draw();
}
// ======================= notebooks and knitr HTML =======================
function cleanHtml(html){const d=new DOMParser().parseFromString(html,'text/html');d.querySelectorAll('script,iframe,object,embed,link,style,meta,base,form').forEach(x=>x.remove());
  d.querySelectorAll('*').forEach(el=>[...el.attributes].forEach(a=>{if(/^on/i.test(a.name)||/^\s*javascript:/i.test(a.value))el.removeAttribute(a.name)}));return d.body.innerHTML}
const ansi=s=>s.replace(/\x1b\[[0-9;]*m/g,'');
function showIpynb(txt){
  const nb=JSON.parse(txt),lang=(nb.metadata&&((nb.metadata.kernelspec||{}).language||(nb.metadata.language_info||{}).name))||'python',v=$('#view');
  const src=c=>[].concat(c.source||'').join('');let out='';
  for(const c of nb.cells||[]){
    if(c.cell_type==='markdown'){out+=`<div class="nbmd">${marked.parse(src(c))}</div>`;continue}
    if(c.cell_type!=='code'){out+=`<pre class="code">${esc(src(c))}</pre>`;continue}
    out+=chunkHtml(lang,c.execution_count!=null?'['+c.execution_count+']':'',src(c));
    let o='';
    for(const r of c.outputs||[]){
      if(r.output_type==='stream')o+=`<pre class="nbo${r.name==='stderr'?' err':''}">${esc(ansi([].concat(r.text).join('')))}</pre>`;
      else if(r.output_type==='error')o+=`<pre class="nbo err">${esc(ansi((r.traceback||[r.ename+': '+r.evalue]).join('\n')))}</pre>`;
      else if(r.data){const D=r.data;
        if(D['image/png'])o+=`<img class="nbimg" src="data:image/png;base64,${[].concat(D['image/png']).join('').replace(/\s/g,'')}">`;
        else if(D['image/jpeg'])o+=`<img class="nbimg" src="data:image/jpeg;base64,${[].concat(D['image/jpeg']).join('').replace(/\s/g,'')}">`;
        else if(D['image/svg+xml'])o+=`<img class="nbimg" src="${URL.createObjectURL(new Blob([[].concat(D['image/svg+xml']).join('')],{type:'image/svg+xml'}))}">`;
        else if(D['text/html'])o+=`<div class="nbh">${cleanHtml([].concat(D['text/html']).join(''))}</div>`;
        else if(D['text/markdown'])o+=`<div class="nbmd">${marked.parse([].concat(D['text/markdown']).join(''))}</div>`;
        else if(D['text/plain'])o+=`<pre class="nbo">${esc([].concat(D['text/plain']).join(''))}</pre>`}
    }
    if(o)out+=`<div class="nbout">${o}</div>`;
  }
  v.innerHTML=`<article class="md nb"><p class="note">Notebook · ${esc(lang)} · ${(nb.cells||[]).length} cells</p>${out}</article>`;
  wireChunks(v);
}
function showHtmlPage(t){
  const v=$('#view');v.classList.add('vx');
  v.innerHTML=`<div class="pv"><div class="vbar"><button class="btn on" data-m="p">${ic('ext',14)}Page</button><button class="btn" data-m="c">Code</button><span class="note" style="margin-left:8px">Sandboxed view: the page's scripts run, but cannot reach Emerald.</span></div><div class="hst"></div></div>`;
  const st=v.querySelector('.hst'),page=()=>{st.innerHTML='';const f=document.createElement('iframe');f.setAttribute('sandbox','allow-scripts allow-popups');f.className='hframe';f.srcdoc=t;st.appendChild(f)};
  const code=()=>{st.innerHTML=`<pre class="code hljs" style="margin:12px"><code>${hl(t.slice(0,400000),'xml')}</code></pre>`;addThemeButton()};
  v.querySelectorAll('[data-m]').forEach(b=>b.onclick=()=>{v.querySelectorAll('[data-m]').forEach(x=>x.classList.toggle('on',x===b));b.dataset.m==='p'?page():code()});page();
}
// ======================= upload by dragging from the desktop =======================
const hasFiles=e=>e.dataTransfer&&[...e.dataTransfer.types].includes('Files');
function fileDrop(el,getFolder){
  el.addEventListener('dragover',e=>{const n=getFolder();if(!hasFiles(e)||!n||!n.drive)return;e.preventDefault();e.stopPropagation();e.dataTransfer.dropEffect='copy';el.classList.add('dropfile')});
  el.addEventListener('dragleave',e=>{if(!el.contains(e.relatedTarget))el.classList.remove('dropfile')});
  el.addEventListener('drop',e=>{const n=getFolder();el.classList.remove('dropfile');if(!hasFiles(e)||!n||!n.drive)return;e.preventDefault();e.stopPropagation();
    const fs=[...e.dataTransfer.files].filter(f=>f.size||f.type);if(fs.length)uploadFiles(n,fs);else toast('Only files can be dropped, not folders')});
}
addEventListener('dragover',e=>{if(hasFiles(e))e.preventDefault()});
addEventListener('drop',e=>{if(hasFiles(e)){e.preventDefault();if(source!=='drive')toast('Uploading only works in a cloud folder');else toast('Drop the files on a folder')}});
// ======================= version history =======================
function modal(title,html,width=560){
  const box=document.createElement('div');box.className='modal on';
  box.innerHTML=`<div class="box" style="width:min(${width}px,94vw)"><header>${esc(title)}</header><div class="bd">${html}</div><div class="r"><button class="btn" data-no>Close</button></div></div>`;
  document.body.appendChild(box);const close=()=>box.remove();
  box.querySelector('[data-no]').onclick=close;box.addEventListener('pointerdown',e=>{if(e.target===box)close()});
  box.addEventListener('keydown',e=>{if(e.key==='Escape')close()});box.tabIndex=-1;box.focus();
  return {box,body:box.querySelector('.bd'),close};
}
const fdate=s=>new Date(s).toLocaleString('en-GB',{day:'numeric',month:'short',year:'numeric',hour:'2-digit',minute:'2-digit'});
async function showHistory(leaf){
  const m=modal('History of “'+leaf.name+'”','<p class="note">Loading…</p>');
  try{
    const id=encodeURIComponent(leaf.drive.id),native=GOOGLE_NATIVE.test(leaf.drive.mime||'');
    const [f,r]=await Promise.all([gfetch(`${API}/files/${id}?fields=${encodeURIComponent('createdTime,modifiedTime,lastModifyingUser(displayName,emailAddress),owners(displayName)')}&supportsAllDrives=true`),
      gfetch(`${API}/files/${id}/revisions?pageSize=200&fields=${encodeURIComponent('revisions(id,modifiedTime,lastModifyingUser(displayName),size,keepForever)')}`).catch(()=>({revisions:[]}))]);
    const R=(r.revisions||[]).slice().reverse();
    m.body.innerHTML=`<div class="hmeta"><div><small>Created</small><b>${fdate(f.createdTime)}</b>${f.owners?`<span>${esc(f.owners.map(o=>o.displayName).join(', '))}</span>`:''}</div><div><small>Last modified</small><b>${fdate(f.modifiedTime)}</b>${f.lastModifyingUser?`<span>${esc(f.lastModifyingUser.displayName)}</span>`:''}</div></div>
      <span class="lbl">${R.length} ${R.length===1?'version':'versions'} saved in Drive</span>
      <div class="hlist">${R.map((v,i)=>`<div class="hrow"><span class="hdot${i===0?' now':''}"></span><span class="ht"><b>${fdate(v.modifiedTime)}${i===0?' · current':''}</b><small>${esc((v.lastModifyingUser||{}).displayName||'')}${v.size?' · '+kb(+v.size):''}${v.keepForever?' · kept forever':''}</small></span>${!native&&i>0?`<button class="btn" data-r="${esc(v.id)}" data-t="${esc(v.modifiedTime)}">${ic('down',14)}Download</button>`:''}</div>`).join('')}</div>
      ${native?'<p class="note">Docs, Sheets and Slides versions are restored from Google Drive (File → Version history).</p>':'<p class="note">Drive keeps earlier versions of uploaded files for about 30 days, unless marked to keep forever.</p>'}`;
    m.body.querySelectorAll('[data-r]').forEach(b=>b.onclick=async()=>{b.disabled=true;try{
      const blob=await gfetch(`${API}/files/${id}/revisions/${encodeURIComponent(b.dataset.r)}?alt=media`,true);
      const d=b.dataset.t.slice(0,16).replace('T',' ').replace(':','h'),e=leaf.name.includes('.')?'.'+ext(leaf.name):'';
      download(blob,leaf.name.replace(/\.[^.]+$/,'')+' ('+d+')'+e)}catch(err){toast('Failed: '+driveMsg(err))}b.disabled=false});
  }catch(e){m.body.innerHTML=`<p class="note">Could not read the history: ${esc(driveMsg(e))}</p>`}
}
// ======================= trash =======================
async function showTrash(){
  if(source!=='drive'||!root||!P().caps.trash)return toast('The trash can only be shown for Google Drive');
  const m=modal('Trash of “'+root.name+'”','<p class="note">Searching…</p>',600);
  const ids=new Map();walk(root,n=>{if(n.drive)ids.set(n.drive.id,n)});
  try{
    const out=[];let tok='';
    do{const r=await gfetch(`${API}/files?q=${encodeURIComponent('trashed = true')}&pageSize=1000&fields=${encodeURIComponent('nextPageToken,files(id,name,mimeType,parents,size,modifiedTime,trashedTime)')}${tok?'&pageToken='+encodeURIComponent(tok):''}`);
      out.push(...(r.files||[]));tok=r.nextPageToken||''}while(tok&&out.length<5000);
    const L=out.filter(f=>(f.parents||[]).some(p=>ids.has(p))).sort((a,b)=>String(b.trashedTime||b.modifiedTime).localeCompare(String(a.trashedTime||a.modifiedTime)));
    if(!L.length){m.body.innerHTML='<p class="note">Nothing from this folder is in the trash.</p>';return}
    m.body.innerHTML=`<span class="lbl">${L.length} items · Drive deletes them forever after 30 days</span><div class="hlist">${L.map((f,i)=>{const par=ids.get(f.parents.find(p=>ids.has(p))),isF=f.mimeType===FOLDER;
      return `<div class="hrow"><span class="kic">${isF?ic('folder',16):badge({name:f.name})}</span><span class="ht"><b>${esc(f.name)}</b><small>${esc(root.name+(par.path?'/'+par.path:''))}${f.trashedTime?' · '+fdate(f.trashedTime):''}${f.size?' · '+kb(+f.size):''}</small></span><button class="btn" data-i="${i}">${ic('rotate',14)}Restore</button></div>`}).join('')}</div>`;
    m.body.querySelectorAll('[data-i]').forEach(b=>b.onclick=async()=>{const f=L[+b.dataset.i];b.disabled=true;
      try{await gfetch(`${API}/files/${encodeURIComponent(f.id)}?fields=id`,false,{method:'PATCH',json:1,body:JSON.stringify({trashed:false})});
        b.closest('.hrow').classList.add('done');b.outerHTML='<span class="note">Restored</span>';m.dirty=true}catch(e){b.disabled=false;toast('Failed: '+driveMsg(e))}});
    const cl=m.close;m.box.querySelector('[data-no]').onclick=()=>{cl();if(m.dirty)refreshDrive()};
  }catch(e){m.body.innerHTML=`<p class="note">Could not read the trash: ${esc(driveMsg(e))}</p>`}
}

// ---------- busy indicator: a spinner with what is happening (uploads, ZIPs, writes) ----------
function busy(text,frac,indet){
  const b=$('#busy');b.querySelector('.bt').textContent=text;b.title=text;
  const p=b.querySelector('.bp i');b.classList.toggle('nobar',frac==null);
  if(frac!=null)p.style.width=Math.round(Math.max(.03,Math.min(1,frac))*100)+'%';
  b.classList.toggle('pulse',!!indet);b.classList.add('on');
}
function busyDone(){$('#busy').classList.remove('on')}
function busyOn(){return $('#busy').classList.contains('on')}

// ---------- download a file, or a folder as a ZIP ----------
// Google Docs, Sheets and Slides come down as Word, Excel and PowerPoint; drawings as PDF
const DLX={'application/vnd.google-apps.document':['application/vnd.openxmlformats-officedocument.wordprocessingml.document','.docx'],
  'application/vnd.google-apps.spreadsheet':['application/vnd.openxmlformats-officedocument.spreadsheetml.sheet','.xlsx'],
  'application/vnd.google-apps.presentation':['application/vnd.openxmlformats-officedocument.presentationml.presentation','.pptx'],
  'application/vnd.google-apps.drawing':['application/pdf','.pdf']};
async function dlBlob(leaf){ // -> [blob, file name]
  if(leaf.file)return [leaf.file,leaf.name];
  const d=leaf.drive,x=prov==='gdrive'&&DLX[d.mime];
  if(x)return [await gfetch(`${API}/files/${encodeURIComponent(d.id)}/export?mimeType=${encodeURIComponent(x[0])}`,true),leaf.name.replace(/\.(docx?|xlsx?|pptx?|pdf)$/i,'')+x[1]];
  if(prov==='gdrive'&&GOOGLE_NATIVE.test(d.mime||''))throw {code:'skip',message:'Google '+String(d.mime).split('.').pop()+' files cannot be downloaded'};
  return [blobCache.get(d.id)||await gDownload(d),leaf.name];
}
function saveBlob(blob,name){
  const u=URL.createObjectURL(blob),a=document.createElement('a');a.href=u;a.download=name;document.body.appendChild(a);a.click();a.remove();
  setTimeout(()=>URL.revokeObjectURL(u),60000);
}
function downloadItem(x){if(!x)return;return x.kids?downloadFolder(x):downloadFile(x)}
async function downloadFile(leaf){
  busy('Downloading '+leaf.name+'…',null,true);
  try{const [b,name]=await dlBlob(leaf);busyDone();saveBlob(b,name);toast('✓ Downloaded '+name)}
  catch(e){busyDone();toast(e&&e.code==='skip'?e.message:'Could not download: '+driveMsg(e))}
}
let jszipP=null;
function loadJSZip(){return jszipP||(jszipP=new Promise((res,rej)=>{if(window.JSZip)return res(window.JSZip);
  const s=document.createElement('script');s.src='https://cdnjs.cloudflare.com/ajax/libs/jszip/3.10.1/jszip.min.js';
  s.onload=()=>res(window.JSZip);s.onerror=()=>{jszipP=null;rej({code:'net',message:'could not load the ZIP library'})};document.head.appendChild(s)}))}
async function downloadFolder(n){
  const L=[];(function w(x){for(const k of x.kids.values())k.kids?w(k):L.push(k)})(n);
  if(!L.length)return toast('“'+n.name+'” has no files to download');
  const size=L.reduce((a,f)=>a+(f.size||0),0);
  if((L.length>300||size>500e6)&&!await ask(`“${n.name}” has ${L.length} files${size?' ('+kb(size)+')':''}. Download them all as one ZIP? It may take a while, and the browser keeps it in memory until it is saved.`,null,'Download ZIP'))return;
  busy('Preparing the ZIP…',0);
  try{
    const JSZip=await loadJSZip(),zip=new JSZip(),skipped=[];let i=0,got=0;
    const base=n.path?n.path+'/':'',queue=[...L];
    const worker=async()=>{while(queue.length){const f=queue.shift();
      try{const [b,name]=await dlBlob(f);const rel=f.path.slice(base.length);zip.file(rel.slice(0,rel.length-f.name.length)+name,b,{date:f.mtime?new Date(f.mtime):undefined});got+=f.size||0}
      catch(e){skipped.push(f.path.slice(base.length)+': '+(e&&e.code==='skip'?e.message:driveMsg(e)))}
      i++;busy(`Downloading ${i} of ${L.length} · ${f.name}`,size?got/size*.9:i/L.length*.9)}};
    await Promise.all([1,2,3,4].map(worker));
    if(skipped.length)zip.file('_not-included.txt','These files could not be added to the ZIP:\n\n'+skipped.join('\n')+'\n');
    const out=await zip.generateAsync({type:'blob',compression:'STORE'},m=>busy('Building the ZIP… '+Math.round(m.percent)+'%',.9+m.percent/1000));
    busyDone();saveBlob(out,n.name+'.zip');
    toast('✓ '+n.name+'.zip · '+(L.length-skipped.length)+' files'+(skipped.length?' · '+skipped.length+' left out (see _not-included.txt)':''));
  }catch(e){busyDone();toast('Could not build the ZIP: '+driveMsg(e))}
}
