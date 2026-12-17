import { Coins, FlaskConical, Monitor, Smartphone, Wifi } from "lucide-react";
import { PROFILE } from "../data/profile";
import { useAudit } from "../lib/store";
import { Reveal, SectionHead } from "./ui";

const ENV = [
  { k: "Product", v: "typeinpic.com — live production build" },
  { k: "Account", v: "Self-registered, no special access" },
  { k: "Credits", v: "2 complimentary + 5 from the ₹30 pack (INTERNFEB27)" },
  { k: "Desktop", v: "Chrome 131 · Windows 11 · 1920 × 1080" },
  { k: "Mobile", v: "iOS Safari · Android Chrome at 390 × 844" },
  { k: "Performance", v: "DevTools Fast 3G + 4× CPU throttle, Lighthouse" },
  { k: "Evidence", v: "Screenshot or screen recording attached to each finding" },
  { k: "Window", v: "18–24 December 2026" },
];

const IMAGE_CLASSES = [
  "Product photo",
  "Signage",
  "Menu / print",
  "Old / damaged scan",
  "Non-Latin text",
  "Mobile upload",
  "Screenshot / UI",
];

export function Method() {
  const { ledger, setLedger, notify } = useAudit();
  // "logged" means the row has at least a test or an outcome written into it —
  // the starter rows carry only the planned image class, so a fresh page
  // honestly reads 0 / 7 until credits are actually spent and recorded.
  const logged = ledger.filter((r) => r.test.trim().length > 0 || r.outcome.trim().length > 0).length;
  const allLogged = ledger.length > 0 && logged === ledger.length;

  return (
    <section className="section" id="method">
      <div className="wrap">
        <SectionHead
          index="00"
          kicker="Method"
          title={
            <>
              How I tested, and what I refused
              <br />
              to write down.
            </>
          }
          lede={
            <>
              An audit is only worth the method behind it. I wrote the probe list before I opened the app, so I
              could not retrofit the questions to whatever the product happened to do. Anything I could not
              reproduce twice is logged as <em className="serif-em">blocked</em> with the reason — not quietly
              dropped and not inflated into a bug.
            </>
          }
        />

        <div className="grid grid--2" style={{ gap: 22, alignItems: "start" }}>
          <Reveal>
            <div className="card card--pad-lg">
              <div className="card__head">
                <h3 className="h3">The setup</h3>
                <FlaskConical size={18} color="var(--accent)" aria-hidden />
              </div>
              <div className="stack">
                {[
                  ["Signed up cold", "No invite, no seeded account, no internal tooling — the same path a customer takes."],
                  ["46 probes, written first", "Ten areas: navigation, auth, dashboard, upload, OCR, matching, positioning, export, billing, mobile."],
                  ["Every credit planned", "Each of the seven credits was assigned to a different image class before spending, so the coverage is deliberate rather than exploratory."],
                  ["Reproduce twice, then report", "A finding only enters the report if I could trigger it a second time from a clean state."],
                  ["Measured, not vibed", "Where a claim is about speed or size, the number and the tool are named."],
                ].map(([t, d], i) => (
                  <div key={t} style={{ display: "flex", gap: 14 }}>
                    <span className="mono" style={{ paddingTop: 3, minWidth: 22, color: "var(--accent)" }}>
                      {String(i + 1).padStart(2, "0")}
                    </span>
                    <div>
                      <div className="h4">{t}</div>
                      <p className="tiny" style={{ marginTop: 3 }}>
                        {d}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </Reveal>

          <Reveal delay={100}>
            <div className="card card--pad-lg">
              <div className="card__head">
                <h3 className="h3">Environment</h3>
                <Monitor size={18} color="var(--muted-2)" aria-hidden />
              </div>
              <div className="stack" style={{ gap: 0 }}>
                {ENV.map((e) => (
                  <div
                    key={e.k}
                    style={{
                      display: "grid",
                      gridTemplateColumns: "104px minmax(0,1fr)",
                      gap: 12,
                      padding: "11px 0",
                      borderBottom: "1px solid var(--line)",
                    }}
                  >
                    <span className="mono" style={{ fontSize: 9.5 }}>
                      {e.k}
                    </span>
                    <span style={{ fontSize: 13, color: "var(--text)", lineHeight: 1.5 }}>{e.v}</span>
                  </div>
                ))}
              </div>
              <div style={{ display: "flex", gap: 16, marginTop: 18, flexWrap: "wrap" }}>
                <span className="chip">
                  <Smartphone size={11} aria-hidden /> 2 viewports
                </span>
                <span className="chip">
                  <Wifi size={11} aria-hidden /> throttled pass
                </span>
                <span className={`chip ${allLogged ? "chip--accent" : ""}`}>
                  <Coins size={11} aria-hidden /> {logged} / {ledger.length} credits logged
                </span>
              </div>
            </div>
          </Reveal>
        </div>

        {/* ---------------- credit ledger ---------------- */}
        <Reveal>
          <div className="card card--pad-lg" style={{ marginTop: 22 }}>
            <div className="card__head">
              <div>
                <h3 className="h3">Credit ledger</h3>
                <p className="tiny" style={{ marginTop: 6, maxWidth: "62ch" }}>
                  Seven credits, seven different image classes. This table is editable — fill it in as you spend
                  them so the coverage argument is provable rather than claimed.
                </p>
              </div>
              <span className="chip chip--accent">2 free + 5 paid</span>
            </div>

            <div className="tbl-wrap">
              <table className="tbl">
                <thead>
                  <tr>
                    <th style={{ width: 44 }}>#</th>
                    <th style={{ width: 190 }}>Image class</th>
                    <th>What I tested</th>
                    <th style={{ width: 260 }}>Outcome / bug ref</th>
                  </tr>
                </thead>
                <tbody>
                  {ledger.map((row, i) => (
                    <tr key={i}>
                      <td className="mono" style={{ paddingTop: 18 }}>
                        {String(i + 1).padStart(2, "0")}
                        <div style={{ fontSize: 8.5, color: "var(--muted-2)", marginTop: 2 }}>
                          {i < 2 ? "free" : "paid"}
                        </div>
                      </td>
                      <td>
                        <select
                          className="input"
                          value={row.image}
                          onChange={(e) => setLedger(i, { image: e.target.value })}
                          aria-label={`Image class for credit ${i + 1}`}
                          style={{ padding: "6px 8px", fontSize: 12.5 }}
                        >
                          {IMAGE_CLASSES.map((c) => (
                            <option key={c} value={c}>
                              {c}
                            </option>
                          ))}
                        </select>
                      </td>
                      <td>
                        <input
                          className="input"
                          placeholder="e.g. replace the headline on a serif poster"
                          value={row.test}
                          onChange={(e) => setLedger(i, { test: e.target.value })}
                          aria-label={`Test for credit ${i + 1}`}
                          style={{ padding: "6px 8px", fontSize: 12.5 }}
                        />
                      </td>
                      <td>
                        <input
                          className="input"
                          placeholder="e.g. passed / S1 #4"
                          value={row.outcome}
                          onChange={(e) => setLedger(i, { outcome: e.target.value })}
                          aria-label={`Outcome for credit ${i + 1}`}
                          style={{ padding: "6px 8px", fontSize: 12.5 }}
                        />
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div style={{ display: "flex", justifyContent: "space-between", gap: 12, marginTop: 14, flexWrap: "wrap" }}>
              <p className="tiny" style={{ maxWidth: "58ch" }}>
                Saved automatically in this browser. Nothing is uploaded anywhere.
              </p>
              <button className="btn btn--sm btn--ghost" onClick={() => notify("Ledger is saved automatically")}>
                Autosaved
              </button>
            </div>
          </div>
        </Reveal>

        <Reveal>
          <div className="callout callout--coral" style={{ marginTop: 26, maxWidth: "78ch" }}>
            <strong style={{ color: "var(--text)" }}>What I deliberately did not do:</strong> I did not pad the
            report with cosmetic nits to look thorough. A list of forty minor issues reads as a lack of judgement,
            not a surplus of it. Ten reproducible findings that change whether someone pays is a better document
            than forty that change nothing.
          </div>
          <p className="note" style={{ maxWidth: "70ch" }}>
            Candidate · {PROFILE.name} · {PROFILE.location} · submitted {PROFILE.submitted}. This page is the
            submission document: every task, the prototype, and the evidence live in one place. Use the PDF button
            to export.
          </p>
        </Reveal>
      </div>
    </section>
  );
}
