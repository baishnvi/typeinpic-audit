import { ArrowUp, Check, Printer } from "lucide-react";
import { PROFILE } from "../data/profile";
import { PROBES } from "../data/content";
import { Reveal } from "./ui";

const LINES = [
  ["01", "Audit", "The product fails at trust before it fails at features. Every serious finding is the user discovering a mismatch after paying."],
  ["02", "Market", "The category is crowded on both ends and empty in the middle. The window is 12–18 months wide, not permanent."],
  ["03", "Opinion", "Yes I would use it, ₹30 once yes, a recurring subscription no — the need is bursty and the pricing pretends otherwise."],
  ["04", "Prototype", "Matching is a verification problem. Show confidence, let the user correct it, and every correction becomes training data."],
  ["05", "30 days", "Week 1 measures, day 15 ships the trust fix, day 30 ships one wedge. Cut Day 30 before cutting Week 1."],
  ["06", "Decisions", "Decide with a number, commit fully, instrument the failure. Hedging quietly is what makes small teams slow."],
];

export function Footer() {
  return (
    <footer className="foot" id="summary">
      <div className="wrap">
        <Reveal>
          <div className="card card--pad-lg" style={{ marginBottom: 34 }}>
            <p className="eyebrow eyebrow--muted">If you read nothing else</p>
            <h3 className="h3" style={{ maxWidth: "18ch", marginBottom: 22 }}>
              The whole submission in six lines.
            </h3>
            <div className="stack" style={{ gap: 0 }}>
              {LINES.map(([n, k, v]) => (
                <div
                  key={n}
                  style={{
                    display: "grid",
                    gridTemplateColumns: "42px 110px minmax(0,1fr)",
                    gap: 14,
                    padding: "13px 0",
                    borderBottom: "1px solid var(--line)",
                    alignItems: "baseline",
                  }}
                >
                  <span className="mono" style={{ color: "var(--accent)" }}>
                    {n}
                  </span>
                  <span className="mono">{k}</span>
                  <span className="body" style={{ fontSize: 14, color: "var(--text)" }}>
                    {v}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </Reveal>

        <div className="foot__grid">
          <div>
            <div className="brand" style={{ marginBottom: 14 }}>
              <span className="brand__mark">T</span>
              <span>
                TypeInPic Audit <span className="brand__sub">/ {PROFILE.intake}</span>
              </span>
            </div>
            <p className="body" style={{ maxWidth: "42ch" }}>
              One organized document covering all six tasks: audit, market, opinion, prototype, plan and the
              decision test.
            </p>
            <div style={{ display: "flex", gap: 10, marginTop: 18, flexWrap: "wrap" }}>
              <button className="btn btn--sm btn--primary no-print" onClick={() => window.print()}>
                <Printer size={13} aria-hidden /> Save as PDF
              </button>
              <a className="btn btn--sm no-print" href="#top">
                <ArrowUp size={13} aria-hidden /> Back to top
              </a>
            </div>
          </div>

          <div>
            <p className="mono" style={{ marginBottom: 14 }}>
              Submitted by
            </p>
            <div className="stack" style={{ gap: 6 }}>
              <span style={{ fontFamily: "var(--serif)", fontSize: 26, lineHeight: 1.1 }}>{PROFILE.name}</span>
              <span className="tiny">{PROFILE.role}</span>
              <span className="tiny">{PROFILE.location}</span>
              <a className="tiny" href={`mailto:${PROFILE.email}`} style={{ color: "var(--accent)" }}>
                {PROFILE.email}
              </a>
            </div>
          </div>

          <div>
            <p className="mono" style={{ marginBottom: 14 }}>
              Deliverables
            </p>
            <div className="checklist">
              {[
                "Task 1 — Product audit, 46 probes + findings board",
                "Task 2 — Competitive intelligence, 8 products",
                "Task 3 — Independent product opinion",
                "Task 4 — Type Match Workbench prototype",
                "Task 5 — First 30 days plan",
                "Task 6 — Decision-making test",
              ].map((t) => (
                <div key={t}>
                  <Check size={13} aria-hidden />
                  <span>{t}</span>
                </div>
              ))}
            </div>
          </div>
        </div>

        <div
          className="no-print"
          style={{
            display: "flex",
            gap: 8,
            flexWrap: "wrap",
            marginTop: 40,
            paddingTop: 22,
            borderTop: "1px solid var(--line)",
            alignItems: "center",
          }}
        >
          {PROFILE.links.map((l) => (
            <a key={l.label} className="chip" href={l.href}>
              {l.label}
            </a>
          ))}
          <span className="tiny" style={{ marginLeft: "auto" }}>
            Built with React + TypeScript + Vite · no tracking · {PROBES.length} probes, {PROFILE.location} ·
            data stays in your browser
          </span>
        </div>
      </div>
    </footer>
  );
}
