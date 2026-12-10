// ---------- startup: runs last, once everything else is loaded ----------
document.querySelectorAll('[data-ver]').forEach(e=>e.textContent='v'+APP_VERSION);
setMode('dg');driveStatus();$('#wDrive').onclick=()=>driveButton();
// on open: if the Google session is still active in this tab, load right away
(async()=>{let saved=null;try{saved=JSON.parse(localStorage.getItem(LS)||'null')}catch(e){}
  if(!saved||!saved.id)return;
  const cached=await loadFromCache(saved);
  if(token)loadDrive(saved);
  else if(!cached)driveStatus('Click “Google Drive” to open “'+saved.name+'”');})();
