// Additional independently authored interview prompts. Preserve all existing question IDs.
function iqExpand(part,category,source){
 const lines=source.trim().split("\n").filter(Boolean);
 if(lines.length!==20)throw new Error("Expected 20 new questions for "+part+"/"+category+", got "+lines.length);
 const offset=interviewQuestions.filter(q=>q.part===part&&q.category===category).length;
 lines.forEach((line,i)=>{
 const fields=line.split("¦");
 if(![3,5,6].includes(fields.length))throw new Error("Invalid question field count: "+line);
 const [lesson,question,answer,followup="",followAnswer="",ref=""]=fields;
 if(!byId[lesson]||!question||!answer)throw new Error("Invalid interview item: "+line);
 interviewQuestions.push({id:"iq-"+part+"-"+category+"-"+(offset+i+1),part,category,lesson,question,answer,followup,followAnswer,ref:ref||byId[lesson].ref});
 });
}
