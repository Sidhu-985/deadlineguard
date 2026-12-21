import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import sample from "../samples/01-results-announcement.expected.json" with {
  type: "json",
};
import { checkLabel } from "../scripts/check-labels.mjs";

const file = sample.source.file;
const text = readFileSync(`samples/${file}`, "utf8");
const check = (doc) => checkLabel(doc, file, text);
test("sample 01 passes with either line ending", () => {
  assert.equal(checkLabel(sample, file, text.replace(/\r?\n/g, "\r\n")), null);
});
test("empty templates warn but still validate metadata and arrays", () => {
  const blank = {
    source: sample.source,
    targetContest: "",
    claims: [],
    timeline: [],
    conflicts: [],
    missing: [],
    needsReview: [],
    otherContests: [],
    notes: [],
    decisions: [],
  };
  assert.equal(check(blank), "not labelled yet");
  assert.throws(() => check({ ...blank, missing: ["unknown"] }), /missing/);
  assert.throws(
    () => check({ ...blank, source: { ...sample.source, id: "wrong" } }),
    /source/,
  );
  assert.throws(() => check({ ...blank, claims: null }), /claims/);
});
test("reject invalid evidence, enums, date combinations and claim references", () => {
  for (const [key, value] of Object.entries({
    sourceQuote: "SYNTHETIC",
    rawDate: "SYNTHETIC",
    milestone: "invalid",
    dateRole: "announcement",
    resolutionStatus: "invalid",
    normalizedDate: "2026-02-30",
    verified: "true",
    sourceId: "wrong",
    anchorClaimId: "unknown",
    unexpected: true,
  })) {
    const doc = structuredClone(sample);
    doc.claims[0][key] = value;
    assert.throws(() => check(doc), /claims/, key);
  }
});
test("reject malformed summaries, duplicate IDs and decisions", () => {
  for (const edit of [
    (d) => d.claims.push(d.claims[0]),
    (d) => d.timeline.push("unknown"),
    (d) => d.conflicts.push(["01-5"]),
    (d) => d.decisions.push({}),
    (d) => d.otherContests[0].missing.push("unknown"),
    (d) => (d.targetContest = ""),
    (d) => d.notes.push(false),
  ]) {
    const doc = structuredClone(sample);
    edit(doc);
    assert.throws(() => check(doc));
  }
});
