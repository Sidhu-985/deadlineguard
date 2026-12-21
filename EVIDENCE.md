# DeadlineGuard evidence log

## Public demo verification after push

| Field | Entry |
|---|---|
| Date and lifecycle stage | 21 December 2026 — Test and Ship |
| Goal | Check the public demo after the lint fix was pushed. |
| Codex features used | Browser interaction with the deployed page, inspection of rendered text and source controls. |
| Model and reasoning effort, and why | GPT-6 Codex with inherited settings for a focused browser check. Exact effort unavailable. |
| What Codex got wrong, and how it was caught | No discrepancy observed in the tested flows. The page alone does not establish the deployed commit or GitHub Actions status. |
| Result: commit or pull request link | [Live demo](https://deadlineguard-tan.vercel.app/) passed the checks below after the reported push of [51861b5](https://github.com/Sidhu-985/deadlineguard/commit/51861b5). |

- Both sources showed one Build with Codex result conflict between 12 February 2027 and the clearly labelled SYNTHETIC 14 February 2027.
- All four View evidence controls opened and displayed the expected quotes. The PS5 + GTA 6 submission deadline (19 December 2026) and results (23 January 2027) appeared separately.
- Sample 01 only showed one source, zero conflicts and the 12 February result. Switching back restored the conflict. The target submission deadline stayed missing in both modes.

## Fresh-clone lint regression

| Field | Entry |
|---|---|
| Date and lifecycle stage | 21 December 2026 — Test and Automate |
| Goal | Make lint independent of any earlier Next.js build or development server. |
| Codex features used | Git clones in two temporary directories, npm scripts, TypeScript diagnostics and Git ignore checks. |
| Model and reasoning effort, and why | GPT-6 Codex, inherited settings for a reproducible CI failure. Exact effort unavailable. |
| What Codex got wrong, and how it was caught | Earlier local checks reused ignored Next.js declarations from a prior build. GitHub Actions caught the missing setup on c595eec. A clean clone reproduced TS2591 for node:fs and TS2882 for ./demo.css after npm ci. Biome passed. |
| Result: commit or pull request link | [a366636](https://github.com/Sidhu-985/deadlineguard/commit/a366636) runs next typegen before tsc --noEmit in the lint script. |

The second temporary clone started without next-env.d.ts or .next. On Windows with Node 26.13.1, npm ci, npm run lint, npm test (40 passed) and npm run build passed in that order. Git ignored next-env.d.ts and .next/types and the clone stayed clean. The hosted Linux and Node 24 rerun is unverified.

## Saved structured data milestone

| Field | Entry |
|---|---|
| Date and lifecycle stage | 21 December 2026 — Build, Test, Automate |
| Goal | Reproduce sample 01 findings from saved claims and show the effect of a synthetic conflicting result. |
| Codex features used | Repository context, PowerShell, patch editing, Node test runner, local build verification, Git commits and GitHub Actions workflow authoring. |
| Model and reasoning effort, and why | GPT-6 Codex session, inherited settings for a bounded fixture task. Exact reasoning effort unavailable. No model switch or extraction API calls. |
| What Codex got wrong, and how it was caught | The first run failed at import before assertions ran. An empty implementation exposed all 12 failing tests. Node also flagged unspecified module format, fixed by declaring ESM. |
| Result: commit or pull request link | [Implementation ec61684](https://github.com/Sidhu-985/deadlineguard/commit/ec61684a863c02fa43cab407d4cd03facb821d8e) committed locally. Link becomes available after push. |

### Local checks

- Node 26.13.1 on Windows. npm test before logic reported 0 passed and 12 failed. After implementation 12 passed and 0 failed.
- Sample 01 alone produced no conflicts and three target gaps. The SYNTHETIC 14 February result conflicted with 12 February 2027. Replaying the saved choice cleared that conflict and left the deadline missing.
- These regression checks use hand-labelled claims as inputs. They measure rule behavior only. No extraction accuracy was scored.
- npm run lint and npm run build passed. npm ci --dry-run --offline --no-audit verified lockfile consistency. Staged diff checks and a targeted secret pattern scan found no issues.
- Push workflow configured for Linux and Node 24. No hosted run, deployment or browser persistence test this session.

## Strict core review

| Field | Entry |
|---|---|
| Date and lifecycle stage | 21 December 2026 — Review |
| Goal | Challenge trust decisions in the saved-claim workflow. |
| Codex features used | Source inspection and seven in-memory Node probes. |
| Model and reasoning effort, and why | GPT-6 Codex, inherited session settings for a focused review. Exact effort unavailable. |
| What Codex got wrong, and how it was caught | Twelve passing tests missed genuine quotes paired with false metadata. Probes reproduced misattribution, result-as-deadline, fabricated dates and eligibility, wrong anchors, circular replacement and ID collisions. The old supersession test rewarded unsupported retirement. |
| Result: commit or pull request link | Reviewed [ec61684](https://github.com/Sidhu-985/deadlineguard/commit/ec61684a863c02fa43cab407d4cd03facb821d8e). Four critical, six high and four medium findings. Review changed no tests (12 before and after). |

## Test-first remediation

| Field | Entry |
|---|---|
| Date and lifecycle stage | 21 December 2026 — Build and Test |
| Goal | Address DG-01 through DG-10 in two severity rounds without model calls or new dependencies. |
| Codex features used | Working tree diff, patch editing, offline Node tests, selective Git staging, Biome, TypeScript and Next.js build. |
| Model and reasoning effort, and why | GPT-6 Codex, inherited settings for incremental fixes. Exact effort unavailable. No model switch. |
| What Codex got wrong, and how it was caught | DG-03 already caught a wrong anchor when its cached date disagreed. Matching the cached date to the wrong anchor exposed DG-05. TypeScript caught a stale prepare return type after the tests passed. Removed that annotation and reran checks. |
| Result: commit or pull request link | [Finding commits](https://github.com/Sidhu-985/deadlineguard/compare/ab62bc0...11a7be0). Local commits only. Final working tree passed 33 tests, lint, type checking and production build. |

The initial DG-03 partial change added five failing tests to the original 12 and then passed all 17. This session retained those changes. DG-01 first failed against the 12-test baseline. The five partial tests were restored before the DG-01 green run and staged only with DG-03. Counts show actual local runs. DG-04 replaced one unsafe test with three.

| Finding | Regression | Failing tests before fix | Full suite passing after fix | Commit |
|---|---|---:|---:|---|
| DG-01 | Wrong contest | 1 | 18 | 12f7d88 |
| DG-02 | Results used as deadlines | 1 | 19 | 1103c59 |
| DG-03 | Unsupported dates and separate quote matches | 2 | 21 | cb693cc |
| DG-04 | Unsupported or cyclic supersession | 2 | 23 | 4574719 |
| DG-07 | Invalid claim IDs | 1 | 24 | 016fcc9 |
| DG-10 | Invalid claim shapes | 1 | 25 | 489ec32 |
| DG-08 | Required field states | 1 | 26 | 0e5afc7 |
| DG-05 | Unrelated or contradictory anchors | 2 | 29 | 6dd40b9 |
| DG-06 | Fabricated non-date values | 1 | 30 | 4931b11 |
| DG-09 | Cutoff times, zones and precision | 2 | 33 | 11a7be0 |

quoteVerified lists literal source matches. Claim verification additionally checks date grounding. Semantic checks determine admission to the active view. Decisions remain separate. These tests cover saved fixtures only. English wording checks are heuristic. Automatic replacement requires direct “new date replaces old date” evidence. Time comparison supports quoted 24-hour HH:MM with UTC or Indian IST.

## Previously deferred findings (resolved below)

| Finding | Severity | Deferred behaviour |
|---|---|---|
| DG-11 | Medium | Duplicate source IDs can mix evidence and publication metadata. |
| DG-12 | Medium | Contest name variants can split groups. |
| DG-13 | Medium | Other-contest summaries omit conflict lists. |
| DG-14 | Medium | Malformed ordinal suffixes can pass parsing. Calendar boundaries need further tests. |

## Medium findings follow-up

| Field | Entry |
|---|---|
| Date and lifecycle stage | 21 December 2026 — Build and Test |
| Goal | Resolve the remaining four review findings in order, starting with 33 passing tests. |
| Codex features used | Repository inspection, Node regression tests, patch editing, local Git commits, lint and production build. |
| Model and reasoning effort, and why | GPT-6 Codex with inherited settings for focused offline fixes. Exact effort unavailable. No model calls in tests. |
| What Codex got wrong, and how it was caught | Regression tests exposed duplicate source acceptance, split contest groups, omitted conflicts and invalid ordinals. The initial DG-14 patch assumed a different expression for day padding. Patch validation caught it before any edits. |
| Result: commit or pull request link | [Four local fixes](https://github.com/Sidhu-985/deadlineguard/compare/6b1411c...afb09b4). Link available after push. |

| Finding | Regression run (passed / failed) | Full suite after fix | Commit |
|---|---|---|---|
| DG-11 | 33 / 1 | 34 passed | ddf86f8 |
| DG-12 | 34 / 2 | 36 passed | e0ff6b2 |
| DG-13 | 36 / 1 | 37 passed | 9ebb1dc |
| DG-14 | 38 / 1 | 39 passed | afb09b4 |

Source IDs must be unique and nonblank. Contest comparisons ignore case and extra whitespace while preserving original labels. Every contest summary includes conflicts. The sample 01 PS5 summary now explicitly expects an empty conflict list. Ordinal checks include the 11th–13th exceptions. Invalid dates, leap days and year rollover passed before the suffix fix.

Final local checks passed with npm run lint (Biome and TypeScript), npm test (39 passed, zero failed) and npm run build. Hosted CI was not run.

## Saved demo page

| Field | Entry |
|---|---|
| Date and lifecycle stage | 21 December 2026 — Build, Test and Document |
| Goal | Demonstrate a conflicting result date and missing submission deadline without a model or API key. |
| Codex features used | Repository inspection, test-first editing, Next.js production build, browser interaction and responsive viewport checks, local Git commits. |
| Model and reasoning effort, and why | GPT-6 Codex with inherited settings for a bounded demo using existing rules. Exact effort unavailable. |
| What Codex got wrong, and how it was caught | Biome flagged the source toggle group. Replaced the generic element with a native fieldset and reran lint. The sandboxed preview timed out. A local loopback production preview succeeded. |
| Result: commit or pull request link | [Inputs and regression test](https://github.com/Sidhu-985/deadlineguard/commit/2e44ced) and [demo UI](https://github.com/Sidhu-985/deadlineguard/commit/d0fca14). Local commits pending push. |

The new test failed before the loader existed (39 passed, 1 failed). Both saved inputs now run through analyze at build time using the annotated claims without scoring extraction. Final npm run lint, npm test (40 passed) and npm run build passed. The browser showed separate PS5 dates. At 375 px both evidence controls revealed their exact quotes. Sample 01 alone showed zero conflicts and retained the missing deadline. No public deployment or hosted CI run.

## Hand-labelling preparation

| Field | Entry |
|---|---|
| Date and lifecycle stage | 21 December 2026 — Plan and Test |
| Goal | Prepare development samples 02–12 for independent human labelling without supplying answers. |
| Codex features used | Header-only metadata inspection, template creation, Node regression tests, schema reuse, Git and production build verification. |
| Model and reasoning effort, and why | GPT-6.3 Astra, Light (as shown in the model picker). I chose Light because this session only involved creating empty templates from sample 01's structure and adding a simple label checker. Neither task required complex reasoning. No model calls in the checker or tests. |
| What Codex got wrong, and how it was caught | No label errors found. The initial checker test failed on the missing module before implementation. A separate assertion compared every answer field in all 11 new files with the blank template. |
| Result: commit or pull request link | [7049082](https://github.com/Sidhu-985/deadlineguard/commit/7049082) adds templates, instructions, offline validation and tests. |

npm run check-labels accepted sample 01 and warned “not labelled yet” for each of the 11 blank templates. Lint, all 44 tests and the production build passed. These checks do not score extraction or supply any labels.
