iqLessonBank(10,`
@docker-basics
What is Docker?¦Tooling for building images and managing application containers.
What is a container?¦Isolated process or group of processes running from an image with runtime configuration.
What is a Docker image?¦Packaged filesystem layers and configuration used to create containers.
How is a container different from virtual machine?¦Containers share host Linux kernel; VMs typically run separate guest kernels.
What is Docker Engine?¦Daemon/API and associated components managing images, networks and containers.
What does Docker CLI do?¦Sends commands to engine through configured context/API.
What is a registry?¦Service storing and distributing container image manifests and layers.
What does docker pull do?¦Downloads referenced image from registry into local image storage.
Why do containers improve portability?¦Bundle consistent runtime and dependencies while external configuration still varies.
Is Docker a replacement for Git?¦No; Git tracks source history, Docker packages runtime artifacts.
App works locally but missing Java on server. How Docker helps?¦Package compatible Java runtime and application together in image.
Docker Desktop Linux image fails on ARM laptop. Why?¦Image platform/architecture may be unsupported or need emulation.
What are Linux namespaces?¦Kernel isolation mechanisms for views of process IDs, mounts, networking and other resources.
What are cgroups?¦Linux mechanisms for accounting and limiting process-group resource usage.
What is rootless Docker?¦Running supported Docker daemon and containers without host root privileges, with applicable limitations.
@docker-image
What is a Dockerfile?¦Text build instructions for constructing container image.
What does FROM do?¦Select base image or start stage.
What does RUN do?¦Execute build-time command in image build.
What is COPY?¦Copy files from build context, stage or supported source into image.
How does ENTRYPOINT differ from CMD?¦Entrypoint defines executable; CMD often supplies default arguments or command when no entrypoint.
What is WORKDIR?¦Set working directory for subsequent applicable instructions and runtime default.
What is EXPOSE?¦Image metadata documenting intended container listening ports; it doesn't publish them.
What is a multi-stage build?¦Multiple build stages allowing selected artifacts into final image.
Why use .dockerignore?¦Exclude unnecessary or sensitive paths from build context.
Why avoid a mutable latest tag for production releases?¦Tag can change referent; recorded digest identifies exact content.
A Java image contains compiler, source and credentials. Improve?¦Use minimal runtime stage, copy artifacts only and never embed credentials.
Builds rerun all dependency downloads after a source edit. What adjust?¦Separate dependency and source layers where useful; use compatible dependency cache.
What is BuildKit secret mount?¦Supply build-time secret to a specific instruction without embedding it via ordinary build args/layers.
What is image layer caching?¦Reuse eligible results of previous build steps based on inputs and builder rules.
What is a multi-platform manifest index?¦Registry object referencing platform-specific image manifests.
@docker-container
What does docker run do?¦Creates and starts a container from image and given runtime options.
What does docker ps show?¦Running containers by default; -a includes stopped ones.
How do you publish container port 8080 on host 8081?¦Use -p 8081:8080, restrict host address if appropriate.
What does docker logs show?¦Captured container standard output/error according to logging driver.
What does docker stop do?¦Send configured stop signal, then force kill after grace timeout if necessary.
What does docker rm do?¦Remove container, normally once stopped.
What does docker exec do?¦Execute additional command inside running container.
What does docker inspect return?¦Structured metadata about selected Docker object.
Why does a container exit when main process exits?¦Container lifecycle tracks its main process.
Does restarting container rebuild image?¦No; restart existing container using its current image/configuration.
Host port already occupied. What do you do?¦Choose available host port or safely resolve conflicting service.
Container exits immediately after launch. What inspect?¦docker ps -a, logs, inspect exit code, configuration and startup command.
Why does exec-form ENTRYPOINT help signal handling?¦Avoid unnecessary shell intermediary so application receives signals appropriately.
What is an OOM kill?¦Kernel or cgroup enforcement terminates process when memory constraints are exceeded.
What does docker stats provide?¦Live resource usage metrics for containers.
@docker-storage
What is a Docker volume?¦Docker-managed persistent storage mounted into container.
What is a bind mount?¦Mount a host filesystem path into container.
What is container writable layer?¦Mutable filesystem changes tied to particular container.
Does a named volume survive ordinary container removal?¦Yes unless separately removed.
What does docker volume ls show?¦Available managed named or anonymous volumes.
Why mount database data directory?¦Preserve data when replacing application container.
What is a read-only mount?¦Mounted storage exposed without write permission to container.
What is tmpfs mount?¦Temporary memory-backed storage with lifecycle and platform-specific behavior.
Why is a volume not a backup?¦Host loss, deletion or corruption can still destroy all data.
Why avoid committing populated .env?¦It may contain credentials and sensitive config.
Recreated database loses rows. What check?¦Volume name, target path, previous container storage and cleanup options.
Database upgrade cannot read data files. What do you need?¦Version-compatible migration/upgrade strategy and tested backup restoration.
What is copy-on-write in layered storage?¦Modify file via writable layer rather than changing immutable parent layer.
What does compose down -v remove?¦Project's declared named and anonymous volumes under Compose rules; potentially data.
What is runtime secret injection?¦Provide sensitive config at deployment via protected mechanism without baking into image.
@docker-network
What is a Docker bridge network?¦Virtual network allowing connected containers to communicate on one host.
What does localhost mean inside a container?¦Loopback of its own network namespace.
How can app reach DB by service name?¦Attach both to appropriate user-defined network with DNS alias/name.
What does published port mean?¦Maps host endpoint to container port.
Why not publish PostgreSQL for app container on same network?¦They can communicate internally; public exposure adds risk.
What does docker network ls show?¦Available Docker networks.
What is a network alias?¦Alternative DNS name scoped to network.
What is docker network connect?¦Attach an existing container to selected network.
Why avoid container IP hardcoding?¦Addresses may change when containers are recreated.
What distinguishes DNS failure from connection refused?¦First can't resolve name; second often reaches address but target not listening/rejects.
App uses jdbc:postgresql://localhost:5432 and fails. Why?¦Its localhost is app itself; use DB service hostname if separate container.
Host reaches app but app cannot reach DB. How investigate?¦Check shared networks, DNS, DB listening/readiness, credentials and firewalls.
What is host networking mode?¦Container shares host network namespace on supported platforms rather than normal separate bridge.
What is network segmentation?¦Restrict communication paths between groups to reduce reachability.
What is ingress versus egress?¦Traffic entering versus leaving a network or service boundary.
@docker-compose
What is Docker Compose?¦Tool declaring and running multi-container applications using Compose configuration.
What is a Compose service?¦Definition of one application component and its container configuration.
What does docker compose up do?¦Creates/starts declared services and dependencies as configured.
What does docker compose down do?¦Stops/removes project containers and networks under command rules.
What is depends_on?¦Declare service startup/shutdown dependency ordering and supported readiness conditions.
How can Compose wait for a healthy DB?¦Configure healthcheck and depends_on condition service_healthy.
How does Compose DNS work?¦Services discover one another by service name on shared project network.
Where do named volumes appear in YAML?¦Top-level volumes and mounts under relevant service.
Why use environment variable interpolation?¦Supply values from deployment environment without editing shared config.
Does healthy at startup mean dependency never fails?¦No; handle later failures at runtime.
DB health check passes but app auth fails. Why?¦Server readiness isn't proof of application's credentials or schema.
Two projects use same host port. How solve?¦Change one host port, retain internal service ports independently.
What is a Compose profile?¦Optional service grouping activated as needed.
What does docker compose config do?¦Resolve and display effective configuration; protect output if secrets present.
What is --build on compose up?¦Build appropriate service images before starting them.
@ci-pipeline
What is continuous integration?¦Regularly integrate changes and automatically verify them with build/tests.
What is a GitHub Actions workflow?¦Event-driven automation defined in YAML.
What is a job?¦Group of steps executed on assigned runner, with dependency rules.
What is a runner?¦Execution environment for workflow job.
What is a step?¦Individual command or reusable action inside job.
What is a trigger?¦Event/schedule/manual invocation causing workflow to run.
Why run Maven verify instead of compile in CI?¦Verify includes earlier phases and configured tests/checks.
What is a pull request status check?¦Reported verification result for candidate change.
Why use least-privilege workflow permissions?¦Limit impact if workflow/action or dependency is compromised.
Why avoid publishing on every unreviewed pull request?¦Untrusted code could access privileges or publish unapproved artifacts.
CI works but local build fails. What compare?¦JDK, wrapper versions, OS, dependency/config and environment.
A pipeline test fails after changing code; should you bypass it?¦Investigate actual regression/test issue and repair before merging under policy.
What is CI matrix strategy?¦Run job variants across chosen parameter combinations such as JDK/OS.
What is dependency caching?¦Reuse eligible downloaded files to reduce build time; correctness cannot depend on cache.
Why pin third-party action by full SHA in production?¦Immutable reviewed action identity reduces mutable-tag supply-chain risk.
@ci-artifacts
What is continuous delivery?¦Keep software in releasable state via automated pipeline with possible approval before deploy.
What is continuous deployment?¦Automatically release changes meeting defined verification and deployment policy.
What is build artifact?¦Output such as executable JAR or container image.
What is image digest?¦Content-addressed identifier for image manifest/index in registry.
What is rollout?¦Process introducing new application version to running environment.
What is rollback?¦Return to a known previous compatible deployment/configuration.
What is staging?¦Environment for pre-production validation representative of deployment needs.
Why build once and promote?¦Test and deploy identical artifact rather than rebuild with potentially different inputs.
What is semantic versioning?¦Convention MAJOR.MINOR.PATCH communicating compatible and incompatible releases.
Why record commit SHA in release metadata?¦Trace deployed artifact to source and checks.
A release has schema migration incompatible with previous version. Can you simply rollback code?¦No; design compatible schema evolution or coordinated recovery.
Staging passed but prod fails due to new secret. What next?¦Check environment config contract, correct safely and verify readiness before traffic.
What is blue-green deployment?¦Switch traffic between two deployment environments/versions when validated.
What is canary deployment?¦Gradually expose subset of traffic to new version and measure outcomes.
What is SBOM?¦Software bill of materials describing components/dependencies in artifact.
@cloud-deploy
What is cloud computing?¦On-demand managed/rented computing, networking and storage resources and services.
What is IaaS?¦Provider supplies infrastructure, customer typically manages operating system/app configuration.
What is PaaS?¦Managed platform handles much runtime infrastructure for deployed applications.
What is SaaS?¦Complete software delivered as service.
What does DNS do?¦Resolve domain names to associated records such as endpoint addresses.
What is a load balancer?¦Distributes traffic among eligible backend targets.
What is TLS?¦Protocol protecting transport confidentiality/integrity and authenticating endpoints with proper validation.
What is a managed database?¦Provider operates selected infrastructure/database responsibilities; customer retains data/access/config duties.
Why keep DB private?¦Limit unnecessary network exposure while using controlled authenticated access.
What is horizontal scaling?¦Increase number of service instances/resources.
Two app instances store sessions only in local memory. What fails?¦Requests routed to different instances may lack session state; choose shared state or stateless design.
DB connection count spikes after scaling app. How plan?¦Cap per-instance pool size and overall concurrency to DB capacity.
What is autoscaling?¦Adjust capacity automatically according to configured signals and policies.
What is infrastructure as code?¦Define infrastructure declaratively or programmatically in version-controlled configuration.
What is shared responsibility model?¦Provider and customer have distinct security/operational responsibilities depending on service.
@cloud-observe
What is logging?¦Recording discrete events and contextual information.
What is a metric?¦Numerical measurement or distribution monitored over time.
What is a distributed trace?¦Correlated spans tracking execution across components.
What is p95 latency?¦95th percentile; approximately 95% of observations at or below reported value.
What is error rate?¦Proportion or rate of requests considered unsuccessful under defined criteria.
What is correlation ID?¦Identifier linking related events across a request or operation.
What is liveness probe?¦Check whether process should be considered viable for continued execution.
What is readiness probe?¦Check whether instance should receive traffic.
Why avoid logging passwords/tokens?¦Logs may be retained/shared; credential exposure is a security risk.
Why monitor saturation?¦Resource exhaustion can cause queuing, latency and failures before CPU alone indicates issue.
Latency increases after rollout. What do you do?¦Compare metrics, traces, logs and version; mitigate by safe rollback if needed, then verify recovery.
Health is UP but users report slow API. Why?¦Health checks may not measure request latency; inspect user-facing SLIs.
What is SLI versus SLO?¦SLI measures service behavior; SLO sets target for indicator over period.
What is OpenTelemetry?¦Vendor-neutral APIs, SDKs and tooling for generating/collecting telemetry signals.
What is a blameless postmortem?¦Incident review documenting impact, contributing factors, mitigation and prevention actions without personal blame.
`);
