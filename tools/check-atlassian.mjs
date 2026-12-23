import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import vm from "node:vm";

const dir = new URL("../dist/", import.meta.url);
const read = name => readFileSync(new URL(name, dir), "utf8");
const context = vm.createContext({structuredClone});
const run = expression => vm.runInContext(expression, context);
const excluded = new Set(["theme.js", "app.js", "offline.js"]);
for (const [, file] of read("index.html").matchAll(/<script src="([^"]+)"/g)) {
  if (!excluded.has(file)) vm.runInContext(read(file), context, {filename: file});
}
run(`const state = {quiz:{}, masteryV2:{}, reviews:{}, dsaSolved:{}, checks:{}, masteryFollowups:{}, masteryReady:{}, masteryRetention:{}};
     const mastered = id => masteryFlags(id).every(Boolean);
     const save = () => {};`);

assert.equal(run("atlTracks.length"), 18);
assert.equal(run("atlPhases.length"), 8);
assert.equal(run("projectCompanies.length"), 9);
assert.equal(run("atlRoundOrder.length"), 10);
assert.ok(run("atlRoundOrder.every(key => byId[atlMockRounds[key].lesson] && atlMockRounds[key].rubric.length === 4)"));
assert.ok(run("projectCompanies.every(company=>company.rounds.every(key=>atlRoundOrder.includes(key)))"));
assert.equal(run("new Set(atlTracks.map(t => t.id)).size"), 18);
assert.ok(run("atlIds.every(id => byId[id])"));
assert.ok(run("atlPhases.every(phase => phase[4].every(id => atlTrack(id)) && phase[5].every(id => byId[id]))"));
assert.ok(run("projectCompanies.every(company=>company.tracks.every(id=>atlTrack(id)))"));
assert.ok(run("Object.keys(atlPrerequisites).every(id => byId[id])"));
const acyclic = (nodes, dependencies) => {
  const checked = new Set();
  const visiting = new Set();
  function visit(id) {
    assert.ok(nodes.has(id), "Unknown prerequisite " + id);
    assert.ok(!visiting.has(id), "Cyclic prerequisite " + id);
    if (checked.has(id)) return;
    visiting.add(id);
    for (const prerequisite of dependencies[id] ?? []) visit(prerequisite);
    visiting.delete(id);
    checked.add(id);
  }
  for (const id of nodes) visit(id);
};
acyclic(new Set(run("lessons.map(lesson => lesson.id)")), run("atlPrerequisites"));
acyclic(new Set(run("lessons.map(lesson => lesson.id)")), run("learningPrerequisites"));
acyclic(new Set(run("atlTracks.map(track => track.id)")), run("Object.fromEntries(atlTracks.map(t => [t.id, t.prerequisites]))"));
assert.equal(run("atlCalendarPhase(new Date(2028, 11, 1))"), 7);
assert.equal(run("atlNext(0, 100).id"), "runtime");
assert.equal(run("atlNext(4, 100).id"), "types");
assert.equal(run("atlDsa().available"), 30);
assert.equal(run("atlDsa().solved"), 0);
run(`state.dsaSolved["dsa-arrays-hash-1"] = true; state.dsaSolved.unknown = true;`);
assert.equal(run("atlDsa().solved"), 1);
run(`state.visited = {runtime:true}; state.notes = {runtime:"existing"};
     state.reviews["sql-select"] = {due:80};
     state.reviews.runtime = {due:120};
     atlSave({mode:"busy", evidence:{runtime:{0:"A repeatable test"}}});`);
assert.equal(run("atlNext(4, 100).id"), "sql-select");
assert.equal(run("atlNext(4, 100).review"), true);
assert.equal(run("atlScore(['runtime']).points"), 0);
assert.equal(run("atlScore(['runtime']).foundation"), 0);
assert.equal(run("state.notes.runtime"), "existing");
assert.ok(run("state.visited.runtime"));
const lab = run(`(() => {
  atlLabTransition("commit"); atlLabTransition("crash"); atlLabTransition("commit");
  const plain = atlLabRun.count;
  atlLabTransition("strategy");
  atlLabTransition("commit"); atlLabTransition("crash"); atlLabTransition("commit"); atlLabTransition("ack");
  return [plain, atlLabRun.count, atlLabRun.acknowledged];
})()`);
assert.deepEqual(Array.from(lab), [2, 1, true]);
assert.equal(run("atlElection(5, 2, false, true).elected"), false);
assert.equal(run("atlElection(5, 2, false, false).elected"), true);
assert.equal(run("atlElection(5, 2, true, false).votes"), 1);
const newIds = run("atlPart(16)");
for (const id of newIds) {
  assert.ok(run(`byId["${id}"].frames.length >= 4 && secondQuiz["${id}"] && deepNotes["${id}"].debug`));
  assert.equal(run(`followupSet("${id}").length`), 3);
}
assert.ok(run("Object.values(companyPractice).every(ids=>ids.every(id=>Object.hasOwn(byId,id)))"));
assert.equal(run("learningStatus(state,'runtime').opened"),true);
assert.equal(run("learningStatus(state,'runtime').mastered"),false);
assert.equal(run("learningPlan({current:'runtime'}).next.id"),"runtime");
assert.equal(run("learningMissingPrerequisite('prod-event-reliability',()=>({understood:false}))"),"prod-kafka-log");
const checks=run(`(() => {
 const data={current:"prod-event-reliability",visited:{"prod-event-reliability":true},
  quiz:{"prod-event-reliability":true},reviews:{},lessonEvidence:{"prod-event-reliability":{
   explain:{text:"Trace retry after storage commit.",at:10},implement:{text:"The duplicate delivery test passed.",at:11},
   debug:{text:"The replay reproduced the double count.",at:12}
  }}};
 const id="prod-event-reliability";
 const questions=interviewQuestions.filter(question=>question.lesson===id).slice(0,3).map(question=>question.id);
 data.masteryFollowups={[id]:{ids:questions,passed:questions}};
 data.masteryV2={[id]:{0:true,1:true,2:true,3:true,4:true,6:true}};
 data.masteryReady={[id]:10};
 const nextDay=learningReviewRecord(null,3,LEARNING_DAY+10,10);
 data.reviews[id]=nextDay;
 const first=learningStatus(data,id);
 data.reviews[id]=learningReviewRecord(nextDay,3,7*LEARNING_DAY+10,10);
 data.masteryRetention={[id]:7*LEARNING_DAY+10};
 const later=learningStatus(data,id,7*LEARNING_DAY+10);
 data.atlassian2029={attempts:[{company:"atlassian",round:"hld",mode:"AI-free",score:3,submittedAt:7*LEARNING_DAY+10}]};
 const atlassian=learningPlan(data,"atlassian",id,7*LEARNING_DAY+10);
 const intuit=learningPlan(data,"intuit",id,7*LEARNING_DAY+10);
 return [first.understood,first.implemented,first.mastered,later.mastered,atlassian.blockers.some(item=>item.id===id),
   intuit.blockers.some(item=>item.id===id),atlassian.mockReady,intuit.mockReady,
   learningReviewRecord(data.reviews[id],0,8*LEARNING_DAY,10).retainedAt,
   learningStatus({...data,reviews:{[id]:learningReviewRecord(data.reviews[id],0,8*LEARNING_DAY,10)}},id,8*LEARNING_DAY).mastered];
})()`);
assert.deepEqual(Array.from(checks),[true,true,false,true,false,false,true,false,null,true]);
const merge=run(`mergeProgress({course:{notes:{one:"base"}}},
  {course:{notes:{one:"laptop"}}},{course:{notes:{one:"base",two:"phone"}}})`);
assert.equal(merge.conflicts.length,0);
assert.equal(merge.value.course.notes.one,"laptop");
assert.equal(merge.value.course.notes.two,"phone");
assert.equal(run(`mergeProgress({course:{notes:{one:"base"}}},{course:{notes:{one:"laptop"}}},
  {course:{notes:{one:"phone"}}}).conflicts.length`),1);
assert.ok(run("projectCompanies.every(company=>companyLessonIds(company).length===new Set(companyLessonIds(company)).size&&companyLessonIds(company).every(id=>byId[id]))"));
assert.deepEqual(Array.from(run(`["atlassian","intuit","openai"].map(id=>companyLessonIds(projectCompany(id)).includes("prod-redis-keys"))`)),[true,true,true]);
const progress=run(`(() => {
 const id="prod-redis-keys",now=1000000000;
 const data={lessonCompletion:{[id]:now-LEARNING_DAY},reviews:{},visited:{[id]:true}};
 const before=projectCompanies.map(company=>companyRoadmap(company,data,now));
 data.reviews[id]=learningReviewRecord(null,0,now,now-14*LEARNING_DAY);
 const after=learningStatus(data,id,now);
 return [before.every(item=>item.finished===1),before.every(item=>item.due.length===1),
  learningReviewQueue(data,now+600000).filter(item=>item.id===id).length,
  after.completed,after.needsReview,after.due-now];
})()`);
assert.deepEqual(Array.from(progress),[true,true,1,true,true,600000]);
const ladder=run(`(() => {
 let review=null;
 return Array.from({length:8},()=> (review=learningReviewRecord(review,3,review?.due??1000,null)).interval);
})()`);
assert.deepEqual(Array.from(ladder),[3,7,14,30,60,90,90,90]);
assert.deepEqual(Array.from(run(`(() => {
 const id="runtime",now=LEARNING_DAY;
 const good=learningReviewRecord(null,3,now,null);
 const fail=learningReviewRecord(null,0,now,null);
 const at=(review,time)=>learningReviewEligible({reviews:{[id]:review}},id,time);
 return [at(good,now+1),at(good,good.due),at(fail,now+1),at(fail,fail.due),
  at({...fail,viewedAt:now+1},fail.due),learningReviewRecord(fail,3,fail.due,null).interval];
})()`)),[false,true,false,true,false,1]);
const separation=run(`(() => {
 const now=1000000000;
 const data={atlassian2029:{attempts:[{company:"atlassian",round:"dsa",mode:"AI-free",score:4,submittedAt:now}]}};
 const a=companyReadiness(projectCompany("atlassian"),data,now);
 const i=companyReadiness(projectCompany("intuit"),data,now);
 const expired=companyReadiness(projectCompany("atlassian"),data,now+31*LEARNING_DAY);
 return [a.mock.dsa,i.mock.dsa,expired.mock.dsa,a.dimensions.reduce((sum,[,weight])=>sum+weight,0),a.score>i.score];
})()`);
assert.deepEqual(Array.from(separation),[1,0,0,100,true]);
assert.deepEqual(Array.from(run(`(() => {
 const data={atlassian2029:{companyCases:{atlassian:{text:"A replay leaves exactly one record.",at:1}}}};
 return ["atlassian","intuit"].map(id=>companyReadiness(projectCompany(id),data).caseComplete);
})()`)),[true,false]);
assert.notEqual(run(`atlRound("dsa","atlassian").prompt`),run(`atlRound("dsa","intuit").prompt`));
assert.notEqual(run(`atlRound("ownership","atlassian").prompt`),run(`atlRound("ownership","intuit").prompt`));
assert.equal(run(`project2029Path("#project-atlassian-2029/companies/intuit")`),"#project-2029/company/intuit");
assert.equal(run(`project2029Path(project2029Path("#project-atlassian-2029/interviews/hld/openai"))`),"#project-2029/interviews/hld/openai");
assert.equal(run(`companyLessonIds({id:"fixture",priority:["prod-redis-keys"],tracks:["backend"]}).includes("prod-redis-keys")`),true);
assert.equal(run(`(() => {
 const old={quiz:{runtime:true},notes:{runtime:"Legacy"}};
 const before=JSON.stringify(old);
 return lessonCompleted(old,"runtime")&&lessonCompleted(old,"runtime")&&JSON.stringify(old)===before&&!learningStatus(old,"runtime").mastered;
})()`),true);
console.log("PASS: Project 2029 paths, stable shared progress, recall scheduling, company readiness isolation, compatibility and existing Atlassian content.");
