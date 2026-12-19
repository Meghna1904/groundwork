// The original Java lessons and storage IDs are retained unchanged.
const parts=[{number:1,title:"Core Java & OOP",short:"Java & OOP",tag:"JAVA 17",label:"Java 17 · example",desc:"Build a mental model of Java, objects, collections, JVM runtime and concurrency.",refLabel:"Java documentation",footer:"Teaching snippet. Class and method snippets may require a main method or imports. The visual trace is a curated simulation, not a Java runtime.",groups:units.map(u=>({...u})),ids:lessons.map(l=>l.id)}];
const P=(title,note,line,...items)=>F(title,note,items.map((it,i)=>B(it[0],it[1],i===items.length-1?"gold":it[2]||"")),items.length-1,line);
const T=(id,title,question,summary,sections,code,frames,q1,q2,recall,exercise,pitfall,ref)=>({lesson:L(id,title,question,summary,sections,code,frames,q1,recall,exercise,pitfall,ref),q2});
function addPart(meta,groups){
 const p={...meta,groups:[],ids:[]};
 for(const g of groups){
  const ids=g.topics.map(t=>t.lesson.id);const u={title:g.title,desc:g.desc,ids};
  p.groups.push(u);units.push(u);
  for(const {lesson,q2} of g.topics){if(byId[lesson.id])throw new Error("Duplicate lesson "+lesson.id);lessons.push(lesson);byId[lesson.id]=lesson;secondQuiz[lesson.id]=q2;p.ids.push(lesson.id);}
 }
 parts.push(p);
}
const Q=(question,options,correct,explanation)=>[question,options,correct,explanation];
const table=(...rows)=>"TABLE\n"+rows.join("\n");
const partOf=id=>parts.find(p=>p.ids.includes(id))||parts[0];
