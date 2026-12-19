// Authored lesson-specific notes are loaded in separate files.
const deepNotes={};
function deepNotesMarkup(l){
 const d=deepNotes[l.id];if(!d)return "";
 return '<section id="deep-notes" class="deep-notes"><div class="section-header"><div><h2>Make it stick</h2><p class="section-title-desc">Remember the rule, understand why it works, and know the boundary.</p></div></div>'+
 '<div class="deep-grid"><article class="panel memory-note"><span class="micro">Memory cue</span><h3>Remember it this way</h3><p>'+esc(d.memory)+'</p></article><article class="panel"><span class="micro">Important detail</span><h3>Don’t miss this</h3><p>'+esc(d.important)+'</p></article><article class="panel"><span class="micro">Engineering tip</span><h3>Put it into practice</h3><p>'+esc(d.tip)+'</p></article><article class="panel"><span class="micro">Decision boundary</span><h3>When not to use it</h3><p>'+esc(d.avoid||l.pitfall)+'</p></article></div>'+
 '<article id="debug-challenge" class="panel debug-panel"><div class="debug-header"><div><span class="micro">Debugging practice</span><h3>Find the failure before looking at the fix.</h3></div><span class="pill">Local lab</span></div><div class="debug-prompt">'+esc(d.debug)+'</div><div class="debug-evidence"><label for="debugNotes">Your diagnosis and repair</label><textarea id="debugNotes" placeholder="What fails? Why? How will you prove the repair?">'+esc(state.debugNotes?.[l.id]||"")+'</textarea></div><details id="debugSolution"><summary>Reveal diagnosis and verification</summary><p>'+esc(d.fix)+'</p></details><p class="small">Use a disposable project or trace on paper. Run tests where applicable; only mark debugging mastery when you can reproduce and explain your repair independently.</p></article></section>';
}
function bindDeepNotes(l){
 const field=document.querySelector("#debugNotes");if(!field)return;
 field.addEventListener("input",()=>{state.debugNotes={...(state.debugNotes||{}),[l.id]:field.value};save();});
}
