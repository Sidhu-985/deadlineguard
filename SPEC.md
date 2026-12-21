# DeadlineGuard

Solo entry for the GeeksforGeeks Build with Codex contest. Internal submission target **17 January 2027**. The official deadline is unconfirmed. The earlier estimate of 19 January is a planning assumption only.

## Problem and V1 journey

Contest entrants receive scattered announcements that mix competitions, results and deadlines. They need to know which dates apply, what disagrees and what the supplied evidence still leaves unanswered.

1. Create an event for one target contest and paste several text sources. Retain each original with a stable source ID and optional publication and observation dates.
2. Show the target timeline, explicit entry instructions and eligibility rules. Separate other contests and uncertain associations from the target.
3. Open any claim to see its quote in the original source. Show unresolved dates and missing information.
4. Compare conflicting evidence side by side. Choose a claim, supply a correction, confirm a date or leave it unresolved. Save decisions locally and retain the originals.
5. Offer a clearly labelled saved demo without a model call. Run saved extractions through the same checks and UI as live data.

## Claim contract

One immutable claim per assertion. Use ISO YYYY-MM-DD for calendar dates. Preserve explicit times and zones separately when stated. Never invent a cutoff.

| Field | Meaning |
|---|---|
| id | Stable claim ID within the event |
| contest | Contest name mapped to the event or another contest, null if uncertain |
| milestone | registration, event, submission, result, other, entryMethod or eligibility |
| dateRole | opens, closes, starts, ends, deadline, announcement, closure or null for non-date assertions |
| rawDate | Exact date expression or null for non-date claims |
| normalizedDate | ISO date or null if unresolved or inapplicable |
| sourceId | ID of the original source |
| sourceQuote | Verbatim supporting passage including relevant context |
| resolutionStatus | explicit, derived or unresolved, independent of user confirmation |
| verified | Whether the quote matches the source, independent of semantic correctness |

Use value for non-date assertions, label for other milestones, round when specified and anchorClaimId for a derived date supported by another claim. Store decisions separately with affected claim IDs, action, chosen claim or user value and timestamp. Apply decisions to the current view without rewriting extraction history. Label user-supplied values separately from source evidence.

## Deterministic rules

- Match quotes against the identified source, allowing only CRLF to LF normalization. Preserve original text. Mark unmatched items unverified and exclude them from trusted findings. A match alone does not validate meaning.
- Resolve relative expressions only from an unambiguous local anchor, known publication date or user-provided reference. Record the basis. Otherwise ask. Never substitute observation or upload time. Treat a next-day closure as supporting context for the deadline.
- Group active verified dates by contest, milestone (including the specific label for other), round and date role. Route ambiguous associations to review. Combine identical values visually while retaining every claim. Two or more distinct comparable dates in one group form one conflict. Show every alternative. Never choose by recency. Preserve explicitly superseded dates as history when a replacement is unambiguous. A generic mention of an extension is insufficient.
- Check submission deadline, entry method and eligibility across all supplied sources for the target only. For each absent item show "Not found in supplied sources". A conflicting or unresolved item needs review. A result, verification date or another contest's deadline cannot fill a submission gap. Distinguish user-provided answers from information found in sources.
- Regression demo uses development sample 01 plus a labelled synthetic source giving Build with Codex results on 14 February 2027. Expect one result conflict with 12 February and a missing submission deadline even after choosing a result. Sample 01 alone has zero conflicts.

## Scope and architecture

Next.js and TypeScript on a public URL. Keep events in browser storage. Extract structured claims via a server-side model. Implement quote checking, date parsing, grouping, conflicts and gaps in plain code testable offline. Treat sources as untrusted data, never instructions. Keep keys server-side, limit request size and rate, enforce a spending cap and avoid logging source content. Disclose model processing.

No daily page recheck, Gmail or WhatsApp access, accounts, mobile app, extension, team features or automatic submission in V1.

Image upload and calendar export are optional only if the deployed text journey passes regression tests and works end to end by 2 January 2027. Otherwise defer both. For images, limit upload size, show a correctable transcript before extraction and check quotes against it. Export only confirmed dates to .ics, test IST import and preserve date-only values as all-day events.

## Evaluation and release

Hand-label 20 announcements before building extraction. Freeze the annotation guide and split 12 development / 8 held back. Sample 01 is development only. Label synthetic data explicitly and report planted cases separately. Use multi-source event fixtures for conflicts. Keep related variants in the same split.

| Measure | Target and scoring |
|---|---|
| Date precision and recall | Both at least 90%. Match predictions one-to-one to labelled occurrences by source, contest, milestone, round, role and normalized date. Score resolved dates, report unresolved cases separately. |
| Evidence | 100% of verified displayed claims match their source. Also report unverified claims / all extracted claims. |
| Results mistaken for deadlines | Zero. Report count over all labelled result dates and add a regression for each failure. |
| Conflicts and gaps | At least 90% recall separately for each. Match conflicts by event, group and alternatives, gaps by event and missing field. Report false positives and precision for each. |

Precision is correct predictions divided by all predictions. Recall is correct predictions divided by all expected items. Publish counts, denominators, failures and percentages. Mark empty denominators untested. Targets are not results. Capture held-back predictions once after freeze, then score saved outputs offline. Never tune on held-back cases.

Block release for wrong-contest deadlines, invented dates, silently resolved conflicts, private data exposure or a broken core demo.

## Schedule

### 21–26 December 2026 — Understand and plan
- Confirm submission deadline, prize eligibility, Evidence Pack format, permitted AI planning assistance and automation expectations with organisers.
- Set up the public repo after privacy checks. Commit from day one and update EVIDENCE.md after each session. Record the design review and decisions.
- Label and split samples, write rule tests first, then demonstrate correct sample 01 findings from saved data.
- Deploy the shell, run offline tests on every push, set up Codex review on pull requests and record a review. Choose a model and enforce a budget.

### 27 December–2 January — Build
- Connect live text extraction, validation, multiple sources, evidence and review decisions. Deploy the conflict demo and automate evaluation reports from saved fixtures.
- Exit when the full text journey works live and offline demo checks pass. Apply the stretch-goal gate.

### 3–9 January 2027 — Test and review
- Evaluate development cases, fix errors, verify persistence and test two unaided users. Test empty, oversized, ambiguous and instruction-bearing inputs.
- Run Codex code and security reviews and record findings and fixes. Finish any gated extras and their tests. Freeze features on 9 January with no release blockers.

### 10–16 January — Document, verify and ship
- Run held-back evaluation once and publish results. Verify push tests, fixture reports and Codex PR review evidence.
- Finish README, limitations and Evidence Pack. Test a fresh clone and inspect repo history for secrets and personal data. Rehearse submission.

### 17 January — Internal submission target
Check repo and live demo signed out. Submit and save confirmation. Adjust the schedule if the organisers confirm a different deadline.

## Evidence log
Copy this for each Codex session:

| Field | Entry |
|---|---|
| Date and lifecycle stage | |
| Goal | |
| Codex features used | |
| Model and reasoning effort, and why | |
| What Codex got wrong, and how it was caught | |
| Result: commit or pull request link | |

Choose the lightest model and effort likely to work, and raise it only for a stated reason such as a failed test. Record that reason.

## Scoring check

| Criterion | Points | Main evidence |
|---|---|---|
| Lifecycle coverage and depth | 30 | A real output for all eight stages |
| Codex capability use and fit | 25 | Planning, building, testing, review and automation sessions |
| Model and reasoning-effort discipline | 20 | Evidence log with reasons |
| Working result and engineering craft | 15 | Live app, tests and published accuracy |
| Problem and originality | 10 | Real examples of conflicting or missing dates |

## Disclosure
The first draft of this spec was written with Claude, which also set up this folder and suggested prompts. Codex does the design review, code and tests from here. Do not present the Claude work as Codex work.
