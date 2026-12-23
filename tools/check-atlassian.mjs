import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import vm from "node:vm";

const dir = new URL("../dist/", import.meta.url);
const read = name => readFileSync(new URL(name, dir), "utf8");
const context = vm.createContext({});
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
assert.equal(run("atlCompanies.length"), 9);
assert.equal(run("atlRoundOrder.length"), 10);
assert.ok(run("atlRoundOrder.every(key => byId[atlMockRounds[key].lesson] && atlMockRounds[key].rubric.length === 4)"));
assert.ok(run("atlCompanies.every(([id]) => atlCompanyRounds[id].every(key => atlRoundOrder.includes(key)))"));
assert.equal(run("new Set(atlTracks.map(t => t.id)).size"), 18);
assert.ok(run("atlIds.every(id => byId[id])"));
assert.ok(run("atlPhases.every(phase => phase[4].every(id => atlTrack(id)) && phase[5].every(id => byId[id]))"));
assert.ok(run("atlCompanies.every(company => company[7].every(id => atlTrack(id)))"));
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
acyclic(new Set(run("atlTracks.map(track => track.id)")), run("Object.fromEntries(atlTracks.map(t => [t.id, t.prerequisites]))"));
assert.equal(run("atlCalendarPhase(new Date(2028, 11, 1))"), 7);
assert.equal(run("atlNext(0, 100).id"), "runtime");
assert.equal(run("atlNext(4, 100).id"), "api-dto");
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
assert.equal(run("atlScore(['runtime']).points"), 10);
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
console.log("PASS: Atlassian curriculum references and acyclic dependencies, adaptive recall, evidence scoring, DSA progress, lesson gates and duplicate-delivery simulation.");
