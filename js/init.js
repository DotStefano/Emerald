// ---------- arranque: va al final, cuando ya está cargado todo lo demás ----------
setMode('dg');driveStatus();$('#wDrive').onclick=()=>driveButton();
// al abrir: si la sesión de Google sigue activa en esta pestaña, carga directo
(async()=>{let saved=null;try{saved=JSON.parse(localStorage.getItem(LS)||'null')}catch(e){}
  if(!saved||!saved.id)return;
  const cached=await loadFromCache(saved);
  if(token)loadDrive(saved);
  else if(!cached)driveStatus('Pulsa «Google Drive» para abrir «'+saved.name+'»');})();
