// ---------- startup: runs last, once everything else is loaded ----------
document.querySelectorAll('[data-ver]').forEach(e=>e.textContent='v'+APP_VERSION);
setMode('dg');driveStatus();$('#wDrive').onclick=()=>showConnect();
// tabs remembered from last time; the active one shows its local copy at once and reloads if its session is still open
(async()=>{const first=initTabs();
  if(/^r\./.test(new URLSearchParams(location.search).get('state')||'')){ // back from a Dropbox or Microsoft sign-in page
    const t={id:++tabSeq,name:'New tab',prov:null,folder:null,st:null};TABS.push(t);curTab=t;blankState();drawTabs();await finishRedirect();return}
  showTab(first);})();
