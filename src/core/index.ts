export type Claim = Readonly<{
  id: string;
  contest: string | null;
  milestone:
    | "registration"
    | "event"
    | "submission"
    | "result"
    | "other"
    | "entryMethod"
    | "eligibility";
  dateRole:
    | "opens"
    | "closes"
    | "starts"
    | "ends"
    | "deadline"
    | "announcement"
    | "closure"
    | null;
  rawDate: string | null;
  normalizedDate: string | null;
  sourceId: string;
  sourceQuote: string;
  resolutionStatus: "explicit" | "derived" | "unresolved";
  verified: boolean;
  round?: string;
  label?: string;
  value?: string;
  anchorClaimId?: string;
  supersedesId?: string;
  time?: string;
  zone?: string;
  note?: string;
}>;
export type Source = Readonly<{
  id: string;
  text: string;
  publicationDate?: string | null;
  seenDate?: string | null;
}>;
export type Decision = Readonly<{
  action: "choose";
  claimIds: readonly string[];
  chosenId: string;
  timestamp: string;
}>;
const lf = (text: string) => text.replaceAll("\r\n", "\n");
function valid(day?: string | null): day is string {
  return (
    !!day &&
    /^\d{4}-\d\d-\d\d$/.test(day) &&
    Number.isFinite(Date.parse(day)) &&
    new Date(day).toISOString().slice(0, 10) === day
  );
}
function explicitDate(c: Claim) {
  const match = c.rawDate?.match(
    /^(\d{1,2})(st|nd|rd|th)? ([a-z]+) (\d{4})(?: \(Today\))?$/i,
  );
  if (!match) return valid(c.rawDate) ? c.rawDate : null;
  const [, digits, suffix, monthName, year] = match;
  const day = Number(digits);
  const expected =
    day >= 11 && day <= 13
      ? "th"
      : (["th", "st", "nd", "rd"][day % 10] ?? "th");
  if (suffix && suffix.toLowerCase() !== expected) return null;
  const month =
    "january february march april may june july august september october november december"
      .split(" ")
      .indexOf(monthName.toLowerCase()) + 1;
  return [year, String(month).padStart(2, "0"), digits.padStart(2, "0")].join(
    "-",
  );
}
function matchesDate(c: Claim, day: string | null) {
  return valid(day) && (c.normalizedDate === null || c.normalizedDate === day);
}

function quotedDate(c: Claim) {
  if (!c.dateRole) return c.rawDate === null && c.normalizedDate === null;
  // Match complete expressions so "2 February" cannot match "12 February".
  const expressions =
    /\b(?:\d{1,2}(?:st|nd|rd|th)? [a-z]+ \d{4}\b(?: \(Today\))?|\d{4}-\d\d-\d\d\b(?!-\d)|today\b|tomorrow\b)/gi;
  if (!c.rawDate || !c.sourceQuote.match(expressions)?.includes(c.rawDate))
    return false;
  return (
    /^(today|tomorrow)$/i.test(c.rawDate) || matchesDate(c, explicitDate(c))
  );
}

function contestKey(name: string | null) {
  return name?.trim().replace(/\s+/g, " ").toLowerCase() ?? "";
}

function prepare(input: readonly Claim[], sources: readonly Source[]) {
  const texts = new Map(sources.map((s) => [s.id, lf(s.text)]));
  const quoteVerified = input
    .filter(
      (c) =>
        c.sourceQuote.trim() &&
        texts.get(c.sourceId)?.includes(lf(c.sourceQuote)),
    )
    .map((c) => c.id);
  const checked = input.map((c) => ({
    ...c,
    verified: quoteVerified.includes(c.id) && quotedDate(c),
  }));
  const claims = checked.map((c): Claim => {
    if (!c.dateRole) return c;
    const word = c.rawDate?.toLowerCase();
    const unresolved: Claim = {
      ...c,
      verified: false,
      normalizedDate: null,
      resolutionStatus: "unresolved",
    };
    if (!c.verified) return unresolved;
    if (word === "tomorrow" || word === "today") {
      const anchor = checked.find(
        (a) =>
          a.id === c.anchorClaimId &&
          a.id !== c.id &&
          a.milestone === c.milestone &&
          a.round === c.round &&
          !!a.rawDate?.match(/\(Today\)$/i) &&
          namesContest(a) &&
          (c.dateRole !== "closure" || a.dateRole === "deadline") &&
          a.verified &&
          a.sourceId === c.sourceId &&
          contestKey(a.contest) === contestKey(c.contest) &&
          a.resolutionStatus === "explicit",
      );
      const published = sources.find(
        (s) => s.id === c.sourceId,
      )?.publicationDate;
      const base = c.anchorClaimId ? anchor && explicitDate(anchor) : published;
      if (!valid(base) || (published && published !== base)) return unresolved;
      if (anchor) {
        const text = texts.get(c.sourceId) ?? "";
        const tail = text.split(lf(anchor.sourceQuote));
        if (
          tail.length !== 2 ||
          !tail[1].trimStart().startsWith(lf(c.sourceQuote))
        )
          return unresolved;
      }
      const date = new Date(base);
      if (word === "tomorrow") date.setUTCDate(date.getUTCDate() + 1);
      const day = date.toISOString().slice(0, 10);
      if (!matchesDate(c, day)) return unresolved;
      return {
        ...c,
        normalizedDate: day,
        resolutionStatus: "derived",
      };
    }
    const day = explicitDate(c);
    return valid(day) && c.resolutionStatus === "explicit"
      ? { ...c, normalizedDate: day }
      : unresolved;
  });
  return { claims, quoteVerified };
}
function groupKey(c: Claim) {
  return JSON.stringify([
    contestKey(c.contest),
    c.milestone,
    c.milestone === "other" ? c.label : null,
    c.round,
    c.dateRole,
  ]);
}
// IST refers to India Standard Time in this contest. Unknown zones require review.
function cutoff(c: Claim) {
  if (!c.time && !c.zone) return c.normalizedDate;
  if (
    !c.normalizedDate ||
    !c.time ||
    !/^(?:[01]\d|2[0-3]):[0-5]\d$/.test(c.time) ||
    (c.zone !== "IST" && c.zone !== "UTC") ||
    !c.sourceQuote.includes(`${c.time} ${c.zone}`)
  )
    return null;
  const offset = c.zone === "IST" ? "+05:30" : "Z";
  return new Date(`${c.normalizedDate}T${c.time}${offset}`).toISOString();
}
function summarize(contest: string, active: Claim[]) {
  const items = active.filter(
    (c) => contestKey(c.contest) === contestKey(contest),
  );
  const missing: string[] = [];
  if (
    !items.some(
      (c) => c.milestone === "submission" && c.dateRole === "deadline",
    )
  )
    missing.push("submissionDeadline");
  for (const field of ["entryMethod", "eligibility"])
    if (!items.some((c) => c.milestone === field && c.value?.trim()))
      missing.push(field);
  const supportingClaims = items
    .filter((c) => c.dateRole === "closure" && c.normalizedDate)
    .map((c) => c.id);
  const groups = new Map<string, Map<string, string>>();
  for (const c of items) {
    if (!c.normalizedDate || !c.dateRole || c.dateRole === "closure") continue;
    const key = groupKey(c);
    const dates = groups.get(key) ?? new Map<string, string>();
    const instant = cutoff(c);
    if (instant && !dates.has(instant)) dates.set(instant, c.id);
    groups.set(key, dates);
  }
  const alternatives = [...groups.values()];
  const conflicts = alternatives
    .filter((g) => g.size > 1)
    .map((g) => [...g.values()]);
  const timeline = alternatives
    .flatMap((g) => [...g.entries()])
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([, id]) => id);
  return { contest, timeline, missing, supportingClaims, conflicts };
}
function namesContest(c: Claim) {
  const name = contestKey(c.contest).replace(/ challenge$/, "");
  return !!name && contestKey(c.sourceQuote).includes(name);
}

function supported(c: Claim, claims: Claim[]) {
  if (!c.verified || !c.contest) return false;
  if (!c.dateRole) {
    if (
      !c.value ||
      !lf(c.sourceQuote).includes(lf(c.value)) ||
      c.resolutionStatus !== "explicit"
    )
      return false;
    const cue =
      c.milestone === "eligibility"
        ? /\b(eligible|eligibility|only|open to|must be)\b/i
        : /\b(apply|enter|register|submit|entry form|submission form)\b/i;
    return cue.test(c.value);
  }
  if (
    c.milestone === "submission" &&
    c.dateRole === "deadline" &&
    (!/\b(submission[s]?|submit)\b/i.test(c.sourceQuote) ||
      /\bresults?\b/i.test(c.sourceQuote))
  )
    return false;
  return (
    namesContest(c) ||
    claims.some(
      (a) =>
        a.id === c.anchorClaimId &&
        a.verified &&
        a.sourceId === c.sourceId &&
        contestKey(a.contest) === contestKey(c.contest) &&
        namesContest(a),
    )
  );
}

const roles: Record<Claim["milestone"], readonly Claim["dateRole"][]> = {
  registration: ["opens", "closes", "deadline"],
  event: ["starts", "ends"],
  submission: ["opens", "closes", "deadline", "closure"],
  result: ["announcement"],
  other: [
    "opens",
    "closes",
    "starts",
    "ends",
    "deadline",
    "announcement",
    "closure",
  ],
  entryMethod: [null],
  eligibility: [null],
};
export function validShape(c: Claim) {
  const populated = (s: unknown) => typeof s === "string" && !!s.trim();
  if (
    !Object.hasOwn(roles, c.milestone) ||
    !roles[c.milestone].includes(c.dateRole) ||
    !["explicit", "derived", "unresolved"].includes(c.resolutionStatus) ||
    !populated(c.sourceId) ||
    typeof c.sourceQuote !== "string" ||
    typeof c.verified !== "boolean" ||
    (c.contest !== null && !populated(c.contest)) ||
    (c.milestone === "other" && !populated(c.label)) ||
    ![
      c.value,
      c.label,
      c.round,
      c.time,
      c.zone,
      c.anchorClaimId,
      c.supersedesId,
    ].every((v) => v === undefined || populated(v))
  )
    return false;
  if (c.dateRole === null)
    return (
      c.rawDate === null &&
      c.normalizedDate === null &&
      populated(c.value) &&
      !c.time &&
      !c.zone
    );
  return (
    populated(c.rawDate) &&
    (c.normalizedDate === null || typeof c.normalizedDate === "string")
  );
}

export function analyze(
  target: string,
  sources: readonly Source[],
  input: readonly Claim[],
  decisions: readonly Decision[] = [],
) {
  const sourceIds = new Set<string>();
  for (const source of sources) {
    if (
      typeof source?.id !== "string" ||
      !source.id.trim() ||
      sourceIds.has(source.id)
    )
      throw new TypeError("Expected a unique, non-empty source ID");
    sourceIds.add(source.id);
  }
  const ids = new Set<string>();
  for (const c of input) {
    if (typeof c?.id !== "string" || !c.id.trim() || ids.has(c.id))
      throw new TypeError("Expected a unique, non-empty claim ID");
    if (!validShape(c)) throw new TypeError("Invalid claim structure");
    ids.add(c.id);
  }
  const { claims, quoteVerified } = prepare(input, sources);
  const candidates = claims.filter((c) => supported(c, claims));
  const trusted = candidates.filter((c) => {
    if (!c.dateRole) return true;
    if (!cutoff(c)) return false;
    return (
      !!c.time ||
      !candidates.some(
        (peer) =>
          peer.time &&
          cutoff(peer) &&
          groupKey(peer) === groupKey(c) &&
          peer.normalizedDate === c.normalizedDate,
      )
    );
  });
  const needsReview = claims
    .filter((c) => !trusted.includes(c) || c.resolutionStatus === "unresolved")
    .map((c) => c.id);
  const retired = new Set<string>();
  const byId = new Map(trusted.map((c) => [c.id, c]));
  for (const c of trusted) {
    if (!c.supersedesId) continue;
    const prior = byId.get(c.supersedesId);
    const seen = new Set<string>();
    let cursor: Claim | undefined = c;
    while (cursor && !seen.has(cursor.id)) {
      seen.add(cursor.id);
      cursor = cursor.supersedesId ? byId.get(cursor.supersedesId) : undefined;
    }
    // Accept only a direct "new date replaces old date" statement.
    const parts = c.sourceQuote.split(/\s+replaces\s+/i);
    if (
      !cursor &&
      prior?.rawDate &&
      prior.normalizedDate &&
      c.rawDate &&
      c.normalizedDate &&
      groupKey(prior) === groupKey(c) &&
      parts.length === 2 &&
      parts[0].endsWith(c.rawDate) &&
      parts[1].replace(/[.!]$/, "") === prior.rawDate
    ) {
      retired.add(prior.id);
    } else needsReview.push(c.id);
  }
  const eligible = trusted.filter((c) => !retired.has(c.id));
  // Replay choices by date so duplicate evidence cannot reopen an old conflict.
  const hidden = new Set<string>();
  for (const d of decisions) {
    const chosen = eligible.find((c) => c.id === d.chosenId);
    if (!chosen?.normalizedDate || !d.claimIds.includes(chosen.id)) continue;
    const peers = eligible.filter((c) => groupKey(c) === groupKey(chosen));
    const reviewed = new Set(
      peers.filter((c) => d.claimIds.includes(c.id)).map(cutoff),
    );
    for (const c of peers) {
      if (!reviewed.has(cutoff(c))) continue;
      if (cutoff(c) === cutoff(chosen)) hidden.delete(c.id);
      else hidden.add(c.id);
    }
  }
  const active = eligible.filter((c) => !hidden.has(c.id));
  const otherContests = [];
  const seen = new Set([contestKey(target)]);
  for (const { contest: name } of active) {
    if (!name || seen.has(contestKey(name))) continue;
    seen.add(contestKey(name));
    otherContests.push(summarize(name, active));
  }
  const summary = summarize(target, active);
  const deadline = (c: Claim) =>
    contestKey(c.contest) === contestKey(target) &&
    c.milestone === "submission" &&
    c.dateRole === "deadline";
  const pending = claims.some(
    (c) =>
      deadline(c) &&
      quoteVerified.includes(c.id) &&
      (c.resolutionStatus === "unresolved" || !cutoff(c)) &&
      supported({ ...c, verified: true }, claims),
  );
  const conflict = summary.conflicts.some((group) =>
    active.some((c) => deadline(c) && group.includes(c.id)),
  );
  const status = (key: string) =>
    summary.missing.includes(key) ? "missing" : "available";
  const fieldStatus = {
    submissionDeadline: conflict
      ? "conflicting"
      : pending
        ? "unresolved"
        : status("submissionDeadline"),
    entryMethod: status("entryMethod"),
    eligibility: status("eligibility"),
  };
  return {
    ...summary,
    fieldStatus,
    claims,
    quoteVerified,
    needsReview,
    otherContests,
    decisions,
  };
}
