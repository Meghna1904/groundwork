"use strict";

function compileProjectCourse(source, spec) {
  const byKey = new Map();
  const files = new Map(source.files.map(file=>[file.path,file]));
  for (const [id,path,needle,title,beginner,technical,tradeoff,verification] of spec.topics) {
    const file = files.get(path);
    const index = file?.lines.findIndex(line=>line.includes(needle));
    if (index===undefined || index<0) throw new Error(`Missing source anchor for ${spec.id}: ${path}: ${needle}`);
    file.lesson ||= spec.lessons[0][0];
    file.ranges.push([index+1,index+1,title,technical,tradeoff]);
    byKey.set(id,{id,title,beginner,technical,tradeoff,verification,ref:[file.id,index+1],example:file.lines[index].trim()});
  }
  for (const file of source.files) {
    file.lesson ||= spec.lessons[0][0];
    file.ranges = [...new Map(file.ranges.map(row=>[row[0],row])).values()].sort((a,b)=>a[0]-b[0]);
    for (const [i,range] of file.ranges.entries()) {
      const next=file.ranges[i+1]?.[0] || file.lines.length+1;
      const boundary=file.redacted.find(line=>line>range[0]) ?? next;
      range[1]=Math.min(next-1,boundary-1,range[0]+8);
    }
    file.coverageComplete=file.ranges.length>0 && file.lines.every((line,index)=>
      !line.trim() || /^\s*(?:import |package |[}\]]\s*$)/.test(line) || file.redacted.includes(index+1)
      || file.ranges.some(([from,to])=>index+1>=from && index+1<=to));
  }
  const ref = id => byKey.get(id).ref;
  const lessons=spec.lessons.map(([id,title,topicIds,foundation,needs,analogy])=>{
    const topics=topicIds.map(key=>byKey.get(key));
    for(const [path] of topics.map(topic=>topic.ref)) files.get(path).lesson=id;
    return {
      id,title,foundation,needs,
      beginner:analogy+' '+topics.map(topic=>topic.beginner).join(' '),
      intermediate:topics.map(topic=>topic.technical).join(' '),
      advanced:topics.map(topic=>topic.tradeoff).join(' '),
      example:topics.map(topic=>topic.example).join('\n'),
      pitfall:topics.map(topic=>topic.verification).join(' '),
      refs:topics.map(topic=>topic.ref),
      recall:[`Can you explain ${title.toLowerCase()} using the pinned code?`,topics.map(topic=>topic.technical).join(' ')]
    };
  });
  const categories=['Basic project explanation','Programming fundamentals','Framework knowledge','Code-specific questions','Architecture',
    'Design decisions','Database and state','Privacy and trust boundaries','Testing','Performance','Debugging','Scalability','Scenario-based questions','Difficult follow-ups'];
  const interview=[...byKey.values()].flatMap((item,index)=>{
    const questions=[
      [`What does ${item.title.toLowerCase()} accomplish in ${spec.title}?`,item.beginner,item.technical,'Explain a different feature without connecting it to this source.'],
      [`Walk through ${item.title.toLowerCase()} from its source entry point.`,item.beginner,item.technical,'Treat the UI label as proof that some other layer executed.'],
      [`What engineering trade-off matters for ${item.title.toLowerCase()}?`,item.beginner,item.tradeoff,'Assume the current implementation has no boundary or trade-off.'],
      [`How would you verify ${item.title.toLowerCase()} with a controlled test?`,item.beginner,item.verification,'Use an uncontrolled live input and infer correctness from one result.'],
      [`What would you explain first while debugging ${item.title.toLowerCase()}?`,item.beginner,item.technical+' '+item.verification,'Skip the pinned handler and start changing unrelated code.'],
      [`What must a redesign of ${item.title.toLowerCase()} preserve?`,item.beginner,item.technical+' '+item.tradeoff,'Change the behavior without defining a regression case.']
    ];
    return questions.map(([prompt,beginner,technical,misconception],angle)=>({
      id:`${item.id}-${angle+1}`,category:categories[(index*6+angle)%categories.length],
      prompt,beginner,technical,misconception,ref:item.ref,
      followups:[1,2,3].map(offset=>questions[(angle+offset)%questions.length][0])
    }));
  });
  const steps = rows=>rows.map(([from,to,title,sample,description,key])=>[from,to,title,sample,description,ref(key)]);
  const flows=spec.flows.map(([id,title,rows])=>({id,title,steps:steps(rows)}));
  const actors=Object.fromEntries(spec.actors.map(([id,label,key])=>[id,[label,ref(key)]]));
  const challenges=spec.challenges.map(([id,title,prompt,options,answer,key])=>[id,title,prompt,options,answer,byKey.get(key).technical,ref(key)]);
  const rebuild=spec.rebuild.map(([id,title,task,prerequisites,hints,tests,key])=>[id,title,task,prerequisites,hints,tests,byKey.get(key).tradeoff,ref(key)]);
  const decisions=spec.decisions.map(([title,key])=>[title,byKey.get(key).technical,byKey.get(key).tradeoff,ref(key)]);
  const screen=spec.screen;
  const website=screen ? {
    ...screen.assets, shortcuts:screen.shortcuts,
    scenes:screen.scenes.map(([id,title,http,frame,flow,done])=>({id,title,http,frames:[frame],done,steps:flows.find(item=>item.id===flow).steps})),
    hotspots(id){
      return Object.entries(screen.assets.frames[id].boxes).flatMap(([key,box])=>{
        const control=screen.actions[id]?.[key] || screen.actions['*']?.[key];
        return control ? [{key,label:control[0],target:control[1],box}] : [];
      });
    }
  } : null;
  return {
    ...spec,website,source,lessons,interview,flows,actors,rebuild,challenges,decisions,
    defaultFile:ref(spec.defaultTopic)[0],
    routes:spec.routes.map(([method,path,input,status,key])=>[method,path,input,status,ref(key)]),
    schema:{...spec.schema,rows:spec.schema.rows.map(([field,type,rule,key])=>[field,type,rule,ref(key)])}
  };
}

function fixtureCourseSimulator(spec) {
  const operations=spec.operations.map(({id,title})=>({id,title}));
  return {
    operations,
    initial:()=>({route:operations[0].id}),
    fresh:()=>({history:[]}),
    fields:input=>spec.operations.find(item=>item.id===input.route).fields || [],
    describe(state,input){return spec.operations.find(item=>item.id===input.route).request;},
    request(state,input){
      const operation=spec.operations.find(item=>item.id===input.route);
      const reply=operation.run(input,state);
      return {...reply,state:{history:[...state.history,[operation.title,reply.statusLabel || reply.status]]},headers:reply.headers || {}};
    },
    fixtures(state){
      return {summary:spec.summary,tables:[['Session history',['Operation','Outcome'],state.history]]};
    },
    controls:[['reset','Reset examples',()=>({history:[]})]]
  };
}
