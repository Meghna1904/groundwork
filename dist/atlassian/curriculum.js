"use strict";

const atlPart = number => parts.find(part => part.number === number).ids;
const atlTracks = [
  ["java", "Advanced Java", [1, 14], [], [], "JVM profiling, newer stable releases and memory investigations"],
  ["dsa", "DSA & computational thinking", [12], [], ["java"], "250 fully worked problems, including tries, union find and production data structures"],
  ["cs", "Computer science fundamentals", [4, 5], ["runtime", "memory", "linux-shell", "linux-process"], [], "CPU cache behavior and HTTP/3"],
  ["design", "Software engineering & low-level design", [13], [], ["java"], "Domain modeling, compatibility, ADRs and competing designs"],
  ["backend", "Spring Boot & backend engineering", [6, 7], ["jpa-jdbc", "jpa-tx", "prod-redis-atomic"], ["java", "cs"], "OAuth/OIDC, gRPC, WebSockets, gates and multi-tenancy"],
  ["db", "Database engineering", [2, 8], ["prod-redis-keys", "prod-cache-aside"], ["cs"], "MVCC, B-tree execution, replication, recovery, search and vector storage"],
  ["distributed", "Distributed systems", [], ["sd-queue", "sd-consistency", "sd-resilience", "prod-kafka-log", "prod-kafka-groups", "prod-spring-kafka", "prod-event-reliability", "atl-raft-quorum"], ["backend", "db"], "Log replication in depth, sagas, fencing, backpressure and distributed scheduling"],
  ["system", "High-level system design", [11], [], ["backend", "distributed"], "30 progressive cases from URL shorteners to AI platforms"],
  ["infra", "Cloud, DevOps & infrastructure", [10], [], ["cs", "professional"], "Kubernetes, Terraform, AWS, release strategies and infrastructure cost"],
  ["sre", "Production engineering & SRE", [], ["spring-actuator", "cloud-observe", "prod-observe", "j14-debugging"], ["infra", "backend"], "OpenTelemetry, SLOs, error budgets and recovery"],
  ["security", "Security engineering", [], ["linux-permissions", "net-tls", "security-basics", "security-chain", "security-password", "security-jwt", "security-web", "test-security"], ["backend"], "Threat modeling, tenant isolation, supply-chain controls and defensive code repair"],
  ["testing", "Testing & software verification", [9], [], ["java"], "Contract, property-based and mutation testing, failure injection and load testing"],
  ["ai", "AI-native backend engineering", [], ["atl-ai-output"], ["backend", "testing"], "Tokens, retrieval, bounded tools/MCP, evaluation, cost and recovery"],
  ["agents", "Engineering with AI coding agents", [], ["git-model", "git-github", "test-quality", "design-refactor", "prod-sdlc"], ["testing", "professional"], "Repository comprehension, specifications, evidence-based reviews and independent implementation"],
  ["debug", "Debugging & unfamiliar codebases", [], ["net-debug", "j14-debugging", "j14-jvm-diagnostics", "sql-locks", "jpa-locks", "prod-event-reliability"], ["backend", "db", "testing"], "Hands-on cases with code, logs, metrics and traces"],
  ["performance", "Performance engineering", [], ["dsa-complexity", "sql-explain", "jpa-production", "j14-jvm-diagnostics", "sd-estimation", "prod-observe"], ["db", "sre"], "Benchmarking, percentiles and regression detection"],
  ["ownership", "Product engineering & ownership", [], ["prod-sdlc", "prod-agile", "sd-requirements", "prod-observe"], ["design", "testing"], "Product metrics, incident ownership, stakeholder updates and STAR practice"],
  ["professional", "Open source & professional engineering", [3], ["prod-sdlc"], [], "Realistic issue-to-PR exercises, design proposals and portfolio evidence"]
].map(([id, title, partNumbers, selected, prerequisites, next]) => ({
  id, title, lessons: [...new Set([...partNumbers.flatMap(atlPart), ...selected])], prerequisites, next
}));

const atlPhases = [
  ["Jan–Mar 2027", "Build the foundation", "2027-01", 60, ["java", "db", "backend", "cs", "dsa"], ["runtime", "sql-select", "spring-backend", "os-processes", "dsa-arrays-hash", "collections", "sql-joins", "spring-mvc", "net-http", "dsa-pointers-window"]],
  ["Apr–Jun 2027", "Build reliable services", "2027-04", 100, ["backend", "design", "testing", "security"], ["api-rest", "design-srp", "prod-redis-keys", "test-junit", "security-basics", "api-reliable", "test-integration"]],
  ["Jul–Sep 2027", "Debug and optimize", "2027-07", 150, ["java", "db", "debug", "performance"], ["j14-memory", "j14-executors", "j14-jvm-diagnostics", "sql-explain", "j14-debugging", "sql-locks"]],
  ["Oct–Dec 2027", "Design distributed services", "2027-10", 200, ["distributed", "system"], ["prod-kafka-log", "prod-event-reliability", "sd-requirements", "sd-estimation", "sd-consistency", "atl-raft-quorum"]],
  ["Jan–Mar 2028", "Build AI-native services", "2028-01", 250, ["ai", "agents", "testing"], ["atl-ai-output", "test-quality", "git-github"]],
  ["Apr–Jun 2028", "Operate and scale projects", "2028-04", 250, ["infra", "sre", "performance", "distributed"], ["docker-container", "ci-pipeline", "cloud-deploy", "prod-observe", "sd-resilience"]],
  ["Jul–Sep 2028", "Practice interview rounds", "2028-07", 250, ["debug", "system", "ownership", "professional"], ["net-debug", "design-lld", "sd-snip", "prod-sdlc"]],
  ["Oct–Dec 2028", "Prepare applications", "2028-10", 250, ["ownership", "professional", "debug"], ["prod-agile", "git-github", "j14-debugging"]]
];

const atlPrerequisites = {
  collections: ["objects"], "sql-joins": ["sql-select"], "sql-explain": ["sql-indexes"],
  "sql-locks": ["sql-isolation"], "spring-backend": ["methods"], "spring-mvc": ["spring-backend", "net-http"],
  "api-rest": ["spring-mvc"], "api-reliable": ["api-rest", "jpa-tx"], "jpa-tx": ["sql-acid", "jpa-jdbc"],
  "test-junit": ["methods"], "test-integration": ["test-junit", "jpa-tx"], "test-quality": ["test-junit"],
  "j14-memory": ["threads", "concurrency"], "j14-executors": ["j14-memory"],
  "j14-jvm-diagnostics": ["gc", "threads"], "prod-event-reliability": ["prod-kafka-log", "sql-acid"],
  "atl-raft-quorum": ["sd-consistency", "net-transport"],
  "atl-ai-output": ["api-dto", "api-validation", "test-cases"],
  "sd-consistency": ["sd-data"], "sd-estimation": ["sd-requirements"],
  "cloud-deploy": ["docker-container", "ci-pipeline"], "design-lld": ["design-srp", "design-uml"],
  "git-github": ["git-branches"]
};

const atlModes = {
  busy: {label: "Busy · 20–30 min", minimum: 20, maximum: 30},
  normal: {label: "Normal · 45–60 min", minimum: 45, maximum: 60},
  intensive: {label: "Intensive · 90–120 min", minimum: 90, maximum: 120}
};

const atlChecks = [
  "Identify a flaw in an AI-generated implementation",
  "Apply the concept in an unfamiliar codebase",
  "Explain architectural and production trade-offs",
  "Diagnose a realistic failure"
];

// Company records add role and practice overlays. All learning references use the course's lesson IDs.
const projectCompanies = [
  {
    id:"atlassian", name:"Atlassian", family:"Product engineering", color:"#1868db",
    roles:["Backend engineer","Full-stack engineer"],
    domain:"Multi-tenant collaboration, issue workflows and search",
    priority:["api-rest","jpa-tx","prod-event-reliability","sd-consistency","prod-observe","prod-agile"],
    tracks:["backend","distributed","ownership"], rounds:["lld","hld","ownership"],
    careers:"https://www.atlassian.com/company/careers",
    guide:"https://www.atlassian.com/company/careers/resources/interviewing/engineering",
    verified:"The engineering handbook describes coding, systems design, a manager conversation and a values interview.",
    forecast:"Practise defending tenant boundaries and explaining how you verified a change produced with AI assistance.",
    design:"Design Jira issue creation plus indexing. Specify tenant checks, audit events and read-after-write expectations.",
    coding:"Given issue dependencies and a list of changed issues, return the affected issues in dependency order. Detect cycles and state how you handle a deleted dependency.",
    behaviour:"Describe a release where product and engineering disagreed on risk. What did you learn from the people involved, what did you change, and how did you verify the outcome?",
    project:"Mini Jira", build:"library"
  },
  {
    id:"intuit", name:"Intuit", family:"Product engineering", color:"#236cff",
    roles:["Backend engineer","Product software engineer"],
    domain:"Financial workflows, reconciliation and data correctness",
    priority:["sql-acid","sql-isolation","jpa-tx","prod-event-reliability","test-integration"],
    tracks:["db","distributed","testing"], rounds:["assisted","debugging","ownership"],
    careers:"https://www.intuit.com/careers/",
    guide:"https://www.intuit.com/careers/hiring-process/",
    verified:"Intuit describes an engineering craft demonstration followed by conversations about skills, experience and the work presented.",
    forecast:"Practise explaining reconciliation guarantees, audit evidence, and the customer impact of silent data errors.",
    design:"Design an invoice reconciliation pipeline with immutable adjustments and duplicate delivery handling.",
    coding:"Reconcile invoice and payment events by ID. Return unmatched balances, tolerate duplicate delivery and demonstrate how you preserve exact cents.",
    behaviour:"Describe a time you found a mismatch in customer-facing data. How did you limit the impact, communicate uncertainty, and confirm recovery?",
    project:"Distributed Workflow Engine", build:"queue"
  },
  {
    id:"microsoft", name:"Microsoft", family:"Platform & infrastructure", color:"#0078d4",
    roles:["Cloud software engineer","Platform engineer"],
    domain:"Enterprise platforms, reliability and cloud services",
    priority:["security-chain","ci-pipeline","cloud-deploy","sd-consistency","prod-observe"],
    tracks:["infra","security","system"], rounds:["hld","security","codebase"],
    careers:"https://careers.microsoft.com/",
    guide:"https://careers.microsoft.com/v2/global/en/hiring-tips/technical-interviewing.html",
    verified:"Microsoft’s technical guide discusses problem solving, executable coding, testing and role-relevant design topics.",
    forecast:"Practise reasoning through safe rollouts, constrained permissions and service recovery at enterprise scale.",
    design:"Design an enterprise document-permissions service that survives directory lag and tenant failover.",
    coding:"Compute effective access from nested groups and explicit denials. Handle a cycle, a missing group and a permission change during a cache refresh.",
    behaviour:"Describe a difficult handoff between platform and product teams. What did you learn from their constraints and how did you change the interface or rollout?",
    project:"Mini Jira", build:"library"
  },
  {
    id:"google", name:"Google", family:"Platform & infrastructure", color:"#4285f4",
    roles:["Software engineer","Infrastructure engineer"],
    domain:"Distributed storage, performance and information retrieval",
    priority:["dsa-arrays-hash","dsa-pointers-window","sd-estimation","sd-consistency","sql-explain"],
    tracks:["dsa","distributed","performance"], rounds:["dsa","hld","java"],
    careers:"https://www.google.com/about/careers/applications/",
    guide:"https://services.google.com/fh/files/misc/general_virtual_interviews_candidate_resource.pdf",
    verified:"Google publishes hiring and interview preparation guidance. Its virtual interview guide discusses coding and design tools where applicable.",
    forecast:"Prepare to justify algorithmic limits, simplify an architecture and explain consistency at high scale.",
    design:"Design Drive file metadata and sharing. Defend the consistency policy for revocation and synchronization.",
    coding:"Implement the top-k most frequently accessed shared documents in a stream. Define tie-breaking, memory limits and what changes when the input is partitioned.",
    behaviour:"Describe a technical disagreement where you changed your mind after gathering evidence. Explain the alternatives and how you brought others along.",
    project:"Distributed Workflow Engine", build:"queue"
  },
  {
    id:"uber", name:"Uber", family:"Product engineering", color:"#202325",
    roles:["Backend engineer","Marketplace engineer"],
    domain:"Real-time dispatch, geospatial data and event processing",
    priority:["prod-redis-keys","prod-kafka-groups","sd-estimation","sd-resilience","prod-observe"],
    tracks:["distributed","performance","sre"], rounds:["hld","debugging","java"],
    careers:"https://www.uber.com/us/en/careers/",
    guide:"https://jobs.uber.com/en/people-stories/interview-prep/landing-the-job-at-uber-backend-engineer/",
    verified:"Uber publishes an account of one backend engineer’s interviews covering coding, architecture, collaboration and leadership. Confirm the loop for your own role.",
    forecast:"Practise handling stale signals, bursty traffic and the correctness cost of optimizing real-time dispatch.",
    design:"Design driver location ingestion and expiry. Handle stale positions and hot regions.",
    coding:"Keep the latest valid location for each driver from out-of-order events, and expire inactive drivers efficiently. Explain how timestamps and ties work.",
    behaviour:"Describe an incident where an engineering fix improved one group’s experience while hurting another. How did you measure and resolve the trade-off?",
    project:"Distributed Workflow Engine", build:"queue"
  },
  {
    id:"salesforce", name:"Salesforce", family:"Product engineering", color:"#00a1e0",
    roles:["Backend engineer","Platform engineer"],
    domain:"Multi-tenant CRM, authorization and automation",
    priority:["api-rest","api-validation","security-chain","test-security","prod-event-reliability"],
    tracks:["backend","security","system"], rounds:["security","lld","ownership"],
    careers:"https://www.salesforce.com/company/careers/",
    guide:"https://trailhead.salesforce.com/content/learn/modules/strategies-for-successful-software-engineer-interviews-26/explore-your-interview-roadmap",
    verified:"Salesforce’s engineering guide describes a coding challenge and technical conversations that can cover coding, problem solving and system design.",
    forecast:"Practise explaining isolation, auditability and explicit approval boundaries for customer automation.",
    design:"Design tenant-scoped workflow rules with isolation and noisy-neighbor limits.",
    coding:"Evaluate a tenant’s acyclic workflow from selected input records. Reject cross-tenant references, detect cycles and give a deterministic execution order.",
    behaviour:"Describe a decision that strengthened customer trust but cost delivery time. What options did you consider and how did you explain the outcome?",
    project:"Mini Jira", build:"library"
  },
  {
    id:"adobe", name:"Adobe", family:"Product engineering", color:"#eb2127",
    roles:["Software engineer","Document services engineer"],
    domain:"Document workflows, media processing and review",
    priority:["api-reliable","test-integration","jpa-tx","prod-event-reliability","sd-resilience"],
    tracks:["backend","infra","testing"], rounds:["codebase","lld","assisted"],
    careers:"https://careers.adobe.com/",
    guide:"https://www.adobe.com/careers/interviewing-at-adobe.html",
    verified:"Adobe describes a Talent conversation and role-dependent interviews. Its guidance encourages technical candidates to share relevant examples of their work.",
    forecast:"Practise demonstrating reproducibility, cancellation and measurable quality in document or media workflows.",
    design:"Design document conversion jobs with progress, cancellation and reproducible output.",
    coding:"Implement progress accounting for document conversion jobs with retries and cancellation. Prevent late events from resurrecting a cancelled job.",
    behaviour:"Describe an engineering change that affected a creative or document workflow. How did you learn what users needed and test the change?",
    project:"Distributed Workflow Engine", build:"queue"
  },
  {
    id:"amazon", name:"Amazon", family:"Platform & infrastructure", color:"#ca7900",
    roles:["Software development engineer","Backend engineer"],
    domain:"Commerce, asynchronous fulfillment and operational ownership",
    priority:["sql-acid","api-reliable","prod-event-reliability","sd-estimation","prod-observe"],
    tracks:["distributed","sre","ownership"], rounds:["hld","debugging","ownership"],
    careers:"https://www.amazon.jobs/",
    guide:"https://www.amazon.jobs/content/en-gb/how-we-hire/interview-prep/software-development-topics",
    verified:"Amazon’s SDE preparation guide covers coding and design and points candidates to Leadership Principles practice. The exact loop depends on level and role.",
    forecast:"Practise reasoning through partial fulfillment failures and making your operational and customer evidence explicit.",
    design:"Design order allocation and compensation when inventory confirmation times out.",
    coding:"Assign orders to stock reservations by priority. Handle duplicate order IDs and expiry without making the same units available twice.",
    behaviour:"Describe a customer-impacting service issue you owned. What trade-off did you make, what evidence guided it, and which metric showed recovery?",
    project:"Distributed Workflow Engine", build:"queue"
  },
  {
    id:"openai", name:"OpenAI", family:"AI & evaluation", color:"#607f73",
    roles:["Applied AI engineer","Infrastructure engineer"],
    domain:"AI services, evaluation and tool reliability",
    priority:["atl-ai-output","api-validation","test-quality","prod-observe","sd-resilience"],
    tracks:["ai","agents","sre"], rounds:["review","assisted","debugging"],
    careers:"https://openai.com/careers/",
    guide:"https://openai.com/interview-guide/",
    verified:"OpenAI’s public guide describes role-dependent assessments and emphasizes practical work, collaboration and communication.",
    forecast:"Practise designing evaluation gates, tool permissions and a way to communicate uncertainty or abstention.",
    design:"Design an evaluation pipeline for a diagnostic agent. Require permission checks before actions and measure supported diagnoses.",
    coding:"Aggregate evaluation results by model and dataset version. Deduplicate retries, retain abstentions separately from failures, and report the denominator used for each metric.",
    behaviour:"Describe when an evaluation contradicted your intuition. How did you check the measurement, change your approach and communicate the remaining uncertainty?",
    project:"AI Incident Investigator", build:"queue"
  }
];
const companyPractice = Object.fromEntries(projectCompanies.map(company=>[company.id,company.priority]));
const projectCompany = id => projectCompanies.find(company=>company.id===id);
const projectSourcesChecked = "2026-12-23";
