import { CalendarClock, HandHeart, ShieldAlert, UserCheck } from "lucide-react";
import { PLAN, SUPPORT } from "../data/content";
import { Reveal, SectionHead } from "./ui";

const RISKS = [
  {
    r: "OCR vendor rate limits choke the batch spike",
    m: "Batch v0 is capped at 10 images and queued client-side; if p95 detection time doubles, the feature ships to a waitlist instead of everyone.",
  },
  {
    r: "GPU spend rises faster than credit revenue",
    m: "Client-side matching (Task 4) removes render calls before they happen; I would add a spend-per-success dashboard in week 1, not after the invoice.",
  },
  {
    r: "The trust fix ships but usage does not move",
    m: "match_accepted and export-diff are instrumented from day one, so we learn that by day 10 rather than by the end of the month.",
  },
];

export function Plan30() {
  return (
    <section className="section" id="plan">
      <div className="wrap">
        <SectionHead
          index="05"
          kicker="First 30 days"
          title={
            <>
              A realistic first month —
              <br />
              not a wish list.
            </>
          }
          lede={
            <>
              Assuming one frontend-capable engineer, a weekly 30-minute review with you, and no dedicated
              designer. If any of those are wrong, cut scope from the bottom of Day 30 — not from Week 1, because
              the measurement work is what makes the rest provable.
            </>
          }
        />

        <div className="grid grid--2" style={{ gap: 26, alignItems: "start" }}>
          <Reveal>
            <div className="card card--pad-lg">
              <div className="tl">
                {PLAN.map((p) => (
                  <div className="tl__item" key={p.when}>
                    <span className="tl__dot" aria-hidden />
                    <div className="tl__when">
                      <CalendarClock size={11} style={{ verticalAlign: -1, marginRight: 6 }} aria-hidden />
                      {p.when}
                    </div>
                    <h3 className="h3" style={{ fontSize: 24 }}>
                      {p.title}
                    </h3>
                    <ul className="tl__list">
                      {p.items.map((it) => (
                        <li key={it} dangerouslySetInnerHTML={{ __html: it }} />
                      ))}
                    </ul>
                  </div>
                ))}
              </div>
            </div>
          </Reveal>

          <div className="stack" style={{ gap: 16 }}>
            <Reveal delay={80}>
              <div className="card card--pad-lg">
                <div className="card__head">
                  <div>
                    <p className="eyebrow eyebrow--muted">What I need from you</p>
                    <h3 className="h3" style={{ fontSize: 25 }}>
                      Support, not supervision
                    </h3>
                  </div>
                  <HandHeart size={18} color="var(--accent)" aria-hidden />
                </div>
                <ul className="tl__list" style={{ marginTop: 6 }}>
                  {SUPPORT.need.map((s) => (
                    <li key={s}>{s}</li>
                  ))}
                </ul>
              </div>
            </Reveal>

            <Reveal delay={150}>
              <div className="card card--pad-lg">
                <div className="card__head">
                  <div>
                    <p className="eyebrow eyebrow--muted">What I own on my own</p>
                    <h3 className="h3" style={{ fontSize: 25 }}>
                      No check-ins required
                    </h3>
                  </div>
                  <UserCheck size={18} color="var(--accent)" aria-hidden />
                </div>
                <ul className="tl__list" style={{ marginTop: 6 }}>
                  {SUPPORT.own.map((s) => (
                    <li key={s}>{s}</li>
                  ))}
                </ul>
              </div>
            </Reveal>
          </div>
        </div>

        <Reveal>
          <div className="card card--pad-lg" style={{ marginTop: 16 }}>
            <div className="card__head">
              <div>
                <p className="eyebrow eyebrow--muted">Risk register</p>
                <h3 className="h3" style={{ fontSize: 25 }}>
                  What could go wrong in month one
                </h3>
              </div>
              <ShieldAlert size={18} color="var(--coral)" aria-hidden />
            </div>
            <div className="grid grid--3" style={{ gap: 14 }}>
              {RISKS.map((x, i) => (
                <div
                  key={x.r}
                  className="card card--flat"
                  style={{ display: "grid", gap: 8, alignContent: "start" }}
                >
                  <span className="mono" style={{ color: "var(--coral)" }}>
                    Risk {String(i + 1).padStart(2, "0")}
                  </span>
                  <p className="h4" style={{ fontSize: 14 }}>
                    {x.r}
                  </p>
                  <p className="tiny">
                    <strong style={{ color: "var(--muted)" }}>Mitigation:</strong> {x.m}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
