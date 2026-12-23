"use strict";

const sharedCareerLessons=[
 "methods","sql-select","net-http","test-junit","prod-redis-keys","prod-cache-aside",
 "dsa-arrays-hash","sd-requirements","prod-sdlc"
];
const companyBands=[["foundation","Core"],["priority","Priority"],["extension","Extended"]];
const companyMockKinds={dsa:"Coding challenge",hld:"System design case",ownership:"Behavioural practice"};
const companyLessonCache=new WeakMap();

function companyLessonIds(company){
 const existing=companyLessonCache.get(company);
 if(existing)return existing;
 const ids=new Set();
 function visit(id){
  if(ids.has(id))return;
  for(const prior of learningPrerequisites[id]??[])visit(prior);
  ids.add(id);
 }
 [...sharedCareerLessons,...company.priority,...company.tracks.flatMap(id=>atlTrack(id).lessons)].forEach(visit);
 const ordered=[...ids];
 companyLessonCache.set(company,ordered);
 return ordered;
}

function careerCompaniesFor(id){
 return projectCompanies.filter(company=>companyLessonIds(company).includes(id));
}

function companyLessonBand(company,id){
 if(company.priority.includes(id))return "priority";
 if(sharedCareerLessons.includes(id))return "foundation";
 return "extension";
}

function companyReadiness(company,data,now=Date.now()){
 const focus=[...new Set([...company.priority,...sharedCareerLessons])];
 const status=new Map(focus.map(id=>[id,learningStatus(data,id,now)]));
 const fraction=(items,test)=>items.length?items.filter(test).length/items.length:0;
 const practice=Object.keys(companyMockKinds);
 const attempts=(data.atlassian2029?.attempts??[]).filter(attempt=>
   attempt.company===company.id&&Object.hasOwn(companyMockKinds,attempt.round)&&
   attempt.mode==="AI-free"&&atlValidMockScore(attempt.score)&&
   attempt.submittedAt<=now&&now-attempt.submittedAt<=30*LEARNING_DAY);
 const mock=Object.fromEntries(practice.map(round=>{
  const latest=attempts.filter(attempt=>attempt.round===round)
   .reduce((newest,attempt)=>!newest||attempt.submittedAt>=newest.submittedAt?attempt:newest,null);
  return [round,(latest?.score??0)/4];
 }));
 const caseComplete=Boolean(data.atlassian2029?.companyCases?.[company.id]);
 const codingIds=focus.filter(id=>partOf(id).number===12);
 const drillKeys=codingIds.flatMap(id=>(dsaDrills[id]??[]).map((_,index)=>id+"-"+(index+1)));
 const designIds=focus.filter(id=>partOf(id).number===11);
 const dimensions=[
  ["Technical knowledge",20,fraction(focus,id=>status.get(id).understood),"Explanation and both concept checks on priority and core topics."],
  ["Active recall and mastery",20,focus.reduce((sum,id)=>{
    const item=status.get(id);
    return sum+(item.retained&&!item.stale?item.score/8:0);
  },0)/focus.length,"Current delayed recall and evidence against the eight mastery criteria."],
  ["Coding ability",15,(fraction(drillKeys,id=>data.dsaSolved?.[id])+mock.dsa)/2,"Linked drills marked solved and the latest scored coding mock."],
  ["System design",15,(fraction(designIds,id=>status.get(id).implemented)+mock.hld)/2,"Design exercises with implementation evidence and the latest scored design mock."],
  ["Practical implementation",15,focus.reduce((sum,id)=>{
    const item=status.get(id);
    return sum+(Number(item.implemented)+Number(item.debugged))/2;
  },0)/focus.length,"Implementation and debugging evidence from lessons and linked project tests."],
  ["Company preparation",10,(Object.values(mock).filter(score=>score>=.75).length+Number(caseComplete))/(practice.length+1),
   "Company rounds meeting three of four rubric criteria and the recorded project acceptance test."],
  ["Communication and behaviour",5,mock.ownership,"The latest scoped behavioural mock and its communication rubric."]
 ];
 const score=Math.round(dimensions.reduce((sum,[,weight,value])=>sum+weight*value,0));
 return {dimensions,score,mock,caseComplete};
}

function companyRoadmap(company,data,now=Date.now()){
 const ids=companyLessonIds(company);
 const progress=new Map(ids.map(id=>[id,learningStatus(data,id,now)]));
 const finished=ids.filter(id=>progress.get(id).completed).length;
 const due=learningReviewQueue(data,now).filter(({id})=>progress.has(id));
 const priority=[...new Set([...company.priority,...sharedCareerLessons])];
 const resume=[...ids].filter(id=>progress.get(id).opened&&!progress.get(id).completed)
  .sort((a,b)=>(progress.get(b).lastStudied??0)-(progress.get(a).lastStudied??0))[0];
 const next=learningNext(data,priority,now);
 const readiness=companyReadiness(company,data,now);
 const remaining=(ids.length-finished)*35+due.length*5+Object.values(readiness.mock).filter(score=>score<.75).length*30+
  (readiness.caseComplete?0:60);
 return {ids,progress,finished,due,resume,next,readiness,remaining};
}

function project2029Path(hash){
 const [root,section,...rest]=hash.replace(/^#/,"").split("/");
 if(root!=="project-atlassian-2029"&&root!=="project-2029")return null;
 if(root==="project-atlassian-2029"&&!section)return "#project-2029/dashboard";
 if(section==="companies")return rest[0]?"#project-2029/company/"+rest.join("/"):"#project-2029";
 return "#"+["project-2029",...[section,...rest].filter(Boolean)].join("/");
}
