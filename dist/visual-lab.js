/* Groundwork's original animated technical schematics. These are illustrative state traces, not runnable interpreters. */
const visualParts=new Set([1,3,6,7,8,9,10,11,12,13,14,15,16]);
const sceneKinds={
 runtime:"runtime",types:"memory",control:"array",methods:"memory",memory:"memory",strings:"memory",objects:"memory",
 encapsulation:"pipeline",inheritance:"hierarchy",polymorphism:"pipeline",contracts:"pipeline",modifiers:"class-state",
 exceptions:"pipeline",generics:"pipeline",collections:"containers",hashing:"hash",streams:"pipeline",gc:"memory",
 threads:"lanes",concurrency:"lanes","linux-shell":"filesystem","linux-permissions":"permissions","linux-pipes":"pipeline",
 "linux-process":"pipeline","git-model":"git-stages","git-branches":"git-graph","git-merge":"git-graph",
 "git-rebase":"git-graph","git-undo":"git-graph","git-remotes":"git-remote","git-github":"git-remote","git-tools":"git-graph"
};
const sceneLabels={runtime:"Source to machine", "class-state":"Class and instance state", pipeline:"Execution path",memory:"Memory & references",array:"Array traversal",hierarchy:"Relationship diagram",containers:"Collection state",hash:"Hash table",lanes:"Thread timeline",filesystem:"File hierarchy",permissions:"Permission bits","git-stages":"Snapshot model","git-graph":"Commit graph","git-remote":"Repository flow"};
for(const l of lessons.filter(l=>l.teach))sceneKinds[l.id]=l.teach.kind;
Object.assign(sceneLabels,{service:"Service topology",build:"Build pipeline",bean:"Managed collaborators",request:"Request flow",security:"Trust boundaries",database:"Database state",relation:"Relational mappings",test:"Test execution",container:"Container lifecycle",cloud:"Deployment topology",capacity:"Capacity model",balance:"Load balancing",cache:"Cache-aside request path",queue:"Queue and delivery",consistency:"Partition behavior",dsa:"Algorithm state",workbench:"Engineering workbench"});
let sceneAnim=0,sceneZoom=1;
function visualLabMarkup(l,p){
 return `<section id="lab" class="visual-lab" aria-label="Interactive visual lesson">
 <div class="vl-header"><div><span class="vl-kicker">${esc(p.short)} · ${esc(sceneLabels[sceneKinds[l.id]]||"Visual trace")}</span><h2>See how it works</h2></div><div class="vl-head-actions"><button id="vlFocus" class="vl-button" aria-pressed="false">Focus view</button><button id="vlCodeToggle" class="vl-button" aria-expanded="true">Hide code</button></div></div>
 <div class="vl-grid"><div class="vl-stage"><div class="vl-stage-top"><span class="vl-live">● ${l.teach?"ILLUSTRATED STATE":"LIVE STATE"}</span><div class="vl-zoom"><button id="vlZoomOut" aria-label="Zoom diagram out">−</button><span id="vlZoomValue">100%</span><button id="vlZoomIn" aria-label="Zoom diagram in">+</button></div></div>
 <div id="diagram" class="vl-diagram"><canvas id="vlCanvas" width="900" height="535" role="img" aria-label="Interactive state diagram"></canvas></div><div class="vl-key"><span><i class="vl-key-active"></i> Current operation</span><span><i></i> Existing state</span><span>Illustrative model</span></div></div>
 <div class="vl-side"><div class="vl-step"><div class="vl-kicker">Step <span id="frameCount"></span></div><h3 id="frameTitle"></h3><p id="traceNote" aria-live="polite"></p><div class="vl-snapshot" id="vlSnapshot"></div></div>
 <div class="vl-road"><div class="vl-road-title"><strong>Lesson walkthrough</strong><span id="vlSeen"></span></div><div id="timeline" class="vl-timeline"></div></div></div></div>
 <div class="vl-controls"><button id="prevStep" class="vl-button">Previous</button><div><button id="resetStep" class="vl-button">Restart</button><button id="autoStep" class="vl-button">▶ Play</button></div><button id="nextStep" class="vl-button vl-next">Next step</button></div>
 <div id="vlCode" class="vl-code code-pane"><div class="window-bar"><span class="window-dot"></span><span class="window-dot"></span><span class="window-dot"></span><span class="filename">${esc(p.label)}</span><button id="copyCode" class="copy">Copy code</button></div><div class="code-list" id="codeList">${l.code.split("\n").map((line,i)=>'<div class="code-line" data-line="'+(i+1)+'"><span class="line-no">'+(i+1)+'</span><span class="code-text">'+highlight(line)+'</span></div>').join("")}</div><div class="code-footer">${esc(p.footer)}</div></div></section>`;
}
function bindVisualLab(){
 if(!$("#vlCanvas"))return;
 sceneZoom=1;
 const focus=$("#vlFocus");
 function syncFocus(){const on=document.body.classList.contains("vl-focus");focus.textContent=on?"Exit focus":"Focus view";focus.setAttribute("aria-pressed",String(on));}
 function setCodeHidden(hidden){$("#vlCode").hidden=hidden;$("#vlCodeToggle").textContent=hidden?"Show code":"Hide code";$("#vlCodeToggle").setAttribute("aria-expanded",String(!hidden));}
 focus.addEventListener("click",()=>{document.body.classList.toggle("vl-focus");const on=document.body.classList.contains("vl-focus");if(on)setCodeHidden(true);syncFocus();window.scrollTo({top:0,behavior:"instant"});});syncFocus();if(document.body.classList.contains("vl-focus"))setCodeHidden(true);
 $("#vlCodeToggle").addEventListener("click",()=>setCodeHidden(!$("#vlCode").hidden));
 function zoom(d){sceneZoom=Math.max(.8,Math.min(1.8,sceneZoom+d));$("#vlZoomValue").textContent=Math.round(sceneZoom*100)+"%";$("#vlCanvas").style.width=(sceneZoom*100)+"%";}
 $("#vlZoomOut").addEventListener("click",()=>zoom(-.2));$("#vlZoomIn").addEventListener("click",()=>zoom(.2));
}
function drawVisualFrame(l,f){
 const cvs=$("#vlCanvas");if(!cvs)return;
 cancelAnimationFrame(sceneAnim);
 const ctx=cvs.getContext("2d"),W=900,H=535,kind=sceneKinds[l.id]||"pipeline";
 cvs.setAttribute("aria-label",f.title+". "+f.boxes.map(b=>b.label+": "+b.value).join("; "));
 const seen=new Set(state.visualSeen[l.id]||[]);if(!seen.has(step)){seen.add(step);state.visualSeen[l.id]=[...seen];save();}
 $("#vlSeen").textContent=seen.size+" / "+l.frames.length;
 $("#vlSnapshot").innerHTML=f.boxes.map((b,i)=>'<div class="'+(i===f.active?'vl-active':'')+'"><span>'+esc(b.label)+'</span><strong>'+esc(b.value)+'</strong></div>').join("");
 $("#timeline").innerHTML=l.frames.map((x,i)=>'<button data-step="'+i+'" class="'+(i===step?'current':seen.has(i)?'done':'')+'" '+(i===step?'aria-current="step"':'')+'><span>'+ (seen.has(i)&&i!==step?'✓':i+1)+'</span>'+esc(x.title)+'</button>').join("");
 $("#timeline").querySelectorAll("button").forEach(b=>b.addEventListener("click",()=>{stopPlay();step=Number(b.dataset.step);renderFrame();}));
 const C={ink:"#eaf3e9",muted:"#9eb9b4",stroke:"#496861",base:"#213f3c",top:"#3f6d60",side:"#193432",active:"#dfef85",activeTop:"#b4d47e",activeSide:"#657f44",dark:"#15322d",purple:"#a5b8f1",teal:"#87e1cd",blue:"#7ca6df",gold:"#f0cb83"};
 const boxColors=(a,variant)=>a?{front:"#dcefa0",top:"#eef9c8",side:"#8daa59",text:"#20362b"}:variant==="remote"?{front:"#344d69",top:"#527591",side:"#243a52",text:C.ink}:variant==="heap"?{front:"#315950",top:"#568678",side:"#213f37",text:C.ink}:{front:C.base,top:C.top,side:C.side,text:C.ink};
 function poly(points,fill,stroke){ctx.beginPath();points.forEach(([x,y],i)=>i?ctx.lineTo(x,y):ctx.moveTo(x,y));ctx.closePath();ctx.fillStyle=fill;ctx.fill();if(stroke){ctx.strokeStyle=stroke;ctx.lineWidth=1.5;ctx.stroke();}}
 function rr(x,y,w,h,r,fill,stroke){ctx.beginPath();ctx.roundRect(x,y,w,h,r);ctx.fillStyle=fill;ctx.fill();if(stroke){ctx.strokeStyle=stroke;ctx.lineWidth=1.5;ctx.stroke();}}
 function txt(str,x,y,size=16,color=C.ink,weight=600,align="left"){ctx.font=weight+" "+size+"px system-ui, sans-serif";ctx.fillStyle=color;ctx.textAlign=align;ctx.textBaseline="middle";ctx.fillText(str,x,y);}
 function wrapped(str,x,y,max,sz=17,color=C.ink,weight=600,maxLines=5,align="left"){
  ctx.font=weight+" "+sz+"px system-ui, sans-serif";const lines=[];
  for(const para of String(str).split("\n")){let line="";for(const word of para.split(/\s+/)){let candidate=line?line+" "+word:word;if(ctx.measureText(candidate).width>max&&line){lines.push(line);line=word;}else line=candidate;}if(line)lines.push(line);}
  let visible=lines.slice(0,maxLines);if(lines.length>maxLines)visible[maxLines-1]=visible[maxLines-1].slice(0,30)+"…";
  visible.forEach((line,i)=>{let t=line;while(ctx.measureText(t).width>max&&t.length>2)t=t.slice(0,-2)+"…";txt(t,x,y+i*(sz*1.38),sz,color,weight,align);});
 }
 function grid(){ctx.fillStyle="#122723";ctx.fillRect(0,0,W,H);ctx.strokeStyle="#25433a";ctx.lineWidth=1;for(let x=-W;x<W*2;x+=54){ctx.beginPath();ctx.moveTo(x,0);ctx.lineTo(x+H,H);ctx.stroke();ctx.beginPath();ctx.moveTo(x,0);ctx.lineTo(x-H,H);ctx.stroke();}const g=ctx.createRadialGradient(450,275,30,450,275,570);g.addColorStop(0,"#76ae7920");g.addColorStop(1,"#0d211f90");ctx.fillStyle=g;ctx.fillRect(0,0,W,H);}
 function platform(x,y,w,h,name,tint="#23453b"){poly([[x,y],[x+w,y],[x+w+24,y-19],[x+24,y-19]],tint,"#426e5d");poly([[x,y],[x+w,y],[x+w,y+h],[x,y+h]],"#1a342d","#426e5d");poly([[x+w,y],[x+w+24,y-19],[x+w+24,y+h-19],[x+w,y+h]],"#102b26","#426e5d");if(name)txt(name,x+16,y+h/2,13,C.muted,700);}
 function arrow(a,b,t,active=true){const [x,y]=a,[x2,y2]=b;ctx.save();ctx.strokeStyle=active?"#b7e98a":"#577c70";ctx.lineWidth=active?3:2;ctx.setLineDash(active?[]:[6,6]);ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(x2,y2);ctx.stroke();ctx.setLineDash([]);const theta=Math.atan2(y2-y,x2-x);poly([[x2,y2],[x2-12*Math.cos(theta-.5),y2-12*Math.sin(theta-.5)],[x2-12*Math.cos(theta+.5),y2-12*Math.sin(theta+.5)]],active?"#b7e98a":"#577c70");if(active){const d=.07+Math.min(.88,t*.88),px=x+(x2-x)*d,py=y+(y2-y)*d;ctx.beginPath();ctx.arc(px,py,6,0,Math.PI*2);ctx.fillStyle=C.active;ctx.shadowColor=C.active;ctx.shadowBlur=14;ctx.fill();}ctx.restore();}
 function prism(x,y,w,h,b,i,t,variant){const a=i===f.active,dy=a?-(1-t)*14-6:0; y+=dy;const cc=boxColors(a,variant);ctx.save();ctx.shadowColor="#0007";ctx.shadowBlur=20;ctx.shadowOffsetY=10;rr(x,y,w,h,9,cc.front);ctx.restore();poly([[x,y],[x+17,y-14],[x+w+17,y-14],[x+w,y]],cc.top,"#789388");poly([[x+w,y],[x+w+17,y-14],[x+w+17,y+h-14],[x+w,y+h]],cc.side,"#789388");rr(x,y,w,h,7,cc.front,a?"#edffb6":"#66857a");txt(b.label,x+13,y+19,Math.min(15,w/11),a?"#35553a":"#c1e4d7",800);ctx.strokeStyle=a?"#9ebf65":"#52796a";ctx.beginPath();ctx.moveTo(x+12,y+33);ctx.lineTo(x+w-12,y+33);ctx.stroke();wrapped(b.value,x+13,y+54,w-24,w<170?15:18,cc.text,700,Math.max(1,Math.floor((h-43)/23)));if(a){ctx.fillStyle=C.active;ctx.beginPath();ctx.arc(x+w-11,y+10,4,0,Math.PI*2);ctx.fill();}}
 function caption(label,x,y){txt(label,x,y,15,C.muted,800);}
 function regular(t,vertical=false){const n=f.boxes.length,gap=35,w=n===4?178:n===3?222:n===2?300:340,start=(W-(n*w+(n-1)*gap))/2;
  platform(35,407,822,35,kind==="git-stages"?"Three separate snapshots":"Execution surface");
  f.boxes.forEach((b,i)=>{if(i<n-1)arrow([start+i*(w+gap)+w+15,242],[start+(i+1)*(w+gap)-5,242],t,i===f.active||i+1===f.active);});
  f.boxes.forEach((b,i)=>prism(start+i*(w+gap),175,w,145,b,i,t,kind==="git-stages"&&i===2?"heap":undefined));
 }
 function memory(t){
 if(l.id==="objects"&&step>=2){caption("REFERENCE VARIABLES",55,63);caption("DISTINCT ACCOUNT OBJECTS",505,63);f.boxes.forEach((b,i)=>{const y=130+i*175;const [name,id]=b.label.split(" → ");arrow([345,y+66],[504,y+66],t,i===f.active);prism(70,y,260,130,{label:name||b.label,value:id||"reference"},i,t);prism(515,y,300,130,{label:"Account "+(id||""),value:b.value},i,t,"heap");});return;}
 if(l.id==="strings"&&step===3){regular(t);return;}
 const refs=[],heap=[],other=[];f.boxes.forEach((b,i)=>{let x={b,i};if(/HEAP|ARRAY #|STRING #|ACCOUNT #|OBJECTS|ACTUAL OBJECT|^#|^CLASS|CLASS COUNTER/.test(b.label))heap.push(x);else if(/OUTPUT|GC|COMPARE|b.equals|b ==/.test(b.label))other.push(x);else refs.push(x);});
 if(!heap.length){let split=Math.ceil(f.boxes.length/2);refs.splice(0,refs.length,...f.boxes.slice(0,split).map((b,i)=>({b,i})));heap.splice(0,heap.length,...f.boxes.slice(split).map((b,i)=>({b,i:i+split})));other.splice(0);}
 platform(45,450,335,30,"Stack / references");platform(490,450,335,30,"Objects / class state","#34564c");
 caption("LOCAL VALUES & REFERENCES",55,73);caption("OBJECT / CLASS STORAGE",500,73);
 const positions={};const place=(list,x)=>list.forEach(({b,i},j)=>{const y=115+j*Math.min(112,290/Math.max(1,list.length-1));positions[i]=[x,y];});place(refs,65);place(heap,510);
 refs.forEach(({b,i})=>{const left=positions[i];const ids=(b.value.match(/#[A-Z]/g)||[]);const matching=heap.filter(h=>ids.some(id=>h.b.label.includes(id)||h.b.value.includes(id)));matching.forEach(h=>arrow([left[0]+285,left[1]+42],[positions[h.i][0]-10,positions[h.i][1]+42],t,i===f.active||h.i===f.active));});
 [...refs,...heap].forEach(({b,i})=>prism(...positions[i],295,Math.min(94,refs.length>3||heap.length>3?82:94),b,i,t,heap.some(x=>x.i===i)?"heap":undefined));other.forEach(({b,i},j)=>{rr(295+j*215,465,200,47,7,"#142b25","#557869");wrapped(b.label+": "+b.value,308+j*215,480,177,13,C.teal,700,2);});
 }
 function array(t){const arr=f.boxes.find(b=>b.label==="ARRAY");if(!arr){regular(t);return;}const cells=[2,4,6];const idx=step===0?-1:step-1;platform(70,340,760,40,"Contiguous indexed cells");cells.forEach((v,i)=>{const x=175+i*190,a=i===idx;prism(x,195,140,110,{label:"INDEX "+i,value:String(v)},a?f.active:-1,t,"heap");if(a){txt("READ",x+75,145,16,C.active,800,"center");arrow([x+75,159],[x+75,180],t);}});const rest=f.boxes.filter(b=>b!==arr);rest.forEach((b,i)=>{const x=130+i*320;rr(x,405,290,72,9,"#1d3932","#517d66");txt(b.label,x+12,424,13,C.muted,800);wrapped(b.value,x+12,451,265,19,C.active,700,1);});}
 function collections(t){const n=f.boxes.length;caption("INSERT THE SAME VALUES INTO DIFFERENT STRUCTURES",55,63);f.boxes.forEach((b,i)=>{const x=75+i*270;platform(x-10,385,230,30,b.label);const vals=String(b.value).replace(/^[\[\{]|[\]\}]$/g,"").split(/,\s*|\n/);vals.filter(Boolean).forEach((v,j)=>{const y=120+j*77;prism(x+8,y,195,62,{label:b.label==="MAP"?"ENTRY":b.label==="SET"?"MEMBER":"INDEX "+j,value:v},i,t,"heap");});if(!vals[0])prism(x+8,165,195,100,b,i,t);});}
 function hash(t){const bucket=f.boxes.find(b=>b.label==="BUCKET"),key=f.boxes[0];caption("KEY → HASH → BUCKET → EQUALITY",48,63);prism(55,143,205,120,key,0,t);const hash=f.boxes.find(x=>x.label==="HASH")||{label:"HASH",value:"2112 bucket index"};prism(55,317,205,105,hash,1,t);arrow([160,262],[160,300],t);arrow([260,370],[405,297],t);for(let i=0;i<4;i++){const y=100+i*83,selected=i===2;rr(410,y,72,62,7,selected?"#b7d67b":"#294c40","#71957d");txt(String(i===2?"…":i),446,y+31,22,selected?C.dark:C.ink,800,"center");if(selected){const entries=(bucket?.value||"").split("\n");entries.forEach((e,j)=>{prism(530+j*158,y+4,138,65,{label:"ENTRY",value:e},selected?f.active:-1,t,"heap");if(j===0)arrow([483,y+31],[522,y+31],t);else arrow([669,y+31],[682,y+31],t);});}}
 const out=f.boxes.find(b=>b.label==="OUTPUT");if(out){rr(540,405,260,62,8,"#264d3a","#87a765");txt("LOOKUP RESULT  "+out.value,560,436,19,C.active,800);}}
 function lanes(t){const n=f.boxes.length,ys=n===3?[112,251,390]:n===2?[145,340]:[105,220,335,450];f.boxes.forEach((b,i)=>{const y=ys[i]||100+i*110;ctx.strokeStyle="#426859";ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(52,y+37);ctx.lineTo(850,y+37);ctx.stroke();txt(b.label,55,y-9,15,C.muted,800);const x=240+Math.min(step,4)*58;prism(x,y,Math.min(370,810-x),77,b,i,t,i===1?"heap":undefined);if(i===f.active){arrow([105,y+37],[x-8,y+37],t);}});}
 function fileSystem(t){caption("PATH RESOLUTION",55,55);const paths=["/","home","student","practice","src","Main.java"];let count=[3,5,5,6,4][step]||4;const activeIdx=step===3?5:count-1;paths.slice(0,count).forEach((v,i)=>{let x=80+i*128,y=158+Math.min(i,3)*18;if(i>0)arrow([x-26,y+33-(i<4?18:0)],[x-5,y+33],t,i===activeIdx);prism(x,y,103,103,{label:i===5?"FILE":"FOLDER",value:v},i===activeIdx?f.active:-1,t);});f.boxes.forEach((b,i)=>{rr(65+i*360,365,335,100,8,"#1f3b33","#5e806d");txt(b.label,82+i*360,388,13,C.muted,800);wrapped(b.value,82+i*360,415,305,16,C.ink,700,2);});}
 function permissions(t){caption("READ · WRITE · EXECUTE",65,62);const modes=step===0?["rw-","r--","r--"]:["rwx","r--","r--"];modes.forEach((m,i)=>{const x=95+i*253;caption(["OWNER","GROUP","OTHER"][i],x,120);m.split("").forEach((v,j)=>{const active=v!=="-";prism(x+j*72,180,60,99,{label:["R","W","X"][j],value:active?"1":"0"},active?f.active:-1,t,"heap");});txt(String(m.split("").reduce((n,v,j)=>n+(v==="-"?0:[4,2,1][j]),0)),x+108,350,43,C.active,850,"center");});platform(60,434,760,33,step===0?"chmod mode 644":"chmod mode 744 · owner execute enabled");}
 function gitGraph(t){
 let nodes=[],edges=[],refs=[];
 const n=(id,x,y,kind="")=>nodes.push({id,x,y,kind});const e=(a,b)=>edges.push([a,b]);const r=(label,id,dy=-100)=>refs.push({label,id,dy});
 if(l.id==="git-branches"){n("A",240,245);r("main","A");if(step>=2){n("B",620,245,"new");e("A","B");}if(step===1)r("feature · HEAD","A",105);if(step===2)r("feature · HEAD","B");if(step===3){r("feature","B");r("HEAD","A",105);}if(step===0)r("HEAD","A",105);}
 else if(l.id==="git-merge"){n("A",130,265);n("B",380,155);n("C",380,370);e("A","B");e("A","C");if(step!==3)r("main","B",-80);r("feature","C",75);if(step===3){n("M",730,265,"new");e("B","M");e("C","M");r("main · HEAD","M",-90);}else if(step===1||step===2){rr(535,150,300,190,10,"#264239","#6f9279");txt(step===1?"THREE-WAY COMPARE":"RESOLVE CONFLICT",555,175,15,C.active,800);f.boxes.forEach((b,i)=>wrapped(b.label+": "+b.value,555,210+i*42,258,14,C.ink,700,2));}}
 else if(l.id==="git-rebase"){n("A",90,260);n("B",290,145);e("A","B");r("main","B",-82);n("C",290,375,"old");n("D",515,375,"old");e("A","C");e("C","D");if(step===0)r("feature","D",78);if(step>=1){n("C′",510,145,"new");e("B","C′");}if(step>=2){n("D′",730,145,"new");e("C′","D′");}if(step===3)r("feature","D′",-80);if(step<3&&step>=1)r("old feature","D",78);}
 else if(l.id==="git-undo"){n("A",115,250);n("B",330,250);n("C",545,250);e("A","B");e("B","C");if(step===1){n("D",760,250,"new");e("C","D");r("HEAD","D");}else if(step===2){r("HEAD","B");r("C retained in example","C",95);}else if(step===3){r("shared: revert","C");r("private: choose reset","B",95);}else r("HEAD","C");}
 else {if(step===0||step===1){n("A",210,230);r("HEAD","A");n("WIP",610,230,"new");r(step===0?"stash entry":"working changes restored","WIP",100);ctx.setLineDash([5,5]);}else if(step===2){n("A",235,250);n("X′",610,250,"new");e("A","X′");r("HEAD","X′");}else{["A","B","C","D","E"].forEach((id,i)=>{n(id,100+i*175,250,id==="C"?"new":"");if(i)e("ABCDE"[i-1],id);});r("good","A");r("test midpoint","C");r("bad","E");}}
 const pos=id=>nodes.find(x=>x.id===id);
 edges.forEach(([a,b])=>{const p=pos(a),q=pos(b);const theta=Math.atan2(q.y-p.y,q.x-p.x);arrow([p.x+36*Math.cos(theta),p.y+36*Math.sin(theta)],[q.x-40*Math.cos(theta),q.y-40*Math.sin(theta)],t,q.kind==="new");});
 nodes.forEach(a=>{const active=a.kind==="new";ctx.save();if(a.kind==="old"&&step>0)ctx.globalAlpha=.5;ctx.beginPath();ctx.arc(a.x,a.y,36,0,Math.PI*2);ctx.fillStyle=active?"#dcefa0":"#385e50";ctx.fill();ctx.lineWidth=3;ctx.strokeStyle=active?"#eef9c8":"#719b82";ctx.stroke();txt(a.id,a.x,a.y,24,active?C.dark:C.ink,800,"center");ctx.restore();});
 refs.forEach(({label,id,dy})=>{const p=pos(id);if(!p)return;const y=p.y+dy,w=Math.max(95,label.length*8+20);ctx.strokeStyle="#92b9a5";ctx.lineWidth=1.6;ctx.beginPath();ctx.moveTo(p.x,p.y+Math.sign(dy)*38);ctx.lineTo(p.x,y);ctx.stroke();rr(p.x-w/2,y-15,w,30,5,"#d7e9b9","#6f9774");txt(label,p.x,y,14,C.dark,800,"center");});
 caption("History progresses left to right · branch names are movable references",55,502);
 }
 function remote(t){caption("LOCAL REPOSITORY",65,67);caption("REMOTE REPOSITORY / GITHUB",500,67);platform(50,419,345,31,"Local machine");platform(489,419,345,31,"Remote service","#385b68");const n=f.boxes.length;f.boxes.forEach((b,i)=>{const remote=/REMOTE|origin\//i.test(b.label)||/CI|REVIEW|PR/.test(b.label);const x=remote?515:80;const j=f.boxes.slice(0,i).filter(x=>/REMOTE|origin\//i.test(x.label)||/CI|REVIEW|PR/.test(x.label)).length;const rank=remote?j:i-j;prism(x,115+rank*102,285,87,b,i,t,remote?"remote":"heap");});if(n>1)arrow([370,272],[500,272],t,true);}
 function runtime(t){
  caption("BUILD TIME",49,55);caption("RUN TIME",502,55);
  ctx.strokeStyle="#567366";ctx.setLineDash([5,7]);ctx.beginPath();ctx.moveTo(465,55);ctx.lineTo(465,457);ctx.stroke();ctx.setLineDash([]);
  function chip(x,y,w,h,label,sub,active){const c=boxColors(active,"heap"),b={label,value:sub};
    for(let i=0;i<7;i++){const xx=x+14+i*(w-28)/6;poly([[xx,y-17],[xx+6,y-17],[xx+6,y-6],[xx,y-6]],"#b6c8b9");poly([[xx,y+h],[xx+6,y+h],[xx+6,y+h+13],[xx,y+h+13]],"#b6c8b9");}
    for(let i=0;i<4;i++){let yy=y+18+i*(h-36)/3;rr(x-12,yy,12,5,1,"#b6c8b9");rr(x+w,yy,15,5,1,"#b6c8b9");}
    prism(x,y,w,h,b,active?f.active:-1,t,"heap");
  }
  function paper(x,y,w,h,label,body,active){for(let j=2;j>=0;j--)rr(x+j*6,y-j*5,w,h,5,j?"#79968b":active?"#dcefa0":"#415f54","#9fbdab");poly([[x+w-24,y],[x+w,y+24],[x+w-24,y+24]],active?"#738e50":"#6e9583");txt(label,x+12,y+24,17,active?C.dark:C.ink,800);wrapped(body,x+12,y+52,w-23,15,active?C.dark:C.ink,600,3);}
  platform(40,433,384,28,"Source and compiler");platform(502,433,330,28,"Platform-specific JVM + CPU");
  paper(62,114,151,105,"Main.java",step===0?"int n = 2 + 3;":"Java source",step===0);
  chip(274,129,143,100,"javac","compiler",step===1);
  arrow([220,173],[264,173],t,step===1);
  paper(247,287,177,99,"Main.class",step===0?"Not generated":"Bytecode + metadata",step===1);
  if(step>0)arrow([345,242],[338,280],t,step===1);
  rr(506,100,325,255,13,"#24463c","#658c78");txt("JVM",525,125,22,C.teal,850);txt(step<2?"NOT RUNNING":"LOADED CLASS",807,124,11,C.muted,800,"right");
  prism(530,167,128,91,{label:"INTERPRETER",value:step<2?"Idle":step===2?"Execute":"Bytecode"},step===2?f.active:-1,t,"heap");
  prism(680,167,128,91,{label:"JIT",value:step===3?"May compile":"Not required"},step===3?f.active:-1,t,"heap");
  chip(638,301,122,70,"CPU",step<2?"Idle":"Native",step>=2);
  if(step>=2){arrow([426,334],[507,219],t,true);arrow([610,260],[670,294],t,step===2);if(step===3)arrow([747,260],[709,294],t,true);}
  rr(535,384,272,33,6,"#162f27","#638873");txt(step>=2?"OUTPUT   5":"OUTPUT   —",671,401,15,step>=2?C.active:C.muted,800,"center");
 }
 function hierarchy(t){
  caption(step===0?"IS-A · INHERITANCE":step===1?"HAS-A · COMPOSITION":step===2?"CALL DELEGATION":"DESIGN RELATIONSHIPS",55,58);
  if(step===0){arrow([450,325],[450,207],t,true);prism(310,110,280,88,f.boxes[0],0,t);prism(310,329,280,100,f.boxes[1],1,t);txt("extends",473,266,17,C.active,700);}
  else if(step===1){rr(98,118,705,300,12,"#264a3c","#719f80");txt("CAR OBJECT",125,143,18,C.muted,800);prism(153,205,280,130,f.boxes[0],0,t);prism(520,205,220,130,f.boxes[1],1,t,"heap");arrow([451,265],[513,265],t);txt("contains reference",450,389,16,C.muted,600,"center");}
  else if(step===2){regular(t);}
  else{rr(45,104,390,315,10,"#244238","#668573");rr(465,104,390,315,10,"#244238","#668573");caption("INHERITANCE",70,135);caption("COMPOSITION",490,135);prism(123,175,205,73,{label:"SUPERCLASS",value:"Animal"},-1,t);prism(123,315,205,73,{label:"SUBCLASS",value:"Dog"},f.active,t);arrow([226,310],[226,251],t);prism(505,215,144,109,{label:"CAR",value:"Engine ref"},-1,t);prism(680,215,137,109,{label:"ENGINE",value:"start()"},f.active,t,"heap");arrow([666,267],[673,267],t);}
 }
 function classState(t){
  caption("CLASS-LEVEL STATE",63,65);caption("PER-INSTANCE STATE",67,286);
  const classB=f.boxes.find(b=>b.label.startsWith("CLASS")||b.label==="Counter.total")||{label:"CLASS",value:"Counter"};
  const idx=f.boxes.indexOf(classB);
  platform(70,216,760,29,"One class-level static field");
  prism(255,105,365,105,classB,idx,t,"heap");
  const instances=f.boxes.filter(b=>/^a|^b/.test(b.label));if(!instances.length){rr(235,334,430,89,8,"#223a31","#63816e");txt("No instances created yet",450,378,22,C.muted,700,"center");}
  instances.forEach((b,j)=>{const x=148+j*375;prism(x,330,274,100,b,f.boxes.indexOf(b),t);arrow([x+137,313],[450,234],t,step<3);});
  const out=f.boxes.find(b=>b.label==="OUTPUT");if(out)txt("OUTPUT: "+out.value,450,485,17,C.active,800,"center");
 }
 function gitStages(t){
  caption("COMMITTED SNAPSHOT",70,73);caption("STAGED SNAPSHOT",345,73);caption("WORKING FILE",628,73);
  const labels=["HEAD","INDEX","WORKING TREE"];
  const entries=f.boxes.map((b,i)=>({b,i}));
  entries.forEach(({b,i})=>{const x=63+i*278,y=180,w=225,h=159,a=i===f.active;
   for(let d=2;d>=0;d--)rr(x+d*8,y-d*10,w,h,7,d?"#506e5e":a?"#dcefa0":"#315247","#87a08b");
   poly([[x+w-29,y],[x+w,y+29],[x+w-29,y+29]],a?"#88a05b":"#83aa90");
   txt(b.label,x+16,y+28,15,a?C.dark:C.ink,850);txt(b.value,x+16,y+67,32,a?C.dark:C.ink,850);
   for(let k=0;k<3;k++){rr(x+16,y+100+k*13,w-(k===1?85:41),4,2,a?"#a1be6e":"#6d9481");}
  });
  if(step===1)arrow([622,260],[573,260],t);if(step===3)arrow([340,260],[294,260],t);
  platform(50,433,780,34,step===1?"git add copies the selected working version into the index":step===3?"git commit records the staged snapshot, not unstaged edits":"Editing changes the working file independently");
 }
  function backendScene(t){
  const n=f.boxes.length,gap=n===4?34:52,w=n===4?168:n===3?222:n===2?305:340,x0=(W-(n*w+(n-1)*gap))/2;
  const titles={service:"SERVICE TOPOLOGY",build:"BUILD & ARTIFACTS",bean:"MANAGED COLLABORATORS",request:"REQUEST / RESPONSE",security:"SECURITY CHECKPOINTS",database:"DATA & PERSISTENCE",relation:"OBJECTS & RELATIONAL DATA",test:"BEHAVIOR UNDER TEST",container:"CONTAINER STATE",cloud:"SYSTEM BOUNDARIES"};
  caption(titles[kind]||"ILLUSTRATED STATE",45,43);
  const drawBoundary=(x,y,width,height,label)=>{ctx.save();ctx.setLineDash([9,6]);rr(x,y,width,height,15,"#192f29","#638879");ctx.restore();txt(label,x+16,y+19,12,C.muted,800);};
  if(kind==="bean")drawBoundary(30,105,838,282,"APPLICATION COMPONENTS / DEPENDENCIES");
  if(kind==="container")drawBoundary(30,105,838,282,"RUNTIME / PACKAGED APPLICATION");
  if(kind==="security")drawBoundary(30,105,838,282,"REQUEST AND DECISION BOUNDARIES");
  if(kind==="test")drawBoundary(30,105,838,282,"TEST FIXTURE AND OBSERVATIONS");
  if(kind==="cloud"||kind==="service")drawBoundary(30,105,838,282,"COMPONENTS AND CONNECTIONS");
  const isDb=b=>/^(DB|DATABASE|POSTGRES|VOLUME|TABLE|ROWS|BOOK TABLE|READER TABLE)(\b|$)/i.test(b.label);
  function database(x,y,w,b,i){const a=i===f.active,cc=boxColors(a,"heap"),cx=x+w/2,rx=w/2,ry=19,h=112;
   rr(x,y+ry,w,h,9,cc.front,a?"#edffb6":"#6b927f");
   ctx.beginPath();ctx.ellipse(cx,y+h+ry,rx,ry,0,0,Math.PI*2);ctx.fillStyle=cc.front;ctx.fill();ctx.strokeStyle=a?"#edffb6":"#6b927f";ctx.stroke();
   ctx.beginPath();ctx.ellipse(cx,y+ry,rx,ry,0,0,Math.PI*2);ctx.fillStyle=cc.top;ctx.fill();ctx.stroke();
   txt(b.label,cx,y+19,13,a?C.dark:C.ink,800,"center");
   wrapped(b.value,x+14,y+56,w-28,16,cc.text,700,3);
  }
  function glyph(x,y,b,i){
   const color=i===f.active?C.active:C.muted;
   if(kind==="test"){rr(x-19,y-15,38,34,5,"#244237",color);txt(/FAIL|ERROR|REJECT/i.test(b.value)?"×":/PASS|SUCCESS/i.test(b.value)?"✓":"?",x,y+2,21,color,800,"center");}
   else if(kind==="build"){rr(x-14,y-19,32,36,4,"#234139",color);rr(x-22,y-12,32,36,4,"#31584b",color);txt("▤",x-6,y+4,19,color,700,"center");}
   else if(kind==="security"){ctx.beginPath();ctx.arc(x,y-5,11,Math.PI,0);ctx.strokeStyle=color;ctx.lineWidth=2;ctx.stroke();rr(x-15,y-4,30,22,4,"#31584b",color);txt("•",x,y+8,20,color,800,"center");}
   else if(kind==="request"||kind==="service"||kind==="cloud"){rr(x-20,y-15,40,29,5,"#244237",color);txt("↔",x,y,20,color,800,"center");}
   else if(kind==="container"){rr(x-20,y-15,40,30,5,"#244237",color);for(let j=-12;j<=12;j+=8){ctx.beginPath();ctx.moveTo(x+j,y-9);ctx.lineTo(x+j,y+9);ctx.strokeStyle=color;ctx.stroke();}}
   else {rr(x-17,y-15,34,30,5,"#244237",color);txt("•",x,y,22,color,800,"center");}
  }
  f.boxes.forEach((b,i)=>{const x=x0+i*(w+gap);if(i<n-1){const a=i===f.active||i+1===f.active;arrow([x+w+17,259],[x+w+gap-5,259],t,a);} });
  f.boxes.forEach((b,i)=>{const x=x0+i*(w+gap);glyph(x+w/2,152,b,i);if((kind==="database"||kind==="relation"||kind==="container"||kind==="cloud"||kind==="service")&&isDb(b))database(x,197,w,b,i);else prism(x,200,w,128,b,i,t,kind==="cloud"?"remote":kind==="bean"?"heap":undefined);});
  platform(42,409,810,32,"ILLUSTRATED STEP  ·  "+(step+1)+" / "+l.frames.length);
  wrapped(f.title,62,475,780,19,C.active,700,2);
 }

  function designScene(t){
   const bs=f.boxes;
   const head={capacity:"CAPACITY ESTIMATE",balance:"REQUEST ROUTING",cache:"CACHE-ASIDE LOOKUP",queue:"MESSAGE DELIVERY",consistency:"TWO-NODE PARTITION"};
   caption(head[kind],45,43);
   if(kind==="balance"){
     const routeA=step===0||step===1,routeB=step>=2;
     prism(37,187,190,122,bs[0],0,t);
     arrow([244,245],[320,245],t,true);
     prism(325,187,206,122,bs[1],1,t);
     arrow([548,232],[625,145],t,routeA);arrow([548,262],[625,340],t,routeB);
     prism(637,92,219,128,bs[2],2,t,"remote");prism(637,280,219,128,bs[3],3,t,"remote");
     if(step===3){rr(657,225,180,29,7,"#4c3029","#ad835b");txt("UNAVAILABLE",747,240,13,C.gold,800,"center");}
     if(step===0){txt("Not yet running",745,425,14,C.muted,700,"center");}
   } else if(kind==="cache"){
     prism(47,200,216,145,bs[0],0,t);prism(357,82,198,136,bs[1],1,t,"heap");prism(640,200,210,145,bs[2],2,t,"remote");
     arrow([280,231],[350,155],t,step!==3);
     if(step===0||step===1){arrow([570,155],[635,240],t,true);txt(step===0?"MISS: QUERY ORIGIN":"FILL FROM COMMITTED DATA",449,263,13,C.active,800,"center");}
     if(step===2){arrow([357,205],[279,287],t,true);txt("HIT: SKIP DATABASE",455,265,16,C.active,800,"center");}
     if(step===3){arrow([281,316],[630,316],t,true);arrow([640,230],[565,183],t,true);txt("COMMIT FIRST, THEN INVALIDATE",453,365,14,C.active,800,"center");}
     caption("TRANSIENT CACHE",345,62);caption("AUTHORITATIVE STORAGE",625,182);
   } else if(kind==="queue"){
     prism(42,207,171,135,bs[0],0,t);
     prism(306,146,288,110,bs[1],1,t,"heap");
     prism(684,207,177,135,bs[2],2,t,"remote");
     const pending=step===0?["123","124","125"]:step===1?["124","125"]:step===2?["123","124","125"]:["124","125"];
     txt("BROKER BUFFER (ILLUSTRATION)",450,97,14,C.muted,800,"center");
     for(let j=0;j<3;j++){const x=326+j*77;rr(x,295,66,50,7,pending[j]?"#324f40":"#192e29",pending[j]?"#8fb087":"#567269");txt(pending[j]||"—",x+33,319,17,pending[j]?C.ink:C.muted,700,"center");}
     arrow([230,267],[303,211],t,step===0);
     arrow([612,211],[674,267],t,step===1||step===2);
     if(step===3){arrow([681,343],[600,341],t,true);txt("ACK AFTER COMMIT",644,371,14,C.active,800,"center");}
     if(step===2)txt("REDELIVERY POSSIBLE",450,382,15,C.gold,800,"center");
   } else if(kind==="consistency"){
     prism(55,177,272,153,bs[0],0,t,"remote");prism(577,177,272,153,bs[2],2,t,"remote");
     ctx.save();ctx.strokeStyle=step===0?C.teal:"#e0a987";ctx.lineWidth=3;ctx.setLineDash(step===0?[]:[9,8]);ctx.beginPath();ctx.moveTo(345,252);ctx.lineTo(570,252);ctx.stroke();ctx.restore();
     rr(379,172,145,53,8,step===0?"#294c3c":"#513729",step===0?"#7aab8c":"#c08b66");txt(step===0?"CONNECTED":"PARTITION",451,198,15,step===0?C.teal:C.gold,800,"center");
     if(step>0){ctx.strokeStyle="#e0a987";ctx.lineWidth=3;ctx.beginPath();ctx.moveTo(438,241);ctx.lineTo(464,263);ctx.moveTo(464,241);ctx.lineTo(438,263);ctx.stroke();}
     txt(step===0?"Both see v1":step===1?"No coordination":step===2?"Availability sacrificed":"Stale read permitted",450,379,18,C.active,750,"center");
   } else {
     const captions=["DAILY TRAFFIC ÷ SECONDS","AVERAGE × PEAK FACTOR","ROW COUNT × BYTES × DAYS","ARRIVAL RATE × MEAN TIME"];
     txt(captions[step],450,91,19,C.active,800,"center");
     [0,1,2].forEach((i)=>prism(44+i*287,180,225,118,bs[i],i,t,i===2?"heap":undefined));
     txt(step===0?"÷":"×",295,236,28,C.gold,800,"center");txt("=",583,236,28,C.gold,800,"center");
     if(step===1){for(let i=0;i<10;i++)rr(95+i*70,345,50,34,5,i===0?"#9fb975":"#496c4b","#88a577");txt("10× illustrative multiplier",450,400,14,C.muted,800,"center");}
     else if(step===0){for(let i=0;i<12;i++)rr(100+i*60,352,38,25,4,"#416854","#688e70");txt("Average assumes an even day; real traffic fluctuates.",451,409,14,C.muted,700,"center");}
     else txt(step===2?"Raw estimate only; indexes and backups add overhead.":"Applies to a stable, consistently measured boundary.",450,380,15,C.muted,700,"center");
   }
   platform(37,443,825,31,"WALKTHROUGH  ·  "+(step+1)+" / "+l.frames.length);
   wrapped(f.title,58,503,790,18,C.active,700,1);
 }

 function algorithmScene(t){
  const d=f.dsa;if(!d){regular(t);return;}
  const active=C.active,dim="#34534b",selected="#87c8a5",y0=115;
  const footer=(str)=>{rr(45,453,810,52,10,"#142d27","#426457");wrapped(str||f.title,450,474,770,17,C.ink,650,2,"center");};
  const focus=new Set(d.focus||[]),visited=new Set(d.visited||[]);
  if(d.type==="bars"){
    caption("WORK AS INPUT GROWS",60,55);const max=d.max||Math.max(...d.values),x=285,w=470;
    d.labels.forEach((name,i)=>{const y=y0+i*102,v=d.values[i],a=i===d.labels.length-1;txt(name,60,y+24,19,C.ink,650);rr(x,y,w,48,8,"#1b3830","#3d6052");rr(x,y,Math.max(5,w*v/max*(.65+.35*t)),48,8,a?active:selected);txt(String(v),x+w+16,y+24,19,C.ink,800,"left");});
    footer("Bar length compares "+d.unit+"; exact values are labelled.");return;
  }
  if(d.type==="graph"){
    caption(l.id==="dsa-graphs"?"GRAPH · VISITED VERTICES":l.id==="dsa-recursion"?"DECISION TREE · SUBSETS":"TREE · VISITED NODES",60,45);
    const by=Object.fromEntries(d.nodes.map(n=>[n[0],n]));
    d.edges.forEach(([a,b])=>{const p=by[a],q=by[b];const seen=(visited.has(a)||focus.has(a))&&(visited.has(b)||focus.has(b));ctx.strokeStyle=seen?selected:"#57786b";ctx.lineWidth=seen?4:2;ctx.beginPath();ctx.moveTo(p[2],p[3]);ctx.lineTo(q[2],q[3]);ctx.stroke();});
    d.nodes.forEach(([id,label,x,y])=>{const a=focus.has(id),v=visited.has(id);const r=a?42+3*t:38;ctx.beginPath();ctx.arc(x,y,r,0,Math.PI*2);ctx.fillStyle=a?active:v?selected:dim;ctx.fill();ctx.strokeStyle=a?"#efffc4":"#73988a";ctx.lineWidth=a?3:1.5;ctx.stroke();txt(label,x,y,20,a||v?"#142d27":C.ink,800,"center");});
    footer(d.caption||"Bright nodes show the current traversal state.");return;
  }
  if(d.type==="intervals"){
    const all=d.intervals,lo=Math.min(0,...all.map(a=>a[1])),hi=Math.max(...all.map(a=>a[2])),x=155,w=655,scale=v=>x+(v-lo)/(hi-lo)*w;
    caption("INTERVALS · SORTED BY END TIME",60,52);
    for(let n=lo;n<=hi;n++){const xx=scale(n);txt(n,xx,100,15,C.muted,650,"center");ctx.strokeStyle="#365849";ctx.lineWidth=1;ctx.beginPath();ctx.moveTo(xx,120);ctx.lineTo(xx,415);ctx.stroke();}
    all.forEach(([id,a,b],i)=>{let y=130+67*i;const chosen=d.chosen.includes(id),rejected=d.rejected.includes(id),cur=d.focus===id;txt(id,70,y+22,20,C.ink,750);rr(scale(a),y,Math.max(15,scale(b)-scale(a)),43,8,chosen?selected:rejected?"#694b44":dim,cur?active:"#6d9787");txt(chosen?"✓ "+a+"–"+b:rejected?"× "+a+"–"+b:a+"–"+b,(scale(a)+scale(b))/2,y+22,18,chosen?"#16332b":C.ink,750,"center");});
    footer(d.caption);return;
  }
  const cells=d.cells||[],n=cells.length,chain=d.type==="chain",gap=chain?95:14,w=Math.min(chain?148:103,(760-(n-1)*gap)/n),start=(W-(n*w+(n-1)*gap))/2,y=228,xx=i=>start+i*(w+gap);
  caption(chain?"LINKED NODES · NEXT REFERENCES":d.type==="table"?"DP TABLE · MEMOIZED STATES":"ARRAY · INDEXED CELLS",60,64);
  platform(50,355,778,40,d.rowLabel||"Algorithm state");
  if(chain){d.links.forEach(([a,b])=>{arrow([xx(a)+(a<b?w:0),y+44],[xx(b)+(a<b?0:w),y+44],t,true);});}
  cells.forEach((v,i)=>{const a=focus.has(i),inRange=d.range&&i>=d.range[0]&&i<=d.range[1],p=d.pointers?.[i];const yy=y-(a?9*t:0);
    rr(xx(i),yy,w,90,8,a?active:inRange?selected:dim,a?"#eaffb7":"#759588");txt(String(v),xx(i)+w/2,yy+45,26,a||inRange?"#19342b":C.ink,750,"center");txt(chain?"node "+(i+1):"["+i+"]",xx(i)+w/2,yy+112,15,C.muted,700,"center");
    if(p){txt(String(p),xx(i)+w/2,y-56,15,active,750,"center");arrow([xx(i)+w/2,y-41],[xx(i)+w/2,yy-5],t,true);}
  });
  footer(d.caption||f.title);
 }
 function workbenchScene(t){
   const d=f.workbench;
   if(!d){regular(t);return;}
   const focus=new Set(d.focus||[]),nodes=d.nodes||[],edges=d.edges||[];
   if(d.type==="lanes"){
     const lanes=d.lanes||[],x0=190,x1=830,y0=108,dy=Math.min(95,330/Math.max(1,lanes.length)),toX=v=>x0+(x1-x0)*Math.max(0,Math.min(10,v))/10;
     caption("CONCURRENT EXECUTION · ILLUSTRATIVE TIMELINE",45,48);
     for(let n=0;n<=10;n++){const x=toX(n);txt(n,x,80,12,C.muted,650,"center");ctx.strokeStyle="#365849";ctx.beginPath();ctx.moveTo(x,98);ctx.lineTo(x,425);ctx.stroke();}
     lanes.forEach(([name,events],i)=>{const y=y0+i*dy;wrapped(name,28,y+18,145,16,C.ink,650,2);events.forEach(e=>{const x=toX(e.start),w=Math.max(12,toX(e.end)-x),a=e.active;rr(x,y,w,47,6,a?C.active:"#31594b","#6c9883");wrapped(e.text,x+w/2,y+17,w-9,13,a?"#142c24":C.ink,700,2,"center");});});
   } else {
     const map=Object.fromEntries(nodes.map(n=>[n[0],n]));
     const w=nodes.length>=5?142:196,h=106;
     caption(partOf(l.id).number===13?"CLASS / COLLABORATOR RELATIONSHIPS":partOf(l.id).number===14?"RUNTIME STATE AND INTERACTION":"SERVICE / DELIVERY STATE",47,44);
     function boundary(a,b){const dx=b[3]-a[3],dy=b[4]-a[4],scale=Math.min(dx?((w/2+3)/Math.abs(dx)):Infinity,dy?((h/2+3)/Math.abs(dy)):Infinity);return [a[3]+dx*scale,a[4]+dy*scale];}
     edges.forEach(([u,v,label])=>{
       const a=map[u],b=map[v];if(!a||!b||u===v)return;
       const start=boundary(a,b),end=boundary(b,a),active=focus.has(u)&&focus.has(v);
       arrow(start,end,t,active);
       // Edge labels are kept compact; the complete frame note and node values remain readable beside the canvas.
       if(label){
         const mx=(start[0]+end[0])/2,my=(start[1]+end[1])/2-14,L=Math.min(154,Math.max(60,String(label).length*7.2+14));
         rr(mx-L/2,my-10,L,22,4,"#18392e");
         wrapped(label,mx,my+1,L-8,12,active?C.active:C.muted,700,1,"center");
       }
     });
     nodes.forEach(([id,label,detail,x,y])=>{
       const a=focus.has(id),yy=y-(a?4*t:0);
       ctx.save();if(a){ctx.shadowColor="#d0eca26b";ctx.shadowBlur=18*t;}
       rr(x-w/2,yy-h/2,w,h,10,a?C.active:"#244b3e",a?"#edfbc1":"#719480");ctx.restore();
       const text=a?"#1a3528":C.ink,muted=a?"#385237":"#a9ccb8";
       wrapped(label,x,yy-30,w-17,16,text,800,2,"center");
       ctx.strokeStyle=a?"#97b260":"#4d7665";ctx.beginPath();ctx.moveTo(x-w/2+11,yy+1);ctx.lineTo(x+w/2-11,yy+1);ctx.stroke();
       wrapped(detail,x,yy+17,w-18,14,muted,650,2,"center");
     });
   }
   rr(42,465,816,45,8,"#172f28","#4e7764");
   wrapped(d.caption||f.title,450,486,780,17,C.ink,700,1,"center");
 }
 function draw(t){grid();switch(kind){case"workbench":workbenchScene(t);break;case"dsa":algorithmScene(t);break;case"capacity":case"balance":case"cache":case"queue":case"consistency":designScene(t);break;case"service":case"build":case"bean":case"request":case"security":case"database":case"relation":case"test":case"container":case"cloud":backendScene(t);break;case"runtime":runtime(t);break;case"hierarchy":hierarchy(t);break;case"class-state":classState(t);break;case"git-stages":gitStages(t);break;case"memory":memory(t);break;case"array":array(t);break;case"containers":collections(t);break;case"hash":hash(t);break;case"lanes":lanes(t);break;case"filesystem":fileSystem(t);break;case"permissions":permissions(t);break;case"git-graph":gitGraph(t);break;case"git-remote":remote(t);break;default:regular(t);}}
 const reduced=window.matchMedia("(prefers-reduced-motion: reduce)").matches,start=performance.now();function tick(now){if(!cvs.isConnected)return;const t=reduced?1:Math.min(1,(now-start)/680);draw(1-Math.pow(1-t,3));if(t<1)sceneAnim=requestAnimationFrame(tick);}sceneAnim=requestAnimationFrame(tick);
}
