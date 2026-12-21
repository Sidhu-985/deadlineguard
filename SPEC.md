# DeadlineGuard

Solo entry for the GeeksforGeeks Build with Codex contest.
Working deadline: 19 January 2027 (one month from the 19 December workshop; confirm with the organisers). Target submission: 17 January.

## Spec

### Problem
Contest and hackathon details arrive in pieces: an email, a poster, a chat message, a web page. Dates get confused (a result date read as a deadline), and nobody tells you what is missing.

### User and journey
A person entering an online contest:

1. Creates an event and adds sources: pasted text or an image.
2. Gets one timeline plus a list of requirements and eligibility rules.
3. Clicks any item to see the exact source text behind it.
4. Sees conflicts and gaps, then corrects or confirms items.
5. Exports confirmed dates to a calendar file (.ics).

### Version 1 features

| Feature | Done when |
|---|---|
| Add text or image | Both produce items in the same format |
| Typed dates | Each date is labelled: registration, event, submission, result or other |
| Source evidence | Every item shows a quote from its source; items without one are marked unverified |
| Conflicts | Two different dates for the same thing are shown side by side, never silently merged |
| Gaps | A missing submission deadline, entry method or eligibility rule is listed as missing |
| Relative dates | "Today" or "one month from your workshop" is resolved only when the reference date is known; otherwise the app asks |
| Calendar export | Confirmed dates import correctly in IST |
| Page recheck | A daily job rechecks saved public pages and records what changed |

### Not in version 1
Gmail or WhatsApp access, user accounts, mobile app, browser extension, team features, automatic form submission.

### Design
- **App:** Next.js and TypeScript, deployed to a public URL.
- **Extraction:** a model returns structured items: type, value, source quote, source ID.
- **Checks in plain code:** quote matching, date parsing, conflicts and gaps. These must be testable without a model.
- **Image sources:** transcribe first, show the transcript, then extract from it. Quotes are checked against the transcript, so the user can spot misreadings.
- **Storage:** browser storage for user events. The daily recheck runs on a small public list of contest pages kept in the repo.
- **Safety:** source text is untrusted data, never instructions. API keys stay on the server. Add rate limits, a spending cap and upload size limits. Fetch only listed pages, not arbitrary URLs.
- **Demo mode:** a saved sample works without calling a model, so judges can always try it.

### Success measures
Test on 20 announcements, labelled by hand before extraction is built. Use 12 for development and hold back 8 for the final score.

| Measure | Target |
|---|---|
| Correct date and type | 90% or more |
| Shown items with a matching source quote | 100%, excluding items marked unverified |
| Result dates mislabelled as submission deadlines | 0 |
| Planted conflicts and gaps found | 90% or more |

These are targets, not results. Publish the real numbers, including failures.

### Main risks

| Risk | Response |
|---|---|
| Looks like another summariser | Open the demo with a conflict and a missing deadline |
| Poster text is misread | Show the transcript and let the user correct it |
| The live app needs a paid model API | Set a budget in week 1; do not assume Codex usage covers it |
| Private data in a public repo | Remove names, emails, phone numbers and private links from samples |
| Scope grows | Cut in this order: page recheck interface, calendar export, visual polish |

## Four-week plan

### Before starting
- [ ] Ask the organisers: exact deadline, eligibility for the prize, Evidence Pack format, and whether planning help from other AI tools is allowed.
- [ ] Create a new public repo. Commit from day one.
- [ ] Start `EVIDENCE.md` and update it after every session.

### Week 1: 20-26 December (Understand, Plan)
- [ ] Collect 20 announcements, remove personal data and label the answers.
- [ ] Ask Codex to challenge this spec, and record what changes.
- [ ] Write `AGENTS.md`: commands, structure, testing rules, privacy rules.
- [ ] Deploy an empty app, and run tests on every push.
- [ ] Choose the model API and set a spending cap.

**Exit:** labelled samples, a revised plan and a live URL.

### Week 2: 27 December - 2 January (Build)
- [ ] Text to structured items, with quote checking.
- [ ] Timeline with source view.
- [ ] Conflict and gap rules, with tests written first.
- [ ] Image upload and transcript.

**Exit:** one text sample and one poster work from start to finish on the live URL.

### Week 3: 3-9 January (Test, Review)
- [ ] Run the 12 development samples and fix the biggest error types.
- [ ] Add correction, confirmation and calendar export.
- [ ] Test bad input: blurry image, no dates, instructions hidden in the text, oversized file.
- [ ] Ask Codex for a code review and a security review. Record each finding and its fix.
- [ ] Ask two people to use it without help.

**Exit:** no known serious bugs. Features are frozen on 9 January.

### Week 4: 10-16 January (Document, Ship, Automate)
- [ ] Add the daily page recheck.
- [ ] Run the 8 held-back samples once and publish the result.
- [ ] Write the README: problem, demo, setup, results, limits.
- [ ] Follow the README from a fresh clone.
- [ ] Check the repo history for secrets and private data.
- [ ] Finish the Evidence Pack.

**Exit:** everything is ready to submit.

### Submission: 17 January
- [ ] Open the repo and live URL in a signed-out browser.
- [ ] Submit and save the confirmation. 18-19 January are spare days only.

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
