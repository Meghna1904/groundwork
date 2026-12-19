function iqBackend(part,category,data){
 const lines=data.trim().split("\n").filter(Boolean);
 if(lines.length!==25)throw new Error("Expected 25 items: "+part+"/"+category+" got "+lines.length);
 const offset=interviewQuestions.filter(q=>q.part===part&&q.category===category).length;
 lines.forEach((line,i)=>{
  const fields=line.split("¦");if(![3,5,6].includes(fields.length))throw new Error("Malformed question: "+line);
  const [lesson,question,answer,followup="",followAnswer="",ref=""]=fields;
  if(!byId[lesson]||partOf(lesson).number!==part||!question||!answer)throw new Error("Question invalid: "+line);
  interviewQuestions.push({id:"iq-"+part+"-"+category+"-"+(offset+i+1),part,category,lesson,question,answer,followup,followAnswer,ref:ref||byId[lesson].ref});
 });
}
// Each lesson has 15 individually authored questions. Alternating 3/2 counts
// across six categories gives exactly 25 questions/category for each ten-lesson part.
function iqLessonBank(part, data){
 const groups=data.trim().split(/\n@/), buckets=Object.fromEntries(interviewCategories.map(c=>[c.id,[]]));
 groups.forEach((group,g)=>{
  const [id,...rows]=group.replace(/^@/,"").trim().split("\n");
  if(rows.length!==15)throw Error("Expected 15 prompts in "+id+", got "+rows.length);
  let cursor=0;
  interviewCategories.forEach((category,i)=>{
   const count=(g+i)%2===0?3:2;
   for(let j=0;j<count;j++)buckets[category.id].push(id+"¦"+rows[cursor++]);
  });
 });
 for(const [category,rows] of Object.entries(buckets))iqBackend(part,category,rows.join("\n"));
}
