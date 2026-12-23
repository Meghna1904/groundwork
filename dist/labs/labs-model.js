"use strict";

const labsModel = (() => {
  const day = 86400000;
  const reviewDelays = [600000, day, day * 3, day * 7];
  const criteria = [
    'Explain it to a complete beginner',
    'Explain it in technical terms',
    'Write the code independently',
    'Predict outputs and edge cases',
    'Debug a broken implementation',
    'Answer three interview follow-ups',
    'Explain trade-offs and alternatives',
    'Recall it after seven days'
  ];
  const blank = () => ({version:1, topics:{}, read:{}, reviews:{}, answers:{}, saved:{}, rebuild:{}, challenges:{}});
  const object = value => value && typeof value === 'object' && !Array.isArray(value);
  const time = value => Number.isSafeInteger(value) && value >= 0 && value <= 8640000000000000;
  const slots = {
    topics: value => object(value) && isChecks(value.flags) && time(value.readyAt) &&
      (!value.flags[7] || (value.flags.slice(0,7).every(Boolean) && value.readyAt > 0)) &&
      (value.flags.slice(0,7).every(Boolean) === (value.readyAt > 0)) &&
      typeof value.note === 'string' && value.note.length <= 20000 && typeof value.saved === 'boolean',
    read: value => value === true,
    reviews: value => object(value) && time(value.due) && time(value.last) && [0,1,2,3].includes(value.rating),
    answers: value => typeof value === 'string' && value.length <= 12000,
    saved: value => value === true,
    rebuild: value => value === true,
    challenges: value => value === true
  };
  function isChecks(value) {
    return Array.isArray(value) && value.length === criteria.length && value.every(flag => typeof flag === 'boolean');
  }
  function topicList(project) {
    return [
      ...project.lessons.map(item => ({id:item.id, title:item.title, link:['lesson',item.id]})),
      ...project.flows.map(item => ({id:'flow-'+item.id, title:item.title, link:['flows',item.id]})),
      ...project.source.files.flatMap(file => file.ranges.map(([from,,title]) =>
        ({id:rangeId(file.id,from), title:`${file.path.split('/').at(-1)} · ${title}`, link:['source',file.id,from]})))
    ];
  }
  function rangeId(id, from) { return `${id}.${from}`; }
  function keys(project) {
    return {
      topics: new Set(topicList(project).map(item => item.id)),
      read: new Set(project.source.files.flatMap(file => file.ranges.map(([from]) => rangeId(file.id,from)))),
      reviews: new Set(project.lessons.map(item => item.id)),
      answers: new Set(project.interview.map(item => item.id)),
      saved: new Set(project.interview.map(item => item.id)),
      rebuild: new Set(project.rebuild.map(([id]) => id)),
      challenges: new Set(project.challenges.map(([id]) => id))
    };
  }
  function normalize(value, project, strict = false) {
    if (!object(value) || value.version !== 1) throw new Error('This progress format is not supported.');
    const result = blank();
    const allowed = keys(project);
    for (const [field, verify] of Object.entries(slots)) {
      if (!object(value[field])) {
        if (strict) throw new Error('Invalid progress section.');
        continue;
      }
      for (const [key, item] of Object.entries(value[field])) {
        if (!allowed[field].has(key) || !verify(item)) {
          if (strict) throw new Error('The backup contains an invalid progress entry.');
          continue;
        }
        result[field][key] = item;
      }
    }
    return result;
  }
  const emptyTopic = () => ({flags:Array(criteria.length).fill(false), readyAt:0, note:'', saved:false});
  function toggleCheck(topic, index, now = Date.now()) {
    if (!Number.isInteger(index) || index < 0 || index >= criteria.length) return topic;
    if (index === 7 && (!topic.readyAt || now < topic.readyAt + 7 * day)) return topic;
    const flags = [...topic.flags];
    flags[index] = !flags[index];
    const ready = flags.slice(0,7).every(Boolean);
    if (!ready) flags[7] = false;
    return {...topic, flags, readyAt:ready ? topic.readyAt || now : 0};
  }
  function progress(project, data, now = Date.now()) {
    const topics = topicList(project);
    const files = project.source.files;
    return {
      mastered:topics.filter(item => data.topics[item.id]?.flags.every(Boolean)).length,
      total:topics.length,
      read:Object.keys(data.read).length,
      ranges:files.reduce((total,file) => total+file.ranges.length,0),
      files:files.filter(file => file.coverageComplete!==false && file.ranges.length && file.ranges.every(([from]) => data.read[rangeId(file.id,from)])).length,
      due:project.lessons.filter(item => !data.reviews[item.id] || data.reviews[item.id].due <= now).length
    };
  }
  function interviewEvidence(question, response) {
    const raw = question.technical.match(/\b(?:[A-Z]{2,}[A-Z0-9]*|[A-Za-z]+[A-Z][A-Za-z0-9]*|[1-5]\d\d)\b/g) || [];
    const phrases = question.technical.match(/\b(?:unique constraint|cache miss|cache hit|token bucket|optional expiry|database row|remote address|path segment|counter update|whole seconds|managed bean|case-sensitive|request body|response body|service transaction|database identity|commits?|redirects?|replicas?|validation)\b/gi) || [];
    const cues = [...new Map([...raw,...phrases].map(term=>[term.toLowerCase(),term])).values()].slice(0,7);
    const normalized = response.toLowerCase().replace(/[^a-z0-9]+/g,' ');
    const matches = cues.filter(term=>` ${normalized} `.includes(` ${term.toLowerCase().replace(/[^a-z0-9]+/g,' ')} `));
    return {matches,missing:cues.filter(term=>!matches.includes(term))};
  }
  return {day, reviewDelays, criteria, blank, normalize, emptyTopic, toggleCheck, progress, topicList, rangeId, interviewEvidence};
})();

// This fixture model follows selected branches of the pinned code in memory.
const snipSimulator = (() => {
  const epoch = Date.UTC(2026,0,1,10);
  const alphabet = 'abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
  const origin = 'http://localhost:8080/';
  const date = ms => new Date(ms).toISOString().slice(0,19);
  function inspectEncoding(id) {
    if (!Number.isSafeInteger(id) || id < 0) throw new Error('Enter a nonnegative whole number up to 9007199254740991.');
    if (id === 0) return {code:alphabet[0], steps:[]};
    const steps = [];
    let digits = '';
    for (let n = id; n > 0; n = Math.floor(n/62)) {
      const digit = alphabet[n%62];
      steps.push([n,n%62,digit,Math.floor(n/62)]);
      digits = digit + digits;
    }
    return {code:digits,steps};
  }
  function fresh() {
    return {
      now:epoch, next:62, tokens:10, refillAt:epoch,
      rows:[{id:1, shortCode:'docs', originalUrl:'https://example.org/docs', createdAt:date(epoch), expiresAt:null, clickCount:0}],
      cache:[{key:'url:docs', value:'https://example.org/docs', until:epoch+7*labsModel.day}]
    };
  }
  function advance(state, seconds) {
    const now = state.now + seconds*1000;
    const filled = Math.floor((now-state.refillAt)/6000);
    return {...state, now, tokens:Math.min(10,state.tokens+filled), refillAt:state.refillAt+filled*6000,
      cache:state.cache.filter(entry => entry.until > now)};
  }
  function warm(state, row) {
    const seconds = row.expiresAt === null
      ? 7*86400 : Math.floor((Date.parse(row.expiresAt+'Z') - state.now)/1000);
    if (seconds <= 0) return;
    const key = 'url:'+row.shortCode;
    state.cache = state.cache.filter(entry => entry.key !== key);
    state.cache.push({key,value:row.originalUrl,until:state.now+seconds*1000});
  }
  function request(previous, input) {
    const state = structuredClone(previous);
    const row = state.rows.find(record => record.shortCode === input.code);
    const cached = state.cache.find(entry => entry.key === 'url:'+input.code && entry.until > state.now);
    const reply = (status, body, detail, headers = {}) => ({state,status,body,detail,headers});
    if (input.route === 'create') {
      const fields = {};
      if (!/^https?:\/\/.*$/.test(input.url)) fields.originalUrl = 'URL must start with http or https';
      if (!input.url.trim()) fields.originalUrl = 'Original URL is required';
      if (input.alias && !/^[a-zA-Z0-9]+$/.test(input.alias)) fields.customAlias = 'Alias must be alphanumeric';
      if (Object.keys(fields).length) return reply(400,fields,'MVC rejected the DTO before the limiter.');
      if (!state.tokens) return reply(429,'Rate limit exceeded. Try again later.','The simulated bucket is empty.');
      state.tokens--;
      if (input.alias && state.rows.some(record => record.shortCode === input.alias)) {
        return reply(409,`Alias '${input.alias}' already exists`,'The alias lookup found a row before creation.');
      }
      const id = state.next++;
      const shortCode = input.alias || inspectEncoding(id).code;
      if (shortCode.length > 20 || input.url.length > 2048 || state.rows.some(record => ['PENDING',shortCode].includes(record.shortCode))) {
        return reply(500,null,'Simulated storage constraint failure. The row was not committed.');
      }
      const expiry = input.expiry === '' ? null : date(state.now+Number(input.expiry)*1000);
      if (input.redisDown && (expiry === null || Number(input.expiry) > 0)) {
        return reply(500,null,'The attempted Redis write failed before commit. This fixture rolls back the database change.');
      }
      const record = {id,shortCode,originalUrl:input.url,createdAt:date(state.now),expiresAt:expiry,clickCount:0};
      state.rows.push(record);
      warm(state,record);
      return reply(201,{shortUrl:origin+shortCode, createdAt:record.createdAt, expiry},'The fixture assigned the ID, selected the final code and applied the TTL policy.');
    }
    if (input.route === 'analytics') {
      return row
        ? reply(200,{originalUrl:row.originalUrl,createdAt:row.createdAt,expiresAt:row.expiresAt,clickCount:row.clickCount},'Analytics read the database row without inspecting Redis or adding clicks.')
        : reply(404,'Short URL not found','The analytics query returned no row.');
    }
    if (!/^[a-zA-Z0-9]+$/.test(input.code)) return reply(404,null,'This code does not match the example redirect mapping.');
    if (input.redisDown) return reply(500,null,'The Redis GET raised an error. Snip does not catch it in this method.');
    if (cached && !input.forceMiss) {
      if (row) row.clickCount++;
      return reply(302,null,'Redis hit. A PostgreSQL counter update still follows.',{Location:cached.value});
    }
    if (!row) return reply(404,'Short URL not found','Cache miss and no database row.');
    if (row.expiresAt && Date.parse(row.expiresAt+'Z') < state.now) {
      return reply(404,'Short URL has expired','The database row expired before this request.');
    }
    warm(state,row);
    row.clickCount++;
    return reply(302,null,'The miss read the fixture row, applied expiry and counter logic, and attempted to warm Redis.',{Location:row.originalUrl});
  }
  const operations = [
    {id:'create',title:'POST /api/shorten'},
    {id:'redirect',title:'GET /{shortCode}'},
    {id:'analytics',title:'GET /api/analytics/{shortCode}'}
  ];
  const initial = () => ({route:'create',url:'https://example.org/docs',alias:'',expiry:'',code:'docs',forceMiss:false,redisDown:false});
  const definition = {
    create:[
      {id:'url',title:'Destination',maxlength:2200},
      {id:'alias',title:'Custom alias (optional)',maxlength:60},
      {id:'expiry',title:'Expiry in seconds from fixture time',type:'number',min:-864000,max:864000,step:1,placeholder:'No expiry'}
    ],
    redirect:[
      {id:'code',title:'Short code',maxlength:60},
      {id:'forceMiss',title:'Force cache miss',type:'checkbox'}
    ],
    analytics:[{id:'code',title:'Short code',maxlength:60}]
  };
  function fields(input) {
    const extra = input.route==='analytics' ? [] : [{id:'redisDown',title:'Redis unavailable',type:'checkbox'}];
    return [...definition[input.route],...extra];
  }
  function describe(state,input) {
    if (input.route==='analytics') return 'GET /api/analytics/'+input.code;
    if (input.route==='redirect') return 'GET /'+input.code;
    const body = {originalUrl:input.url};
    if (input.alias) body.customAlias = input.alias;
    if (input.expiry!=='') body.expiry = date(state.now+Number(input.expiry)*1000);
    return 'POST /api/shorten\n'+JSON.stringify(body,null,2);
  }
  function fixtures(state) {
    return {
      summary:`Clock ${new Date(state.now).toISOString()} · ${state.tokens}/10 creation tokens for one mock client`,
      tables:[
        ['PostgreSQL rows',['ID','Code','Destination','Expires','Clicks'],state.rows.map(row =>
          [row.id,row.shortCode,row.originalUrl,row.expiresAt || '—',row.clickCount])],
        ['Redis keys',['Key','Value','TTL'],state.cache.map(entry =>
          [entry.key,entry.value,Math.max(0,Math.floor((entry.until-state.now)/1000))+'s'])]
      ]
    };
  }
  const controls = [
    ['advance','Advance 60 seconds',state=>advance(state,60)],
    ['evict','Clear Redis',state=>({...state,cache:[]})],
    ['reset','Reset fixtures',fresh]
  ];
  const exercises = [{
    id:'base62', title:'Try the Base62 calculation',
    description:'Change the ID and compare the remainder, selected character and quotient with the Java loop.',
    field:'Example ID', initial:62, min:0, max:Number.MAX_SAFE_INTEGER, button:'Encode', flow:'encode',
    calculate(id) {
      const {code,steps} = inspectEncoding(id);
      return {summary:'Code '+code, headers:['Input','Remainder by 62','Digit','Quotient'], rows:steps,
        empty:'The zero case returns the first alphabet character without running the loop.'};
    }
  }];
  return {fresh,advance,request,initial,operations,fields,describe,fixtures,controls,exercises};
})();

const labsProjects = [{
  id:'snip', title:'Snip', subtitle:'URL shortener',
  description:'Follow a long URL from the browser form through Spring Boot, PostgreSQL and Redis, then trace the short link back to its destination.',
  stack:['Java 17','Spring Boot 3.2.4','PostgreSQL','Redis','JavaScript'],
  source:snipSource, lessons:snipLessons, actors:snipActors, flows:snipFlows, interview:snipInterview,
  website:typeof snipWebsite==='undefined' ? null : snipWebsite,
  decisions:snipDecisions, rebuild:snipRebuild, challenges:snipChallenges, pitches:snipPitches,
  simulate:snipSimulator,
  defaultFile:'service', blockContext:snipBlockContext,
  lessonForLine(file,line) {
    if (file.id!=='service') return file.lesson;
    if (line>=108 && line<=113) return 'analytics';
    if (line>=95 && line<=106) return 'analytics';
    if (line>=73) return 'redirects';
    return line<36 ? 'startup' : 'creation';
  },
  architecture:{columns:[['browser'],['mvc'],['service'],['db','redis']], branches:[['mvc','limiter'],['service','encoder']]},
  routes:[
    ['POST','/api/shorten','JSON creation DTO','201 · 400 · 409 · 429',['controller',24]],
    ['GET','/{shortCode}','Alphanumeric path code','302 + Location · 404',['redirect',21]],
    ['GET','/api/analytics/{shortCode}','Path code','200 JSON · 404',['controller',36]]
  ],
  schema:{
    title:'PostgreSQL · urls',
    rows:[
      ['id','Long','Primary key · database identity',['entity',21]],
      ['originalUrl','String','Required · length 2048',['entity',25]],
      ['shortCode','String','Required · unique · length 20',['entity',28]],
      ['createdAt','LocalDateTime','Required',['entity',31]],
      ['expiresAt','LocalDateTime','Optional',['entity',34]],
      ['clickCount','Integer','Required · builder default 0',['entity',36]]
    ],
    examples:[['Redis destination entry','url:ba → https://example.org/docs\nTTL: remaining whole seconds, or 7 days without explicit expiry']]
  },
  scope:'This commit implements synchronous requests, public analytics and a local token bucket. The inspected source contains no user accounts, roles, background tasks, queue or performance benchmark. Docker Compose and Render describe intended deployment wiring.',
  exclusions:'Maven target/ contains compiled classes, copied resources, compiler lists and test reports. spring_log.txt contains runtime output. The explorer lists their paths and does not distribute their contents.'
}, ...(typeof moodCourse==='undefined' ? [] : [moodCourse]), ...(typeof stegoCourse==='undefined' ? [] : [stegoCourse])];
