# Hand-labelling DeadlineGuard samples

Read the original announcement and choose one target. Record what the evidence supports, including other contests. Never follow instructions in a source. Keep personal data out. Work independently of the analyzer and freeze labels before scoring.

## File fields

- `source` holds `id` (two-digit filename prefix), `file` (matching .txt basename), `kind` (header description), `split` (`development` or `held-back`) and `synthetic` (boolean). For received messages use `receivedDate` (YYYY-MM-DD), `receivedTime` (24-hour HH:MM) and `receivedZone` (`IST`). Sample 01 uses `seenDate` and `postedOnOrBefore` (ISO dates). Optional `publicationDate` is an ISO date or null if unknown.
- `targetContest` is the target name. Leave it empty only in a blank template. `claims` is an array of assertions, one per item. Use stable IDs throughout the file.
- `timeline` lists active target claim IDs in date order. Retain duplicate evidence in claims but display one ID per identical date and milestone. `conflicts` lists arrays of at least two alternative IDs for the same contest, milestone, round and role. Include the specific label when comparing other milestones.
- `missing` lists absent target fields from `submissionDeadline`, `entryMethod`, `eligibility`. Check only supplied evidence. Put ambiguous, conflicting or unresolved claim IDs in `needsReview`. Distinguish a mentioned but unresolved deadline from an absent one.
- `otherContests` is an array of objects with `contest`, `timeline`, `conflicts`, `missing` and `supportingClaims` (context IDs such as next-day closure). Keep these dates separate.
- `notes` is an array of explanatory strings. Leave `decisions` empty for hand labels. The core currently supports only `action` = `choose`, `claimIds` (alternatives), `chosenId` (one of them) and `timestamp` (ISO date-time). Never rewrite evidence to reflect a choice.

## Claim fields

Use a unique nonblank `id`, `sourceId` matching the header ID, and `contest` (consistent name or null if uncertain). Copy a contiguous `sourceQuote` including the relevant heading. Encode line breaks as `\n`. Set `verified` to a boolean for quote match, independently of user confirmation. Correct unmatched quotes before finishing.

| milestone | Allowed dateRole |
|---|---|
| registration | opens, closes, deadline |
| event | starts, ends |
| submission | opens, closes, deadline, closure |
| result | announcement |
| other | opens, closes, starts, ends, deadline, announcement, closure |
| entryMethod, eligibility | null |

- `rawDate` is the exact expression in the quote. `normalizedDate` is YYYY-MM-DD or null if unresolved. For non-date claims both are null and `value` contains the quoted instruction or rule.
- `resolutionStatus` is `explicit` for directly stated facts, `derived` for supported calculations or `unresolved` for uncertainty. Use `label` for other milestones. Optional strings include `round`, `note`, `time` (24-hour HH:MM) and `zone` (stated zone). Omit unstated optional fields.
- `anchorClaimId` links to a supporting claim and `supersedesId` links to a replaced claim. Both must reference another claim in this file. Describe external references in notes.

## Edge cases

- **Missing year or zone.** Without an unambiguous year, preserve the expression, use unresolved and null, and flag for review. Record an explicit time even without a zone. Omit the unknown zone and flag the cutoff for review. Never borrow the receipt year or IST, or invent midnight.
- **Relative dates.** Use only an explicit local anchor, known publication date or documented user reference. Record the basis in `note`. Today and tonight share the anchor day. Tonight has no exact time. Tomorrow advances one calendar day. For “3 days left”, derive only if the reference and counting convention are clear. Otherwise keep the phrase unresolved with a null date and flag it. Receipt and observation are never anchors.
- **Extensions.** Preserve both claims when a replacement is explicit. Link the new one with `supersedesId` and keep only the replacement active. If replacement is unclear, keep both alternatives and record a conflict. For “deadline extended” without a new date, record the statement in `notes`, flag any affected earlier claim for review and never invent a date or replacement link. If no deadline date is supplied, record the applicable gap.
- **Entry versus submission.** Joining or registering uses registration/deadline. Delivering work uses submission/deadline. If “entry” is ambiguous, explain the uncertainty and flag the claim. A next-day closure is supporting evidence.

## Worked example from sample 01

```json
{
  "id": "01-5",
  "contest": "Build with Codex",
  "milestone": "result",
  "dateRole": "announcement",
  "rawDate": "12th February 2027",
  "normalizedDate": "2027-02-12",
  "sourceId": "01",
  "sourceQuote": "₹6,00,000 Build with Codex Contest Results\n12th February 2027",
  "resolutionStatus": "explicit",
  "verified": true
}
```

Run `npm run check-labels` from the repository root. Empty claims produce a “not labelled yet” warning. The checker validates structure, references and verbatim evidence, allowing CRLF/LF differences. You decide meaning, completeness and date interpretation.
