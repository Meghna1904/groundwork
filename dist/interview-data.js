// Editorial study priorities, not empirically measured hiring frequencies.
const interviewCategories=[
 {id:"highest",label:"Highest asked",description:"Highest preparation priority: foundational prompts you should answer instantly."},
 {id:"common",label:"Common",description:"Recurring interview-prep topics and practical fundamentals."},
 {id:"medium",label:"Medium asked",description:"Deeper follow-ups, details and comparisons once fundamentals are strong."},
 {id:"underrated",label:"Underrated",description:"Often overlooked correctness, debugging and engineering judgment."},
 {id:"unique",label:"Unique & scenario",description:"Unfamiliar case studies that test reasoning rather than memorization."},
 {id:"new",label:"New knowledge",description:"Modern features or additional concepts beyond the course's introductory scope. Not necessarily newly released."}
];
const interviewQuestions=[];
function iqAdd(part,category,rows){
 rows.forEach(([lesson,question,answer,followup,followAnswer,ref],i)=>{
  interviewQuestions.push({id:"iq-"+part+"-"+category+"-"+(i+1),part,category,lesson,question,answer,followup,followAnswer,ref:ref||byId[lesson].ref});
 });
}
