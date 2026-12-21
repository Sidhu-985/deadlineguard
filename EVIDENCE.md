# DeadlineGuard evidence log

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
