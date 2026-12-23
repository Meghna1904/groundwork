# Groundwork: Engineering Mastery

## About Groundwork

Groundwork is based on the deployed version 8 from source commit
`acc9f34569057cf7709d4f003ed0b5f3b8edc25d`. The course content, visualizations,
and study tools are included. The web app also supports downloading the course
for offline study.

- 16 course parts, 176 lessons, 2,256 interview questions, 5 project tracks.
- All HTML, CSS, JavaScript, course datasets and canvas visualizations are included.
- Typography uses a system font stack. App icons are bundled locally, and the
  diagrams are rendered from code.
- Study and offline downloads work with browser storage. The optional sync API
  uses Neon Auth and Postgres to carry course and Labs progress between devices.
- The original ChatGPT-specific hosting identity and Git metadata are not included.
  They are not necessary for a Vercel deployment and do not contain application code.
- The root-level package files, deployment configuration, documentation and
  `tools/` support independent hosting, validation and migration.

## Study workspace

Home recommends a study task, shows due recall and explains what is missing for
the selected interview target. Previously opened lessons and self-checks are
history. Understanding, implementation, debugging and delayed recall each have
their own evidence. The learner records explanations and test results and
self-rates their unaided recall against the model answer.
Save lessons to keep them under **Home → Your lessons → Saved**. Open search
with **Ctrl+K** or **⌘K** to find lessons, interview questions, projects and Labs.
Lesson sections and top-level views have shareable links.

Open **Project 2029** to choose one of nine company paths. Each path prioritizes
the same Groundwork lessons, tracks shared completion and mastery, and adds
company-specific coding, design, behavioural and project practice. The hub
also links to the original phase plan, engineering evidence log and systems
simulations. See the [implementation and migration report](PROJECT-2029.md).

## Groundwork Labs

Open **Labs → Snip** to study the Java 17 URL shortener. The course follows
[Snip commit 1870b690436c](https://github.com/Meghna1904/Snip/commit/1870b690436c29739e0c9ce6a7311f34ea04d717).
It includes 12 prerequisite lessons, 12 execution flows, 27 source files,
154 interview questions, exercises with browser-only fixtures, and a guided rebuild.
The course links to existing Groundwork lessons and appears in the **Progress** tab.

In the Snip course, open **Website walkthrough** to click controls on screenshots
rendered from Snip’s original HTML, CSS and JavaScript. Each action shows the
browser behavior and relevant backend steps with links to source. Screenshots of
results use disposable fixtures. To regenerate them with Node.js 22 or newer:

```sh
node tools/capture-snip-ui.mjs "/path/to/chrome-or-edge"
```

**MoodTracker** covers the pinned FeelSync frontend and separate Spring API. Its
screenshot walkthrough shows where React context and browser storage handle the
current planner actions. The API exercises use synthetic data and teach the
Spring and PostgreSQL path separately.

**StegoGuard** covers the defensive upload, stage labels, and explanation views.
Its screenshots were built from the pinned React source with benign fixture
responses. The course excludes uploaded documents, model binaries and operations
outside the defensive scanner.

Both projects have independent tracking, a source explorer, experiments, a
guided rebuild, and more than 150 source-linked interview questions. The
coverage table identifies source files that still need annotations.

Backend deployment work lives on separate preview branches. The
[MoodTracker preview](https://github.com/Meghna1904/MoodTracker/tree/codex/hosted-preview)
uses an isolated PostgreSQL database, a restricted set of mood API routes and a
preview access key. The
[StegoGuard preview](https://github.com/Meghna1904/stegodetecter/tree/codex/hosted-preview)
serves the original static image model behind an access key. Flask returns a
model score for a bounded image upload. The original multi-format application
and extension are separate from this deployment. Both branches provide a Render
blueprint.

Use `node tools/labs-project-snapshots.mjs <MoodTracker checkout> <StegoGuard checkout>`
to reproduce their audited snapshots. To regenerate both sets of screenshots,
pass a temporary build directory as a second argument to the capture script. Put
MoodTracker’s CRA build in `mood/frontend/build` and StegoGuard’s Vite build in
`stego/frontend/dist` under that directory. Refresh asset hashes and the offline
cache version when replacing screenshots.

Snip history is saved in the current browser under a project-specific key.
Use **Labs → Snip → Mastery & coverage** to export or import that history.
The original Groundwork progress transfer instructions below cover the main course
and the existing project tracks. Backup files can include private notes.

### Run and verify Labs

Use the same `npm run dev` command and open
[Groundwork Labs](http://127.0.0.1:4173/#labs) in the running site. Use `npm run check`
to verify the deployed assets, Snip source coverage, progress rules and simulations.
To run the end-to-end test with Node.js 22 or newer, use an installed Chromium browser:

```sh
node tools/check-labs-browser.mjs "/path/to/chrome-or-edge"
```

For independent deployment, serve the existing `dist/` directory, including
`dist/labs/`, as one static site over HTTPS. The Vercel configuration in this
repository already selects that directory. Redeploying on the current origin
keeps browser-local progress. An additional application, backend, credentials
or provisioning step is unnecessary.

### Add or update a project course

The course renderer and progress model live in `dist/labs/labs-ui.js` and
`dist/labs/labs-model.js`. The `labsProjects` registry binds a course ID to its
source inventory, annotated line ranges, prerequisite graph, execution flows,
practice material and simulated state. Register a new course with a stable ID,
add its data scripts before the shared model script in `dist/index.html`, and
include the files in `SOURCE-MANIFEST.json`. The existing Labs navigation,
dashboard and browser storage use the registered ID.

To reproduce the reviewed Snip snapshot, run
`node tools/snip-snapshot.mjs <path-to-snip-checkout>`. The script reads the
pinned Git commit regardless of working-copy edits. The explorer omits the
contents of `target/` and the runtime log and shows where configuration lines
were sanitized. When pinning a new revision, review its inventory and
configuration again, update the annotations and line references, then refresh
the manifest and increment the offline cache version. Do not move source
coverage or notes to new line ranges without verifying the mapping.

## Local setup (Windows, macOS or Linux)

1. Extract the ZIP in a directory of your choice. Open that directory in VS Code
   or a terminal, so `package.json` is in your current directory.
2. Use Node.js 22 or newer.
3. Run:

   ```sh
   npm ci
   npm run dev
   ```

4. Visit http://127.0.0.1:4173/ in your browser. Stop the local server with Ctrl+C.

The frontend is framework-free. The npm packages support the optional sync API.
`npm run check` checks application-file hashes,
JavaScript syntax and referenced local assets; `npm run build` performs those
checks rather than recompiling the static site. You can also open
`dist/index.html` directly, but file:// storage behavior differs among browsers,
so use the local server for reliable learning progress.

## Study offline on your phone

1. Open Groundwork while online. For a home-screen icon, use **Add to Home Screen**
   in Safari on iPhone or **Install app** in Chrome on Android.
2. Open Groundwork where you plan to study, either in your browser or from the
   home-screen icon. Tap **Download for offline** and wait for **Ready for offline study**.
3. Reopen Groundwork from that same place in airplane mode. The course, recall
   prompts, interview questions, and projects are available offline. External
   reference links still require internet.

Use **Sync** with the same email on a configured site to keep course and Labs
history available on both devices. Offline work is saved locally and sync
resumes after the site reconnects. Keep a backup before clearing browser data.

## Enable phone sync

The Sync dialog signs in with an email code on the same site, and keeps the
database connection string on the server. To bring this browser’s existing
work into the account, select **Include this browser’s local study progress**
when entering the first sign-in code. On a new phone, sign in with the same
email and leave that import option clear. An overlap in edits offers a choice
and preserves a downloadable recovery copy in Progress.

1. Provision a dedicated Neon Auth branch and database. Apply
   `server/schema.sql` using the database owner on that branch.
2. Create an application login scoped to the progress table and configure
   its pooled connection as `DATABASE_URL`. Set `NEON_AUTH_BASE_URL` to
   that branch’s Managed Better Auth URL and generate a random
   `NEON_AUTH_COOKIE_SECRET` of at least 32 characters. Use `.env.local`
   for the local server or deployment environment variables for the hosted API.
3. Add the site’s origin to the branch’s trusted domains. Configure the
   production email sender and verify code delivery before launch.
   [Managed Better Auth production checklist](https://neon.com/docs/auth/production-checklist)

The API keeps authenticated snapshots per account, checks the expected
revision before changing one, and applies a Postgres row policy for the session
owner. Existing lesson and project IDs are preserved. The local development
configuration and test records belong to the isolated `sync-dev` branch.

## Deploy on Vercel using GitHub

1. Make a new GitHub repository (private is recommended). Do not initialize it
   with a conflicting README if you use the terminal commands below.
2. Extract this archive. From the folder containing this README and `dist/`:

   ```sh
   git init
   git add .
   git commit -m "Import Groundwork deployed version 8"
   git branch -M main
   git remote add origin https://github.com/YOUR_USERNAME/YOUR_REPOSITORY.git
   git push -u origin main
   ```

   Replace the placeholder username and repository with your actual repository.
   Authenticate through GitHub normally; never place access tokens in the URL.
3. Sign into Vercel, choose Add New → Project, and import the GitHub repository.
4. Confirm the root directory is the repository root, framework preset is
   **Other**, install command is `npm ci`, build command is empty, and output
   directory is **dist**. These settings are already in `vercel.json`.
5. Add the server variables from **Enable phone sync** if that deployment
   should support accounts. Open the generated Vercel URL and check Study, Roadmap,
   Recall, Interview, Projects and Progress tabs.

Official docs: https://vercel.com/docs/git and
https://vercel.com/docs/project-configuration/vercel-json.

A private repository does not automatically make a Vercel production URL private.
Review Vercel Deployment Protection before sharing the URL. Browser-local learning
history is not uploaded during deployment. Do not commit progress JSON files.

## Transfer your existing learning progress

Learning progress belongs to the website origin and browser profile. To take
your history to another profile or deployment, open **Progress → Progress backup**
in the browser you studied with and select **Download backup**.

Open the destination site and download its current progress if you need to keep
it. Select **Choose backup**, review the prompt, and select **Restore backup**.
The site reloads with the selected course history. The JSON file can include
private notes, so keep it outside the repository.

The app accepts course backups from the original version 8 helper at
`tools/progress-transfer.js`. Labs progress travels through the backup controls
on each project's **Mastery & coverage** page.

## Source integrity

`SOURCE-MANIFEST.json` records the original deployed commit and the SHA-256
digests of the current application files. Run `npm run check` to verify them.
When a cached course file changes, update its digest and bump the cache version
in `dist/sw.js` so downloaded copies can update when users reconnect.
