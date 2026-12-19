/*
 * Optional, manual progress transfer helper. Does NOT belong in dist/.
 * Open your Groundwork page in the browser containing your study history.
 * Inspect this entire file before running it in that page's developer console.
 * Reads/writes only Groundwork's own localStorage keys; does not contact a server.
 */
(() => {
  if (!document.querySelector('#brandLink .brand-sub') ||
      !document.title.includes('Groundwork')) {
    alert('Open Groundwork first. This helper is only intended for that website.');
    return;
  }
  const progressKey = 'groundwork-java17-v2';
  const themeKey = 'groundwork-color-theme';
  const format = 'groundwork-progress-v1';
  const isObject = v => v !== null && typeof v === 'object' && !Array.isArray(v);
  function capture() {
    const raw = localStorage.getItem(progressKey);
    const theme = localStorage.getItem(themeKey);
    const progress = raw === null ? null : JSON.parse(raw);
    if (progress !== null && !isObject(progress)) {
      throw Error('Current progress is not a valid object.');
    }
    return {format, exportedAt:new Date().toISOString(), progress, theme};
  }
  function download(backup, prefix) {
    const blob = new Blob([JSON.stringify(backup,null,2)], {type:'application/json'});
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href=url;
    link.download=prefix+'-'+new Date().toISOString().slice(0,10)+'.json';
    document.body.append(link);
    link.click();
    link.remove();
    setTimeout(() => URL.revokeObjectURL(url), 30000);
  }
  const box = document.createElement('dialog');
  const title = document.createElement('h2');
  title.textContent='Groundwork progress transfer';
  const info = document.createElement('p');
  info.textContent='Export your local history or restore your own previously exported JSON. Restoring replaces progress on this browser only; export your current state first. No data is uploaded.';
  const status = document.createElement('p');
  status.setAttribute('role','status');
  const exportButton = document.createElement('button');
  exportButton.textContent='Download progress JSON';
  const importButton = document.createElement('button');
  importButton.textContent='Choose backup to restore';
  const closeButton = document.createElement('button');
  closeButton.textContent='Close';
  const file = document.createElement('input');
  file.type='file'; file.accept='.json,application/json'; file.hidden=true;
  Object.assign(box.style,{maxWidth:'min(540px,90vw)',padding:'24px',borderRadius:'14px',color:'#172d2b',background:'#fff'});
  [exportButton,importButton,closeButton].forEach(b=>Object.assign(b.style,{border:'1px solid #83998b',padding:'10px',margin:'4px',borderRadius:'6px'}));
  box.append(title,info,exportButton,importButton,closeButton,file,status);
  document.body.append(box);
  box.addEventListener('close',()=>box.remove());
  closeButton.onclick=()=>box.close();
  exportButton.onclick=()=>{
    try {
      const backup=capture();
      if(backup.progress===null){status.textContent='There is no saved progress in this browser.';return;}
      download(backup,'groundwork-progress');
      status.textContent='Download started. Keep this private JSON file in a safe place.';
    } catch(e){status.textContent='Export failed: '+e.message;}
  };
  importButton.onclick=()=>file.click();
  file.onchange=async()=>{
    try{
      const chosen=file.files[0]; if(!chosen)return;
      if(chosen.size>15*1024*1024)throw Error('Backup is too large.');
      const backup=JSON.parse(await chosen.text());
      if(!isObject(backup)||backup.format!==format||!isObject(backup.progress)||
          typeof backup.progress.current!=='string'||
          ![null,'dark','light'].includes(backup.theme))
        throw Error('Not a valid Groundwork backup.');
      // Reject unexpected top-level fields or incompatible storage shapes.
      const maps=['checks','quiz','quizAnswers','notes','reviews','visited','interviews','interviewSaved','visualSeen','teachDepth','dsaSolved','masteryV2','masteryReady','masteryFollowups','masteryRetention','projectDone','projectNotes','lastByPart','debugNotes'];
      for(const [key,value] of Object.entries(backup.progress)){
        if(key==='current')continue;
        if(!maps.includes(key)||!isObject(value))throw Error('Invalid progress field: '+key);
        if(Object.keys(value).some(k=>['__proto__','prototype','constructor'].includes(k)))throw Error('Invalid progress entry.');
      }
      if(!confirm('Replace this browser\'s learning progress with the selected backup? Export the current progress first if you need to retain it.'))return;
      const old=capture();
      if(old.progress!==null)download(old,'groundwork-previous');
      localStorage.setItem(progressKey,JSON.stringify(backup.progress));
      try{
        if(backup.theme===null)localStorage.removeItem(themeKey);
        else localStorage.setItem(themeKey,backup.theme);
      }catch{alert('Progress restored, but the theme preference could not be saved.');}
      location.reload();
    }catch(e){status.textContent='Restore failed: '+e.message;}
    finally{file.value='';}
  };
  box.showModal();
})();
