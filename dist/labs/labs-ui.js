"use strict";

const GroundworkLabs = (() => {
  const sections = [
    ['overview','Roadmap'], ['website','Website walkthrough'], ['lesson','Fundamentals'], ['flows','Architecture & flows'],
    ['source','Repository'], ['decisions','Engineering decisions'], ['playground','Experiments'],
    ['debug','Debugging'], ['rebuild','Guided rebuild'], ['interview','Interview'],
    ['revision','Flashcards'], ['mastery','Mastery & coverage']
  ];
  const model = labsModel;
  const sessions = new Map(), baselines = new Map();
  let section = 'catalog', project, projectState, params = [], timer = null, stepIndex = 0;
  let newRun = false, activeRebuild, hints = 0, solution = false, selectedChallenge = 0, feedback;
  let query = '', category = '', onlySaved = false, mock = false, questionIndex = 0, assessment = '';
  let cardId, allCards = false, reveal = false, recentlyReviewed = new Set(), sourceQuery = '';
  let simulation, result, simInput, experimentResults, importMessage = '';
  const escape = value => esc(value);
  const markup = (value, tag = 'p') => `<${tag}>${escape(value)}</${tag}>`;
  const code = value => `<pre class="labs-code"><code>${String(value).split('\n').map(highlight).join('\n')}</code></pre>`;
  const storageKey = item => progressKey('groundwork-labs-v1:' + item.id);
  const path = (...parts) => '#'+['labs',...parts].map(encodeURIComponent).join('/');
  const url = (...parts) => path(project.id,...parts);
  const go = (label, parts, style = '') => `<a ${style ? `class="${style}"` : ''} href="${escape(url(...parts))}">${escape(label)}</a>`;
  const ref = ([id,line], label) => {
    const file = project.source.files.find(item => item.id === id);
    return go(label || `${file.path.split('/').at(-1)}:${line}`, ['source',id,line], 'labs-ref');
  };
  const refs = items => `<div class="labs-refs">${items.map(item => ref(item)).join('')}</div>`;
  const action = (name, label, opts = {}) =>
    `<button type="button" data-action="${name}" ${opts.value !== undefined ? `data-value="${escape(opts.value)}"` : ''} class="${opts.primary ? 'solid-btn lime' : 'outline-btn'}" ${opts.disabled ? 'disabled' : ''}>${escape(label)}</button>`;
  const panel = content => `<section class="labs-panel">${content}</section>`;
  const pill = value => `<span class="labs-tag">${escape(value)}</span>`;
  const header = (title, description = '') => `<header class="labs-heading"><h1>${escape(title)}</h1>${description ? markup(description) : ''}</header>`;
  const stats = (value,label) => `<div class="labs-stat"><strong>${value}</strong><small>${label}</small></div>`;
  const table = (headers, rows) => `<div class="labs-table"><table><thead><tr>${headers.map(item => `<th scope="col">${escape(item)}</th>`).join('')}</tr></thead><tbody>${rows.map(row => `<tr>${row.map(item => `<td>${item}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`;

  function read(item) {
    if (!sessions.has(item.id)) {
      let data = model.blank();
      try {
        const saved = localStorage.getItem(storageKey(item));
        if (saved) data = model.normalize(JSON.parse(saved),item);
      } catch {}
      sessions.set(item.id,data);
      baselines.set(item.id,structuredClone(data));
    }
    return sessions.get(item.id);
  }

  function persist(item = project, data = projectState, replace = false) {
    try {
      const saved=storedProgress(storageKey(item));
      const previous=saved?model.normalize(saved,item):model.blank();
      const merged=replace?{value:data,conflicts:[]}:
        mergeProgress(baselines.get(item.id)??previous,data,previous);
      const next=model.normalize(merged.value,item,true);
      archiveProgressDrafts(merged.conflicts.map(draft=>({...draft,path:[item.id,...draft.path]})));
      localStorage.setItem(storageKey(item),JSON.stringify(next));
      if(next!==data)Object.assign(data,next);
      baselines.set(item.id,structuredClone(next));
      sessions.set(item.id,data);
      StudySync.schedule(true);
      return true;
    } catch {
      toast('Browser storage is unavailable. Export a backup to keep these changes.');
      return false;
    }
  }

  function clearAnimation() {
    if (timer !== null) clearInterval(timer);
    timer = null;
  }

  function route() {
    try {
      const [root, id, tab, ...parts] = location.hash.slice(1).split('/').map(decodeURIComponent);
      if (root === 'labs') return {project:labsProjects.find(item => item.id === id), section:tab, params:parts};
    } catch {}
    return {};
  }

  function mount() {
    clearAnimation();
    const next = route();
    if (project?.id !== next.project?.id) {
      simulation = next.project?.simulate?.fresh();
      result = null;
      experimentResults = new Map();
      simInput = next.project?.simulate?.initial();
      query = category = assessment = sourceQuery = '';
      onlySaved = mock = allCards = reveal = false;
      questionIndex = selectedChallenge = 0;
      activeRebuild = cardId = undefined;
      recentlyReviewed = new Set();
    }
    if (next.section !== section || next.params?.[0] !== params[0]) stepIndex = 0;
    project = next.project;
    section = project ? projectSections().find(([id]) => id === next.section)?.[0] || 'overview' : 'catalog';
    params = next.params || [];
    projectState = project ? read(project) : null;
    render();
  }

  function projectSections() {
    return sections.filter(([id]) => id!=='website' || project.website);
  }

  function dashboard() {
    return `<section class="labs-dashboard"><div class="section-header"><div><h2>Groundwork Labs</h2><p class="section-title-desc">Progress through your project courses</p></div></div>${
      labsProjects.map(item => {
        const count = model.progress(item,read(item));
        return `<a class="part-progress-row labs-dashboard-row" href="${path(item.id,'mastery')}"><span class="part-progress-title"><b>${escape(item.title)}</b><span class="small">${count.mastered} / ${count.total} mastered · ${count.files} / ${item.source.files.length} files reviewed · ${count.due} flashcards due</span></span><span>Open progress →</span></a>`;
      }).join('')
    }</section>`;
  }

  function projectLink(id) {
    const item = labsProjects.find(item => item.id===id);
    return item ? `<a class="outline-btn" href="${path(item.id,'overview')}">Study ${escape(item.title)} in Labs →</a>` : '';
  }

  function catalog() {
    return `<section class="hero labs-hero"><div><h1>Groundwork Labs</h1><p>Study your own projects from the first line of code through the decisions, trade-offs and failures that shape the system.</p></div></section>
      <div class="labs-catalog">${labsProjects.map(item => {
        const count = model.progress(item,read(item));
        return `<article class="labs-panel labs-project-card"><span class="micro">${escape(item.subtitle)}</span><h2>${escape(item.title)}</h2><p>${escape(item.description)}</p>
          <div class="labs-tags">${item.stack.map(pill).join('')}</div>
          <div class="labs-card-foot"><span>${item.lessons.length} lessons · ${item.interview.length} interview questions · ${count.mastered} topics mastered</span><a class="solid-btn lime" href="${path(item.id,'overview')}">Open ${escape(item.title)} →</a></div></article>`;
      }).join('')}</div>`;
  }

  function architectureMap() {
    const node = id => ref(project.actors[id][1],project.actors[id][0]);
    return `<div class="labs-map" aria-label="Main request path">${project.architecture.columns.map(ids =>
      `<div class="labs-map-column">${ids.map(node).join('')}</div>`).join('')}</div>`;
  }

  function architectureBranches() {
    return `<div class="labs-branches" aria-label="Other calls">${project.architecture.branches.map(([from,to]) =>
      `<span>${ref(project.actors[from][1],project.actors[from][0])} <span aria-hidden="true">→</span> ${ref(project.actors[to][1],project.actors[to][0])}</span>`).join('')}</div>`;
  }

  function overview() {
    const count = model.progress(project,projectState);
    const next = project.lessons.find(item => !projectState.topics[item.id]?.flags.every(Boolean)) || project.lessons[0];
    return `<section class="hero labs-hero"><div><span class="micro">${escape(project.subtitle)}</span><h1>${escape(project.title)}</h1><p>${escape(project.description)}</p>
      <div class="labs-hero-actions">${project.website ? go('Click through the website',['website','open'],'solid-btn lime') : ''}
        ${go('Study '+next.title,['lesson',next.id],project.website ? 'outline-btn' : 'solid-btn lime')}${go('Trace a request',['flows',project.flows[1].id],'outline-btn')}</div></div>
      <div class="labs-hero-count"><b>${project.lessons.length}</b><span>core lessons</span></div></section>
      <div class="labs-stats">${stats(project.source.files.length,'source files')}${stats(project.flows.length,'execution flows')}${stats(project.interview.length,'interview questions')}${stats(count.mastered,'mastered topics')}</div>
      ${panel(`<h2>How ${escape(project.title)} fits together</h2>${architectureMap()}${architectureBranches()}<div class="labs-tags">${project.stack.map(pill).join('')}</div><p>${escape(project.scope)}</p>`)}
      <section class="labs-roadmap"><h2>Learning roadmap</h2><p>Prerequisites link to earlier labs. Each lesson also opens the relevant Groundwork fundamentals.</p>
      ${project.lessons.map(item => `<article class="labs-roadmap-row"><span class="labs-roadmap-dot" aria-hidden="true"></span><div>${go(item.title,['lesson',item.id])}
        <div class="labs-prerequisites">${item.needs.length ? 'Builds on '+item.needs.map(id => go(project.lessons.find(lesson => lesson.id === id).title,['lesson',id])).join(' · ') : 'Start here'}</div></div>
        <span>${projectState.topics[item.id]?.flags.filter(Boolean).length || 0}/8</span></article>`).join('')}</section>
      ${panel(`<h2>Source snapshot</h2><p>Lessons and line links are pinned to <a href="${escape(project.source.repository+'/commit/'+project.source.commit)}" target="_blank" rel="noopener noreferrer">${project.source.commit.slice(0,12)}</a>. Deployment configuration uses sanitized examples.</p>`)}`;
  }

  function choose(items, selected, name, display = item => item.title) {
    return `<select aria-label="${escape(name)}" data-control="${name}">${items.map(item =>
      `<option value="${escape(item.id)}" ${item.id===selected ? 'selected' : ''}>${escape(display(item))}</option>`).join('')}</select>`;
  }

  function topic(id) { return projectState.topics[id] || model.emptyTopic(); }
  function masteryEditor(id) {
    const record = topic(id);
    const due = record.readyAt ? record.readyAt + 7*model.day : 0;
    const locked = !due || Date.now() < due;
    return panel(`<details class="labs-mastery-details"><summary>Mastery · ${record.flags.filter(Boolean).length}/8</summary>
      <p>Mark each skill after you can demonstrate it. The final check opens seven days after the first seven are complete.</p>
      <div class="labs-checklist">${model.criteria.map((name,index) =>
        `<label><input type="checkbox" data-check="${index}" data-topic="${escape(id)}" ${record.flags[index] ? 'checked' : ''} ${index===7 && locked ? 'disabled' : ''}> ${escape(name)}</label>`).join('')}</div>
      ${due && locked ? `<p class="small">Delayed recall opens ${escape(new Date(due).toLocaleString())}.</p>` : ''}
      <label class="labs-field">Personal note<textarea rows="3" maxlength="20000" data-note="${escape(id)}">${escape(record.note)}</textarea></label>
      ${action('bookmark',record.saved ? 'Remove bookmark' : 'Bookmark this topic',{value:id})}</details>`);
  }

  function lesson() {
    const item = project.lessons.find(lesson => lesson.id === params[0]) || project.lessons[0];
    const level = ['beginner','intermediate','advanced'].includes(params[1]) ? params[1] : 'beginner';
    const next = project.lessons[project.lessons.indexOf(item)+1];
    const questions = project.interview.filter(q => item.refs.some(([id]) => id === q.ref[0])).slice(0,3);
    return `${header(item.title)}<div class="labs-controls">${choose(project.lessons,item.id,'lesson')}</div>
      ${panel(`<nav class="labs-segment" aria-label="Explanation level">${['beginner','intermediate','advanced'].map(depth =>
        `<a href="${url('lesson',item.id,depth)}" ${depth===level ? 'aria-current="page"' : ''}>${depth[0].toUpperCase()+depth.slice(1)}</a>`).join('')}</nav>
        <p class="labs-explanation">${escape(item[level])}</p><h2>Try a small example</h2>${code(item.example)}<h3>What to watch for</h3>${markup(item.pitfall)}<h3>Find it in ${escape(project.title)}</h3>${refs(item.refs)}`)}
      ${panel(`<h2>Groundwork fundamentals</h2><div class="labs-refs">${item.foundation.filter(id => byId[id]).map(id =>
        `<a href="#lesson/${encodeURIComponent(id)}">${escape(byId[id].title)} →</a>`).join('')}</div>
        ${item.needs.length ? `<h3>Prerequisites in this project</h3><div class="labs-refs">${item.needs.map(id => go(project.lessons.find(prerequisite => prerequisite.id === id).title,['lesson',id])).join('')}</div>` : ''}`)}
      ${panel(`<h2>Check your understanding</h2><details><summary>${escape(item.recall[0])}</summary>${markup(item.recall[1])}</details>
        ${questions.length ? `<div class="labs-refs">${questions.map(q => go(q.prompt,['interview',q.id])).join('')}</div>` : ''}`)}
      ${masteryEditor(item.id)}${next ? `<div class="labs-next">${go('Next · '+next.title,['lesson',next.id],'solid-btn')}</div>` : ''}`;
  }

  function flow() {
    return project.flows.find(item => item.id === params[0]) || project.flows[0];
  }

  function webScene() {
    return project.website.scenes.find(item => item.id===params[0]) || project.website.scenes[0];
  }

  function activeTrace() {
    return section==='website' ? webScene() : flow();
  }

  function playbackControls(item) {
    return `<div class="labs-controls labs-flow-controls">${action('rewind','Rewind',{disabled:stepIndex===0 && timer===null})}
      ${action('previous','Previous',{disabled:stepIndex===0})}
      ${action('play',timer===null ? 'Play' : 'Pause',{primary:true,disabled:item.steps.length<2})}
      ${action('next','Next',{disabled:stepIndex===item.steps.length-1})}</div>
      <ol class="labs-steps">${item.steps.map((state,index) => `<li><button type="button" data-action="step" data-value="${index}" ${index===stepIndex ? 'aria-current="step"' : ''}>${escape(state[2])}</button></li>`).join('')}</ol>`;
  }

  function actorLink(id) {
    const [label,source] = project.actors[id];
    return ref(source,label);
  }

  function screenshotWalkthrough() {
    const {website} = project;
    const scene = webScene();
    const complete = stepIndex===scene.steps.length-1;
    const frameId = complete && scene.done ? scene.done : scene.frames[0];
    const frame = website.frames[frameId];
    const [from,to,title,value,why,source] = scene.steps[stepIndex];
    const hotspots = website.hotspots(frameId);
    const percent = (number,size) => (number*100/size).toFixed(3)+'%';
    return `${header('Website walkthrough',`Click controls in screenshots of ${project.title} to see what the app does. Inputs and responses use local examples.`)}
      <nav class="labs-website-shortcuts" aria-label="Website scenarios">${website.shortcuts.map(([id,label]) =>
        `<a href="${url('website',id)}" ${scene.id===id ? 'aria-current="page"' : ''}>${escape(label)}</a>`).join('')}</nav>
      <div class="labs-website-mobile-status"><span><strong>${escape(title)}</strong><small>${stepIndex+1} of ${scene.steps.length} · ${escape(scene.http)}</small></span>${action('show-screen-trace','View trace')}</div>
      <div class="labs-website-grid">
        <section class="labs-website-frame">
          <header class="labs-website-bar"><span class="labs-website-icon" aria-hidden="true"></span><strong>${escape(project.title)} frontend</strong><span class="labs-website-snapshot">Source ${escape(website.commit.slice(0,7))}</span></header>
          <div class="labs-website-image">
            <img src="${escape(frame.asset)}" width="${frame.width}" height="${frame.height}" alt="${escape(project.title+' website during '+scene.title.toLowerCase())}" draggable="false">
            ${hotspots.map(({key,label,target,box:[x,y,w,h]}) =>
              `<a class="labs-website-hotspot" data-hotspot="${escape(key)}" href="${url('website',target)}" aria-label="${escape(label)}" title="${escape(label)}" style="left:${percent(x,frame.width)};top:${percent(y,frame.height)};width:${percent(w,frame.width)};height:${percent(h,frame.height)}"></a>`).join('')}
          </div>
          ${hotspots.length ? `<nav class="labs-website-actions" aria-label="Screenshot controls">${hotspots.map(({label,target})=>go(label,['website',target])).join('')}</nav>` : ''}
        </section>
        <section class="labs-panel labs-website-trace" id="labs-website-trace" tabindex="-1">
          <div class="labs-website-trace-heading"><span class="micro">Execution trace</span><span class="labs-counter">${stepIndex+1} / ${scene.steps.length}</span></div>
          <h2>${escape(scene.title)}</h2>
          <div class="labs-tags">${pill(scene.http)}</div>
          <div class="labs-transition" ${newRun ? 'data-animate="true"' : ''}>${actorLink(from)}<span aria-hidden="true">⟶</span>${actorLink(to)}</div>
          <div class="labs-website-step" aria-live="polite"><h3>${escape(title)}</h3>${code(value)}${markup(why)}${ref(source,'Open the source for this step')}</div>
          ${playbackControls(scene)}
        </section>
      </div>`;
  }

  function flows() {
    const item = flow();
    const [from,to,title,value,why,source] = item.steps[stepIndex];
    return `${header('Architecture & execution','Choose a flow and inspect the inputs, calls and state at each step.')}${panel(architectureMap()+architectureBranches())}
      ${panel(`<div class="labs-controls">${choose(project.flows,item.id,'flows')}<span class="labs-counter">${stepIndex+1} / ${item.steps.length}</span></div>
        <div class="labs-transition" ${newRun ? 'data-animate="true"' : ''}>${actorLink(from)}<span aria-hidden="true">⟶</span>${actorLink(to)}</div>
        <div class="labs-flow-detail" aria-live="polite"><h2>${escape(title)}</h2>${code(value)}${markup(why)}${ref(source,'Show this step in source')}</div>
        ${playbackControls(item)}`)}
      ${panel(`<h2>API contract</h2>${table(['Method','Path','Input','Outcomes'],project.routes.map(([method,route,input,status,sourceRef]) => [escape(method),ref(sourceRef,route),escape(input),escape(status)]))}
        <h2>${escape(project.schema.title)}</h2>${table(['Property','Java type','Mapping'],project.schema.rows.map(([field,type,policy,sourceRef]) => [ref(sourceRef,field),escape(type),escape(policy)]))}
        ${project.schema.examples.map(([title,example]) => markup(title,'h3')+code(example)).join('')}`)}
      ${masteryEditor('flow-'+item.id)}`;
  }

  function lineFrame(line, file) {
    const text = file.lines[line-1].trim();
    if (file.redacted.includes(line)) return 'This configuration line preserves its role and line number with a placeholder or environment reference.';
    if (!text) return 'This blank line separates neighboring declarations or operations. It does not execute.';
    if (/^(?:[)}\]]+[;,]?|\*\/)$/.test(text)) return 'This closes the enclosing block, call or declaration. The selected source range describes the complete operation.';
    if (text.startsWith('package ')) return 'package declares the Java namespace. Spring’s default component scan starts at the main class package and includes its descendants.';
    if (text.startsWith('import ')) {
      const imported = text.replace(/^import /,'').replace(/;$/,'');
      return imported.startsWith('static ')
        ? `Static import makes ${imported.slice(7)} available without qualifying its declaring class. The import does not invoke the method.`
        : `This import lets the source refer to ${imported} by a shorter name. Import declarations do not instantiate the imported type.`;
    }
    if (text.startsWith('//') || text.startsWith('/*')) return 'This source comment documents the adjacent code. The runtime does not execute comments.';
    const annotations = {
      Override:'Override lets the compiler verify that this member implements or overrides one declared by a parent type.',
      Transactional:'Transactional is Spring metadata for an eligible call through the managed service boundary. The annotation does not make its method a cross-store transaction.',
      Value:'Value resolves a configuration property for the managed object. The property reference is the name of a setting, without its runtime value.',
      RequiredArgsConstructor:'Lombok generates a constructor whose parameters include these final dependencies. They are supplied when the framework creates the bean.',
      Data:'Lombok generates accessors and common object methods for the class.',
      Builder:'Lombok exposes a builder that accumulates named field values before constructing the object.',
      Entity:'JPA treats instances of this class as persistence entities with an identity.',
      WebMvcTest:'This Spring test annotation loads the MVC slice. It does not configure a full production application with its backing stores.',
      Mock:'Mockito supplies a controlled test double for this dependency.',
      Test:'JUnit treats the annotated method as a test case.',
      BeforeEach:'JUnit runs this method before each test case in the class.'
    };
    const name = /^@(\w+)/.exec(text)?.[1];
    if (name && Object.hasOwn(annotations,name)) return annotations[name];
    return '';
  }

  function fileTree(files, current) {
    const root = {files:[], children:new Map()};
    for (const file of files) {
      let node = root;
      for (const directory of file.path.split('/').slice(0,-1)) {
        if (!node.children.has(directory)) node.children.set(directory,{files:[], children:new Map()});
        node = node.children.get(directory);
      }
      node.files.push(file);
    }
    const fileLink = file => `<a href="${url('source',file.id,file.ranges[0]?.[0] || 1)}" ${file===current ? 'aria-current="page"' : ''} title="${escape(file.path)}">
      <span>${escape(file.path.split('/').at(-1))}</span><small>${file.ranges.filter(([start]) => projectState.read[model.rangeId(file.id,start)]).length}/${file.ranges.length}</small></a>`;
    function folder(node, dir, prefix) {
      let branch = node;
      let label = dir;
      const parent = prefix ? prefix+'/' : '';
      while (!branch.files.length && branch.children.size===1) {
        const [key,child] = branch.children.entries().next().value;
        label += '/'+key;
        branch = child;
      }
      const fullPath = parent+label;
      return `<details ${sourceQuery || current.path.startsWith(fullPath+'/') ? 'open' : ''}><summary>${escape(label)}</summary>
        <div class="labs-tree-branch">${children(branch,fullPath)}</div></details>`;
    }
    function children(node,prefix) {
      return [...node.children].map(([dir,item])=>folder(item,dir,prefix)).join('')+node.files.map(fileLink).join('');
    }
    return children(root,'');
  }

  function explorer() {
    const files = project.source.files;
    const file = files.find(item => item.id === params[0]) || files.find(item => item.id === project.defaultFile) || files[0];
    const requestedLine = Number(params[1]);
    const line = Number.isSafeInteger(requestedLine) && requestedLine>=1
      ? Math.min(file.lines.length,requestedLine) : file.ranges[0]?.[0] || 1;
    const range = file.ranges.find(([start,end]) => line>=start && line<=end);
    const rangeKey = range ? model.rangeId(file.id,range[0]) : '';
    const context = project.blockContext?.[rangeKey];
    const matching = files.filter(item => item.path.toLowerCase().includes(sourceQuery.toLowerCase()));
    const current = file.lines[line-1];
    return `${header('Repository explorer','Open a file and select a line to inspect the code, execution context and related lesson.')}
      <div class="labs-source-grid"><aside class="labs-panel labs-file-tree" aria-label="Repository files">
        <form data-form="source-search" class="labs-search"><label for="labs-file-filter">Filter files</label><div><input id="labs-file-filter" name="query" value="${escape(sourceQuery)}" type="search"><button class="outline-btn">Filter</button></div></form>
        ${fileTree(matching,file) || '<p>No matching files.</p>'}
        <details><summary>Excluded files (${project.source.excludedCount ?? project.source.excluded.length})</summary>${markup(project.exclusions)}<ul class="labs-exclusions">${project.source.excluded.map(item => `<li>${escape(item)}</li>`).join('')}</ul></details>
      </aside><div class="labs-source-pane"><section class="labs-code-card">
        <div class="labs-code-header"><span>${escape(file.path)}</span><a href="${escape(project.source.repository+'/blob/'+project.source.commit+'/'+file.path+'#L'+line)}" target="_blank" rel="noopener noreferrer">GitHub ↗</a></div>
        <div class="labs-code-lines" aria-label="Source lines" tabindex="0">${file.lines.map((row,index) => {
          const n = index+1;
          return `<a href="${url('source',file.id,n)}" data-code-line="${n}" ${n===line ? 'aria-current="location"' : ''} class="${range && n>=range[0] && n<=range[1] ? 'in-range' : ''}"><span>${n}</span><code>${highlight(row) || ' '}</code></a>`;
        }).join('')}</div></section>
      ${panel(`<span class="micro">Line ${line}${range && range[0]!==range[1] ? ` · Explained with lines ${range[0]}–${range[1]}` : ''}</span>
        <h2>${escape(range?.[2] || 'Source structure')}</h2>${code(current)}
        ${lineFrame(line,file) ? markup(lineFrame(line,file)) : ''}
        ${range ? `<h3>What happens</h3>${markup(range[3])}<h3>Design and alternatives</h3>${markup(range[4])}
          ${context ? `<details><summary>Inspect callers, inputs and changes</summary><dl class="labs-function-context">${[
            'Called by','Calls','Input state','Output and side effects','What changes if you edit it','Evidence and rationale'
          ].map((label,index) => `<dt>${label}</dt><dd>${escape(context[index])}</dd>`).join('')}</dl></details>` : ''}
          ${action('read',projectState.read[rangeKey] ? '✓ Reviewed · undo' : 'Mark block reviewed',{value:rangeKey,primary:!projectState.read[rangeKey]})}` : ''}
        <div class="labs-refs">${go('Read the related lesson',['lesson',project.lessonForLine?.(file,line) || file.lesson])}
          ${project.flows.filter(item => item.steps.some(step => step[5][0]===file.id && (!range || step[5][1]>=range[0] && step[5][1]<=range[1])))
            .map(item => go(item.title,['flows',item.id])).join('')}
          ${project.interview.filter(item => item.ref[0]===file.id && (!range || item.ref[1]>=range[0] && item.ref[1]<=range[1])).slice(0,3)
            .map(item => go(item.prompt,['interview',item.id])).join('')}</div>`)}
      ${range ? masteryEditor(rangeKey) : ''}</div></div>`;
  }

  function decisions() {
    return `${header('Engineering decisions','Compare each choice in the reviewed implementation with an alternative you could test.')}${
      project.decisions.map(([title,current,alternative,sourceRef]) => panel(
        `<h2>${escape(title)}</h2><div class="labs-split"><div><h3>Reviewed code</h3>${markup(current)}</div><div><h3>Alternative</h3>${markup(alternative)}</div></div>${ref(sourceRef)}`
      )).join('')
    }`;
  }

  function playground() {
    const simulator = project.simulate;
    const display = simulator.fixtures(simulation);
    const fields = simulator.fields(simInput);
    const field = item => {
      const attrs = ['maxlength','min','max','step','placeholder'].filter(key=>item[key]!==undefined);
      return `<label class="labs-field">${escape(item.title)}<input name="${escape(item.id)}" type="${escape(item.type || 'text')}" value="${escape(simInput[item.id])}"
        ${attrs.map(key=>`${key}="${escape(item[key])}"`).join(' ')}></label>`;
    };
    return `${header('Experiments','Browser-only simulation. Requests, records, clock and caches are classroom fixtures. Links in responses are displayed as text.')}
      ${panel(`<h2>Send a simulated request</h2><form data-form="simulate">
        <div class="labs-form-grid">
          <label class="labs-field">Operation<select name="route" data-control="sim-route">
            ${simulator.operations.map(({id,title}) => `<option value="${escape(id)}" ${id===simInput.route ? 'selected' : ''}>${escape(title)}</option>`).join('')}</select></label>
          ${fields.filter(item=>item.type!=='checkbox').map(field).join('')}</div>
        <div class="labs-controls">${fields.filter(item=>item.type==='checkbox').map(item => `<label><input type="checkbox" name="${escape(item.id)}" ${simInput[item.id] ? 'checked' : ''}> ${escape(item.title)}</label>`).join('')}
          <button class="solid-btn lime">Send request</button></div></form>`)}
      <div class="labs-split labs-sim-results">${panel(`<h2>${result ? 'Last request' : 'Example request'}</h2>${code(result?.request || simulator.describe(simulation,simInput))}`)}
      ${panel(`<h2>Response</h2>${result ? `<div role="status"><strong>${escape(result.statusLabel || 'HTTP '+result.status)}</strong>${code([Object.entries(result.headers).map(([key,val]) => key+': '+val).join('\n'),result.body===null ? '' : (typeof result.body==='string' ? result.body : JSON.stringify(result.body,null,2))].filter(Boolean).join('\n\n') || '(No response body)')}${markup(result.detail)}</div>` : '<p>Run an example to see its outcome.</p>'}`)}</div>
      ${panel(`<div class="labs-controls"><h2>Fixture state</h2>${simulator.controls.map(([id,label])=>action('sim-control',label,{value:id})).join('')}</div>
        ${markup(display.summary)}${display.tables.map(([name,columns,rows])=>markup(name,'h3')+(rows.length ? table(columns,rows.map(row=>row.map(escape))) : '<p>No fixture entries.</p>')).join('')}`)}
      ${(simulator.exercises || []).map(exerciseMarkup).join('')}`;
  }

  function exerciseMarkup(exercise) {
    const output = experimentResults.get(exercise.id);
    return panel(`<h2>${escape(exercise.title)}</h2>${markup(exercise.description)}
      <form data-form="experiment" data-id="${escape(exercise.id)}" class="labs-controls">
      <label class="labs-field">${escape(exercise.field)}<input name="argument" type="number" required min="${exercise.min}" max="${exercise.max}" step="1" value="${output?.argument ?? exercise.initial}"></label>
      <button class="outline-btn">${escape(exercise.button)}</button></form>
      ${output ? `<p role="status">${escape(output.summary)}</p>${output.rows.length ? table(output.headers,output.rows.map(row => row.map(escape))) : markup(output.empty)}` : ''}
      ${exercise.flow ? go('Play the function walkthrough',['flows',exercise.flow]) : ''}`);
  }

  function debug() {
    const [, title, prompt, choices, expected, explanation, sourceRef] = project.challenges[selectedChallenge];
    const order = Array.isArray(expected);
    return `${header('Debugging and practice','Predict the behavior first, then compare it with the implementation.')}
      ${panel(`<div class="labs-controls">${choose(project.challenges.map(([key,label],index) => ({id:String(index),title:label})),String(selectedChallenge),'debug')}
        <span>${Object.keys(projectState.challenges).length} / ${project.challenges.length} solved</span></div><h2>${escape(title)}</h2>${markup(prompt)}
        <form data-form="challenge"><div class="labs-checklist">${order ? choices.map((_,index) => `<label class="labs-field">Step ${index+1}<select name="step" required><option value="">Choose an operation</option>${choices.map(item => `<option>${escape(item)}</option>`).join('')}</select></label>`).join('') :
          choices.map(item => `<label><input type="radio" name="choice" value="${escape(item)}" required> ${escape(item)}</label>`).join('')}</div>
          <button class="solid-btn lime">Check answer</button></form>
        ${feedback!==undefined ? `<p role="status" class="labs-feedback">${feedback ? 'Correct. '+escape(explanation) : 'Try again. Trace the input and the next storage or method call.'}</p>` : ''}
        <details><summary>Read the explanation</summary>${markup(explanation)}${ref(sourceRef)}</details>`)}`;
  }

  function rebuild() {
    const items = project.rebuild;
    const item = items.find(([id]) => id===params[0]) || items[0];
    const [id,title,task,prerequisites,clues,tests,mistakes,sourceRef] = item;
    if (activeRebuild!==id) {
      activeRebuild = id;
      hints = 0;
      solution = false;
    }
    const next = items[items.indexOf(item)+1];
    return `${header('Rebuild '+project.title+' independently','Work in an empty project folder. Implement each milestone before opening the reference source.')}
      ${panel(`<div class="labs-controls">${choose(items.map(([key,label]) => ({id:key,title:label})),id,'rebuild')}<span>${Object.keys(projectState.rebuild).length} / ${items.length} complete</span></div>
      <h2>${escape(title)}</h2>${markup(task)}<h3>Review the prerequisites</h3><div class="labs-refs">${prerequisites.map(key => go(project.lessons.find(item => item.id===key).title,['lesson',key])).join('')}</div>
      <h3>Test your implementation</h3><ul>${tests.map(test => markup(test,'li')).join('')}</ul>
      <h3>Progressive hints</h3>${hints ? `<ol>${clues.slice(0,hints).map(clue => markup(clue,'li')).join('')}</ol>` : ''}
      <div class="labs-controls">${action('hint','Reveal next hint',{disabled:hints>=clues.length})}
        ${action('solution',solution ? 'Hide reference' : 'Unlock reference')}${action('milestone',projectState.rebuild[id] ? '✓ Complete · undo' : 'Mark milestone complete',{value:id,primary:!projectState.rebuild[id]})}</div>
      ${solution ? `<div class="labs-feedback"><h3>Compare your implementation</h3>${markup(mistakes)}${ref(sourceRef,'Open original implementation')}</div>` : ''}`)}
      ${next ? `<div class="labs-next">${go('Next · '+next[1],['rebuild',next[0]],'solid-btn')}</div>` : ''}`;
  }

  function interviewList() {
    const term = query.toLowerCase();
    return project.interview.filter(item => (!category || item.category===category) && (!onlySaved || projectState.saved[item.id]) &&
      (!term || [item.prompt,item.technical,item.category].some(value => value.toLowerCase().includes(term))));
  }

  function currentQuestion() {
    const list = interviewList();
    return list.find(item => item.id===params[0]) || list[Math.min(questionIndex, Math.max(0,list.length-1))];
  }

  function questionAnswer(item, open) {
    return `<details class="labs-interview-answer" ${open ? 'open' : ''}><summary>Model answers and follow-ups</summary>
      <h3>Beginner answer</h3>${markup(item.beginner)}<h3>Technical answer</h3>${markup(item.technical)}
      <h3>Common incorrect answer</h3>${markup(item.misconception)}<h3>Follow-up questions</h3><ol>${item.followups.map(q => markup(q,'li')).join('')}</ol>
      ${ref(item.ref,'Inspect supporting code')}</details>`;
  }

  function assessmentMarkup(item) {
    const evidence = model.interviewEvidence(item,projectState.answers[item.id] || '');
    const terms = values => values.map(value => `<code>${escape(value)}</code>`).join(', ');
    return `<div class="labs-feedback" role="status"><h3>Explanation check</h3>
      ${evidence.matches.length ? `<p>Source terms you mentioned ${terms(evidence.matches)}.</p>` : ''}
      ${evidence.missing.length ? `<p>Consider whether these source terms belong in your answer ${terms(evidence.missing)}.</p>` : ''}
      <p>The term check looks for wording from the model answer. Use the checklist to assess the meaning and reasoning.</p>
      <div class="labs-checklist"><label><input type="checkbox"> I explained the implementation involved.</label><label><input type="checkbox"> I described the sequence or state change accurately.</label><label><input type="checkbox"> I can answer a follow-up without reading.</label></div></div>`;
  }

  function interview() {
    const list = interviewList();
    const item = currentQuestion();
    const categories = [...new Set(project.interview.map(q => q.category))].map(name => ({id:name,title:name}));
    const pitch = params[0]==='pitch';
    return `${header('Interview practice',`${project.interview.length} questions based on the reviewed repository, with technical answers and follow-ups.`)}
      <div class="labs-controls">${go('Question bank',['interview'],'outline-btn')}${go('Project pitches',['interview','pitch'],'outline-btn')}
        ${pitch ? '' : action('mock',mock ? 'End mock interview' : 'Start mock interview',{primary:!mock})}</div>
      ${pitch ? project.pitches.map(([title,text]) => panel(`<h2>${escape(title)}</h2>${markup(text)}`)).join('') : `
      ${panel(`<form data-form="question-search" class="labs-controls">
        <label class="labs-field">Category${choose([{id:'',title:'All categories'},...categories],category,'category')}</label>
        <label class="labs-field">Search questions<input type="search" name="query" value="${escape(query)}"></label>
        <label><input type="checkbox" name="onlySaved" ${onlySaved ? 'checked' : ''}> Saved only</label>
        <button class="outline-btn">Apply filters</button></form>`)}
      ${item ? panel(`<div class="labs-controls">${mock ? `<span class="labs-counter">Question ${list.indexOf(item)+1} / ${list.length}</span>` :
        choose(list.map(q => ({id:q.id,title:q.prompt})),item.id,'question')}
        ${action('save-question',projectState.saved[item.id] ? 'Remove saved question' : 'Save question',{value:item.id})}</div>
        <span class="micro">${escape(item.category)}</span><h2>${escape(item.prompt)}</h2>
        ${mock ? `<form data-form="assess"><label class="labs-field">Your explanation<textarea name="answer" data-draft="${item.id}" rows="5" maxlength="12000" required>${escape(projectState.answers[item.id] || '')}</textarea></label><button class="solid-btn lime">Compare with the source-based answer</button></form>
          ${assessment===item.id ? assessmentMarkup(item)+questionAnswer(item,true) : ''}`
        : questionAnswer(item,false)}
        <div class="labs-controls labs-flow-controls">${action('question-prev','Previous',{disabled:list.indexOf(item)===0})}${action('question-next','Next question',{disabled:list.indexOf(item)===list.length-1})}</div>`)
          : panel('<p>No questions match your filters.</p>')}`}`;
  }

  function cards() {
    const now = Date.now();
    return project.lessons.filter(item => !recentlyReviewed.has(item.id) &&
      (allCards || !projectState.reviews[item.id] || projectState.reviews[item.id].due<=now));
  }

  function revision() {
    const due = model.progress(project,projectState).due;
    const list = cards();
    const item = list.find(item => item.id===cardId) || list[0];
    cardId = item?.id;
    return `${header('Flashcards and revision','Say or write your explanation before revealing it. Rate your recall to schedule another review.')}
      <div class="labs-controls">${action('review-mode',allCards ? 'Show due cards' : 'Review all cards')}${action('restart-cards','Restart session')}<span>${due} due · ${recentlyReviewed.size} reviewed this session</span></div>
      ${item ? panel(`<span class="micro">${escape(item.title)}</span><h2>${escape(item.recall[0])}</h2>
        ${reveal ? `<div class="labs-feedback" role="status">${markup(item.recall[1])}</div><div class="labs-controls">${['Again · 10 min','Hard · 1 day','Good · 3 days','Easy · 7 days'].map((label,index) => action('rate-card',label,{value:index})).join('')}</div>` :
          action('reveal-card','Reveal answer',{primary:true})}
        <div class="labs-controls labs-flow-controls">${go('Review the lesson',['lesson',item.id])}${action('skip-card','Next card',{disabled:list.length<2})}</div>`) :
        panel('<p>No cards remain in this session.</p>')}`;
  }

  function mastery() {
    const count = model.progress(project,projectState);
    const topics = model.topicList(project);
    const bookmarked = topics.filter(item => projectState.topics[item.id]?.saved);
    const due = topics.filter(item => {
      const record = projectState.topics[item.id];
      return record?.readyAt && !record.flags[7] && record.readyAt+7*model.day<=Date.now();
    });
    return `${header('Mastery and coverage','Review progress by concept, execution flow and annotated source block.')}
      <div class="labs-stats">${stats(`${count.mastered}/${count.total}`,'mastered topics')}${stats(`${count.read}/${count.ranges}`,'reviewed code blocks')}${stats(`${count.files}/${project.source.files.length}`,'fully reviewed source files')}${stats(count.due,'flashcards due')}</div>
      ${due.length ? panel(`<h2>Delayed recall ready</h2><div class="labs-refs">${due.map(item => go(item.title,item.link)).join('')}</div>`) : ''}
      ${panel(`<h2>Bookmarks</h2>${bookmarked.length ? `<div class="labs-refs">${bookmarked.map(item => go(item.title,item.link)).join('')}</div>` : '<p>Bookmark a lesson, flow or source block from its mastery checklist.</p>'}`)}
      ${panel(`<h2>Topic mastery</h2>${table(['Topic','Criteria'],topics.map(item => [go(item.title,item.link),`${topic(item.id).flags.filter(Boolean).length} / 8`]))}`)}
      ${panel(`<h2>Source coverage</h2>${table(['Path','Explained','Reviewed'],project.source.files.map(file => [
        ref([file.id,file.ranges[0]?.[0] || 1],file.path), file.ranges.length ? file.ranges.length+' blocks'+(file.coverageComplete===false ? ' · partial' : '') : 'Source available · annotation pending',
        `${file.ranges.filter(([start]) => projectState.read[model.rangeId(file.id,start)]).length} / ${file.ranges.length}`
      ]))}${markup(project.exclusions)}`)}
      ${panel(`<h2>Project progress backup</h2><p>Export your checklists, notes, bookmarks, challenge results and review dates. Import replaces this project’s local progress.</p>
        <div class="labs-controls">${action('export','Export progress')}<label class="labs-field">Import progress<input type="file" data-control="import" accept=".json,application/json"></label></div>
        <p class="labs-feedback" role="status">${escape(importMessage)}</p>`)}`;
  }

  const views = {overview,website:screenshotWalkthrough,lesson,flows,source:explorer,decisions,playground,debug,rebuild,interview,revision,mastery};
  let bound = false;
  function render(keepFocus = false) {
    const main = $('#main');
    const old = main.querySelector('.labs-page');
    const focused = keepFocus && old?.contains(document.activeElement) ? document.activeElement : null;
    const detailsOpen = keepFocus && main.querySelector('.labs-mastery-details')?.open;
    const codeLines = main.querySelector('.labs-code-lines');
    const codeScroll = codeLines?.scrollTop || 0;
    const oldFile = old?.querySelector('.labs-code-header span')?.textContent;
    main.innerHTML = `<div class="labs-page">${project ? `<div class="labs-shell">
      <aside class="labs-nav"><a class="labs-return" href="#labs">← Groundwork Labs</a><strong>${escape(project.title)}</strong>
      <nav aria-label="${escape(project.title)} course">${projectSections().map(([key,label]) =>
        `<a href="${url(key)}" ${section===key ? 'aria-current="page"' : ''}>${label}</a>`).join('')}</nav></aside>
      <div class="labs-content">${views[section]()}</div></div>` : catalog()}</div>`;
    const updatedCode = main.querySelector('.labs-code-lines');
    if (updatedCode) {
      const current = updatedCode.querySelector('[aria-current="location"]');
      if (main.querySelector('.labs-code-header span').textContent===oldFile) updatedCode.scrollTop = codeScroll;
      if (current.offsetTop < updatedCode.scrollTop || current.offsetTop+current.offsetHeight > updatedCode.scrollTop+updatedCode.clientHeight) {
        updatedCode.scrollTop = Math.max(0,current.offsetTop - updatedCode.clientHeight/3);
      }
    }
    if (detailsOpen) main.querySelector('.labs-mastery-details')?.setAttribute('open','');
    if (focused) {
      const attrs = ['data-action','data-control','data-value','data-check','data-topic','name','id'];
      const present = attrs.filter(key => focused.hasAttribute(key));
      if (present.length) {
        [...main.querySelectorAll('button, input, select, textarea')].find(node =>
          node.tagName===focused.tagName && present.every(key => node.getAttribute(key)===focused.getAttribute(key)))?.focus({preventScroll:true});
      }
    }
    if (!bound) {
      main.addEventListener('click',onClick);
      main.addEventListener('change',onChange);
      main.addEventListener('submit',onSubmit);
      bound = true;
    }
    newRun = false;
  }

  function setHash(...target) {
    const next = url(...target);
    if (location.hash===next) render(true);
    else location.hash = next;
  }

  function changeStep(index) {
    const max = activeTrace().steps.length-1;
    stepIndex = Math.min(max,Math.max(0,index));
    if (stepIndex===max) clearAnimation();
    newRun = true;
    render(true);
  }

  function play() {
    if (timer!==null) {
      clearAnimation();
      render(true);
      return;
    }
    if (stepIndex===activeTrace().steps.length-1) stepIndex = 0;
    timer = setInterval(() => changeStep(stepIndex+1),section==='website' ? 2800 : 1800);
    newRun = true;
    render(true);
  }

  function moveQuestion(offset) {
    const items = interviewList();
    const position = items.indexOf(currentQuestion());
    questionIndex = Math.max(0,Math.min(items.length-1,position+offset));
    assessment = '';
    if (items[questionIndex]) setHash('interview',items[questionIndex].id);
  }

  function mutate(field,key,value) {
    if (value===undefined) delete projectState[field][key];
    else projectState[field][key] = value;
    persist();
  }

  function toggleMark(field,key) {
    mutate(field,key,projectState[field][key] ? undefined : true);
    render(true);
  }

  function readForm(form,eventField) {
    const fields = new FormData(form);
    for (const field of project.simulate.fields(simInput)) {
      simInput[field.id] = field.type==='checkbox' ? fields.has(field.id) : String(fields.get(field.id));
    }
    simInput.route = String(fields.get('route'));
    if (eventField==='route') render(true);
  }

  function onClick(event) {
    const button = event.target.closest('.labs-page button[data-action]');
    if (!button || !project) return;
    const {action:name,value} = button.dataset;
    switch (name) {
      case 'show-screen-trace':
        $('#labs-website-trace').focus({preventScroll:true});
        $('#labs-website-trace').scrollIntoView({block:'start'});
        return;
      case 'play': play(); return;
      case 'next': clearAnimation(); changeStep(stepIndex+1); return;
      case 'previous': clearAnimation(); changeStep(stepIndex-1); return;
      case 'rewind': clearAnimation(); changeStep(0); return;
      case 'step': clearAnimation(); changeStep(Number(value)); return;
      case 'read': toggleMark('read',value); return;
      case 'bookmark': mutate('topics',value,{...topic(value),saved:!topic(value).saved}); break;
      case 'sim-control': {
        const control = project.simulate.controls.find(([id])=>id===value);
        simulation = control[2](simulation);
        if (value==='reset') result = null;
        break;
      }
      case 'hint': hints++; break;
      case 'solution': solution = !solution; break;
      case 'milestone': toggleMark('rebuild',value); return;
      case 'mock': mock = !mock; assessment = ''; break;
      case 'question-next': moveQuestion(1); return;
      case 'question-prev': moveQuestion(-1); return;
      case 'save-question': toggleMark('saved',value); return;
      case 'review-mode': allCards = !allCards; reveal = false; break;
      case 'restart-cards': recentlyReviewed.clear(); reveal = false; cardId = undefined; break;
      case 'skip-card': {
        const list = cards();
        cardId = list[(list.findIndex(card => card.id===cardId)+1)%list.length]?.id;
        reveal = false;
        break;
      }
      case 'reveal-card': reveal = true; break;
      case 'rate-card': {
        const rating = Number(value);
        const last = Date.now();
        mutate('reviews',cardId,{last,rating,due:last+model.reviewDelays[rating]});
        recentlyReviewed.add(cardId);
        reveal = false;
        break;
      }
      case 'export': exportProgress(); return;
    }
    render(true);
  }

  function onChange(event) {
    const input = event.target;
    if (!project || !input.closest('.labs-page')) return;
    const control = input.dataset.control;
    if (input.dataset.check!==undefined) {
      const id = input.dataset.topic;
      mutate('topics',id,model.toggleCheck(topic(id),Number(input.dataset.check)));
      render(true);
      return;
    }
    if (input.dataset.note) {
      const id = input.dataset.note;
      mutate('topics',id,{...topic(id),note:input.value});
      return;
    }
    if (input.dataset.draft) {
      mutate('answers',input.dataset.draft,input.value);
      return;
    }
    if (input.form?.dataset.form==='simulate') {
      readForm(input.form,input.name);
      return;
    }
    if (['lesson','flows','rebuild'].includes(control)) setHash(control,input.value);
    if (control==='question') { assessment = ''; setHash('interview',input.value); }
    if (control==='debug') {
      selectedChallenge = Number(input.value);
      feedback = undefined;
      render(true);
    }
    if (control==='import' && input.files.length) importProgress(input.files[0]);
  }

  function onSubmit(event) {
    const form = event.target;
    if (!project || !form.closest('.labs-page')) return;
    event.preventDefault();
    const fields = new FormData(form);
    switch (form.dataset.form) {
      case 'source-search': sourceQuery = String(fields.get('query')).trim(); break;
      case 'question-search':
        query = String(fields.get('query')).trim();
        category = form.querySelector('[data-control="category"]').value;
        onlySaved = fields.has('onlySaved');
        questionIndex = 0;
        assessment = '';
        if (params[0]) { setHash('interview'); return; }
        break;
      case 'simulate': {
        readForm(form);
        result = {...project.simulate.request(simulation,simInput),request:project.simulate.describe(simulation,simInput)};
        simulation = result.state;
        break;
      }
      case 'experiment': {
        const exercise = project.simulate.exercises.find(item=>item.id===form.dataset.id);
        const argument = Number(fields.get('argument'));
        experimentResults.set(exercise.id,{argument,...exercise.calculate(argument)});
        break;
      }
      case 'challenge': {
        const [id,,,,expected] = project.challenges[selectedChallenge];
        const ordered = fields.getAll('step');
        feedback = Array.isArray(expected)
          ? ordered.length===expected.length && expected.every((item,index) => ordered[index]===item)
          : fields.get('choice')===expected;
        if (feedback) mutate('challenges',id,true);
        const notice = form.parentElement.querySelector('[role="status"]') || document.createElement('p');
        notice.className = 'labs-feedback';
        notice.setAttribute('role','status');
        notice.textContent = feedback ? 'Correct. '+project.challenges[selectedChallenge][5] : 'Try again. Trace the input and the next storage or method call.';
        if (!notice.isConnected) form.after(notice);
        return;
      }
      case 'assess': {
        const item = currentQuestion();
        if (!item) return;
        mutate('answers',item.id,String(fields.get('answer')));
        assessment = item.id;
        break;
      }
    }
    render(true);
  }

  function exportProgress() {
    const payload = {format:'groundwork-labs-progress-v1',project:project.id,source:project.source.commit,progress:projectState};
    const blob = new Blob([JSON.stringify(payload,null,2)],{type:'application/json'});
    const link = document.createElement('a');
    const asset = URL.createObjectURL(blob);
    link.href = asset;
    link.download = `groundwork-labs-${project.id}-progress.json`;
    link.click();
    setTimeout(() => URL.revokeObjectURL(asset),1000);
  }

  async function importProgress(file) {
    const item = project;
    try {
      if (file.size > 8*1024*1024) throw new Error('The file is too large for a project progress backup.');
      const value = JSON.parse(await file.text());
      if (value?.format!=='groundwork-labs-progress-v1' || value.project!==item.id || value.source!==item.source.commit) {
        throw new Error('Choose a progress backup for this project and source snapshot.');
      }
      const data = model.normalize(value.progress,item,true);
      if (item!==project || section!=='mastery' || view!=='labs') return;
      if (!confirm(`Replace local ${item.title} progress with this backup?`)) {
        importMessage = 'Import canceled.';
      } else if (persist(item,data,true)) {
        sessions.set(item.id,data);
        projectState = data;
        importMessage = 'Project progress restored.';
      } else importMessage = 'Progress could not be saved.';
    } catch (error) {
      importMessage = error instanceof SyntaxError ? 'This file is not valid progress JSON.' : error.message;
    }
    if (item===project && section==='mastery' && view==='labs') render(true);
  }

  function reloadProgress(){
    sessions.clear();
    baselines.clear();
    if(project)projectState=read(project);
  }
  return {mount,leave:clearAnimation,dashboard,projectLink,reloadProgress};
})();
