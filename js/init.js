// ---------- startup: runs last, once everything else is loaded ----------
document.querySelectorAll('[data-ver]').forEach(e=>e.textContent='v'+APP_VERSION);
setMode('dg');driveStatus();$('#wDrive').onclick=()=>showConnect();
// on open: show the last cloud folder from the local copy, and reload it if its session is still active in this tab
(async()=>{if(await finishRedirect())return;
  const s=savedCloud();if(!s||!s.folder||!s.folder.id||!PROVS[s.prov]||!PROVS[s.prov].ready())return;
  setProv(s.prov);const pv=P();
  const cached=await loadFromCache(s.folder);
  let live=false;
  if(pv.id==='gdrive')live=!!token;
  else if(pv.id==='webdav')live=pv.hasLogin();
  else{try{await oauthToken(pv);live=true}catch(e){}}
  if(live)loadDrive(s.folder);
  else if(!cached)driveStatus('Click “Cloud” to open “'+s.folder.name+'” ('+pv.label+')');})();
