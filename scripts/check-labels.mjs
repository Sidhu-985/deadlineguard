import { readFileSync, readdirSync } from "node:fs";
import { validShape } from "../src/core/index.ts";

function requireField(ok, path) {
  if (!ok) throw new Error(path);
}
const filled = (v) => typeof v === "string" && !!v.trim();
const lf = (v) => v.replaceAll("\r\n", "\n");
const day = (v) =>
  typeof v === "string" &&
  /^\d{4}-\d{2}-\d{2}$/.test(v) &&
  Number.isFinite(Date.parse(v)) &&
  new Date(v).toISOString().slice(0, 10) === v;
const clock = (v) =>
  typeof v === "string" && /^(?:[01]\d|2[0-3]):[0-5]\d$/.test(v);

function shape(obj, path, required, optional = "") {
  requireField(obj && typeof obj === "object" && !Array.isArray(obj), path);
  const keys = required.split(" ");
  for (const k of keys)
    requireField(Object.hasOwn(obj, k), `${path}.${k} required`);
  const allowed = new Set([...keys, ...optional.split(" ").filter(Boolean)]);
  for (const k of Object.keys(obj))
    requireField(allowed.has(k), `${path}.${k} unknown field`);
}

function metadata(s, file, text) {
  shape(
    s,
    "source",
    "id file kind split synthetic",
    "receivedDate receivedTime receivedZone seenDate publicationDate postedOnOrBefore",
  );
  requireField(
    s.file === file && s.id === file.split("-")[0] && filled(s.kind),
    "source id, file or kind",
  );
  requireField(
    ["development", "held-back"].includes(s.split) &&
      typeof s.synthetic === "boolean",
    "source split or synthetic",
  );
  for (const k of ["seenDate", "postedOnOrBefore", "publicationDate"]) {
    if (k in s && !(k === "publicationDate" && s[k] === null))
      requireField(day(s[k]), `source.${k}`);
  }
  const header = text.split("\n", 1)[0];
  if (
    header.includes(". Received ") ||
    ["receivedDate", "receivedTime", "receivedZone"].some((k) => k in s)
  ) {
    requireField(
      day(s.receivedDate) && clock(s.receivedTime) && s.receivedZone === "IST",
      "source receipt metadata",
    );
    const date = new Date(s.receivedDate).toLocaleDateString("en-GB", {
      dateStyle: "long",
      timeZone: "UTC",
    });
    requireField(
      header ===
        "Source: " +
          s.kind +
          ". Received " +
          date +
          ", " +
          s.receivedTime +
          " IST.",
      "source receipt does not match first line",
    );
  } else
    requireField(
      day(s.seenDate) && header.startsWith(`Source: ${s.kind}.`),
      "source seenDate or kind",
    );
}

export function checkLabel(doc, file, sourceText) {
  const text = lf(sourceText);
  shape(
    doc,
    "label",
    "source targetContest claims timeline conflicts missing needsReview otherContests notes decisions",
  );
  metadata(doc.source, file, text);
  for (const key of ["claims", "otherContests", "notes", "decisions"])
    requireField(Array.isArray(doc[key]), key);
  requireField(
    filled(doc.targetContest) ||
      (!doc.claims.length && doc.targetContest === ""),
    "targetContest",
  );
  requireField(doc.notes.every(filled), "notes");
  const ids = new Set();
  for (const [i, c] of doc.claims.entries()) {
    const p = `claims[${i}]`;
    shape(
      c,
      p,
      "id contest milestone dateRole rawDate normalizedDate sourceId sourceQuote resolutionStatus verified",
      "value label round anchorClaimId supersedesId time zone note",
    );
    requireField(
      filled(c.id) && !ids.has(c.id),
      `${p}.id missing or duplicate`,
    );
    ids.add(c.id);
    requireField(c.sourceId === doc.source.id, `${p}.sourceId`);
    requireField(
      typeof c.milestone === "string" && validShape(c),
      `${p} invalid claim fields or milestone/dateRole combination`,
    );
    requireField(
      filled(c.sourceQuote) && text.includes(lf(c.sourceQuote)),
      `${p}.sourceQuote not found verbatim`,
    );
    if (c.rawDate !== null)
      requireField(
        lf(c.sourceQuote).includes(lf(c.rawDate)),
        `${p}.rawDate not in quote`,
      );
    if (c.dateRole !== null)
      requireField(
        c.resolutionStatus === "unresolved"
          ? c.normalizedDate === null
          : day(c.normalizedDate),
        `${p}.normalizedDate inconsistent with status`,
      );
    if ("time" in c) requireField(clock(c.time), `${p}.time`);
    if ("note" in c) requireField(filled(c.note), `${p}.note`);
  }
  const refs = (a, p, min = 0) =>
    requireField(
      Array.isArray(a) &&
        a.length >= min &&
        new Set(a).size === a.length &&
        a.every((id) => ids.has(id)),
      `${p} invalid claim IDs`,
    );
  for (const [i, c] of doc.claims.entries()) {
    for (const key of ["anchorClaimId", "supersedesId"])
      if (key in c)
        requireField(ids.has(c[key]) && c[key] !== c.id, `claims[${i}].${key}`);
  }
  function summary(s, p) {
    refs(s.timeline, `${p}.timeline`);
    requireField(Array.isArray(s.conflicts), `${p}.conflicts`);
    for (const group of s.conflicts) refs(group, `${p}.conflicts`, 2);
    requireField(
      Array.isArray(s.missing) &&
        new Set(s.missing).size === s.missing.length &&
        s.missing.every((k) =>
          ["submissionDeadline", "entryMethod", "eligibility"].includes(k),
        ),
      `${p}.missing`,
    );
  }
  summary(doc, "label");
  refs(doc.needsReview, "needsReview");
  for (const s of doc.otherContests) {
    shape(
      s,
      "otherContests",
      "contest timeline conflicts missing supportingClaims",
    );
    requireField(filled(s.contest), "otherContests.contest");
    summary(s, "otherContests");
    refs(s.supportingClaims, "otherContests.supportingClaims");
  }
  for (const d of doc.decisions) {
    shape(d, "decisions", "action claimIds chosenId timestamp");
    refs(d.claimIds, "decisions.claimIds", 2);
    requireField(
      d.action === "choose" &&
        d.claimIds.includes(d.chosenId) &&
        filled(d.timestamp) &&
        /^\d{4}-\d\d-\d\dT/.test(d.timestamp) &&
        Number.isFinite(Date.parse(d.timestamp)),
      "decisions invalid choice or timestamp",
    );
  }
  return doc.claims.length ? null : "not labelled yet";
}

if (import.meta.main) {
  const files = readdirSync("samples")
    .filter((n) => n.endsWith(".expected.json"))
    .sort();
  if (!files.length) throw new Error("No expected JSON files found");
  for (const name of files) {
    try {
      const file = name.replace(/\.expected\.json$/, ".txt");
      const doc = JSON.parse(
        readFileSync(`samples/${name}`, "utf8").replace(/^\uFEFF/, ""),
      );
      const warning = checkLabel(
        doc,
        file,
        readFileSync(`samples/${file}`, "utf8").replace(/^\uFEFF/, ""),
      );
      if (warning) console.warn(`${name}: ${warning}`);
      else console.log(`${name}: OK`);
    } catch (e) {
      console.error(
        `${name}: ${e instanceof SyntaxError ? "invalid JSON" : e.message}`,
      );
      process.exitCode = 1;
    }
  }
}
