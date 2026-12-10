// ---------- formatted R chunks and code themes ----------
const HL_THEMES=[['auto','Automatic (light / dark)'],['github','GitHub'],['github-dark','GitHub Dark'],['github-dark-dimmed','GitHub Dimmed'],['atom-one-light','Atom One Light'],['atom-one-dark','Atom One Dark'],['xcode','Xcode'],['vs','Visual Studio'],['vs2015','VS 2015'],['stackoverflow-light','Stack Overflow'],['nord','Nord'],['monokai','Monokai'],['tokyo-night-light','Tokyo Night Light'],['tokyo-night-dark','Tokyo Night'],['base16/solarized-light','Solarized Light'],['base16/solarized-dark','Solarized Dark'],['base16/dracula','Dracula'],['base16/gruvbox-dark-medium','Gruvbox']];
let hlTheme=(()=>{try{return localStorage.getItem('emerald.hl')||'auto'}catch(e){return 'auto'}})();
const isDark=()=>appTheme==='dark'||(appTheme==='auto'&&matchMedia('(prefers-color-scheme:dark)').matches);
function applyHl(){const dark=isDark(),t=hlTheme==='auto'?(dark?'github-dark':'github'):hlTheme;
  $('#hlCss').href=`https://cdnjs.cloudflare.com/ajax/libs/highlight.js/11.9.0/styles/${t}.min.css`}
matchMedia('(prefers-color-scheme:dark)').addEventListener('change',()=>{applyHl();themeIcon()});applyHl();
// app theme: automatic, light or dark
// [key, name, description, preview: canvas, folders, main folder, header]
const TH=[['auto','Automatic','Light or dark, following the system',['#E3EAE6','#FFFFFF','#064E3B','#FFFFFF'],['#050807','#18231E','#10B981','#111915']],
  ['light','Light','Soft green-grey canvas',['#E3EAE6','#FFFFFF','#064E3B','#FFFFFF']],
  ['dark','Dark','Dark everywhere',['#050807','#18231E','#10B981','#111915']],
  ['bw','Black & white','Black canvas, white folders, no colour',['#121212','#FFFFFF','#FFFFFF','#FFFFFF']],
  ['green','Green & white','Green canvas, white folders',['#2E6A52','#FFFFFF','#0B3527','#FFFFFF']],
  ['navy','Navy & white','Deep blue canvas, white folders',['#1C2841','#FFFFFF','#0B1222','#FFFFFF']],
  ['slate','Slate & white','Grey-blue canvas, white folders',['#4A5568','#FFFFFF','#1E2530','#FFFFFF']],
  ['sand','Sand & white','Warm beige canvas, white folders',['#E7DCC6','#FFFFFF','#5B4636','#FFFFFF']],
  ['lavender','Lavender & white','Soft violet canvas, white folders',['#DCD5F3','#FFFFFF','#3F3290','#FFFFFF']]];
const thName=k=>(TH.find(t=>t[0]===k)||TH[0])[1];
function thPrev(t){const p=(a)=>`<span class="tpv" style="--cv:${a[0]};--cd:${a[1]};--rt:${a[2]};--ui:${a[3]}"><b></b><i class="r"></i><i></i><i></i><i></i></span>`;
  return t[4]?`<span class="tpw">${p(t[3])}${p(t[4])}</span>`:p(t[3])}
function showThemes(){
  const m=modal('Theme',`<div class="thg">${TH.map(t=>`<button class="thc${t[0]===appTheme?' on':''}" data-k="${t[0]}">${thPrev(t)}<b>${t[1]}</b><small>${t[2]}</small></button>`).join('')}</div>
    <p class="note">The theme is remembered in this browser. A canvas colour chosen with the palette button (bottom right) still wins for that folder.</p>`,640);
  m.body.querySelectorAll('[data-k]').forEach(b=>b.onclick=()=>{setTheme(b.dataset.k);m.body.querySelectorAll('.thc').forEach(x=>x.classList.toggle('on',x===b))});
}
const SUN='<svg class="i" viewBox="0 0 24 24"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/></svg>',
  MOON='<svg class="i" viewBox="0 0 24 24"><path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z"/></svg>',
  AUTO='<svg class="i" viewBox="0 0 24 24"><circle cx="12" cy="12" r="9"/><path d="M12 3a9 9 0 0 1 0 18z" fill="currentColor"/></svg>';
function themeIcon(){$('#thBtn').innerHTML=appTheme==='auto'?AUTO:appTheme==='dark'?MOON:SUN;$('#thBtn').title='Theme: '+thName(appTheme)}
function setTheme(t){appTheme=t;try{localStorage.setItem('emerald.theme',t)}catch(e){}
  if(t==='auto')delete document.documentElement.dataset.theme;else document.documentElement.dataset.theme=t;applyHl();themeIcon();applyCanvas();if(root)drawDiagram(false)}
$('#thBtn').onclick=()=>{const mn=$('#thMenu');if(!mn.classList.toggle('on'))return;
  mn.innerHTML=TH.map(([k,n,s])=>`<button class="fv${k===appTheme?' on':''}" data-k="${k}">${k==='auto'?AUTO:k==='dark'?MOON:SUN}<span><b>${n}</b>${s?`<small>${s}</small>`:''}</span></button>`).join('');
  mn.querySelectorAll('[data-k]').forEach(b=>b.onclick=()=>{mn.classList.remove('on');setTheme(b.dataset.k)})};
document.addEventListener('pointerdown',e=>{if(!e.target.closest('#thW'))$('#thMenu').classList.remove('on')});
themeIcon();
function themeButton(){
  const w=document.createElement('div');w.className='favw';
  w.innerHTML=`<button class="btn" id="hlBtn" title="Code theme">${ic('palette',14)}Theme</button><div class="menu" id="hlMenu"></div>`;
  const mn=w.querySelector('.menu'),draw=()=>mn.innerHTML='<p class="mh">Code theme</p>'+HL_THEMES.map(([k,n])=>`<button class="fv hlt${k===hlTheme?' on':''}" data-k="${k}"><span class="ck2">${k===hlTheme?'✓':''}</span><span>${n}</span></button>`).join('');
  w.querySelector('#hlBtn').onclick=()=>{draw();mn.classList.toggle('on')};
  mn.addEventListener('click',e=>{const b=e.target.closest('[data-k]');if(!b)return;hlTheme=b.dataset.k;try{localStorage.setItem('emerald.hl',hlTheme)}catch(_){}applyHl();draw()});
  document.addEventListener('pointerdown',function f(e){if(!w.isConnected)return document.removeEventListener('pointerdown',f);if(!w.contains(e.target))mn.classList.remove('on')});
  return w;
}
function addThemeButton(){const a=document.querySelector('#bar .acts');if(a&&!a.querySelector('#hlBtn'))a.prepend(themeButton())}
const HL_LANG={r:'r',python:'python',py:'python',bash:'bash',sh:'bash',sql:'sql',julia:'julia',js:'javascript',css:'css',yaml:'yaml',stan:'cpp',cpp:'cpp',rcpp:'cpp',tex:'latex'};
function hl(code,lang){const l=HL_LANG[(lang||'').toLowerCase()]||lang;try{return l&&hljs.getLanguage(l)?hljs.highlight(code,{language:l}).value:esc(code)}catch(e){return esc(code)}}
function chunkHtml(lang,head,code,title){
  // knitr header: {r name, echo=FALSE}; Quarto options: #| key: value lines
  let label='',opts=[];
  const parts=(head||'').split(',').map(s=>s.trim()).filter(Boolean);
  if(parts[0]&&!parts[0].includes('='))label=parts.shift();
  opts=parts.map(p=>p.replace(/\s*=\s*/,'='));
  const lines=code.split('\n');while(lines.length&&/^\s*#\|/.test(lines[0])){const m=lines.shift().replace(/^\s*#\|\s*/,'');const [k,...v]=m.split(':');
    if(k.trim()==='label')label=v.join(':').trim();else opts.push(k.trim()+'='+v.join(':').trim())}
  code=lines.join('\n').replace(/\s+$/,'');
  const off=opts.some(o=>/^(eval)=(FALSE|F|false)$/.test(o));
  const chips=opts.map(o=>`<span class="cop${/=(FALSE|F|false)$/.test(o)?' no':''}">${esc(o)}</span>`).join('');
  return `<figure class="chunk${off?' off':''}"><figcaption><span class="lg">${esc((lang||'code').toUpperCase())}</span>${title?`<b class="ttl2">${esc(title)}</b>`:label?`<b>${esc(label)}</b>`:''}<span class="chips">${chips}</span>${off?'<span class="cop no">not run</span>':''}<span class="sp"></span><small>${code?code.split('\n').length:0} lines</small><button class="cc" title="Copy">${ic('copy',13)}</button><button class="cf" title="Fold">${ic('chev',13)}</button></figcaption><pre class="code hljs"><code>${hl(code,lang)}</code></pre></figure>`;
}
function wireChunks(v){
  v.querySelectorAll('.chunk').forEach(f=>{
    f.querySelector('.cc').onclick=e=>{e.stopPropagation();navigator.clipboard.writeText(f.querySelector('code').innerText).then(()=>toast('Code copied'))};
    f.querySelector('figcaption').onclick=()=>f.classList.toggle('fold');
  });
  addThemeButton();
}
function showRmd(src,leaf){
  let meta={};
  src=src.replace(/^---\r?\n([\s\S]*?)\r?\n---\r?\n/,(m,y)=>{y.split('\n').forEach(l=>{const k=l.match(/^(title|subtitle|author|date|output|format):\s*(.*)$/);if(k)meta[k[1]]=k[2].replace(/^["']|["']$/g,'')});return ''});
  const chunks=[];
  src=src.replace(/^[ \t]*(`{3,})[ \t]*\{(\w+)[ \t,]*([^}]*)\}[ \t]*\r?\n([\s\S]*?)\r?\n[ \t]*\1[ \t]*$/gm,(m,f,lang,head,code)=>{chunks.push(chunkHtml(lang,head,code));return `\n\n<div data-chunk="${chunks.length-1}"></div>\n\n`});
  src=src.replace(/`r ([^`\n]+)`/g,(m,e)=>`<code class="inr" title="Inline R">${esc(e)}</code>`);
  showMd(src,leaf);
  const v=$('#view');
  v.querySelectorAll('[data-chunk]').forEach(d=>{d.outerHTML=chunks[+d.dataset.chunk]});
  if(meta.title||meta.author){const hd=document.createElement('header');hd.className='rmdh';
    hd.innerHTML=`<h1>${esc(meta.title||leaf.name)}</h1>${meta.subtitle?`<p class="sub">${esc(meta.subtitle)}</p>`:''}<p class="mt">${[meta.author,meta.date,(meta.output||meta.format||'').split(':')[0]].filter(Boolean).map(esc).join(' · ')}</p>`;
    v.querySelector('article').prepend(hd)}
  wireChunks(v);
}
function showRScript(txt){
  // RStudio sections (# Title ----), knitr::spin (## ---- name) or # %%
  const lines=txt.split('\n'),secs=[];let cur={title:'',lines:[]};
  for(const l of lines){const m=l.match(/^#+\s*(?:%%\s*)?(.*?)\s*(?:-{4,}|={4,}|#{4,})\s*$/)||l.match(/^#\s*%%\s*(.*)$/)||l.match(/^##\s*-{4}\s*(.*?)\s*-*\s*$/);
    if(m){if(cur.lines.join('').trim()||cur.title)secs.push(cur);cur={title:(m[1]||'').replace(/-+$/,'').trim()||'Section',lines:[]}}else cur.lines.push(l)}
  secs.push(cur);
  const v=$('#view');
  v.innerHTML=`<div class="rscript">${secs.filter(s=>s.title||s.lines.join('').trim()).map(s=>chunkHtml('r','',s.lines.join('\n').replace(/^\n+/,''),s.title)).join('')}</div>`;
  wireChunks(v);
}

function showMd(src,leaf){
  src=src.replace(/^---\n[\s\S]*?\n---\n/,'');
  src=src.replace(/!\[\[([^\]]+)\]\]/g,(m,n)=>{const l=find(n);return l&&/\.(png|jpe?g|gif|webp|svg)$/i.test(l.name)?`<img data-k="${esc(n)}" alt="${esc(n)}">`:`<a class="wl" data-t="${esc(n)}">${esc(n)}</a>`});
  src=src.replace(/\[\[([^\]]+)\]\]/g,(m,n)=>{const label=n.split('|')[1]||n.split('|')[0].split('/').pop();return `<a class="wl" data-t="${esc(n)}">${esc(label)}</a>`});
  const v=$('#view');v.innerHTML=`<article class="md">${marked.parse(src)}</article>`;
  v.querySelectorAll('img').forEach(img=>{const s=img.dataset.k||img.getAttribute('src');if(s&&!/^(blob|data|https?):/.test(s)){const l=find(decodeURIComponent(s));if(l)leafUrl(l).then(u=>img.src=u).catch(()=>img.alt='⚠ '+img.alt)}});
  v.querySelectorAll('a').forEach(a=>{const h=a.getAttribute('href');if(h&&!/^(https?|mailto):/.test(h)&&!a.dataset.t)a.dataset.t=decodeURIComponent(h);if(/^https?:/.test(h||''))a.target='_blank'});
  v.querySelectorAll('a[data-t]').forEach(a=>{a.classList.add('wl');a.removeAttribute('href');a.onclick=()=>{const l=find(a.dataset.t);l?openFile(l):a.title='Not found'}});
  v.querySelectorAll('pre code').forEach(c=>{hljs.highlightElement(c);c.parentNode.classList.add('hljs')});
  if(v.querySelector('pre'))addThemeButton();
}
function table(rows){
  rows=rows.slice(0,1000);const h=rows[0]||[];
  return `<table class="grid"><thead><tr>${h.map(c=>`<th>${esc(String(c??''))}</th>`).join('')}</tr></thead><tbody>${rows.slice(1).map(r=>`<tr>${r.map(c=>`<td title="${esc(String(c??''))}">${esc(String(c??''))}</td>`).join('')}</tr>`).join('')}</tbody></table>`;
}
function showCsv(t){const r=Papa.parse(t.trim(),{skipEmptyLines:true}).data;$('#view').innerHTML=`<p class="note">${r.length-1} rows${r.length>1000?' (showing 999)':''}</p>`+table(r)}
async function showXlsx(buf){
  const wb=XLSX.read(buf);const v=$('#view');
  const show=name=>{const r=XLSX.utils.sheet_to_json(wb.Sheets[name],{header:1,defval:''});
    v.querySelector('#sh').innerHTML=`<p class="note">${r.length-1} rows${r.length>1000?' (showing 999)':''}</p>`+table(r);
    v.querySelectorAll('.tabs .btn').forEach(b=>b.classList.toggle('pri',b.textContent===name))};
  v.innerHTML=`<div class="tabs">${wb.SheetNames.map(n=>`<button class="btn">${esc(n)}</button>`).join('')}</div><div id="sh"></div>`;
  v.querySelectorAll('.tabs .btn').forEach(b=>b.onclick=()=>show(b.textContent));show(wb.SheetNames[0]);
}
// ---------- PDF and image viewers ----------
let viewer=null; // {keys(e)} of the active viewer
function resetView(){const v=$('#view');v.classList.remove('vx');if(viewer&&viewer.stop)viewer.stop();viewer=null}
function parentOf(leaf){let n=root;for(const p of leaf.path.split('/').slice(0,-1)){const k=n.kids.get(p);if(!k)break;n=k}return n}
const typing=e=>/^(INPUT|TEXTAREA|SELECT)$/.test(e.target.tagName)||e.target.isContentEditable;
addEventListener('keydown',e=>{if(viewer&&(!$('#app').classList.contains('dg')||$('#pane').classList.contains('on')))viewer.keys(e)});
function vbtn(a,icon,title,extra=''){return `<button class="btn icon ghost" data-a="${a}" title="${title}"${extra}>${ic(icon,15)}</button>`}

async function showPdf(buf,leaf){
  const v=$('#view');pdfjsLib.GlobalWorkerOptions.workerSrc='https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js';
  const pdf=await pdfjsLib.getDocument({data:buf}).promise, N=pdf.numPages;
  const sizes=[];for(let i=1;i<=N;i++){const vp=(await pdf.getPage(i)).getViewport({scale:1});sizes.push([vp.width,vp.height])}
  v.classList.add('vx');
  v.innerHTML=`<div class="pv"><div class="vbar">
    ${vbtn('side','side','Thumbnails')}<span class="vsep"></span>
    ${vbtn('prev','left','Previous page (←)')}<span class="pg"><input data-a="pg" value="1" inputmode="numeric" aria-label="Page"><span>/ ${N}</span></span>${vbtn('next','right','Next page (→)')}
    <span class="vsep"></span>${vbtn('out','minus','Zoom out (−)')}<button class="btn ghost zl" data-a="fit" title="Fit width (0)">100%</button>${vbtn('in','plus','Zoom in (+)')}
    <span class="vsp"></span>
    <label class="vsearch">${ic('search',14)}<input data-a="q" placeholder="Search the PDF" type="search"><small data-a="hits"></small></label>
    ${vbtn('dl','down','Download')}</div>
    <div class="pbody"><div class="thumbs" hidden></div><div class="pages"></div></div></div>`;
  const P=v.querySelector('.pages'),T=v.querySelector('.thumbs'),q=s=>v.querySelector(`[data-a=${s}]`);
  let scale=1,fit=true,cur=1,texts=[],query='',hitPages=[],dead=false;
  const pages=sizes.map((s,i)=>{const el=document.createElement('div');el.className='pp';el.dataset.n=i+1;el.innerHTML='<div class="textLayer"></div>';P.appendChild(el);return {el,done:0}});
  function layout(){
    if(fit)scale=Math.max(.3,(P.clientWidth-48)/Math.max(...sizes.map(s=>s[0])));
    pages.forEach((p,i)=>{p.el.style.width=sizes[i][0]*scale+'px';p.el.style.height=sizes[i][1]*scale+'px'});
    q('fit').textContent=Math.round(scale*100)+'%';
  }
  async function text(i){return texts[i]||(texts[i]=await (await pdf.getPage(i)).getTextContent())}
  async function draw(i){
    const d=pages[i-1],s=scale;if(d.done===s||dead)return;d.done=s;
    const pg=await pdf.getPage(i),vp=pg.getViewport({scale:s}),r=devicePixelRatio||1,c=document.createElement('canvas');
    c.width=Math.floor(vp.width*r);c.height=Math.floor(vp.height*r);
    await pg.render({canvasContext:c.getContext('2d'),viewport:vp,transform:r!==1?[r,0,0,r,0,0]:null}).promise;
    if(d.done!==s)return;
    d.el.querySelector('canvas')?.remove();d.el.prepend(c);
    const tl=d.el.querySelector('.textLayer');tl.innerHTML='';tl.style.setProperty('--scale-factor',s);
    try{await pdfjsLib.renderTextLayer({textContentSource:await text(i),container:tl,viewport:vp,textDivs:[]}).promise;mark(i)}catch(e){}
  }
  const io=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting)draw(+e.target.dataset.n)}),{root:P,rootMargin:'800px 0px'});
  pages.forEach(p=>io.observe(p.el));
  function redraw(){layout();pages.forEach((p,i)=>{p.done=0;const r=p.el.getBoundingClientRect(),R=P.getBoundingClientRect();if(r.bottom>R.top-800&&r.top<R.bottom+800)draw(i+1)})}
  function zoom(k,keep=true){const top=P.scrollTop/P.scrollHeight;fit=false;scale=Math.min(5,Math.max(.25,scale*k));redraw();if(keep)P.scrollTop=top*P.scrollHeight}
  function go(i){i=Math.max(1,Math.min(N,i));P.scrollTo({top:pages[i-1].el.offsetTop-12});setCur(i)}
  function setCur(i){if(i===cur&&q('pg').value==i)return;cur=i;if(document.activeElement!==q('pg'))q('pg').value=i;
    T.querySelectorAll('.tb').forEach(t=>t.classList.toggle('on',+t.dataset.n===i));const t=T.querySelector(`.tb[data-n="${i}"]`);if(t&&!T.hidden)t.scrollIntoView({block:'nearest'})}
  P.addEventListener('scroll',()=>{const y=P.scrollTop+P.clientHeight/3;let i=1;for(const p of pages){if(p.el.offsetTop<=y)i=+p.el.dataset.n;else break}setCur(i)},{passive:true});
  P.addEventListener('wheel',e=>{if(e.ctrlKey||e.metaKey){e.preventDefault();zoom(e.deltaY<0?1.1:1/1.1)}},{passive:false});
  // thumbnails
  let thumbsBuilt=false;
  function buildThumbs(){thumbsBuilt=true;const tio=new IntersectionObserver(es=>es.forEach(async e=>{if(!e.isIntersecting||e.target.dataset.ok)return;e.target.dataset.ok=1;
      const n=+e.target.dataset.n,pg=await pdf.getPage(n),vp=pg.getViewport({scale:110/sizes[n-1][0]*(devicePixelRatio||1)}),c=document.createElement('canvas');c.width=vp.width;c.height=vp.height;
      await pg.render({canvasContext:c.getContext('2d'),viewport:vp}).promise;e.target.prepend(c)}),{root:T,rootMargin:'300px'});
    sizes.forEach((s,i)=>{const t=document.createElement('div');t.className='tb'+(i+1===cur?' on':'');t.dataset.n=i+1;t.innerHTML=`<span>${i+1}</span>`;t.style.aspectRatio=s[0]+'/'+s[1];t.onclick=()=>go(i+1);T.appendChild(t);tio.observe(t)})}
  // search
  function mark(i){const tl=pages[i-1].el.querySelector('.textLayer');tl.querySelectorAll('span').forEach(s=>s.classList.toggle('hit',!!query&&s.textContent.toLowerCase().includes(query)))}
  let qt;q('q').addEventListener('input',()=>{clearTimeout(qt);qt=setTimeout(search,250)});
  q('q').addEventListener('keydown',e=>{if(e.key==='Enter'){e.preventDefault();const nx=hitPages.find(p=>p>cur)||hitPages[0];if(nx)go(nx)}if(e.key==='Escape'){q('q').value='';search()}});
  async function search(){query=q('q').value.trim().toLowerCase();hitPages=[];let total=0;
    if(query){q('hits').textContent='…';for(let i=1;i<=N;i++){const t=(await text(i)).items.map(x=>x.str).join(' ').toLowerCase();let k=0,j=-1;while((j=t.indexOf(query,j+1))>=0)k++;if(k){hitPages.push(i);total+=k}}}
    q('hits').textContent=query?(total?`${total} on ${hitPages.length} p.`:'no matches'):'';
    pages.forEach((p,i)=>{if(p.done)mark(i+1)});T.querySelectorAll('.tb').forEach(t=>t.classList.toggle('hit',hitPages.includes(+t.dataset.n)));
    if(hitPages.length&&!hitPages.includes(cur))go(hitPages.find(p=>p>cur)||hitPages[0])}
  // buttons
  q('prev').onclick=()=>go(cur-1);q('next').onclick=()=>go(cur+1);
  q('in').onclick=()=>zoom(1.2);q('out').onclick=()=>zoom(1/1.2);q('fit').onclick=()=>{fit=true;redraw()};
  q('pg').addEventListener('change',()=>go(parseInt(q('pg').value)||1));q('pg').addEventListener('focus',()=>q('pg').select());
  q('side').onclick=()=>{T.hidden=!T.hidden;q('side').classList.toggle('on',!T.hidden);if(!thumbsBuilt)buildThumbs();if(fit)redraw()};
  q('dl').onclick=async()=>{const a=document.createElement('a');a.href=await leafUrl(leaf);a.download=leaf.name;a.click()};
  const ro=new ResizeObserver(()=>{if(fit)redraw()});ro.observe(P);
  viewer={stop(){dead=true;io.disconnect();ro.disconnect()},keys(e){
    if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='f'){e.preventDefault();q('q').focus();return}
    if(typing(e))return;
    if(e.key==='ArrowLeft'){e.preventDefault();go(cur-1)}
    else if(e.key==='ArrowRight'){e.preventDefault();go(cur+1)}
    else if(e.key==='+'||e.key==='='){e.preventDefault();zoom(1.2)}else if(e.key==='-'){e.preventDefault();zoom(1/1.2)}else if(e.key==='0'){fit=true;redraw()}
    else if(e.key==='Home'){e.preventDefault();go(1)}else if(e.key==='End'){e.preventDefault();go(N)}}};
  layout();
}

async function showImage(leaf){
  const v=$('#view'),sib=files(parentOf(leaf)).filter(f=>IMG.test(f.name)||/\.bmp$/i.test(f.name)),idx=Math.max(0,sib.indexOf(leaf));
  v.classList.add('vx');
  v.innerHTML=`<div class="iv"><div class="vbar">
    ${sib.length>1?vbtn('prev','left','Previous (←)')+`<span class="pg"><span>${idx+1} / ${sib.length}</span></span>`+vbtn('next','right','Next (→)')+'<span class="vsep"></span>':''}
    ${vbtn('out','minus','Zoom out (−)')}<button class="btn ghost zl" data-a="fit" title="Fit (0)">100%</button>${vbtn('in','plus','Zoom in (+)')}
    <button class="btn ghost" data-a="one" title="Actual size (1)">1:1</button>${vbtn('rot','rotate','Rotate (R)')}
    <span class="vsp"></span><small class="info" data-a="info"></small>
    ${vbtn('bg','bg','Checkered / plain background')}${vbtn('full','full','Full screen (F)')}${vbtn('dl','down','Download')}</div>
    <div class="stage chk"><img alt="" draggable="false"></div>
    ${sib.length>1?`<div class="strip">${sib.map((f,i)=>`<button class="st${i===idx?' on':''}" data-i="${i}" title="${esc(f.name)}"></button>`).join('')}</div>`:''}</div>`;
  const S=v.querySelector('.stage'),img=S.querySelector('img'),q=s=>v.querySelector(`[data-a=${s}]`);
  let s=1,x=0,y=0,rot=0,fitMode=true;
  img.src=await leafUrl(leaf);await img.decode().catch(()=>{});
  const W=img.naturalWidth||800,H=img.naturalHeight||600;
  q('info').textContent=`${W} × ${H} px`;
  const fitS=()=>{const sw=rot%180?H:W,sh=rot%180?W:H;return Math.min(1,(S.clientWidth-32)/sw,(S.clientHeight-32)/sh)};
  function apply(){img.style.transform=`translate(-50%,-50%) translate(${x}px,${y}px) rotate(${rot}deg) scale(${s})`;q('fit').textContent=Math.round(s*100)+'%';S.classList.toggle('pan',s>fitS()+1e-3)}
  function doFit(){fitMode=true;s=fitS();x=y=0;apply()}
  function zoomAt(k,cx=0,cy=0){fitMode=false;const ns=Math.min(20,Math.max(.05,s*k));x=cx-(cx-x)*ns/s;y=cy-(cy-y)*ns/s;s=ns;apply()}
  const rel=e=>{const r=S.getBoundingClientRect();return [e.clientX-r.left-r.width/2,e.clientY-r.top-r.height/2]};
  S.addEventListener('wheel',e=>{e.preventDefault();zoomAt(Math.exp(-e.deltaY*(e.ctrlKey?.01:.0015)),...rel(e))},{passive:false});
  S.addEventListener('dblclick',e=>{if(fitMode||s<.99){const [cx,cy]=rel(e);zoomAt(1/s,cx,cy)}else doFit()});
  let drag=null;
  S.addEventListener('pointerdown',e=>{drag=[e.clientX-x,e.clientY-y];S.setPointerCapture(e.pointerId);S.classList.add('grab')});
  S.addEventListener('pointermove',e=>{if(drag){x=e.clientX-drag[0];y=e.clientY-drag[1];fitMode=false;apply()}});
  S.addEventListener('pointerup',()=>{drag=null;S.classList.remove('grab')});
  const nav=d=>{if(sib.length>1)openFile(sib[(idx+d+sib.length)%sib.length])};
  if(sib.length>1){q('prev').onclick=()=>nav(-1);q('next').onclick=()=>nav(1);
    const strip=v.querySelector('.strip'),sio=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting&&!e.target.style.backgroundImage)leafUrl(sib[+e.target.dataset.i]).then(u=>e.target.style.backgroundImage=`url("${u}")`).catch(()=>{})}),{root:strip,rootMargin:'200px'});
    strip.querySelectorAll('.st').forEach(b=>{sio.observe(b);b.onclick=()=>openFile(sib[+b.dataset.i])});
    strip.querySelector('.on').scrollIntoView({inline:'center',block:'nearest'})}
  q('in').onclick=()=>zoomAt(1.25);q('out').onclick=()=>zoomAt(1/1.25);q('fit').onclick=doFit;q('one').onclick=()=>{fitMode=false;s=1;x=y=0;apply()};
  q('rot').onclick=()=>{rot=(rot+90)%360;fitMode?doFit():apply()};
  q('bg').onclick=()=>S.classList.toggle('chk');
  q('full').onclick=()=>document.fullscreenElement?document.exitFullscreen():v.querySelector('.iv').requestFullscreen?.();
  q('dl').onclick=()=>{const a=document.createElement('a');a.href=img.src;a.download=leaf.name;a.click()};
  const ro=new ResizeObserver(()=>{if(fitMode)doFit()});ro.observe(S);
  viewer={stop(){ro.disconnect()},keys(e){if(typing(e)||e.ctrlKey||e.metaKey)return;const k=e.key;
    if(k==='ArrowLeft'){e.preventDefault();nav(-1)}else if(k==='ArrowRight'){e.preventDefault();nav(1)}
    else if(k==='+'||k==='=')zoomAt(1.25);else if(k==='-')zoomAt(1/1.25);else if(k==='0')doFit();else if(k==='1')q('one').click();
    else if(k==='r'||k==='R')q('rot').click();else if(k==='f'||k==='F')q('full').click()}};
  doFit();
}

function showCanvas(t){ // Obsidian .canvas: list of linkable nodes
  const j=JSON.parse(t);const v=$('#view');
  v.innerHTML=`<article class="md"><h3>Obsidian canvas</h3><p class="note">${j.nodes.length} nodes · ${j.edges.length} connections</p><ul>${j.nodes.map(n=>n.file?`<li><a class="wl" data-t="${esc(n.file)}">${esc(n.file.split('/').pop())}</a></li>`:n.text?`<li>${esc(n.text.slice(0,120))}</li>`:'').join('')}</ul></article>`;
  v.querySelectorAll('a[data-t]').forEach(a=>a.onclick=()=>{const l=find(a.dataset.t);l&&openFile(l)});
}
