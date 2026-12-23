# Project 2029

The pre-change audit found nine companies, 176 lessons with 176 unique IDs,
18 tracks containing 216 lesson references, 2,256 main interview questions,
and ten common mock rounds. No duplicate lesson titles were found. The
overlap was in track membership, so the existing lesson text, animations,
questions, and stable IDs can stay in place. The earlier [implementation
history](PROJECT-ATLASSIAN-2029.md) documents the phase plan and shared labs.

## Learning and readiness

The landing page shows nine independent company paths. The company page
recommends a next task, resumes unfinished work, and shows due recall and
company practice. Open the curriculum to filter by priority, difficulty,
topic, completion, or mastery. Curriculum filters and expansion are kept when
returning from a lesson during the same visit.

Each roadmap resolves its core topics, company priorities, tracks, and
prerequisites to the existing lesson registry. Atlassian, Intuit, and OpenAI
all point to `prod-redis-keys`, for example. Completing it through any path
or the engineering curriculum updates the same record. Notes, bookmarks,
study dates, interviews, practical evidence, and recall history continue to
use their shared lesson, question, or project identifiers. Company coding,
design, and behavioural mock drafts are keyed by company and round, and
each practical case has its own acceptance-test evidence.

The lesson's existing eight mastery criteria determine its 8/8 score
everywhere. Completion, explanation, implementation, debugging, and current
recall confidence are tracked independently. Recall starts one day after
completion, then adapts along the 1, 3, 7, 14, 30, 60, and 90 day intervals.
Again opens a retry after ten minutes. Hard steps back. Passive study
records exposure without a recall score. Independent attempts are rated
only when due, after the relevant cooldown. A failed recall flags a review
and lowers current confidence while retaining completion and earned
checkpoints. The global queue shows each lesson once and lists the company
paths that use it.

Readiness combines technical knowledge (20%), recall and mastery (20%),
coding (15%), system design (15%), practical implementation (15%),
company practice (10%), and communication (5%). Each company exposes the
points earned, the evidence used, and the weakest areas. The readiness
breakdown uses priority and core topics and recent scored AI-free mocks.
Official hiring links were checked on December 23, 2026. Each company
displays its source and verification date beside a separately labelled
2028–2029 forecast.

## Compatibility and sync

- Existing storage keys, lesson IDs, question IDs, lab routes, and the
  `groundwork-progress-v1` backup format remain supported. Opening old
  progress derives a completion display from quiz passes or the existing 8/8
  checklist when no explicit completion exists. An undated past completion
  becomes eligible for recall without a synthetic completion date.
- Existing company mock attempts and old draft fields remain readable. New
  drafts and case evidence use additive keys in the existing
  `atlassian2029` progress object. Older backups load without the new keys.
  No migration rewrites the stored snapshot on read.
- Old Project Atlassian deep links redirect to canonical Project 2029 paths.
  The previous root opens the phase dashboard, and company deep links go
  directly to their company. Lessons, labs, and shared resources keep their
  stable IDs.
- Browser storage remains the immediate source of study state. Tabs on the
  same origin receive updates from storage events. Signed-in devices use
  the existing optional Neon sync, which includes the new fields in its
  versioned snapshots. Simultaneous completion timestamps keep the earlier
  completion. Simultaneous recall histories retain recent attempts and use
  the latest rating to select the schedule. Explicit conflicting edits still
  use the existing conflict flow.

## Limitations

- Effort estimates use 35 minutes per unfinished lesson, 5 per due card,
  about 30 per outstanding timed round, and 60 for the company case. Update
  the plan to suit your available time.
- Readiness is a preparation score. Mock rubric grades, implementation
  evidence, and acceptance-test results are self-reported. Employer guidance
  varies by role, location, and hiring team. The forecasts are Groundwork
  practice recommendations. Up to 20 recent spaced-recall attempts per lesson
  are retained in active progress.
- Phone access requires a hosted Groundwork instance with Neon configured.
  The local preview stays on this computer.

## Validation

Run `npm run build` for asset integrity, JavaScript syntax, the existing
Labs checks, and the Project 2029 data checks. Run
`node tools/check-labs-browser.mjs "<path to Edge or Chrome>"` for the
isolated browser suite.

| Requirement | Check |
| --- | --- |
| Shared completion | Marked Redis complete from Atlassian and found it completed in Intuit and OpenAI. Marked JUnit complete from Study and found it completed in OpenAI. |
| Recall integrity | Verified a failed attempt schedules a ten-minute retry, preserves completion and earned mastery, and cannot inflate the interval by reopening the card. Checked the interval ladder, passive study cooldown, and one queue entry carrying all relevant companies. |
| Company practice | Verified separate Atlassian and Intuit drafts and isolated company case evidence. Data checks cover company-scoped rubric scores, expiration, and the 100-point readiness weights. |
| Existing and restarted state | Loaded an older note from browser storage, switched paths, then restarted the local server and refreshed the browser. Completion and the last company persisted. |
| Backup and migration | Exported shared completion, mock drafts, and company case evidence. Restored a legacy-compatible fixture with an exposure-only recall record, then restored it again and compared the resulting stored progress. Retained the existing Labs progress. |
| Routes and responsiveness | Checked all nine company cards, role search, selected company navigation, desktop and 360 px layouts, legacy links, and the existing Labs and offline routes. |
| Extensibility | Resolved a new company fixture against the existing Redis lesson and track IDs. Checked all active roadmaps for valid, unique lesson references. |

The independent review identified the duplicate mastery model, repeat recall
ratings, stale mock drafts, and missing company project evidence. The
refactor uses the canonical mastery checklist, enforces recall timing,
rechecks draft identity before mutation, and stores acceptance-test results
per company. Live phone-to-desktop sync was outside the isolated browser
test environment.

## Affected files

| Area | Files |
| --- | --- |
| Company catalog and assets | `dist/atlassian/curriculum.js`, `dist/atlassian/company-logos.svg`, `dist/atlassian/lessons.js`, `dist/atlassian/mock-rounds.js` |
| Roadmaps, mocks, and styling | `dist/atlassian/company-plan.js`, `dist/atlassian/company-ui.js`, `dist/atlassian/model.js`, `dist/atlassian/ui.js`, `dist/atlassian/atlassian.css`, `dist/workspace.css` |
| Study, revision, and navigation | `dist/app.js`, `dist/learning.js`, `dist/mastery.js`, `dist/interview-ui.js`, `dist/projects.js`, `dist/workspace.js`, `dist/index.html` |
| Persistence and offline assets | `dist/progress-store.js`, `dist/sync.js`, `dist/sw.js`, `SOURCE-MANIFEST.json`, `tools/serve.mjs` |
| Verification and documentation | `tools/check-atlassian.mjs`, `tools/check-labs-browser.mjs`, `README.md`, `PROJECT-2029.md` |

The company marks use the [Gilbarbara Logos](https://github.com/gilbarbara/logos)
and [Simple Icons](https://simpleicons.org/) collections.
