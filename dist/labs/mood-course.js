"use strict";

const moodCourse = (() => {
  const f = 'frontend/src/';
  const j = 'src/main/java/com/moodtracker/';
  const c = f+'context/CoachContext.tsx';
  const p = f+'pages/';
  const controller = j+'controller/';
  const service = j+'service/';
  const topics = [
    ['landing',p+'LandingHero.tsx',"navigate('/onboarding')",'the onboarding button','The button opens another screen.','Its React click handler calls navigate with /onboarding.','Route transitions live in the browser. The active app does not call Spring on this click.','Observe the location change and confirm no API request.'],
    ['routes',f+'App.tsx','<Routes>','application routes','The URL selects a page.','BrowserRouter maps landing, onboarding and nested planner routes to components. Login is not mounted in this router.','A hosted static frontend needs a fallback to index.html for client-side paths.','Open /dashboard directly and confirm the host serves the SPA.'],
    ['onboarding',p+'OnboardingFlow.tsx','const next =','onboarding step progression','The onboarding form advances one panel at a time.','A component state counter controls four screens, then navigate switches to the dashboard.','The last routine text field is not wired to persistent planner state at this revision.','Enter a disposable routine and compare it with the routines list.'],
    ['restore',c,'const readState','browser snapshot restoration','The browser remembers planner state.','readState merges parsed localStorage data into the default CoachState and catches unreadable JSON.','A shallow merge adds defaults at the top level. Nested migrations and multi-tab synchronization need explicit handling.','Check a new browser profile, then reload a profile with saved fixture state.'],
    ['storage',c,'window.localStorage.setItem','persisting planner changes','React saves a copy after a state change.','The CoachProvider effect serializes state to localStorage after rendering changes.','Browser-local data is available to scripts on the same origin. Cross-device syncing needs a separate authenticated design.','Change a setting in a disposable profile and compare the state after refresh.'],
    ['today',p+'Dashboard.tsx',"navigate('/mood-cycle')",'opening the check-in','The Add button opens the check-in.','Dashboard uses React Router navigation to /mood-cycle, where MoodCycleLog reads CoachContext.','Navigation can be fast offline because this screen is assembled from local state.','Inspect the link destination and visible energy and mood values.'],
    ['energy',p+'MoodCycleLog.tsx','setEnergy(level)','selecting energy','A button updates the selected intensity.','MoodCycleLog calls the context setter when a level is selected and derives the active class from the state.','This is user-entered planning context. Treat it as product input rather than a clinical measurement.','Select a different fixture level and verify the active button and reload behavior.'],
    ['mood',p+'MoodCycleLog.tsx','setMood(tag)','choosing a mood tag','A tag changes the mood shown on screen.','The callback changes a context field. The storage effect persists it locally. It does not call POST /api/moods.','The active frontend tag vocabulary differs from the backend MoodType enum. A future API integration needs an explicit mapping.','Select a tag and check that the Network panel shows no mood POST.'],
    ['cycle',c,'const calculatePhaseLabel','calculating a phase label','The app maps a day number to a label.','The code compares cycleDay with fixed cutoffs at 5, 13 and 16 before choosing a display label.','The fixed labels are UI heuristics. Avoid relying on them for medical decisions.','Check the exact UI labels just below and above a cutoff using sample day numbers.'],
    ['move',c,'const moveTask:','moving a local task','The planner checks that the new slot is allowed.','moveTask checks completion, move count, deadline, and proximity to other active tasks before updating the task and move history.','A concurrent or synced version should enforce deadlines on the server as well.','Compare draft cases at the move limit and on either side of a deadline.'],
    ['complete',c,'const completeTask','completing a task','Completing a task marks it done and records when.','The callback toggles completed, sets or clears completedAt, and renders feedback through flash state.','A toggle command can behave differently from an idempotent set-completed request in a future backend integration.','Toggle a fixture task twice and inspect the resulting completedAt values.'],
    ['routine',c,'const updateRoutineStatus','logging a routine','A routine gets one current entry for the day.','The callback removes a same-day historical entry and adds the latest status and reason.','A stable day boundary and unique user/routine/day key would matter for server synchronization.','Log two statuses on one day and verify the history keeps the latest value.'],
    ['coach',c,'const adjustMyDay','suggesting a lighter plan','The planner may move a task after a check-in.','A heuristic considers energy and mood, then picks a movable task scheduled today and searches a valid future slot.','The rules are transparent and should preserve user control. They are distinct from the backend prediction service.','Compare a steady day with a low-energy day using fixture tasks.'],
    ['stats',c,'const buildWeeklyStats','building local history charts','The history shows seven days of activity.','The function counts completed tasks, routine history, and adjustments by date, then caps scaled chart values at 100.','A scaled chart score differs from a raw event count. Local-time labels and UTC date keys can diverge.','Use fixture events near a date boundary and check day attribution.'],
    ['export',c,'const exportData','exporting planner data','The browser downloads a data file.','The code serializes state to a Blob, clicks a download link and revokes its object URL.','Exports may contain private notes. Keep exports separate from application assets and repository files.','Inspect a synthetic export and verify no network request is emitted.'],
    ['client',f+'services/AxiosInterceptor.ts','baseURL:','configuring the API client','The client has a shared base address.','The axios instance points at localhost:8081/api and is shared by service wrappers.','Deployed frontend builds need an environment-configurable HTTPS origin. Existing active planner views still use CoachContext.','Check the bundled base URL and verify what origin a service request uses.'],
    ['login',controller+'AuthController.java','public ResponseEntity<AuthResponse> login','authenticating an API client','The backend validates credentials before issuing a token.','The controller authenticates a validated DTO through Spring, looks up the user and returns an AuthResponse carrying token and user ID.','Keep tokens out of logs and use distinct limited-life credentials per environment.','Check a permitted test login and a rejected login with a throwaway account.'],
    ['filter',j+'config/SecurityConfig.java','.authorizeHttpRequests','authenticating API requests','Most API requests require a signed-in caller.','The security chain permits register and login and requires authentication on other routes. It uses stateless request authentication.','Authentication establishes who called. The backend still needs a per-record ownership rule.','Verify a protected route rejects an unsigned request and audit owner checks separately.'],
    ['user',service+'UserService.java','passwordEncoder.encode','storing passwords','The account service stores a password hash.','UserService applies its PasswordEncoder when creating a user. SecurityConfig provides BCryptPasswordEncoder.','A response DTO should omit hashes and other internal account data.','Assert password properties are omitted from outbound account JSON.'],
    ['record',controller+'MoodController.java','public ResponseEntity<Mood> recordMood','writing a mood through the API','A separate Spring endpoint accepts a mood record.','The API binds a Mood entity from the request and calls MoodService. The active MoodCycleLog component does not invoke this endpoint.','Use a validation DTO and derive the record owner from the authenticated principal.','Verify DTO validation and ownership before enabling write traffic.'],
    ['save',service+'MoodService.java','mood.setTimestamp','timestamping the mood write','The server records when it receives the mood.','MoodService sets LocalDateTime.now and passes the entity to the JPA repository.','Use a controllable clock and define timestamp semantics for timezone conversion.','Check a write with a fixed clock and confirm the stored timestamp.'],
    ['index',j+'model/Mood.java','idx_moods_user_timestamp','indexing mood history','Mood rows are grouped for quick lookup by user and time.','The Mood mapping declares an index over user_id and timestamp and stores MoodType by enum name.','Schema migrations and a real query plan should validate the physical index. Enum changes can affect old rows.','Inspect the test database schema and a representative ordered query.'],
    ['range',j+'repository/MoodRepository.java','findByUserIdAndTimestampBetween','loading a date range','Personal history can be queried for an interval.','Spring Data derives predicates from the method name, using userId and timestamp range arguments.','Queries need trusted owner input and a documented interval/timezone policy.','Use records before, within and after a fixture interval.'],
    ['analytics',service+'AnalyticsService.java','public MoodAnalytics analyzeMoodTrends','aggregating backed mood records','The backend summarizes stored mood entries.','AnalyticsService produces mood analytics from the stored date range. The frontend history currently builds its own local chart.','Document empty-data behavior and keep fixture charts distinguishable from database-backed results.','Test a well-known small record set and an empty range independently.'],
    ['reschedule',service+'ReschedulingService.java','public List<RescheduleSuggestionResponse> getSuggestions','generating server-side reschedule suggestions','The backend can propose new times.','The rescheduling service produces suggestion DTOs for a user and optional task. This is separate from the local adjustMyDay helper.','A proposal and an accepted change should be distinct operations, with a fresh conflict check at apply time.','Verify that opening suggestions and accepting a suggestion have different persistence effects.'],
    ['notify',service+'NotificationService.java','@Scheduled(fixedRate','checking for due reminders','A timer checks for reminders on the backend.','A Spring scheduled method is configured to run at a fixed interval independently of React page visits.','Use a safe preview policy for email, push, and WebSocket delivery. Multiple instances can repeat work without coordination.','Use mock delivery in tests and verify scheduler behavior without sending messages.'],
    ['docker','Dockerfile','FROM maven','building the backend container','Maven builds the server JAR and the final image runs it.','A multi-stage Java 17 Dockerfile packages the Spring app, then runs the JAR with the cloud PORT when supplied.','A successful image build says nothing about isolation, database configuration, or schema readiness.','Check container startup and an authenticated smoke flow with synthetic PostgreSQL data.']
  ];

  const flows=[
    ['open','Open the homepage',[
      ['browser','router','Load the frontend document','GET /','The host serves HTML and the built React bundle.', 'routes'],
      ['router','browser','Render the landing component','/ → LandingHero','The browser mounts the landing route. This view does not call the Spring API.', 'landing'],
      ['router','storage','Initialize planner state','localStorage → CoachProvider','The provider restores saved data or seeds the demo state.', 'restore']
    ]],
    ['onboard','Open onboarding',[
      ['browser','router','Navigate to onboarding','/onboarding','Clicking the landing button transitions to the onboarding route.', 'landing'],
      ['router','browser','Advance component state','step = 1 → 2','The onboarding button advances an in-memory panel. Entering the dashboard is another client-side navigation.', 'onboarding'],
      ['browser','storage','Keep existing state','No API request','The planner uses the CoachProvider snapshot. Onboarding does not create a backend account.', 'restore']
    ]],
    ['today','Open Today',[
      ['browser','router','Open the planner','/dashboard','React mounts Dashboard inside the shared layout.', 'routes'],
      ['router','storage','Read planner context','CoachProvider state','The page renders available tasks and routines with the current sample or saved values.', 'restore'],
      ['router','browser','Render the Add control','navigate(/mood-cycle)','The next interaction opens the check-in screen.', 'today']
    ]],
    ['log','Open the mood and energy check-in',[
      ['browser','router','Click Add','/mood-cycle','The dashboard handler navigates locally.', 'today'],
      ['router','browser','Render energy and mood controls','MoodCycleLog reads useCoach()','The page marks the current values as selected.', 'energy'],
      ['browser','storage','Wait for a selection','No API request','The browser already has the context state. There is no database lookup for the page.', 'storage']
    ]],
    ['select','Select a mood tag',[
      ['browser','router','Click a tag','setMood(tag)','The click calls the setter supplied by CoachContext.', 'mood'],
      ['router','storage','Persist the new state','localStorage.setItem(...)','The provider saves the serialized state after the update.', 'storage'],
      ['storage','browser','Show the new selection','No POST /api/moods','The browser marks the selected tag and can restore it after refresh.', 'restore']
    ]],
    ['plan','Open Plan',[
      ['browser','router','Open the plan route','/plan','React matches TasksPage.', 'routes'],
      ['router','storage','Use the local task list','CoachProvider.tasks','Move and completion controls act on local task records.', 'move'],
      ['storage','browser','Render the task feedback','setState → flash','A completion updates the task and timestamp, then the provider saves a local copy.', 'complete']
    ]],
    ['history','Open History',[
      ['browser','router','Open history','/history','The route uses AnalyticsPage.', 'routes'],
      ['router','storage','Compute the chart from local history','Seven day buckets','Counts of completed tasks, routines and adjustments are read from CoachContext.', 'stats'],
      ['storage','browser','Show chart and export controls','Export uses a JSON Blob','The active page renders derived local state. A user may download a browser-side backup.', 'export']
    ]],
    ['api','Call the separate Mood API',[
      ['client','spring','Authenticate the request','Authorization: Bearer [test credential]','The Spring security chain checks authentication before controller dispatch.', 'filter'],
      ['spring','db','Save a mood record','POST /api/moods','The controller delegates to MoodService, which assigns a timestamp and uses the repository.', 'save'],
      ['spring','client','Return the saved record','200 JSON','This is a backend route example. It is not triggered by the current check-in page.', 'record']
    ]]
  ];
  const lessons=[
    ['ui','Routes and onboarding',['landing','routes','onboarding'],['net-http'],[],'Think of the router as a directory that tells the browser which room to open.'],
    ['state','React state and browser storage',['restore','storage','mood','energy','cycle'],['methods'],['ui'],'A shared notebook is visible from multiple rooms. The provider holds the editable copy.'],
    ['planning','Planner rules and routines',['today','move','complete','routine','coach'],['collections'],['state'],'A planner can check a proposed move before writing it into a schedule.'],
    ['history','Charts and exports',['stats','export'],['api-dto'],['state'],'A chart is a summary of events rather than an independent database.'],
    ['auth','Spring API and authentication',['client','login','filter','user'],['spring-mvc','security-basics','security-jwt'],['ui'],'Authentication is checking an identity at the entrance. Authorization is checking the room that identity may enter.'],
    ['jpa','Mood persistence and range queries',['record','save','index','range'],['jpa-entity','jpa-repo','jpa-tx'],['auth'],'A database row is the server-side record. The repository is the interface the service uses to read or write it.'],
    ['services','Analytics, scheduling and backend integration',['analytics','reschedule','notify'],['spring-layers','test-integration'],['jpa','history'],'The API can prepare a recommendation while the user keeps the final scheduling decision.'],
    ['deploy','Deployment readiness',['docker','filter'],['docker-image','cloud-deploy'],['auth','jpa'],'The container is the package. The environment, database and verification are how you operate it.']
  ];

  return compileProjectCourse(moodSource,{
    id:'moodtracker',title:'MoodTracker',subtitle:'FeelSync planner and Spring API',defaultTopic:'routes',
    description:'Click through the current FeelSync experience, then trace the Spring Boot API and the work needed to connect it.',
    stack:['React','TypeScript','Spring Boot','Java 17','PostgreSQL'],
    source:moodSource,topics,lessons,flows,
    actors:[['browser','Browser','landing'],['router','React / Router','routes'],['storage','Browser storage','storage'],['client','API client','client'],['spring','Spring Boot','filter'],['db','PostgreSQL','index']],
    architecture:{columns:[['browser'],['router'],['storage']],branches:[['client','spring'],['spring','db']]},
    scope:'The active planner uses React context and browser storage. The source also contains a separate Spring Boot API with PostgreSQL. The current app router does not expose the deferred login page, and the active check-in does not send POST /api/moods.',
    exclusions:'The snapshot excludes runtime data, lockfiles and binary media. Where a repository file is listed without an explanation, the explorer identifies its annotation status.',
    routes:[
      ['POST','/api/auth/login','Login request','200 with AuthResponse when accepted','login'],
      ['POST','/api/moods','Mood JSON','200 on a successful saved record','record'],
      ['GET','/api/moods/user/{userId}/range','User and time limits','JSON list','range'],
      ['GET','/api/analytics/mood/{userId}','User and time limits','MoodAnalytics JSON','analytics']
    ],
    schema:{title:'Browser planner state and PostgreSQL mood records',rows:[
      ['CoachState','TypeScript object','Browser-local state','restore'],['moods.user_id','String','Required; also part of the time index','index'],
      ['moods.timestamp','LocalDateTime','Assigned during the API write','save'],['moodType','Enum','Persisted as the enum name','index']
    ],examples:[['Browser path','MoodCycleLog → CoachProvider → localStorage'],['Independent API path','MoodController → MoodService → MoodRepository → PostgreSQL']]},
    decisions:[['Browser-only planner versus a synced data model','storage'],['Frontend mood tags versus the API enum','mood'],['Authentication and record ownership','filter'],['Derived time ranges and timezone policy','range'],['User-confirmed suggestions','reschedule'],['Container startup versus application readiness','docker']],
    rebuild:[
      ['routes','Render the real navigation structure','Start with a React router and the landing/onboarding/dashboard pages.',['ui'],['Make a route map first.','Test reloads on nested paths.'],['The planner route renders on direct navigation.','Onboarding advances without an API call.'],'routes'],
      ['store','Persist fixture state','Implement versioned context storage for a synthetic planner.',['state'],['Validate parsed JSON before loading it.','Make first-run defaults explicit.'],['A selection survives reload.','Invalid state opens a recovery path.'],'storage'],
      ['rules','Enforce safe planner operations','Add completion, deadlines and explicit confirmation for moves.',['planning'],['Extract a scheduling predicate.','Test exact boundaries.'],['Completed tasks do not move.','The next slot never exceeds the deadline.'],'move'],
      ['api','Build a separately tested API','Create a DTO, service and owner-scoped repository API.',['auth','jpa'],['Get identity from Spring Security.','Use an injectable clock.'],['A saved entry carries the authenticated owner.','A different account cannot read it.'],'record'],
      ['connect','Connect one screen deliberately','Replace one browser-only flow with an authenticated API integration.',['history','deploy'],['Define mood tag mapping.','Decide how local drafts recover after an API failure.'],['Network errors preserve drafts.','No other account can see the test entry.'],'mood']
    ],
    challenges:[
      ['local','Locate persistence','Where does a mood-tag click save its active value?',['PostgreSQL','Browser storage','Spring session'],'Browser storage','mood'],
      ['ownership','Find the authorization boundary','What does stateless authentication establish by itself?',['Who is calling','Which records belong to the caller','Whether mobile charts are accurate'],'Who is calling','filter'],
      ['export','Trace export','What represents the browser download?',['Email attachment','Blob and object URL','Spring filesystem upload'],'Blob and object URL','export'],
      ['date','Find chart boundary assumptions','Which detail needs a date-boundary test?',['UTC date keys versus local labels','Java classpath name','CORS request method'],'UTC date keys versus local labels','stats']
    ],
    pitches:[['30 seconds','MoodTracker currently includes a FeelSync React planner backed by browser storage and a separate Spring Boot/PostgreSQL API. The Labs course follows both and explains exactly where a production integration needs work.'],['Architecture discussion','Start at the router, follow CoachContext updates, then trace the independent Spring controllers and repositories. End with user ownership, secure environment settings and a staged integration plan.']],
    simulate:fixtureCourseSimulator({
      summary:'All interactions here use synthetic planner state and API examples.',
      operations:[
        {id:'tag',title:'Select a mood tag',request:'Browser event → setMood(tag)',fields:[{id:'tag',title:'Demo mood tag',placeholder:'Focused'}],
          run:input=>({statusLabel:'Browser update',body:{localMood:input.tag || 'Focused',networkRequests:0},detail:'The browser changes planner state and writes a local snapshot.'})},
        {id:'record',title:'Model POST /api/moods',request:'POST /api/moods · bearer-authenticated API fixture',fields:[{id:'credential',title:'Include simulated authentication',type:'checkbox'}],
          run:input=>input.credential ? {status:200,body:{id:'demo-mood',userId:'demo-owner',moodType:'FOCUSED'},detail:'Illustrative response. This experiment does not call the app backend.'}
            : {status:403,body:null,detail:'The fictional request did not establish an authenticated identity.'}}
      ]
    }),
    screen:typeof extraLabScreens==='undefined' || !extraLabScreens.mood ? null : {
      assets:extraLabScreens.mood,
      shortcuts:[['open','Open landing'],['onboard','Onboarding'],['today','Today'],['log','Check in'],['plan','Plan'],['history','History'],['api','Separate API']],
      scenes:[
        ['open','Open the homepage','GET /','landing','open'],['onboard','Open onboarding','Browser navigation','onboarding','onboard'],
        ['today','Open Today','Browser navigation','today','today'],['log','Open the mood check-in','Browser navigation','mood','log'],
        ['select','Select a mood tag','Browser storage','mood','select','mood-selected'],['plan','Open Plan','Browser storage','plan','plan'],
        ['history','Open History','Browser storage','history','history'],['api','Trace a separate API client','POST /api/moods','mood','api']
      ],
      actions:{'*':{onboard:['Open onboarding','onboard'],today:['Open Today','today'],log:['Open check-in','log'],tag:['Select a demo mood tag','select'],plan:['Open Plan','plan'],history:['Open History','history']}}
    }
  });
})();
