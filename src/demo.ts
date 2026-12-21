import { readFileSync } from "node:fs";
import type { Claim, Source } from "./core";

export function demoInputs(includeSynthetic: boolean) {
  // Use the saved annotations only as inputs. Recompute all findings in analyze.
  const sample: { targetContest: string; claims: Claim[]; source: Source } =
    JSON.parse(
      readFileSync("samples/01-results-announcement.expected.json", "utf8"),
    );
  const sources: Source[] = [
    {
      id: sample.source.id,
      text: readFileSync("samples/01-results-announcement.txt", "utf8"),
      publicationDate: sample.source.publicationDate,
    },
  ];
  const claims = sample.claims.map((c) => ({ ...c, verified: false }));
  if (includeSynthetic) {
    const extra: Source & { claim: Claim } = JSON.parse(
      readFileSync("tests/fixtures/results.SYNTHETIC.json", "utf8"),
    );
    sources.push({ id: extra.id, text: extra.text });
    claims.push(extra.claim);
  }
  return { target: sample.targetContest, sources, claims };
}
