# Groundwork: Engineering Mastery

## About Groundwork

Groundwork is based on the deployed version 8 from source commit
`acc9f34569057cf7709d4f003ed0b5f3b8edc25d`. The course content, visualizations,
and study tools are included. The web app also supports downloading the course
for offline study.

- 15 course parts, 174 lessons, 2,250 interview questions, 5 project tracks.
- All HTML, CSS, JavaScript, course datasets and canvas visualizations are included.
- Typography uses a system font stack. App icons are bundled locally, and the
  diagrams are rendered from code.
- There is no backend, API, database, database schema or server-side dependency.
  Study progress and theme are stored locally in each browser.
- The original ChatGPT-specific hosting identity and Git metadata are not included.
  They are not necessary for a Vercel deployment and do not contain application code.
- The root-level package files, deployment configuration, documentation and
  `tools/` support independent hosting, validation and migration.

## Project Atlassian 2029

Open **Project Atlassian 2029** in the top navigation or go to
`/#project-atlassian-2029`. The dashboard reuses Groundwork's mastery, recall,
DSA and project progress. The roadmap offers three study modes and follows
demonstrated prerequisites and scheduled review. Project settings, written
engineering evidence, study-time logs, mock attempts and Engineering Radar
entries live under `atlassian2029` in the existing browser progress record.

The [implementation progress document](PROJECT-ATLASSIAN-2029.md) records
the original course inventory, the 18-track gap analysis, completed phases
and remaining curriculum work.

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
2. Use Node.js 18 or newer (a currently supported LTS is recommended).
3. Run:

   ```sh
   npm ci
   npm run dev
   ```

4. Visit http://127.0.0.1:4173/ in your browser. Stop the local server with Ctrl+C.

No dependencies need downloading. `npm run check` checks application-file hashes,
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

Progress is stored in the browser or installed app you use. Keep using the same
one to retain your progress. Clearing site data removes the downloaded course
and local progress.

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
   **Other**, install command is empty, build command is empty, and output
   directory is **dist**. These settings are already in `vercel.json`.
5. Deploy. No environment variables are required; `.env.example` is included
   to document this. Open the generated Vercel URL and check the Study, Roadmap,
   Recall, Interview, Projects and Progress tabs.

Official docs: https://vercel.com/docs/git and
https://vercel.com/docs/project-configuration/vercel-json.

A private repository does not automatically make a Vercel production URL private.
Review Vercel Deployment Protection before sharing the URL. Browser-local learning
history is not uploaded during deployment. Do not commit progress JSON files.

## Transfer your existing learning progress

The original deployed website stores progress in the user’s browser, under
`groundwork-java17-v2`; its theme is under `groundwork-color-theme`.
The data is associated with the website origin and browser profile. Therefore,
switching to a Vercel URL opens a fresh progress store. This archive cannot
contain progress data from a browser we cannot access. To preserve it, export
from the original site **before** you lose access or clear its browser data.

The unmodified version 8 has no built-in export/import interface. An optional
helper, `tools/progress-transfer.js`, is included outside the deployed source.
It reads/writes only the two Groundwork localStorage keys, creates a downloadable
JSON file, and does not send anything over the network.

### Export from your existing site

1. On the same device and browser profile where you have been studying, open
   your existing Groundwork site.
2. Read the full contents of `tools/progress-transfer.js` in a text editor.
   It is a short standalone browser helper; it does not request credentials.
3. Open Developer Tools → Console (F12 or Ctrl+Shift+J on Windows; browser
   shortcuts differ). Execute the inspected helper on the Groundwork page to
   open its temporary progress-transfer dialog. Never paste untrusted code into a
   console or bypass your browser's self-XSS protections.
4. Click **Download progress JSON**. Store the file privately outside the
   repository. It includes your notes and all the saved progress data as it
   exists on that browser, including recall dates and project milestones.
5. Close the helper dialog.

### Import on the new site

1. Open the new Vercel URL in the browser where you want to study.
2. If you already studied on that URL, use the helper to export its current
   progress first so you have a separate recovery file.
3. Execute the same inspected helper on the new Groundwork page.
4. Choose **Choose backup to restore**, select your own exported JSON file, and
   confirm replacement. The page reloads and reads the imported local progress.
5. Verify your notes and progress. Store the old and new backup files privately.

This is manual transfer, not automatic multi-device sync. Import replaces rather
than merges the local learning history. Never import an unknown user's backup.

## Source integrity

`SOURCE-MANIFEST.json` records the original deployed commit and the SHA-256
digests of the current application files. Run `npm run check` to verify them.
When a cached course file changes, update its digest and bump the cache version
in `dist/sw.js` so downloaded copies can update when users reconnect.
