import { useEffect, useMemo, useState } from "react";
import { ArrowDown, ArrowUpRight, Play } from "lucide-react";
import { PROFILE } from "../data/profile";
import { COMPETITORS } from "../data/content";
import { CountUp } from "./ui";

const GLYPHS = "Aa Rg Qq & Ss 12 Kk Bb Tt Ee".split(" ");

/** Above-the-fold entrance: pure CSS animation, never waits on an observer. */
function Enter({
  children,
  delay = 0,
  style,
}: {
  children: React.ReactNode;
  delay?: number;
  style?: React.CSSProperties;
}) {
  return (
    <div className="enter" style={{ animationDelay: `${delay}ms`, ...style }}>
      {children}
    </div>
  );
}

export function Hero() {
  const [glyph, setGlyph] = useState(0);

  useEffect(() => {
    const t = window.setInterval(() => setGlyph((g) => (g + 1) % GLYPHS.length), 2600);
    return () => window.clearInterval(t);
  }, []);

  const field = useMemo(
    () =>
      Array.from({ length: 22 }, (_, i) => ({
        ch: GLYPHS[i % GLYPHS.length],
        left: (i * 37.3) % 100,
        top: (i * 53.7) % 100,
        size: 26 + ((i * 17) % 88),
        dur: 16 + ((i * 7) % 20),
        delay: -((i * 3) % 18),
      })),
    [],
  );

  return (
    <>
      <div className="glyphfield" aria-hidden="true">
        {field.map((f, i) => (
          <span
            key={i}
            style={{
              left: `${f.left}%`,
              top: `${f.top}%`,
              fontSize: `${f.size}px`,
              animationDuration: `${f.dur}s`,
              animationDelay: `${f.delay}s`,
            }}
          >
            {f.ch}
          </span>
        ))}
      </div>

      <section className="hero" id="top">
        <div className="wrap">
          <div className="hero__grid">
            <div>
              <Enter>
                <p className="eyebrow">
                  {PROFILE.intake} <span style={{ color: "var(--muted-2)" }}>/</span> pre-selection assessment
                </p>
              </Enter>

              <Enter delay={70}>
                <h1 className="display hero__title">
                  An audit of
                  <br />
                  TypeInPic, and
                  <br />
                  the <em>one fix</em>
                  <br />
                  I&rsquo;d ship first.
                </h1>
              </Enter>

              <Enter delay={150}>
                <p className="lede" style={{ marginTop: 26 }}>
                  Six tasks. <strong>46 probes written before I opened the app</strong>, so the results could not
                  be rationalised afterwards. Seven credits spent on purpose. And a working prototype that turns
                  font matching from an invisible guess into a decision the user can actually make.
                </p>
              </Enter>

              <Enter delay={230}>
                <div className="hero__actions">
                  <a href="#audit" className="btn btn--primary">
                    Read the audit
                    <ArrowDown size={15} aria-hidden />
                  </a>
                  <a href="#workbench" className="btn">
                    <Play size={14} aria-hidden />
                    Try the prototype
                  </a>
                  <a href="#market" className="btn btn--ghost">
                    Market research
                    <ArrowUpRight size={14} aria-hidden />
                  </a>
                </div>
              </Enter>

              <Enter delay={310}>
                <div className="hero__meta">
                  <span className="chip chip--accent">{PROFILE.name}</span>
                  <span className="chip">{PROFILE.role}</span>
                  {PROFILE.facts.slice(0, 2).map((f) => (
                    <span className="chip" key={f.k}>
                      {f.k}: {f.v}
                    </span>
                  ))}
                </div>
              </Enter>
            </div>

            <Enter delay={200}>
              <aside className="specimen" aria-hidden="true">
                <div className="specimen__tag">
                  <span>Specimen 01</span>
                  <span>48 × 48 sig</span>
                </div>

                <div className="specimen__glyph">
                  <span key={glyph}>{GLYPHS[glyph]}</span>
                </div>

                <div>
                  <div className="specimen__rules">
                    <div className="specimen__rule" />
                    <div className="specimen__rule" />
                    <div className="specimen__rule" />
                  </div>
                  <div className="specimen__foot">
                    <span>match · 0.84</span>
                    <div className="specimen__swatch">
                      <i style={{ background: "#e8ff59" }} />
                      <i style={{ background: "#ff5c35" }} />
                      <i style={{ background: "#f4f1ea" }} />
                      <i style={{ background: "#131316" }} />
                    </div>
                  </div>
                </div>
              </aside>
            </Enter>
          </div>
        </div>
      </section>

      <div className="wrap">
        <div className="stats">
          <div className="stat">
            <div className="stat__num">
              <CountUp to={46} />
            </div>
            <div className="stat__label">Probes before testing</div>
          </div>
          <div className="stat">
            <div className="stat__num">
              <CountUp to={COMPETITORS.length} />
            </div>
            <div className="stat__label">Competitors analysed</div>
          </div>
          <div className="stat">
            <div className="stat__num">
              <CountUp to={16} />
            </div>
            <div className="stat__label">Fonts scored live</div>
          </div>
          <div className="stat">
            <div className="stat__num">
              <CountUp to={7} />
              <small>credits</small>
            </div>
            <div className="stat__label">Every one accounted for</div>
          </div>
        </div>
      </div>

      <div className="marquee" aria-hidden="true">
        <div className="marquee__track">
          {[0, 1].map((k) =>
            COMPETITORS.map((c) => (
              <span key={`${k}-${c.name}`}>{c.name}</span>
            )),
          )}
        </div>
      </div>
    </>
  );
}
