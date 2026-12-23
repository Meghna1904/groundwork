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

const atlCompanies = [
  ["atlassian", "Atlassian", "Multi-tenant collaboration, issue workflows and search", "Design Jira issue creation plus indexing. Specify tenant checks, audit events and read-after-write expectations.", "Mini Jira", "https://www.atlassian.com/company/careers", "https://www.atlassian.com/company/careers/resources/interviewing/engineering", ["backend", "distributed", "ownership"]],
  ["intuit", "Intuit", "Financial workflows, reconciliation and data correctness", "Design an invoice reconciliation pipeline with immutable adjustments and duplicate delivery handling.", "Distributed Workflow Engine", "https://www.intuit.com/careers/", "https://www.intuit.com/careers/hiring-process/", ["db", "distributed", "testing"]],
  ["microsoft", "Microsoft", "Enterprise platforms, reliability and cloud services", "Design an enterprise document-permissions service that survives directory lag and tenant failover.", "Mini Jira", "https://careers.microsoft.com/", "https://careers.microsoft.com/v2/global/en/hiring-tips.html", ["infra", "security", "system"]],
  ["google", "Google", "Distributed storage, performance and information retrieval", "Design Drive file metadata and sharing. Defend the consistency policy for revocation and synchronization.", "Distributed Workflow Engine", "https://www.google.com/about/careers/applications/", "https://www.google.com/about/careers/applications/how-we-hire/", ["dsa", "distributed", "performance"]],
  ["uber", "Uber", "Real-time dispatch, geospatial data and event processing", "Design driver location ingestion and expiry. Handle stale positions and hot regions.", "Distributed Workflow Engine", "https://www.uber.com/us/en/careers/", null, ["distributed", "performance", "sre"]],
  ["salesforce", "Salesforce", "Multi-tenant CRM, authorization and automation", "Design tenant-scoped workflow rules with isolation and noisy-neighbor limits.", "Mini Jira", "https://www.salesforce.com/company/careers/", null, ["backend", "security", "system"]],
  ["adobe", "Adobe", "Document workflows, media processing and review", "Design document conversion jobs with progress, cancellation and reproducible output.", "Distributed Workflow Engine", "https://careers.adobe.com/", null, ["backend", "infra", "testing"]],
  ["amazon", "Amazon", "Commerce, asynchronous fulfillment and operational ownership", "Design order allocation and compensation when inventory confirmation times out.", "Distributed Workflow Engine", "https://www.amazon.jobs/", "https://www.amazon.jobs/content/en/how-we-hire", ["distributed", "sre", "ownership"]],
  ["openai", "OpenAI", "AI services, evaluation and tool reliability", "Design an evaluation pipeline for a diagnostic agent. Require permission checks before actions and measure supported diagnoses.", "AI Incident Investigator", "https://openai.com/careers/", "https://openai.com/interview-guide/", ["ai", "agents", "sre"]]
];
