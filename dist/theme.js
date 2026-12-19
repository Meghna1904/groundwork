(function(){
 const key="groundwork-color-theme", mq=window.matchMedia("(prefers-color-scheme: dark)");
 let saved=null;
 try{saved=localStorage.getItem(key)}catch{}
 if(!["light","dark"].includes(saved))saved=null;
 function apply(theme){
  document.documentElement.dataset.theme=theme;
  const b=document.getElementById("themeToggle");
  if(b){
   const dark=theme==="dark";
   b.setAttribute("aria-pressed",String(dark));
   b.setAttribute("aria-label",dark?"Switch to light mode":"Switch to dark mode");
   b.title=dark?"Switch to light mode":"Switch to dark mode";
   document.getElementById("themeIcon").textContent=dark?"☀":"☾";
   document.getElementById("themeLabel").textContent=dark?"Light":"Dark";
  }
 }
 function chosen(){return saved||(mq.matches?"dark":"light")}
 apply(chosen());
 document.addEventListener("DOMContentLoaded",()=>{
  apply(chosen());
  document.getElementById("themeToggle").addEventListener("click",()=>{
   saved=document.documentElement.dataset.theme==="dark"?"light":"dark";
   try{localStorage.setItem(key,saved)}catch{}
   apply(saved);
  });
 });
 mq.addEventListener?.("change",()=>{if(!saved)apply(chosen())});
})();
