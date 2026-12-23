"use strict";

const PROGRESS_PROFILE="groundwork-sync-profile-v1";
const PROGRESS_FIELDS=["current","checks","quiz","quizAnswers","notes","reviews","visited","interviews","interviewActivity","interviewSaved","visualSeen","teachDepth","dsaSolved","masteryV2","masteryReady","masteryFollowups","masteryRetention","projectDone","projectNotes","savedLessons","recentLessons","lessonActivity","lessonCompletion","lessonEvidence","projectEvidence","learningTarget","atlassian2029","lastByPart","debugNotes"];
const unsafeProgressKeys=new Set(["__proto__","prototype","constructor"]);
const progressRecord=value=>value!==null&&typeof value==="object"&&!Array.isArray(value);

function storedProgress(key){
 try{return JSON.parse(localStorage.getItem(key));}catch{return null;}
}
const initialProgressProfile=storedProgress(PROGRESS_PROFILE);
const activeProgressProfile=typeof initialProgressProfile?.id==="string"?initialProgressProfile:null;

function progressKey(key,profile=activeProgressProfile?.id){
 return profile?key+":account:"+profile:key;
}

function sameProgress(a,b){
 if(a===b)return true;
 if(Array.isArray(a)&&Array.isArray(b))return a.length===b.length&&a.every((value,i)=>sameProgress(value,b[i]));
 if(!progressRecord(a)||!progressRecord(b))return false;
 const keys=Object.keys(a);
 return keys.length===Object.keys(b).length&&keys.every(key=>Object.hasOwn(b,key)&&sameProgress(a[key],b[key]));
}

function mergeProgress(base,local,remote,preference){
 const conflicts=[];
 const atomicDepth={reviews:1,interviewActivity:1,projectEvidence:1,lessonEvidence:2,masteryFollowups:1,topics:1,mock:0,companyMocks:1,companyCases:1};
 function visit(before,here,there,path){
  if(path.at(-1)==="atlassian2029"&&progressRecord(here)&&progressRecord(there)&&
     here.lastCompany&&there.lastCompany&&(here.lastCompanyAt||there.lastCompanyAt)){
   const {lastCompany,lastCompanyAt}=(there.lastCompanyAt??0)>(here.lastCompanyAt??0)?there:here;
   const omit=value=>{
    if(!progressRecord(value))return value;
    const result={...value};
    delete result.lastCompany;
    delete result.lastCompanyAt;
    return result;
   };
   return {...visit(omit(before),omit(here),omit(there),path),lastCompany,...(lastCompanyAt?{lastCompanyAt}:{})};
  }
  if(sameProgress(here,before))return there;
  if(sameProgress(there,before)||sameProgress(here,there))return here;
  if((path.at(-1)==="current"||path.at(-2)==="lastByPart")&&typeof here==="string"&&typeof there==="string"){
   const ours=(local.course??local).lessonActivity?.[here]??0;
   const theirs=(remote.course??remote).lessonActivity?.[there]??0;
   return theirs>ours?there:here;
  }
  if(path.at(-2)==="lessonActivity"&&Number.isFinite(here)&&Number.isFinite(there))return Math.max(here,there);
  if(path.at(-2)==="lessonCompletion"&&Number.isFinite(here)&&Number.isFinite(there))return Math.min(here,there);
  if(path.at(-2)==="reviews"&&progressRecord(here)&&progressRecord(there)){
   const latest=(there.last??0)>(here.last??0)?there:here;
   const attempts=Object.values(Object.fromEntries([...(here.attempts??[]),...(there.attempts??[])]
    .map(entry=>[entry.at+":"+entry.rating,entry]))).sort((a,b)=>a.at-b.at).slice(-20);
   const viewedAt=Math.max(here.viewedAt??0,there.viewedAt??0);
   const studiedAt=Math.max(here.studiedAt??0,there.studiedAt??0);
   const due=studiedAt>(latest.last??0)?Math.max(latest.due??0,studiedAt+86400000):latest.due;
   return {...latest,...(attempts.length?{attempts}:{}),...(viewedAt?{viewedAt}:{}),
    ...(studiedAt?{studiedAt}:{}),...(due!==undefined?{due}:{})};
  }
  if(path.at(-2)==="quizAnswers"&&Array.isArray(here)&&Array.isArray(there)){
   return [Boolean(here[0]||there[0]),Boolean(here[1]||there[1])];
  }
  const atomic=Object.entries(atomicDepth).some(([field,depth])=>{
   const i=path.indexOf(field);
   return i!==-1&&path.length===i+depth+1;
  });
  if(!atomic&&[before,here,there].every(value=>value===undefined||progressRecord(value))&&
     (here!==undefined&&there!==undefined||path.length<=1)){
   const merged={};
   for(const key of new Set([...Object.keys(before??{}),...Object.keys(here??{}),...Object.keys(there??{})])){
    if(unsafeProgressKeys.has(key))continue;
    const result=visit(before?.[key],here?.[key],there?.[key],[...path,key]);
    if(result!==undefined)merged[key]=result;
   }
   return merged;
  }
  if(path.at(-1)==="recentLessons"&&Array.isArray(here)&&Array.isArray(there))return [...new Set([...here,...there])].slice(0,8);
  if(path.includes("atlassian2029")&&["attempts","sessions","radar"].includes(path.at(-1))&&
     [before,here,there].every(value=>value===undefined||Array.isArray(value))){
   const keyed=entries=>Object.fromEntries((entries??[]).map(entry=>
    [entry.id??JSON.stringify([entry.at,entry.minutes,entry.recorded,entry.url]),entry]));
   return Object.values(visit(keyed(before),keyed(here),keyed(there),[...path,"entries"]));
  }
  conflicts.push({path,here,there});
  return preference==="remote"?there:here;
 }
 const merged=visit(base,local,remote,[]);
 const value=progressRecord(merged?.course)?{...merged,course:completeMergedQuizzes(merged.course)}:
  progressRecord(merged)?completeMergedQuizzes(merged):merged;
 return {value,conflicts};
}

function completeMergedQuizzes(course){
 const passed=Object.entries(course.quizAnswers??{}).filter(([,answers])=>answers?.[0]&&answers?.[1]);
 return passed.some(([id])=>!course.quiz?.[id])?{...course,quiz:{...course.quiz,...Object.fromEntries(passed.map(([id])=>[id,true]))}}:course;
}

function archiveProgressDrafts(drafts){
 if(!drafts.length)return;
 const key=progressKey("groundwork-recovered-drafts");
 const previous=storedProgress(key);
 localStorage.setItem(key,JSON.stringify([...(Array.isArray(previous)?previous:[]),...drafts].slice(-20)));
}

function verifyProgressSnapshot(snapshot){
 const course=snapshot.course??{};
 readProgressBackup({format:"groundwork-progress-v1",theme:null,progress:{current:"runtime",...course}});
 for(const project of labsProjects){
  const saved=snapshot.labs?.[project.id];
  if(saved?.source===project.source.commit)labsModel.normalize(saved.data,project,true);
 }
}

function courseState(snapshot,defaults){
 const result=structuredClone(defaults);
 if(progressRecord(snapshot)){
  for(const field of PROGRESS_FIELDS){
   if(!Object.hasOwn(snapshot,field))continue;
   const value=snapshot[field],sample=defaults[field];
   if(Array.isArray(sample)?Array.isArray(value):progressRecord(sample)?progressRecord(value):typeof value===typeof sample)result[field]=value;
  }
 }
 if(!Object.hasOwn(byId,result.current))result.current="runtime";
 return result;
}

function readLocalCourse(defaults){
 return courseState(storedProgress(progressKey(STORE)),defaults);
}

function captureProgress(profile=activeProgressProfile?.id){
 const raw=storedProgress(progressKey(STORE,profile));
 const course=Object.fromEntries(PROGRESS_FIELDS.flatMap(key=>{
  const value=raw?.[key];
  if(value==null||key==="current"&&!raw?.visited?.[value]||
     progressRecord(value)&&!Object.keys(value).length||Array.isArray(value)&&!value.length||value==="")return [];
  return [[key,value]];
 }));
 const labs={};
 for(const project of labsProjects){
  const data=storedProgress(progressKey("groundwork-labs-v1:"+project.id,profile));
  if(progressRecord(data))labs[project.id]={source:project.source.commit,data};
 }
 return {course,labs};
}

function writeProgressSnapshot(snapshot,profile=activeProgressProfile?.id){
 const course=courseState(snapshot.course,emptyCourseState);
 const updates=[[progressKey(STORE,profile),JSON.stringify(course)]];
 for(const project of labsProjects){
  const value=snapshot.labs?.[project.id];
  if(value?.source!==project.source.commit)continue;
  const normalized=labsModel.normalize(value.data,project,true);
  updates.push([progressKey("groundwork-labs-v1:"+project.id,profile),JSON.stringify(normalized)]);
 }
 const applied=[];
 try{
  for(const [key,value] of updates){
   const previous=localStorage.getItem(key);
   localStorage.setItem(key,value);
   applied.push([key,previous]);
  }
 }catch(error){
  for(const [key,previous] of applied.reverse()){
   if(previous===null)localStorage.removeItem(key);
   else localStorage.setItem(key,previous);
  }
  throw error;
 }
}
