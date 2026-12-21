"use strict";

const snipWebsite = (() => {
  if (typeof snipScreenAssets==='undefined') return null;
  const flow = id => snipFlows.find(item => item.id===id).steps;
  const ui = (title,state,description,line) => ['browser','browser',title,state,description,['browser',line]];
  function opening() {
    return [
      ['browser','spring','The browser opens Snip','GET /','The embedded Spring Boot server serves the welcome page from static/index.html. This is a page load and does not enter the shorten or redirect controller.',['html',1]],
      ['spring','browser','The browser loads styles and behavior','GET /css/style.css · GET /js/main.js','The HTML references both files. The JavaScript and styles are served as static assets. There is no link lookup, cache read or click write in this request.',['html',7]],
      ui('Snip connects its controls','DOMContentLoaded → event handlers ready','The browser has built the DOM. main.js attaches listeners to the creation form, advanced options, copy button and analytics form.',1)
    ];
  }
  const create = flow('create');
  const alias = flow('alias');
  const redirect = flow('hit');
  const analytics = flow('analytics');
  const aliasRedirect = redirect.map(step => step.map(value => typeof value==='string'
    ? value.replace(/\/ba\b/g,'/Docs').replace(/url:ba\b/g,'url:Docs') : value));
  const scenes = [
    {id:'open', title:'Open the Snip homepage', http:'GET /', frames:['home'], steps:opening()},
    {id:'enter-url', title:'Enter a long URL', http:'Browser only', frames:['filled'], steps:[
      ui('The URL stays in the form','originalUrl = https://example.org/docs','Typing sets the input value. The submit handler reads that value later, when you click Shorten. Snip hasn’t received an API request.',39)
    ]},
    {id:'empty-url', title:'Click Shorten with a blank input', http:'Browser validation', frames:['home'], steps:[
      ['browser','browser','The browser blocks the submit','required URL field is empty','The native form constraint stops the submit event. Click the URL field to enter the fixture URL, then try Shorten again. The backend has not been called.',['html',26]]
    ]},
    {id:'options', title:'Open Advanced Options', http:'Browser only', frames:['advanced'], steps:[
      ui('The browser reveals two inputs','advanced-options.style.display = "grid"','The click handler shows the alias and expiry fields locally. The screenshot is filled with example values. Both fields are added to the payload only when the form is submitted.',25),
      ['browser','browser','Prepare an alias and expiry','customAlias = Docs · expiry = 2026-01-01T10:01:00','HTML checks the alias pattern and collects a local date-time. JavaScript appends seconds to the date-time value when it assembles the POST body.',['browser',39]]
    ]},
    {id:'close-options', title:'Hide Advanced Options', http:'Browser only', frames:['filled'], steps:[
      ui('The browser hides the controls','advanced-options.style.display = "none"','The handler only changes visibility and label. In a live form, hiding the controls does not clear values already entered. This walkthrough returns to its original sample input.',25)
    ]},
    {id:'shorten', title:'Click Shorten', http:'POST /api/shorten', frames:['sending'], done:'created', steps:[
      ...create,
      ui('Snip displays the short link','shortUrlDisplay.href = http://localhost:8080/ba','The success handler fills the result link, makes the result panel visible and restores the submit button.',58)
    ]},
    {id:'shorten-alias', title:'Click Shorten with an alias and expiry', http:'POST /api/shorten', frames:['sending-alias'], done:'created-alias', steps:[
      ...alias.map((step,index) => index===0
        ? [step[0],step[1],step[2],'{"originalUrl":"https://example.org/docs","customAlias":"Docs","expiry":"2026-01-01T10:01:00"}',step[4],step[5]]
        : step),
      ui('Snip displays the chosen alias','shortUrlDisplay.href = http://localhost:8080/Docs','The browser displays the link returned by Spring Boot. It makes the same result panel available for a generated code or a custom alias.',58)
    ]},
    {id:'copy', title:'Click Copy', http:'Browser only', frames:['created'], done:'copied', steps:[
      ui('Read the displayed link','shortUrlDisplay.textContent = http://localhost:8080/ba','The Copy handler passes the visible link to navigator.clipboard.writeText. There is no API request.',84),
      ui('Confirm the clipboard write','Promise resolves → Copy becomes Copied!','After the browser clipboard write resolves, main.js updates the button and displays a toast. This lesson uses a fixture clipboard.',86)
    ]},
    {id:'copy-alias', title:'Click Copy on an alias link', http:'Browser only', frames:['created-alias'], done:'copied-alias', steps:[
      ui('Read the displayed alias link','shortUrlDisplay.textContent = http://localhost:8080/Docs','The handler uses the displayed URL, so copying a custom alias follows the same local browser path as a generated code.',84),
      ui('Confirm the clipboard write','Promise resolves → Copy becomes Copied!','main.js temporarily changes the Copy label and shows a toast. No request reaches Spring Boot.',86)
    ]},
    {id:'follow', title:'Open the generated short link', http:'GET /ba', frames:['created'], steps:redirect},
    {id:'follow-alias', title:'Open the custom alias link', http:'GET /Docs', frames:['created-alias'], steps:aliasRedirect},
    {id:'analytics-entry', title:'Enter the analytics code', http:'Browser only', frames:['analytics-ready'], steps:[
      ui('Fill the analytics form','analyticsCode = ba','The form has a required text input. You can supply the sample code or a short URL. The code is read and normalized when you click Track.',97)
    ]},
    {id:'empty-analytics', title:'Click Track with a blank input', http:'Browser validation', frames:['home'], steps:[
      ['browser','browser','The browser blocks the analytics form','analyticsCode is empty','The required text input stops submission. Click the field to fill the example code. The backend has not read analytics.',['html',59]]
    ]},
    {id:'track', title:'Click Track', http:'GET /api/analytics/ba', frames:['analytics-sending'], done:'analytics-result', steps:
      analytics.map((step,index) => {
        if (index===2) return [step[0],step[1],step[2],'clickCount = 1 · createdAt = 2026-01-01T10:00:00',step[4],step[5]];
        if (index===3) return [step[0],step[1],step[2],'200 OK · Total Clicks: 1',step[4],step[5]];
        return step;
      })
    }
  ];
  function hotspots(id) {
    const isAlias = id.endsWith('-alias');
    const hasAliasFields = id==='advanced' || isAlias;
    const hasCode = id==='analytics-ready' || id==='analytics-result';
    const hasUrl = id==='filled' || id==='advanced';
    const controls = {
      url:['Enter a sample URL',hasAliasFields ? 'options' : 'enter-url'],
      shorten:['Click Shorten',hasUrl ? (hasAliasFields ? 'shorten-alias' : 'shorten') : 'empty-url'],
      options:[hasAliasFields ? 'Hide Advanced Options' : 'Open Advanced Options',hasAliasFields ? 'close-options' : 'options'],
      alias:['Inspect the alias field','options'], expiry:['Inspect the expiry field','options'],
      follow:['Open the short link',isAlias ? 'follow-alias' : 'follow'],
      copy:['Click Copy',isAlias ? 'copy-alias' : 'copy'],
      analyticsInput:['Enter the analytics code','analytics-entry'],
      track:['Click Track',hasCode ? 'track' : 'empty-analytics']
    };
    return Object.entries(snipScreenAssets.frames[id].boxes).map(([key,box]) => {
      const [label,target] = controls[key];
      return {key,label,target,box};
    });
  }
  return {
    ...snipScreenAssets, scenes, hotspots,
    shortcuts:[
      ['open','Open page'],['shorten','Create link'],['shorten-alias','Create with alias'],['follow','Follow link'],['track','Track analytics']
    ]
  };
})();
