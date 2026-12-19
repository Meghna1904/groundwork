backendPart(10,[
{title:"Containers from zero",desc:"Understand images, running processes and isolation",topics:[
BT("docker-basics","Why containers exist","Why does code work on one laptop but not another?",
"Imagine a lunchbox that includes the ingredients and recipe instead of asking every kitchen to find ingredients. A container image packages an application with its runtime and files. A container is a running instance of that package. It is not a miniature physical computer.",
"BookVault works on your laptop with Java 17 but fails on a server using another Java version. Package it with a Java 17 runtime image, then run that same image in development and on the server.",
"Docker CLI talks to an engine that builds images and manages containers. A Linux container is an isolated process or group of processes using host-kernel mechanisms such as namespaces and cgroups. A VM normally has a guest operating system and kernel. Docker Desktop typically uses a Linux VM to run Linux containers on Windows or macOS.",
"Isolation is not a perfect security boundary; containers share a kernel within their host environment. Use minimal trusted images, non-root processes, limited permissions and resource limits. Images standardize software artifacts, not external dependencies, secrets or hardware.",
`docker version
docker run --rm hello-world
docker images
docker ps -a`,
[BF("Host","The engine runs on a suitable host; desktop platforms may use a VM.",1,0,["LAPTOP","Docker CLI"],["ENGINE","Linux host"],["KERNEL","shared"]),BF("Get image","Docker checks local storage and downloads if needed.",2,1,["REGISTRY","hello-world"],["IMAGE","local layers"],["ENGINE","ready"]),BF("Run","The engine creates an isolated process using the image.",2,2,["IMAGE","read-only base"],["CONTAINER","one process"],["OUTPUT","Hello from Docker"]),BF("Exit","--rm removes the stopped container, not its image.",3,1,["PROCESS","exited"],["CONTAINER","removed"],["IMAGE","still cached"])],
BQ("What is a container?","An isolated running instance of an image","A physical computer","A Git branch","A database table","An image is the packaged artifact; a container is its running instance."),
BQ("Do Linux containers each boot their own kernel?","Generally no, they share the host Linux kernel","Always yes","Only on port 8080","Only if Java is installed","A VM usually has a separate guest kernel."),
["Explain image versus container versus VM.","Image is packaged filesystem/configuration; container runs isolated processes; VM virtualizes hardware and generally runs a guest kernel."],
"Install Docker Desktop or Docker Engine on a suitable machine. Run hello-world in a disposable local environment; check output and list images.",
"The hello-world program prints a message and exits; docker images lists its downloaded image. --rm means no stopped container remains.",
"Do not assume image portability across different CPU architectures, OS families or external dependencies without checking.","https://docs.docker.com/get-started/docker-concepts/the-basics/what-is-a-container/","container"),
BT("docker-image","Dockerfile, layers and building an image","How does source code become a portable image?",
"Think of building a sandwich in layers: bread, filling and topping. A Dockerfile is the recipe. Docker builds an image from instructions, and cached unchanged steps can save work. Unlike a container, the image is not a running application.",
"BookVault needs Maven to compile but only a Java runtime to serve requests. Use a build stage for Maven and a smaller runtime stage to copy just the executable jar. Run as a non-root user.",
"FROM chooses the base; WORKDIR sets the working directory; COPY brings files from build context; RUN executes during build; ENTRYPOINT specifies startup. Multi-stage builds copy selected artifacts between stages. A .dockerignore excludes unnecessary local files. An image tag is a convenient mutable name; a digest identifies content.",
"Use explicit dependency versions, trusted base images and digest pinning where reproducibility matters. Cache dependency installation separately where useful. Keep secrets out of build arguments and layers; use BuildKit secret mounts when needed. Scan dependencies and images; pinning requires a patch/update process.",
`# Dockerfile (Maven project, one executable jar)
FROM maven:3.9-eclipse-temurin-17 AS build
WORKDIR /src
COPY pom.xml .
COPY src src
RUN mvn -B package
FROM eclipse-temurin:17-jre
WORKDIR /app
COPY --from=build /src/target/*.jar app.jar
USER 10001
EXPOSE 8080
ENTRYPOINT ["java","-jar","app.jar"]`,
[BF("Build inputs","Docker reads Dockerfile, POM and source from the context.",1,0,["CONTEXT","pom.xml + src"],["BUILD STAGE","Maven + JDK"],["RUNTIME","JRE"]),BF("Compile","Maven compiles, tests and packages Boot executable jar.",6,1,["SOURCE","Java"],["MAVEN","package"],["ARTIFACT","app.jar"]),BF("Copy","Only the jar is copied to the runtime stage.",9,2,["BUILD STAGE","tools"],["COPY","app.jar"],["RUNTIME","JRE + jar"]),BF("Publish metadata","Image records user and entrypoint. Running happens later.",12,2,["IMAGE","bookvault:local"],["USER","10001"],["ENTRYPOINT","java -jar"])],
BQ("Which instruction executes a command while building?","RUN","ENTRYPOINT","EXPOSE","USER","RUN forms part of image build; ENTRYPOINT is startup configuration."),
BQ("Why use multi-stage builds?","Keep build tools out of runtime image","Automatically create a database","Eliminate all CVEs","Publish all source","Copy only what the runtime needs."),
["Explain Dockerfile, image layers, build context and multi-stage build.","Dockerfile declares build instructions; layered image filesystem/config enables reuse. Context supplies files. Multi-stage builds separate build tools from runtime artifacts."],
"Save Dockerfile in project root. Add .dockerignore containing target, .git and local secrets; build with docker build -t bookvault:local . . Ensure Maven creates exactly one executable .jar.",
"Docker shows build steps and tags bookvault:local. Check docker image ls. Actual size and cache vary.",
"EXPOSE does not publish a port. Do not include passwords or tokens in COPY or RUN instructions.","https://docs.docker.com/build/building/multi-stage/","build"),
BT("docker-container","Run, inspect and stop a container","What happens when a container starts?",
"A hotel room has an address inside the building. To reach it from the street you need a door that leads to it. A container runs its own process and port inside its networking environment; publishing a port connects a host address and port to it.",
"BookVault listens on 8080 inside Docker. Publish host port 8081 to container port 8080 so your browser can visit localhost:8081 without colliding with a second service on 8080.",
"docker run creates and starts a container from an image. -d detaches, --name names it, -p HOST:CONTAINER publishes a port (optionally bound to host loopback). Logs typically come from stdout/stderr; inspect shows metadata; stop signals the main process then may force termination after timeout.",
"PID 1 and signal handling matter for graceful shutdown. Set JVM/container resource limits based on observed usage; OOM can kill a process. Container exit does not remove its image. A restart policy may restart failed containers, but does not fix logic or data corruption.",
`docker run -d --name books -p 127.0.0.1:8081:8080 bookvault:local
docker ps
docker logs books
curl http://localhost:8081/actuator/health
docker inspect books
docker stop books
docker rm books`,
[BF("Launch","The image creates a writable container layer and starts Java.",1,1,["IMAGE","bookvault:local"],["CONTAINER","books"],["PROCESS","Java PID 1"]),BF("Publish","Loopback host port 8081 forwards to internal 8080.",1,1,["BROWSER","localhost:8081"],["PORT MAP","8081 → 8080"],["APP","8080"]),BF("Observe","Read logs and health if actuator is configured.",4,2,["REQUEST","GET /actuator/health"],["BOOKVAULT","handles request"],["RESPONSE","UP or failure"]),BF("Stop and remove","Process stops and writable layer is removed by rm.",7,2,["CONTAINER","stopped"],["RM","container removed"],["IMAGE","retained"])],
BQ("Which flag publishes a port?","-p","-d","--name","--rm","Host and container ports are separate."),
BQ("Where does docker logs normally get messages?","Container stdout/stderr","Maven central","Git commits","Browser cookies","Applications should direct logs appropriately."),
["Describe docker run, port mapping and container lifecycle.","Run creates/starts; publish maps host endpoint; inspect/logs show state; stop requests graceful exit; rm removes stopped container."],
"Run a version of BookVault using an in-memory test DB or suitable database configuration. Inspect logs and health, stop it, then rerun with a different host port.",
"An accessible app returns its health response; if it exits, docker ps -a and docker logs reveal status. Health endpoint requires Actuator.",
"localhost on your host and localhost in a container do not mean the same network namespace.","https://docs.docker.com/reference/cli/docker/container/run/","container")
]},
{title:"Multiple services",desc:"Persist data and connect app to database",topics:[
BT("docker-storage","Writable layers, volumes and secrets","Why can database data disappear when a container is replaced?",
"Imagine writing your diary in a rented room on its disposable wall. When the room is removed, the writing disappears. A volume is like a separate locker that survives replacing the room.",
"PostgreSQL stores rows in its data directory. Mount a named Docker volume there; replace the Postgres container without deleting the volume. Back up the actual database separately.",
"A container has a writable layer over image layers. Named volumes are managed by Docker and can outlive containers. Bind mounts map a host path. Environment variables configure an application but are not by themselves a secure secret vault. Use sensitive values via appropriate runtime secret mechanisms.",
"Volume persistence is not backup, replication or migration. A version-incompatible database image can fail to read previous files. Test restorations and plan upgrades. Mount configuration read-only where appropriate; restrict permissions and avoid printing secrets.",
`docker volume create books-data
# Local disposable demo only. Set POSTGRES_PASSWORD in shell.
docker run -d --name books-db \\
  -e POSTGRES_PASSWORD \\
  -v books-data:/var/lib/postgresql/data postgres:16
docker stop books-db
docker rm books-db
docker volume ls`,
[BF("Create locker","A named volume exists independently from the container.",1,0,["VOLUME","books-data"],["CONTAINER","not created"],["DATA","empty"]),BF("Mount","Postgres writes data inside the mounted data directory.",5,1,["POSTGRES","data directory"],["MOUNT","named volume"],["VOLUME","database files"]),BF("Remove container","Removing container drops its writable layer but not named volume.",7,1,["CONTAINER","removed"],["WRITABLE","removed"],["VOLUME","retained"]),BF("Reattach","A compatible new container mounts the same named volume.",8,2,["NEW DB","same version"],["MOUNT","books-data"],["DATA","previous rows"])],
BQ("Which usually survives docker rm?","A named volume not explicitly removed","Container writable layer","All temporary tmpfs files","Container process","Volume lifecycle is separate."),
BQ("Is a volume sufficient as a backup?","No; deletion, corruption and host loss remain risks","Yes always","Only if named","Only without passwords","Test backups and restoration."),
["Explain named volume, bind mount and writable layer.","Writable layer belongs to container, bind mount refers to host path, named volume is Docker-managed persistent storage."],
"Set a disposable POSTGRES_PASSWORD through your shell without committing it. Create the DB and a sample row, remove the container, recreate with the same volume, query the row.",
"Data persists when using a compatible new container with the same volume. Do not remove books-data while testing persistence.",
"docker compose down -v deletes declared named volumes; avoid running it on data you want to keep.","https://docs.docker.com/engine/storage/volumes/","database"),
BT("docker-network","Docker networking and service names","How does Java find PostgreSQL in another container?",
"A group of friends in a classroom can speak using names. Each room has its own 'here'; saying localhost means yourself. On a shared Docker user-defined network, services can discover each other by name.",
"BookVault and Postgres join the same network. Java's JDBC URL points at db:5432 instead of localhost:5432. Only the application port needs publishing to the host.",
"A user-defined bridge network gives attached containers connectivity and DNS name resolution for names/aliases. Container service ports are accessible within that network without publishing. -p exposes a host endpoint. A request can cross forwarding and NAT; the exact implementation varies by platform.",
"Network segmentation limits reachability but does not replace auth or TLS where needed. Prefer service names over ephemeral IPs. DNS resolution, network connectivity and database authentication fail differently; diagnose each boundary separately.",
`docker network create books-net
# Set POSTGRES_PASSWORD before running.
docker run -d --name db --network books-net -e POSTGRES_PASSWORD postgres:16
docker run --rm --network books-net postgres:16 pg_isready -h db -p 5432
# In BookVault application config:
# spring.datasource.url=jdbc:postgresql://db:5432/postgres`,
[BF("Network","Create a private user-defined network.",1,0,["BRIDGE","books-net"],["DB","not attached"],["APP","not attached"]),BF("Join","Database receives a network address and name.",3,1,["NETWORK","books-net"],["DB","db:5432"],["DNS","name → address"]),BF("Resolve","A neighbor resolves db and checks database readiness.",4,1,["CLIENT","pg_isready"],["DNS","db"],["POSTGRES","5432"]),BF("Connect","JDBC uses db rather than localhost inside the app.",6,2,["BOOKVAULT","JDBC"],["NETWORK","db:5432"],["DATABASE","postgres"])],
BQ("What does localhost mean inside BookVault container?","That container's own loopback","The DB container","The Docker Hub registry","Always your laptop","Containers have separate network namespaces."),
BQ("Must Postgres publish 5432 for another container on same network?","No","Always yes","Only with Git","Yes if SSL enabled","Internal service connectivity does not require host publishing."),
["Explain bridge networking and service discovery.","Containers attach to a shared network; names resolve to addresses. Host publishing is separate; localhost is local to current namespace."],
"Create the network and database. Run pg_isready from another container, then try with a wrong hostname and compare the failure. Clean up disposable containers.",
"Correct name reaches Postgres once ready; wrong name fails DNS, and blocked connectivity behaves differently.",
"Do not hardcode ephemeral container IPs; use DNS service names.","https://docs.docker.com/engine/network/drivers/bridge/","service"),
BT("docker-compose","Docker Compose for app + database","How do you start an entire backend setup with one command?",
"Instead of assembling every piece of a toy by memory, use an instruction sheet listing all the pieces and connections. Compose is that sheet for containers: services, networks, volumes and configuration.",
"BookVault has app and db. Compose creates a shared network, starts Postgres, persists data and waits for its health check before starting app. Java still handles connection failures after startup.",
"compose.yaml describes services. Docker Compose creates a project-scoped network by default; service names resolve internally. depends_on with service_healthy waits for a configured health check. Environment variables can supply local configuration; .env must not be committed if it contains sensitive data.",
"Compose is excellent for local integration and simple environments but not automatically a high-availability orchestrator. Service health can change after startup. Use bounded retries and health endpoints. Manage production credentials separately and deploy database migrations safely.",
`services:
  db:
    image: postgres:16
    environment:
      POSTGRES_PASSWORD: \${POSTGRES_PASSWORD:?set password}
    volumes:
      - books-data:/var/lib/postgresql/data
    healthcheck:
      test: ["CMD-SHELL", "pg_isready -U postgres"]
      interval: 5s
      timeout: 3s
      retries: 10
  app:
    build: .
    depends_on:
      db:
        condition: service_healthy
    environment:
      SPRING_DATASOURCE_URL: jdbc:postgresql://db:5432/postgres
      SPRING_DATASOURCE_USERNAME: postgres
      SPRING_DATASOURCE_PASSWORD: \${POSTGRES_PASSWORD:?set password}
    ports:
      - "127.0.0.1:8080:8080"
volumes:
  books-data:`,
[BF("Read topology","Compose reads both service definitions and volume.",1,0,["COMPOSE","app + db"],["NETWORK","project default"],["VOLUME","books-data"]),BF("DB first","Postgres starts, mounts storage and executes health check.",8,1,["DB","starting"],["HEALTH","pg_isready"],["VOLUME","mounted"]),BF("App starts","Healthy database allows app to start with JDBC URL pointing at db.",17,2,["DB","healthy"],["APP","Spring Boot"],["JDBC","db:5432"]),BF("Host access","Only app publishes loopback port 8080.",23,2,["HOST","localhost:8080"],["APP","8080"],["DB","internal only"])],
BQ("What name should Java use for the Compose database?","db, the service name","localhost","BookVault Git branch","Random IP","Compose supplies internal DNS."),
BQ("Does depends_on service_healthy guarantee DB is always available?","No, it addresses initial ordering/readiness","Yes for all time","Only on Windows","Yes with JPA","The database may later fail."),
["Explain Compose services, default networking and persistent volumes.","Compose declares related services, creates default network with DNS, mounts volumes and manages startup. Service health is not permanent."],
"Save compose.yaml next to Dockerfile. Export a disposable local password in shell (PowerShell: set the environment variable). Run docker compose up --build, docker compose ps, docker compose logs then docker compose down without -v.",
"Both services start if project configuration and schema are valid; app reachable at localhost:8080. Logs explain if startup fails.",
"Do not put production secrets in compose.yaml or commit a populated .env file.","https://docs.docker.com/compose/how-tos/startup-order/","service")
]},
{title:"Build, release and deployment",desc:"From a Git commit to a reliable service",topics:[
BT("ci-pipeline","Continuous Integration with GitHub Actions","What happens after I push a Git commit?",
"Think of a checkpoint at a factory. Every time a product changes, a machine checks whether it is assembled correctly before letting it move on. CI checks each candidate change automatically so problems appear early.",
"On every pull request to BookVault, GitHub Actions checks out the code, sets up Java 17 and runs Maven verify. A failing unit or integration test stops that check; reviewers see the result.",
"Workflow YAML in .github/workflows defines events, jobs and steps. A runner executes jobs; actions are reusable step implementations. Checkout fetches source; setup-java chooses JDK; Maven verify runs phases and configured verifications. Branch rules may require successful checks before merge.",
"CI should be deterministic, reproducible and reasonably fast. Pin trusted third-party actions to reviewed full commit SHAs in production where feasible. Give workflows minimum permissions; do not expose privileged secrets to untrusted pull request code. Distinguish test failures from infrastructure failures.",
`name: BookVault CI
on: [push, pull_request]
permissions:
  contents: read
jobs:
  verify:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-java@v4
        with:
          distribution: temurin
          java-version: '17'
          cache: maven
      - run: ./mvnw -B verify`,
[BF("Commit","Push or pull request event schedules the workflow.",2,0,["GIT","commit SHA"],["EVENT","push / PR"],["WORKFLOW","CI"]),BF("Runner","Runner checks out the candidate commit.",9,1,["RUNNER","Ubuntu"],["CHECKOUT","source"],["JAVA","17"]),BF("Verify","Maven compiles and runs configured tests and checks.",15,1,["MAVEN","verify"],["TESTS","assertions"],["RESULT","pass/fail"]),BF("Report","GitHub reports check status; configured branch rules can block merge.",15,2,["CHECK","completed"],["PR","review"],["MERGE","policy"])],
BQ("Which tool runs the Maven command?","The CI runner","The browser","The Git commit object","Postgres","Runner executes workflow job steps."),
BQ("What happens when mvnw verify exits nonzero?","The step fails by default","It automatically deploys","The Git repository disappears","The test is ignored always","Exit status drives step outcome."),
["Explain CI workflow, job, step and runner.","CI automates verification on events. Workflow holds jobs; runners execute steps; test results report candidate validity."],
"Add workflow to your own practice repository with an executable Maven wrapper. On a branch, commit a passing test, then intentionally fail a test and inspect Actions logs; repair it.",
"Green check appears for a valid build, red check with failing assertion for broken test. Private repository usage may have limits.",
"CI alone is not deployment. Do not grant write or secret access without a need.","https://docs.github.com/en/actions/automating-builds-and-tests/building-and-testing-java-with-maven","build"),
BT("ci-artifacts","CD, registries and immutable releases","Why build once and promote the same artifact?",
"Imagine a factory labels a specific batch with a serial number. You test that exact batch before delivery, rather than preparing a new unknown batch. A release should identify the exact artifact you tested.",
"Build BookVault from commit abc123, tag a Docker image and record digest. Test in staging, then release the same digest to production if approved. If a release is bad, redeploy known previous compatible artifact.",
"Continuous delivery makes changes releasable through an automated pipeline; continuous deployment releases verified changes automatically under policy. An artifact is the built jar or image; a registry stores images. Tags are mutable references, digests identify content. Promote artifact identity through environments and inject environment-specific configuration.",
"Use provenance, SBOM, signed/attested artifacts and least-privilege registry access as appropriate. Rollback is not always safe across migrations; design backward-compatible expand/contract schemas. Use deployment health checks and automatic or manual rollback criteria.",
`# Local example: identify the build
git rev-parse --short HEAD
docker build -t bookvault:demo .
docker image inspect bookvault:demo --format '{{.Id}}'
# Registry release uses an authenticated push and a content digest.
# Promote the recorded digest; inject runtime config separately.`,
[BF("Build once","Create image for the verified commit.",2,0,["COMMIT","abc123 example"],["BUILD","image"],["CHECKS","verified"]),BF("Identify artifact","Record content identity; image ID and registry manifest digest differ.",3,1,["LOCAL IMAGE","bookvault:demo"],["ID","content identity"],["REGISTRY","release digest"]),BF("Promote","Staging and prod use the same released digest with separate config.",5,1,["REGISTRY","sha256:…"],["STAGING","same artifact"],["PRODUCTION","same artifact"]),BF("Recover","Redeploy older known compatible digest if health degrades.",5,2,["CURRENT","unhealthy"],["POLICY","rollback"],["PREVIOUS","verified digest"])],
BQ("Which identifies exact registry image content?","Digest","latest tag","A branch name","A host port","Content-addressed manifest digest is distinct from mutable tag."),
BQ("Does rollback of code automatically undo DB migrations?","No","Yes always","Only with Docker","Yes if Maven tests pass","Schema changes need explicit compatibility/rollback planning."),
["Explain CI vs delivery vs deployment and artifact promotion.","CI verifies change; delivery prepares a releasable version; deployment releases it. Promote the same immutable tested artifact across environments."],
"Build two local images after changing a small string and compare IDs. Sketch commit → CI → registry → staging → approval → production. No public push needed.",
"Different builds typically have different IDs; the release diagram identifies immutable artifact, deployment config and rollback checkpoint.",
"Do not use mutable latest as the sole release identifier; do not put environment secrets in the image.","https://docs.docker.com/dhi/core-concepts/digests/","build"),
BT("cloud-deploy","Servers, cloud hosting and deployment topology","What actually runs my backend on the internet?",
"Think of renting a shop instead of owning the whole building. Cloud providers rent computing, networking and storage. You still need a door, an address, workers and a locked storage room. A public API needs routing to a running application.",
"BookVault can run in a VM or managed app/container platform. A domain resolves to a public endpoint; load balancer accepts HTTPS, forwards traffic to app instances; app connects to a private managed PostgreSQL database.",
"IaaS supplies infrastructure you manage, PaaS provides a managed runtime/platform, SaaS supplies complete software. DNS resolves names; TLS protects data in transit and authenticates the endpoint; load balancing distributes requests; application instances run code; DB resides on controlled network with proper auth and backups.",
"Plan resource sizing, instance count, autoscaling signals, quotas, cloud costs and dependency capacity. Prefer stateless app instances where possible; share state through appropriate stores. Define timeouts, health/readiness checks and access controls. Managed services still require correct configuration and operational ownership.",
`# Local smoke-test equivalents; no cloud account needed.
curl -i http://localhost:8080/actuator/health
curl -i http://localhost:8080/api/books
# Production topology:
# HTTPS endpoint -> load balancer -> app instances
# app -> private database (authenticated connection)`,
[BF("Resolve","Client resolves a domain to the service endpoint.",4,0,["USER","HTTPS URL"],["DNS","address"],["EDGE","public endpoint"]),BF("Protect traffic","TLS endpoint validates connection and routes request.",4,1,["CLIENT","HTTPS"],["LOAD BALANCER","TLS + routing"],["APP","private instance"]),BF("Read data","Application uses an authenticated private DB connection.",5,2,["APP","business logic"],["PRIVATE NETWORK","restricted"],["POSTGRES","data"]),BF("Scale","Multiple healthy app instances can handle requests.",4,2,["LOAD BALANCER","route"],["INSTANCE A","healthy"],["INSTANCE B","healthy"])],
BQ("Which component distributes inbound requests?","Load balancer","JPA entity","Docker volume","Maven POM","Balancer forwards requests to suitable instances."),
BQ("Does managed hosting remove database security responsibility?","No","Yes always","Only for public apps","Yes if TLS","Managed providers and customers share responsibilities."),
["Explain a basic public Spring backend deployment.","DNS points to edge; TLS secure endpoint routes to app instances; app authenticates to restricted DB. Health, observability, config and backup matter."],
"Draw topology for Snip or BookVault with public/private boundaries and arrows, identify protocol/port at each hop. Run local smoke tests. Do not create a paid cloud resource just for this lesson.",
"Diagram demonstrates correct network exposure and app/DB boundaries. Local requests return status or explain missing endpoint.",
"Do not expose the database publicly merely because the application is public.","https://docs.aws.amazon.com/whitepapers/latest/aws-overview/types-of-cloud-computing.html","cloud"),
BT("cloud-observe","Logs, metrics, traces and safe operations","How do engineers know what broke after deployment?",
"Imagine a hospital: a diary records events, a thermometer gives numbers, and a patient chart follows one person's journey. Logs are events, metrics are numeric measurements over time, and traces follow a request through components.",
"BookVault requests become slow. Metrics show latency rising; a trace points to SQL; logs with request IDs give context. Engineers compare recent deployment and health signals, then mitigate and investigate.",
"Structured logs carry event details and correlation IDs; metrics aggregate counts, latency distributions and resource usage; distributed traces group spans with timing and relationships. Actuator exposes health/status and can expose metrics with configuration. Liveness indicates process viability; readiness indicates ability to receive traffic.",
"Define useful SLIs and SLOs (e.g. latency/error rate) and alert on meaningful impact. Sample trace data appropriately; control metric cardinality and log retention. Never log secrets or personal data unnecessarily. Use graceful shutdown, rollout health and compatible rollback. An outage review focuses on systemic prevention, not blame.",
`# With Actuator configured for local use:
curl http://localhost:8080/actuator/health
docker compose logs --tail=50 app
docker compose ps
# Example checks: request count, error rate, p95 latency,
# JVM memory, connection pool utilization, DB latency.`,
[BF("Observe symptom","Metrics show increased latency or errors.",5,0,["METRIC","p95 ↑"],["SERVICE","BookVault"],["ALERT","investigate"]),BF("Trace","Follow one request across HTTP and SQL spans.",5,1,["HTTP","trace ID"],["SERVICE","span"],["DB","slow span"]),BF("Logs","Find correlated error events without exposing data.",2,1,["TRACE ID","correlation"],["LOGS","error context"],["CAUSE","hypothesis"]),BF("Mitigate and verify","Reduce impact, then check measurable recovery.",3,2,["CHANGE","rollback / fix"],["HEALTH","ready"],["METRICS","recovering"])],
BQ("Which telemetry follows one request across services?","Trace","A volume","A Maven POM","A Git tag","Trace contains connected spans."),
BQ("What does readiness represent?","Whether instance should receive traffic","Whether all future requests will succeed","Whether image exists","Whether source is committed","Ready instances can receive traffic under platform policy."),
["Explain logs, metrics, traces, readiness and liveness.","Logs record events; metrics measure trends; traces link work across components. Readiness controls routing; liveness indicates process viability."],
"Start local BookVault, send requests and inspect logs/health. Deliberately stop DB in a disposable environment and compare symptoms. Restore DB; record a short incident timeline.",
"Identify observed symptom, probable failing dependency, mitigation and evidence of recovery. Exact health response depends on configuration.",
"Do not expose detailed actuator endpoints, database credentials, or sensitive log contents publicly.","https://opentelemetry.io/docs/concepts/signals/","cloud")
]}
]);
