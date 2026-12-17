import { ArrowUpRight, Crosshair, Eye, TrendingUp } from "lucide-react";
import { COMPETITORS, JOBS_TO_BE_DONE, OPPORTUNITIES, WATCHLIST } from "../data/content";
import { Reveal, SectionHead } from "./ui";

const PLOT_POINTS = [
  ...COMPETITORS.map((c) => ({ name: c.plotLabel ?? c.name, full: c.name, x: c.x, y: c.y, us: false })),
  { name: "TypeInPic", full: "TypeInPic (this audit)", x: 87, y: 50, us: true },
];

export function Market() {
  return (
    <section className="section" id="market">
      <div className="wrap">
        <SectionHead
          index="02"
          kicker="Competitive intelligence"
          title={
            <>
              Nobody is losing sleep over
              <br />
              <em className="serif-em">text</em>. They are losing sleep
              <br />
              over <em className="serif-em">trust</em>.
            </>
          }
          lede={
            <>
              Eight products, two of them direct competitors, six of them one feature away from eating this
              category. I looked at what each one actually sells, what it does better than TypeInPic, and where
              the gap really is — not the feature list, the{" "}
              <strong>job the customer is trying to finish</strong>.
            </>
          }
        />

        {/* ---------------- positioning plot ---------------- */}
        <Reveal>
          <div className="grid grid--2" style={{ gap: 22, alignItems: "stretch" }}>
            <div className="card card--pad-lg" style={{ display: "grid", gap: 16 }}>
              <div>
                <p className="eyebrow eyebrow--muted">Positioning map</p>
                <h3 className="h3">Where TypeInPic actually sits</h3>
              </div>

              <div className="plot" role="img" aria-label="Positioning map of competitors by automation and audience">
                <span className="plot__axis" style={{ top: 10, left: 12 }}>
                  pro / commerce ↑
                </span>
                <span className="plot__axis" style={{ bottom: 10, left: 12 }}>
                  consumer ↓
                </span>
                <span className="plot__axis" style={{ bottom: 10, right: 12 }}>
                  manual → automated
                </span>

                {PLOT_POINTS.map((p) => (
                  <div
                    key={p.full}
                    className={`plot__pt ${p.us ? "is-us" : ""}`}
                    style={{ left: `${p.x}%`, top: `${100 - p.y}%` }}
                    title={p.full}
                  >
                    <span className="plot__dot" />
                    <span className="plot__name">{p.name}</span>
                  </div>
                ))}
              </div>

              <p className="tiny">
                X axis: how much of the job the tool does alone. Y axis: how professional or commercial the
                outcome needs to be. TypeInPic already sits in the right corner for{" "}
                <strong style={{ color: "var(--accent)" }}>automation</strong> — the problem is that nobody
                knows it is there.
              </p>
            </div>

            <div className="card card--pad-lg" style={{ display: "grid", gap: 14, alignContent: "start" }}>
              <div>
                <p className="eyebrow eyebrow--muted">Read this first</p>
                <h3 className="h3">Three honest conclusions</h3>
              </div>
              {[
                {
                  n: "01",
                  t: "The category is crowded above and below, empty in the middle.",
                  d: "Canva and Photoroom own 'make a graphic' and 'clean a product photo'. Restoration apps own 'fix the old photo'. Nobody owns 'the text baked into this image is wrong and I need it changed'.",
                },
                {
                  n: "02",
                  t: "Everyone could ship this feature — and none of them have.",
                  d: "Background removal is table stakes now. Text reconstruction is the same shape of problem with a much smaller font corpus, so the window is real but not permanent. Twelve to eighteen months, realistically.",
                },
                {
                  n: "03",
                  t: "The moat is typography, not the model.",
                  d: "The model is rented by everyone. A curated font corpus, script-aware metrics and a growing set of human corrections is the asset a competitor cannot copy by calling the same API.",
                },
              ].map((x) => (
                <div key={x.n} style={{ display: "flex", gap: 14 }}>
                  <span className="mono" style={{ color: "var(--accent)", paddingTop: 3 }}>
                    {x.n}
                  </span>
                  <div>
                    <div className="h4">{x.t}</div>
                    <p className="tiny" style={{ marginTop: 3 }}>
                      {x.d}
                    </p>
                  </div>
                </div>
              ))}
              <p className="note" style={{ marginTop: 4 }}>
                Pricing shown is vendor list price observed December 2026. Regional India pricing and promos
                vary; re-check before quoting a number externally.
              </p>
            </div>
          </div>
        </Reveal>

        {/* ---------------- competitor cards ---------------- */}
        <div className="split-line" style={{ margin: "54px 0 22px" }}>
          <h3 className="h3">The field</h3>
          <hr />
          <span className="chip">{COMPETITORS.length} products</span>
        </div>

        <div className="grid grid--2" style={{ gap: 16 }}>
          {COMPETITORS.map((c, i) => (
            <Reveal key={c.name} delay={(i % 2) * 60}>
              <article className="comp" style={{ height: "100%" }}>
                <div className="comp__top">
                  <div className="comp__logo" aria-hidden>
                    {c.initial}
                  </div>
                  <div style={{ flex: 1 }}>
                    <div className="comp__name">{c.name}</div>
                    <div className="comp__cat">{c.category}</div>
                  </div>
                  <div style={{ textAlign: "right" }}>
                    <div className="mono" style={{ fontSize: 8.5, marginBottom: 5 }}>
                      threat
                    </div>
                    <div className="threat" title={`Threat ${c.threat}/5`}>
                      {[1, 2, 3, 4, 5].map((n) => (
                        <i key={n} className={n <= c.threat ? "on" : ""} />
                      ))}
                    </div>
                  </div>
                </div>

                <div className="comp__body">
                  <div className="comp__row">
                    <span className="comp__k">Model</span>
                    <span className="comp__v">{c.model}</span>
                  </div>
                  <div className="comp__row">
                    <span className="comp__k">Price</span>
                    <span className="comp__v">{c.price}</span>
                  </div>
                  <div className="comp__row">
                    <span className="comp__k">Better than us</span>
                    <ul style={{ margin: 0, padding: "0 0 0 16px", display: "grid", gap: 5 }}>
                      {c.better.map((b) => (
                        <li key={b} className="comp__v">
                          {b}
                        </li>
                      ))}
                    </ul>
                  </div>
                  <div className="comp__row">
                    <span className="comp__k" style={{ color: "var(--accent)" }}>
                      Our edge
                    </span>
                    <span className="comp__v">
                      {c.edge}
                    </span>
                  </div>
                </div>
              </article>
            </Reveal>
          ))}
        </div>

        <Reveal>
          <div style={{ display: "flex", flexWrap: "wrap", gap: 8, alignItems: "center", marginTop: 18 }}>
            <span className="mono" style={{ marginRight: 4 }}>
              <Eye size={12} style={{ verticalAlign: -2, marginRight: 6 }} aria-hidden />
              Watchlist
            </span>
            {WATCHLIST.map((w) => (
              <span className="chip" key={w}>
                {w}
              </span>
            ))}
          </div>
        </Reveal>

        {/* ---------------- why people pay ---------------- */}
        <div className="split-line" style={{ margin: "64px 0 22px" }}>
          <h3 className="h3">Why people actually pay</h3>
          <hr />
          <TrendingUp size={16} color="var(--muted-2)" aria-hidden />
        </div>

        <div className="grid grid--4" style={{ gap: 14 }}>
          {JOBS_TO_BE_DONE.map((j, i) => (
            <Reveal key={j.job} delay={i * 60}>
              <div className="card" style={{ height: "100%", display: "grid", gap: 10, alignContent: "start" }}>
                <span className="chip chip--accent" style={{ justifySelf: "start" }}>
                  {j.pays}
                </span>
                <p className="h4" style={{ fontSize: 14.5 }}>
                  {j.job}
                </p>
                <p className="tiny">{j.why}</p>
              </div>
            </Reveal>
          ))}
        </div>

        {/* ---------------- opportunities ---------------- */}
        <div className="split-line" style={{ margin: "64px 0 22px" }}>
          <h3 className="h3">Three openings I would attack</h3>
          <hr />
          <Crosshair size={16} color="var(--accent)" aria-hidden />
        </div>

        <div className="stack" style={{ gap: 14 }}>
          {OPPORTUNITIES.map((o, i) => (
            <Reveal key={o.n} delay={i * 70}>
              <article className="card card--hover card--pad-lg">
                <div className="grid grid--2" style={{ gap: 24, alignItems: "start" }}>
                  <div>
                    <div
                      className="stat__num"
                      style={{ fontSize: 46, color: "var(--accent)", lineHeight: 0.9, marginBottom: 14 }}
                    >
                      {o.n}
                    </div>
                    <h3 className="h3">{o.title}</h3>
                  </div>
                  <div style={{ display: "grid", gap: 10 }}>
                    <p className="body">{o.body}</p>
                    <p className="tiny" style={{ display: "flex", gap: 8, alignItems: "flex-start" }}>
                      <ArrowUpRight size={13} style={{ flex: "none", marginTop: 3, color: "var(--accent)" }} aria-hidden />
                      <span>
                        <strong style={{ color: "var(--muted)" }}>Why now:</strong> {o.proof}
                      </span>
                    </p>
                  </div>
                </div>
              </article>
            </Reveal>
          ))}
        </div>

        <div className="note" style={{ maxWidth: "80ch" }}>
          Method: vendor pricing pages, product documentation and hands-on checks in December 2026. No
          confidential data was used. Prices are directional — this table is a strategy input, not a
          procurement quote.
        </div>
      </div>
    </section>
  );
}
