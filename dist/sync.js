"use strict";

const StudySync=(()=>{
 const baselineKey="groundwork-sync-baseline";
 const empty={course:{},labs:{}};
 let busy=false,configured=false,timer,conflicts=[],email="",codeSent=false,enabled=false,reauthenticate=false;
 const dialog=()=>$("#syncDialog");
 const status=message=>{$("#syncStatus").textContent=message;};

 async function request(path,method="GET",body){
  const response=await fetch(path,{method,cache:"no-store",signal:AbortSignal.timeout(12000),
   headers:body?{"Content-Type":"application/json"}:undefined,body:body?JSON.stringify(body):undefined});
  const data=await response.json();
  if(!response.ok){
   const error=new Error(data.error||data.message||"The sync service could not complete this request.");
   error.status=response.status;
   throw error;
  }
  return data;
 }

 function showDialog(){
  const body=$("#syncBody");
  if(!enabled){
   body.innerHTML='<p>Sync is available on a configured Groundwork site. This browser can also export a progress backup from Progress.</p>';
   return;
  }
  if(activeProgressProfile&&!reauthenticate){
   body.innerHTML=`<p>${esc(activeProgressProfile.email??"")} · Course and Labs progress</p>
    <div class="progress-backup-actions"><button class="solid-btn lime" type="button" id="syncNow">Sync now</button>
    <button class="outline-btn" type="button" id="syncSignOut">Sign out</button></div>
    <section id="syncConflict" hidden><h3>Changes on both devices</h3><p>Choose which copy to keep for the overlapping entries. Changes to different entries are combined.</p><ul id="syncConflictList"></ul>
    <div class="progress-backup-actions"><button class="outline-btn" type="button" id="syncKeepLocal">Keep this device’s edits</button><button class="outline-btn" type="button" id="syncKeepRemote">Keep the other device’s edits</button></div></section>`;
   $("#syncNow").addEventListener("click",()=>synchronize());
   $("#syncSignOut").addEventListener("click",signOut);
   $("#syncKeepLocal").addEventListener("click",()=>synchronize("local"));
   $("#syncKeepRemote").addEventListener("click",()=>synchronize("remote"));
   showConflicts();
   return;
  }
  body.innerHTML=codeSent?
   `<p>Enter the one-time code sent to ${esc(email)}.</p><form id="syncOtpForm" class="atl-form">
     <label>Email code <input name="otp" inputmode="numeric" autocomplete="one-time-code" pattern="[0-9]{6}" required maxlength="6"></label>
     ${!activeProgressProfile&&(Object.keys(captureProgress(null).course).length||Object.keys(captureProgress(null).labs).length)?'<label class="sync-import"><input type="checkbox" name="importGuest"> Include this browser’s local study progress</label>':""}
     <button class="solid-btn lime" type="submit">Sign in and sync</button>
    </form><button class="outline-btn" id="syncAgain" type="button">Use a different email or request another code</button>`:
   `<p>Use the same email on your phone and desktop. Groundwork sends a one-time code.</p><form id="syncEmailForm" class="atl-form">
     <label>Email address <input name="email" type="email" autocomplete="email" maxlength="254" required value="${esc(email)}"></label>
     <button class="solid-btn lime" type="submit">Send sign-in code</button>
    </form>`;
  $("#syncEmailForm")?.addEventListener("submit",sendCode);
  $("#syncOtpForm")?.addEventListener("submit",verifyCode);
  $("#syncAgain")?.addEventListener("click",()=>{codeSent=false;showDialog();$("#syncEmailForm input").focus();});
 }

 async function sendCode(event){
  event.preventDefault();
  const form=event.currentTarget,button=form.querySelector("button");
  button.disabled=true;
  email=form.elements.email.value.trim();
  status("Sending the code…");
  try{
   await request("/api/auth/email-otp/send-verification-otp","POST",{email,type:"sign-in"});
   codeSent=true;
   showDialog();
   status("Check your email for the sign-in code.");
   $("#syncOtpForm input").focus();
  }catch(error){status(error.message);button.disabled=false;}
 }

 async function verifyCode(event){
  event.preventDefault();
  const form=event.currentTarget,button=form.querySelector("button");
  button.disabled=true;
  status("Signing in…");
  try{
   await request("/api/auth/sign-in/email-otp","POST",{email,otp:form.elements.otp.value});
   const {user}=await request("/api/sync");
   if(reauthenticate&&user.id!==activeProgressProfile.id){
    await request("/api/auth/sign-out","POST",{});
    throw new Error("Use the email for this offline profile to resume sync.");
   }
   await activateProfile(user,Boolean(form.elements.importGuest?.checked));
  }catch(error){status(error.message);button.disabled=false;}
 }

 function activateProfile(user,includeGuest){
  if(typeof user?.id!=="string")throw new Error("Sign-in did not return a study account.");
  if(includeGuest){
   const combined=mergeProgress(empty,captureProgress(user.id),captureProgress(null),"local");
   if(combined.conflicts.length)localStorage.setItem(progressKey("groundwork-recovered-drafts",user.id),JSON.stringify(combined.conflicts));
   writeProgressSnapshot(combined.value,user.id);
  }else if(!storedProgress(progressKey(STORE,user.id))){
   writeProgressSnapshot(empty,user.id);
  }
  localStorage.setItem(PROGRESS_PROFILE,JSON.stringify({id:user.id,email:user.email}));
  location.reload();
 }

 async function signOut(){
  if(busy){status("Wait for the current sync to finish.");return;}
  try{
   await request("/api/auth/sign-out","POST",{});
   clearTimeout(timer);
   localStorage.removeItem(PROGRESS_PROFILE);
   location.reload();
  }catch(error){status(error.message);}
 }

 function showConflicts(){
  const section=$("#syncConflict");
  if(!section)return;
  section.hidden=!conflicts.length;
  const display=value=>typeof value==="string"?value:JSON.stringify(value)??"Cleared";
  $("#syncConflictList").innerHTML=conflicts.map(({path,here,there})=>
   `<li><details><summary>${esc(path.join(" · "))}</summary><p>This device · ${esc(display(here))}</p><p>Other device · ${esc(display(there))}</p></details></li>`).join("");
 }

 async function synchronize(preference){
  if(!activeProgressProfile||!enabled||busy||!navigator.onLine||conflicts.length&&!preference)return;
  busy=true;
  const key=progressKey(baselineKey);
  status("Syncing progress…");
  try{
   const remote=await request("/api/sync");
   if(remote.user.id!==activeProgressProfile.id)throw new Error("The signed-in account differs from this offline profile.");
   const base=storedProgress(key)?.snapshot??empty;
   const local=captureProgress();
   const selected=mergeProgress(base,local,remote.snapshot,preference);
   conflicts=selected.conflicts;
   if(conflicts.length&&!preference){
    status("Review the overlapping edits in Sync before continuing.");
    showConflicts();
    return;
   }
   const snapshot=selected.value;
   verifyProgressSnapshot(snapshot);
   if(preference)archiveProgressDrafts(selected.conflicts);
   const editor=document.activeElement;
   if(!preference&&!sameProgress(snapshot,local)&&$("#main").contains(editor)&&editor.matches("textarea, input, select")){
    status("Cloud changes are ready. They’ll appear when you leave the current field.");
    return;
   }
   const result=sameProgress(snapshot,remote.snapshot)?remote:
    await request("/api/sync","PUT",{owner:activeProgressProfile.id,revision:remote.revision,snapshot});
   const latest=captureProgress();
   const combined=mergeProgress(local,latest,result.snapshot,"local").value;
   verifyProgressSnapshot(combined);
   if(!sameProgress(latest,combined)){
    writeProgressSnapshot(combined);
    reloadCourseProgress();
    labsFeature()?.reloadProgress();
   }
   localStorage.setItem(key,JSON.stringify({snapshot:result.snapshot}));
   conflicts=[];
   showConflicts();
   const pending=!sameProgress(combined,result.snapshot);
   status(pending?"New edits are queued for sync.":"Progress synced.");
   $("#syncOpen").dataset.synced=String(!pending);
   if(pending)schedule(true);
  }catch(error){
   if(error.status===409){
    conflicts=[];
    showConflicts();
    status("The other device saved first. Checking the new changes…");
    clearTimeout(timer);timer=setTimeout(()=>synchronize(),900);
   }else if(error.status===401){
    reauthenticate=true;
    codeSent=false;
    email=activeProgressProfile.email??"";
    if(dialog().open)showDialog();
    status("Your session expired. Sign in again to continue syncing.");
   }else status("Sync paused. Your progress is saved on this device.");
   $("#syncOpen").dataset.synced="false";
  }finally{busy=false;}
 }

 function schedule(edited=false){
  if(!activeProgressProfile)return;
  if(edited){
   $("#syncOpen").dataset.synced="false";
   if(!conflicts.length)status(navigator.onLine?"Changes saved on this device. Sync pending.":"Offline. Changes will sync when you reconnect.");
  }
  if(!configured)return;
  clearTimeout(timer);
  timer=setTimeout(()=>synchronize(),1100);
 }

 async function checkAvailability(){
  try{const result=await request("/api/sync/config");enabled=result.enabled===true;}
  catch{enabled=false;}
  configured=true;
  if(dialog().open)showDialog();
  schedule();
 }

 function start(){
  $("#syncOpen").addEventListener("click",()=>{
   closeMenu();
   showDialog();
   dialog().showModal();
   if(!configured)checkAvailability();
   else if(activeProgressProfile)synchronize();
  });
  $("#syncClose").addEventListener("click",()=>dialog().close());
  window.addEventListener("online",()=>checkAvailability());
  window.addEventListener("focus",()=>schedule());
  $("#main").addEventListener("focusout",()=>schedule());
  window.addEventListener("storage",event=>{
   if(event.key===PROGRESS_PROFILE){clearTimeout(timer);location.reload();}
   if(event.key===progressKey(STORE))reloadCourseProgress();
   if(labsProjects.some(project=>event.key===progressKey("groundwork-labs-v1:"+project.id)))labsFeature()?.reloadProgress();
  });
  if(activeProgressProfile){
   checkAvailability();
   setInterval(()=>{if(document.visibilityState==="visible")schedule();},30000);
  }
 }
 return {start,schedule};
})();
