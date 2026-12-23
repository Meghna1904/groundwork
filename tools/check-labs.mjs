import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';

const files = [
  'snip-source.js','snip-code.js','snip-lessons.js','snip-interview.js','snip-practice.js',
  'snip-screen-assets.js','snip-website.js','project-course.js','mood-source.js','stego-source.js',
  'project-screens.js','mood-course.js','stego-course.js','labs-model.js'
];
const context = vm.createContext({structuredClone});
for (const file of files) {
  vm.runInContext(fs.readFileSync(new URL('../dist/labs/'+file,import.meta.url),'utf8'),context,{filename:file});
}
const {project, model} = vm.runInContext('({project:labsProjects[0], model:labsModel})',context);
const {source, lessons, interview, flows, rebuild, challenges, decisions, actors, simulate, website} = project;
const unique = items => assert.equal(new Set(items).size,items.length);
const lessonsById = new Set(lessons.map(item=>item.id));
const byFile = new Map(source.files.map(file=>[file.id,file]));
function checkRef([file,line]) {
  assert.ok(byFile.has(file),file);
  assert.ok(Number.isInteger(line) && line>=1 && line<=byFile.get(file).lines.length,`${file}:${line}`);
}

assert.match(source.commit,/^[a-f0-9]{40}$/);
assert.equal(source.files.length,27);
assert.equal(source.excluded.length,39);
unique(source.files.map(file=>file.id));
assert.ok(source.excluded.every(name=>name==='spring_log.txt' || name.startsWith('target/')));
for (const file of source.files) {
  assert.ok(lessonsById.has(file.lesson),file.path);
  assert.ok(file.ranges.length,file.path);
  assert.ok(!file.path.startsWith('target/'));
  let end = 0;
  for (const [from,to,title,description,tradeoff] of file.ranges) {
    assert.ok(from>end && to>=from && to<=file.lines.length,file.path);
    assert.ok(title && description && tradeoff,file.path);
    end = to;
  }
  for (const [index,line] of file.lines.entries()) {
    if (!line.trim() || /^\s*(?:package\s|import\s|}\s*$)/.test(line)) continue;
    assert.ok(file.ranges.some(([from,to])=>index+1>=from && index+1<=to),`${file.path}:${index+1}`);
  }
  for (const number of file.redacted) checkRef([file.id,number]);
  assert.doesNotMatch(file.lines.join('\n'),/-----BEGIN [A-Z ]+PRIVATE KEY-----|(?:ghp_|gho_|AKIA)[a-z0-9]{16,}|postgres(?:ql)?:\/\/[^/\s]+:[^/\s]+@/i,file.path);
}
for (const line of [8,9,27]) {
  assert.match(byFile.get('config').lines[line-1],/\$\{[A-Z_]+:?\}$/);
}
for (const line of [11,12,15,25,26,39]) {
  assert.match(byFile.get('compose').lines[line-1],/\$\{SNIP_(?:DB_USER|DB_PASSWORD|REDIS_PASSWORD)\}$/);
}

const seenLessons = new Set();
const coreFiles = fs.readdirSync(new URL('../dist/',import.meta.url)).filter(name=>!['app.js','mastery.js'].includes(name) && name.endsWith('.js'));
const courseText = coreFiles.map(name=>fs.readFileSync(new URL('../dist/'+name,import.meta.url),'utf8')).join('\n');
for (const item of lessons) {
  assert.ok(item.needs.every(id=>seenLessons.has(id)),item.id);
  for (const id of item.foundation) assert.ok(courseText.includes('"'+id+'"'),id);
  seenLessons.add(item.id);
  item.refs.forEach(checkRef);
}
for (const item of flows) {
  assert.ok(item.steps.length>=3,item.id);
  item.steps.forEach(([from,to,,, ,ref])=>{ assert.ok(actors[from] && actors[to]); checkRef(ref); });
}
for (const [id, detail] of Object.entries(project.blockContext)) {
  const [file,line] = id.split('.');
  checkRef([file,Number(line)]);
  assert.ok(byFile.get(file).ranges.some(([from])=>from===Number(line)),id);
  assert.equal(detail.length,6);
}
Object.values(actors).forEach(([,ref])=>checkRef(ref));
assert.equal(website.commit,source.commit);
const media = JSON.parse(fs.readFileSync(new URL('../dist/labs/snip-offline-media.json',import.meta.url),'utf8'));
assert.equal(media.length,12);
unique(media);
unique(website.scenes.map(scene=>scene.id));
for (const [id,frame] of Object.entries(website.frames)) {
  assert.ok(media.includes(frame.asset),frame.asset);
  const png = fs.readFileSync(new URL('../dist/'+frame.asset,import.meta.url));
  assert.equal(png.readUInt32BE(16),frame.width,id);
  assert.equal(png.readUInt32BE(20),frame.height,id);
  for (const item of website.hotspots(id)) {
    const [x,y,width,height] = item.box;
    assert.ok(x>=0 && y>=0 && width>0 && height>0 && x+width<=frame.width && y+height<=frame.height,id+' '+item.key);
    assert.ok(website.scenes.some(scene=>scene.id===item.target),item.target);
  }
}
for (const scene of website.scenes) {
  assert.ok(scene.steps.length && scene.frames.every(id=>website.frames[id]),scene.id);
  if (scene.done) assert.ok(website.frames[scene.done],scene.id);
  for (const [from,to,,,,ref] of scene.steps) {
    assert.ok(actors[from] && actors[to],scene.id);
    checkRef(ref);
  }
}
rebuild.forEach(item=>checkRef(item.at(-1)));
decisions.forEach(item=>checkRef(item.at(-1)));
challenges.forEach(item=>checkRef(item.at(-1)));
assert.ok(interview.length>=150);
assert.equal(new Set(interview.map(item=>item.category)).size,14);
unique(interview.map(item=>item.prompt));
unique(interview.map(item=>item.id));
for (const item of interview) {
  assert.ok(item.beginner && item.technical && item.misconception);
  assert.equal(new Set(item.followups).size,3);
  checkRef(item.ref);
}

let record = model.emptyTopic();
const now = Date.UTC(2026,0,1);
assert.equal(model.toggleCheck(record,7,now),record);
for (let index=0;index<7;index++) record=model.toggleCheck(record,index,now);
assert.equal(record.readyAt,now);
assert.equal(model.toggleCheck(record,7,now+7*model.day-1),record);
record=model.toggleCheck(record,7,now+7*model.day);
assert.ok(record.flags.every(Boolean));
let data=model.blank();
data.topics.startup=record;
data.read['service.36']=true;
assert.equal(model.progress(project,data,now).mastered,1);
assert.equal(model.progress(project,data,now).read,1);
assert.equal(model.normalize(JSON.parse(JSON.stringify(data)),project,true).topics.startup.readyAt,now);
data.topics.startup=model.toggleCheck(record,0,now+7*model.day);
assert.equal(data.topics.startup.flags[7],false);
assert.equal(data.topics.startup.readyAt,0);
assert.throws(()=>model.normalize({...data,read:{'fake.1':true}},project,true));
unique(model.topicList(project).map(item=>item.id));

const base={route:'create',url:'https://example.org/docs',alias:'',code:'docs',expiry:'',forceMiss:false,redisDown:false};
const call=(state,changes)=>simulate.request(state,{...base,...changes});
const created=call(simulate.fresh(),{});
assert.equal(created.status,201);
assert.equal(created.body.shortUrl,'http://localhost:8080/ba');
assert.equal(created.state.rows[1].id,62);
const hit=call(created.state,{route:'redirect',code:'ba'});
assert.equal(hit.status,302);
assert.equal(hit.headers.Location,'https://example.org/docs');
assert.equal(hit.state.rows[1].clickCount,1);
const miss=call(hit.state,{route:'redirect',code:'ba',forceMiss:true});
assert.equal(miss.state.rows[1].clickCount,2);
assert.equal(call(miss.state,{route:'analytics',code:'ba',redisDown:true}).body.clickCount,2);
const timed=call(simulate.fresh(),{alias:'Life',expiry:'10'});
assert.equal(timed.status,201);
const after=simulate.advance(timed.state,11);
assert.equal(call(after,{route:'redirect',code:'Life'}).status,404);
assert.equal(call(after,{route:'analytics',code:'Life'}).status,200);
assert.equal(call(after,{alias:'Life'}).status,409);
assert.equal(call(after,{url:'wrong'}).status,400);
assert.equal(call({...after,tokens:0},{}).status,429);
assert.equal(call(after,{route:'redirect',redisDown:true}).status,500);
assert.equal(call(after,{redisDown:true}).state.rows.length,after.rows.length);
const encoding = simulate.exercises.find(item=>item.id==='base62').calculate(62);
assert.equal(encoding.summary,'Code ba');
assert.equal(encoding.rows.length,2);
assert.equal(model.interviewEvidence(interview[0],'A GET with 302 and Location').matches.includes('302'),true);
console.log(`PASS: Snip snapshot, ${interview.length} interview questions, source coverage, project progress, and request simulation.`);

const mediaList=JSON.parse(fs.readFileSync(new URL('../dist/labs/project-offline-media.json',import.meta.url),'utf8'));
const additional=vm.runInContext('labsProjects.slice(1)',context);
assert.equal(additional.length,2);
for (const course of additional) {
  assert.ok(course.interview.length>=150,course.title);
  unique(course.interview.map(item=>item.id));
  unique(course.source.files.map(file=>file.path));
  const paths=new Map(course.source.files.map(file=>[file.id,file]));
  const links=course.flows.flatMap(flow=>flow.steps.map(step=>step[5]))
    .concat(course.interview.map(item=>item.ref),course.routes.map(row=>row[4]));
  for(const [id,line] of links) assert.ok(line>=1 && line<=paths.get(id)?.lines.length,id);
  assert.equal(course.website.commit,course.source.commit);
  for(const [id,frame] of Object.entries(course.website.frames)) {
    assert.ok(mediaList.includes(frame.asset),frame.asset);
    const png=fs.readFileSync(new URL('../dist/'+frame.asset,import.meta.url));
    assert.equal(png.readUInt32BE(16),frame.width,id);
    assert.equal(png.readUInt32BE(20),frame.height,id);
    for(const {target,box:[x,y,w,h]} of course.website.hotspots(id)){
      assert.ok(x>=0 && y>=0 && w>0 && h>0 && x+w<=frame.width && y+h<=frame.height,id);
      assert.ok(course.website.scenes.some(scene=>scene.id===target),target);
    }
  }
  for(const scene of course.website.scenes) {
    assert.ok(scene.steps.length && scene.frames.every(key=>course.website.frames[key]),scene.id);
    if(scene.done) assert.ok(course.website.frames[scene.done],scene.id);
  }
  assert.equal(model.progress(course,model.blank()).mastered,0);
  assert.equal(model.progress(course,model.blank()).files,0);
  console.log(`PASS: ${course.title}, ${course.interview.length} source-linked questions, distinct progress, and screenshot frames.`);
}
