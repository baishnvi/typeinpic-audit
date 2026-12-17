import { Check, Minus, Quote, X } from "lucide-react";
import { OPINION, SCORECARD } from "../data/content";
import { Meter, Reveal, SectionHead } from "./ui";

const VERDICTS = [
  {
    q: "Would I use it?",
    a: "Yes — monthly, for one job.",
    note: "Fix text I cannot re-shoot. Not my default photo editor.",
    tone: "ok" as const,
    icon: Check,
  },
  {
    q: "Would I pay?",
    a: "₹30 once. Not a subscription.",
    note: "Bursty need, so pay-per-output fits. Recurring feels like a tax I stop noticing and cancel.",
    tone: "warn" as const,
    icon: Minus,
  },
  {
    q: "Realistic shot?",
    a: "Yes — as a wedge, not as Canva.",
    note: "Win on vernacular type and commerce batches. Not on model quality.",
    tone: "ok" as const,
    icon: Check,
  },
];

export function Opinion() {
  return (
    <section className="section" id="opinion">
      <div className="wrap">
        <SectionHead
          index="03"
          kicker="Independent product opinion"
          title={
            <>
              Would I use it?
              <br />
              Would I <em className="serif-em">pay</em> for it?
              <br />
              Here is the unflattering answer.
            </>
          }
          lede={
            <>
              No flattery, as requested. The product is genuinely useful when it works and genuinely
              unconvincing when it does not — and the second case is far too easy to hit on a first visit.
            </>
          }
        />

        {/* ---------------- verdicts ---------------- */}
        <div className="grid grid--3" style={{ gap: 14, marginBottom: 18 }}>
          {VERDICTS.map((v, i) => {
            const Icon = v.icon;
            return (
              <Reveal key={v.q} delay={i * 70}>
                <div
                  className="card"
                  style={{
                    height: "100%",
                    borderColor: v.tone === "ok" ? "rgba(89,255,168,.24)" : "rgba(255,194,71,.24)",
                  }}
                >
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 14 }}>
                    <span className="mono">{v.q}</span>
                    <span
                      style={{
                        width: 26,
                        height: 26,
                        borderRadius: 8,
                        display: "grid",
                        placeItems: "center",
                        background: v.tone === "ok" ? "rgba(89,255,168,.12)" : "rgba(255,194,71,.12)",
                        color: v.tone === "ok" ? "var(--ok)" : "var(--warn)",
                      }}
                    >
                      <Icon size={14} aria-hidden />
                    </span>
                  </div>
                  <div className="h3" style={{ fontSize: 27, marginBottom: 8 }}>
                    {v.a}
                  </div>
                  <p className="tiny">{v.note}</p>
                </div>
              </Reveal>
            );
          })}
        </div>

        <div className="grid grid--2" style={{ gap: 18, alignItems: "start" }}>
          {/* scorecard */}
          <Reveal>
            <div className="card card--pad-lg" style={{ display: "grid", gap: 18 }}>
              <div>
                <p className="eyebrow eyebrow--muted">The honest scorecard</p>
                <h3 className="h3">Scored as a product, not as a demo</h3>
              </div>
              {SCORECARD.map((s) => (
                <div key={s.label}>
                  <Meter
                    value={s.v * 10}
                    tone={s.v >= 7 ? "ok" : s.v >= 5 ? "accent" : "coral"}
                    label={s.label}
                    right={`${s.v}/10`}
                  />
                  <p className="tiny" style={{ marginTop: 6 }}>
                    {s.note}
                  </p>
                </div>
              ))}
              <div className="callout callout--coral" style={{ maxWidth: "none" }}>
                <strong style={{ color: "var(--text)" }}>The sentence I would put on a wall:</strong> it is a
                sharp utility with a trust problem. Fix the trust problem and it earns the right to become a
                habit.
              </div>
            </div>
          </Reveal>

          {/* q&a */}
          <div className="stack" style={{ gap: 14 }}>
            {OPINION.map((o, i) => (
              <Reveal key={o.q} delay={Math.min(i * 45, 220)}>
                <article className="card card--hover">
                  <div style={{ display: "flex", gap: 12, alignItems: "flex-start", marginBottom: 10 }}>
                    {i === 0 ? (
                      <Quote size={16} color="var(--accent)" style={{ flex: "none", marginTop: 3 }} aria-hidden />
                    ) : (
                      <span className="mono" style={{ color: "var(--muted-2)", paddingTop: 3, flex: "none" }}>
                        {String(i + 1).padStart(2, "0")}
                      </span>
                    )}
                    <h3 className="h4" style={{ fontSize: 15.5 }}>
                      {o.q}
                    </h3>
                  </div>
                  <p className="body" style={{ paddingLeft: 26 }}>
                    {o.a}
                  </p>
                </article>
              </Reveal>
            ))}
          </div>
        </div>

        <Reveal>
          <div
            className="card card--pad-lg"
            style={{
              marginTop: 18,
              background:
                "radial-gradient(90% 140% at 0% 0%, rgba(232,255,89,.09), transparent 55%), rgba(255,255,255,.02)",
            }}
          >
            <div className="grid grid--2" style={{ gap: 26, alignItems: "center" }}>
              <div>
                <p className="eyebrow eyebrow--muted">What I would stake on it</p>
                <p className="h3" style={{ fontSize: "clamp(22px,2.6vw,32px)", lineHeight: 1.25 }}>
                  TypeInPic does not have a{" "}
                  <span style={{ color: "var(--coral)" }}>feature</span> problem. It has a{" "}
                  <span style={{ color: "var(--accent)" }}>confidence</span> problem, and confidence is cheaper
                  to fix than features.
                </p>
              </div>
              <div className="stack">
                <p className="body">
                  Every complaint in this audit traces back to the user not being able to see what the pipeline
                  did, or being unable to correct it without paying again. That is a UI and workflow gap, not a
                  research gap — which is good news, because it is shippable in weeks by a small team.
                </p>
                <p className="body">
                  Fix that, aim it at one wedge nobody else serves (Indic type, or batch commerce), and this is
                  a business. Keep asking users to trust an invisible guess and compete with Canva on breadth,
                  and it is a demo with a pricing page.
                </p>
                <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
                  <span className="chip chip--accent">
                    <Check size={11} aria-hidden /> ship the trust fix
                  </span>
                  <span className="chip chip--coral">
                    <X size={11} aria-hidden /> do not compete on breadth
                  </span>
                </div>
              </div>
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
