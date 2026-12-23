# Groundwork mastery review

## Improvement plan

| Priority | Finding and cause | Replacement and benefit | Risk and verification |
|---|---|---|---|
| P0 | Progress lives in an in-memory copy of one browser snapshot. Another tab or a restore can replace newer work. A phone has its own separate store. | Keep offline study and add opt-in, account-scoped Neon sync. Exchange small changes against a known revision, preserve concurrent drafts, and keep legacy records on first import. | Verify ownership, simultaneous writes, repeat requests, offline recovery and legacy records, with the backend isolated from the existing public site. |
| P1 | Opening a lesson, retrying a quiz, checking a box, writing a note, and passing a practice prompt all feed a mastery count. | Report study coverage, understanding, implementation, debugging, retention, and interview practice as separate evidence. Keep prior self-assessments available. Require a recorded test or reproduction before claiming practical evidence. | Existing records omit dates and artifacts. Preserve them and avoid inferring proof. Test the boundary between old activity and new evidence. |
| P1 | Home resumes the last lesson and counts scheduled cards. It can overlook an earlier prerequisite, a due delayed check or a practical gap. | Recommend a concrete next exercise using shared prerequisite links. Surface due retrieval and interview blockers separately. Leave the course browseable. | Some legacy lessons have few mapped dependencies. Validate referenced IDs and cycles, and test fresh, returning, and advanced learners. |
| P1 | Company preparation sums broad course coverage and generic mock activity into a single score. | Use one lesson graph and evidence record. Overlay company practice cases, expected competencies and their own mock history on shared skills. | Count overlapping lesson IDs once. Verify a shared lesson improves multiple targets while a company mock counts only where taken. |
| P1 | A project checkbox can imply that code passed acceptance tests. Free-form project notes do not connect the work to a skill. | Let learners record what they implemented and how they reproduced the acceptance result. Map relevant milestone evidence to tagged lessons. | Preserve older checkboxes as activity. Verify that only an explicit saved result contributes to practical readiness. |
| P2 | Recall repeats a fixed delay. A learner can reveal the answer without attempting it and then mark it easy. | Separate ungraded exposure from a retrieval attempt. Adjust intervals after independent attempts and distinguish due review from longer-term retention. | Test failed, early, and delayed attempts and verify that a reveal alone cannot advance retention. |
| P3 | Home gives more space to orientation than to daily decisions. | Keep the visual identity and bring the three actionable questions forward. Retain the roadmap, Labs, search, bookmarks, and full lesson material. | Check the first screen and keyboard flow on mobile and desktop. |

## What changed

- **Coverage** means a lesson was opened. **Understanding** adds an explanation
  and both concept checks. **Application** uses an implementation or linked
  project test result. **Debugging** requires a reproduced failure and a
  repeatable check. **Retention** uses a rated retrieval at least seven days
  after the explanation. The original eight self-checks remain in the lesson.
- **Today** finds a prerequisite or the next missing kind of evidence. **What
  to revise** surfaces specific due recall cards. Reviewing the answer as
  study schedules another retrieval and prevents an immediate retention rating.
- **Interview readiness** combines current evidence for the target’s priority
  topics with a recent AI-free mock score of at least three out of four.
  Evidence lives on the lesson or implementation milestone. Companies
  reference those records and keep their original practice cases and
  their own scoped mock history.
- **Phone sync** uses email codes from Neon Auth. A study account has an
  independent local cache and a revisioned cloud snapshot. Concurrent edits
  to different entries merge. Overlapping entries prompt for a choice and
  leave a recoverable copy. The first sign-in can explicitly include the
  current browser’s study history.

## Verification and limits

- Independent reviewers inspected the original design and tried to break
  the implementation. Reported issues included stale-tab writes, a
  cross-account write race, inconsistent Labs merges and recall immediately
  after answer exposure. The implementation binds writes to the intended
  account and preserves coherent evidence records when merging.
- The build and Edge suite exercise the lesson graph, spaced retrieval,
  company overlap, the readiness distinction, legacy progress, route and
  keyboard behavior, mobile layout, Labs and offline downloads. Neon tests
  use an isolated development branch and cover signed sessions, optimistic
  revision checks, account isolation and the Postgres row policy.
- Independent authenticated Edge profiles at desktop and phone viewport
  sizes transferred notes in both directions and restored the most recent
  lesson on the second profile. The live local preview also displayed the
  email-code form. This used synthetic sessions and exercised no real inbox.
- Evidence and rubric scores remain learner-assessed. The prerequisite
  map covers selected known dependencies and each company target uses a
  curated set of priority topics. The readiness indicator is a practice
  measure for that target.
- The hosted rollout still requires release approval and verification of
  mailbox delivery on the hosted origin. A cloud snapshot has a 2 MiB limit.
  Study and downloadable backups remain available when the service is offline.

The recoverable pre-change copy records the original Git revision and all
modified or untracked paths. The review and implementation are local. Neon
configuration and synthetic verification records are on `sync-dev`.
