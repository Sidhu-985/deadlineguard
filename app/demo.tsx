"use client";

import { useState } from "react";
import type { analyze, Claim } from "../src/core";

type View = ReturnType<typeof analyze> & { sourceCount: number };

const paths = {
  shield: "M12 2 3 6v5c0 5 4 9 9 11 5-2 9-6 9-11V6z M8 12l3 3 5-6",
  warning:
    "M10.3 4a2 2 0 0 1 3.4 0l8 14a2 2 0 0 1-1.7 3H4a2 2 0 0 1-1.7-3z M12 9v4m0 4h.01",
  calendar:
    "M5 5h14a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V7a2 2 0 0 1 2-2 M7 3v4m10-4v4M3 10h18m-12 5h6",
  file: "M5 3h9l5 5v13H5z M14 3v6h5M9 13h6m-6 4h4",
  check: "M4 12l5 5L20 6",
};
function Icon({ name }: { name: keyof typeof paths }) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 24 24"
      width="22"
      height="22"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.9"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d={paths[name]} />
    </svg>
  );
}
function Evidence({ claim }: { claim: Claim }) {
  return (
    <details>
      <summary>
        View evidence<span className="sr"> for {claim.rawDate}</span>
      </summary>
      <blockquote>{claim.sourceQuote}</blockquote>
    </details>
  );
}
const dateFormat = new Intl.DateTimeFormat("en-GB", {
  day: "numeric",
  month: "long",
  year: "numeric",
  timeZone: "UTC",
});
function DateLabel({ claim }: { claim: Claim }) {
  const day = claim.normalizedDate;
  return day && <time dateTime={day}>{dateFormat.format(new Date(day))}</time>;
}

export default function Demo({ both, single }: { both: View; single: View }) {
  const [include, setInclude] = useState(true);
  const view = include ? both : single;
  const count = view.conflicts.length;
  const byId = (id: string) => view.claims.find((c) => c.id === id) as Claim;
  return (
    <>
      <header>
        <div className="wrap bar">
          <strong>
            <Icon name="shield" />
            DeadlineGuard
          </strong>
          <span className="demo">Saved demo</span>
        </div>
      </header>
      <main className="wrap">
        <div className="intro">
          <div>
            <h1>{view.contest}</h1>
            <p aria-live="polite">
              {view.sourceCount} {include ? "sources" : "source"} analysed ·{" "}
              {count} {count === 1 ? "conflict" : "conflicts"}
            </p>
          </div>
          <fieldset aria-label="Demo sources" className="switch">
            <button
              type="button"
              aria-pressed={include}
              onClick={() => setInclude(true)}
            >
              Both sources
            </button>
            <button
              type="button"
              aria-pressed={!include}
              onClick={() => setInclude(false)}
            >
              Sample 01 only
            </button>
          </fieldset>
        </div>
        <section className="panel" key={view.sourceCount}>
          <h2>
            <span className={count ? "alert" : "ok"}>
              <Icon name={count ? "warning" : "check"} />
            </span>
            {count ? "Result dates disagree" : "Result date"}
          </h2>
          <div className="dates">
            {(view.conflicts[0] ?? view.timeline).map((id) => {
              const c = byId(id);
              return (
                <article key={id}>
                  <div className="source">
                    <Icon name="file" />
                    {c.sourceId === "SYNTHETIC" ? (
                      <span>SYNTHETIC</span>
                    ) : (
                      `Sample ${c.sourceId}`
                    )}
                  </div>
                  <DateLabel claim={c} />
                  <Evidence claim={c} />
                </article>
              );
            })}
          </div>
          {view.fieldStatus.submissionDeadline === "missing" && (
            <div className="gap">
              <Icon name="calendar" />
              <div>
                <strong>Submission deadline:</strong> not found in supplied
                sources
              </div>
            </div>
          )}
        </section>
        {view.otherContests.map((other) => (
          <section className="other" key={other.contest}>
            <p>Other contest detected</p>
            <h2>{other.contest}</h2>
            {other.timeline.map((id) => {
              const c = byId(id);
              return (
                <div className="row" key={id}>
                  <span>
                    {c.milestone === "submission"
                      ? "Submission deadline"
                      : "Results"}
                  </span>
                  <DateLabel claim={c} />
                  <Evidence claim={c} />
                </div>
              );
            })}
          </section>
        ))}
        <footer>
          Saved data only. The SYNTHETIC source is a fictional example added to
          demonstrate a conflict.
        </footer>
      </main>
    </>
  );
}
