import { useState } from "react";
import { Plus } from "lucide-react";
import { DECISIONS } from "../data/content";
import { Reveal, SectionHead } from "./ui";

export function Decisions() {
  const [open, setOpen] = useState<Set<number>>(new Set([0]));

  const toggle = (i: number) =>
    setOpen((s) => {
      const next = new Set(s);
      if (next.has(i)) next.delete(i);
      else next.add(i);
      return next;
    });

  return (
    <section className="section" id="decisions">
      <div className="wrap">
        <SectionHead
          index="06"
          kicker="Decision-making test"
          title={
            <>
              Five situations, answered
              <br />
              the way I&rsquo;d actually act.
            </>
          }
          lede={
            <>
              Not textbook answers. Each one is written as: what I would do first, why that is the leverage, what
              I am knowingly trading away, and the signal that would tell me I was wrong. The last section is
              the one most people skip.
            </>
          }
        />

        <div style={{ maxWidth: 980 }}>
          {DECISIONS.map((d, i) => {
            const isOpen = open.has(i);
            return (
              <Reveal key={d.q} delay={i * 50}>
                <div className={`acc ${isOpen ? "is-open" : ""}`}>
                  <button
                    className="acc__head"
                    onClick={() => toggle(i)}
                    aria-expanded={isOpen}
                    aria-controls={`dec-${i}`}
                  >
                    <span className="acc__n">{String(i + 1).padStart(2, "0")}</span>
                    <span className="acc__q">{d.q}</span>
                    <Plus className="acc__icon" size={18} aria-hidden />
                  </button>
                  <div className="acc__body" id={`dec-${i}`}>
                    <div className="acc__inner">
                      <div className="acc__content">
                        <div className="decision-block">
                          <span className="decision-block__k">What I&rsquo;d do first</span>
                          <p className="decision-block__v">{d.move}</p>
                        </div>
                        <div className="grid grid--2" style={{ gap: 18 }}>
                          <div className="decision-block">
                            <span className="decision-block__k">Why that is the leverage</span>
                            <p className="decision-block__v">{d.why}</p>
                          </div>
                          <div className="decision-block">
                            <span className="decision-block__k">What I&rsquo;m trading away</span>
                            <p className="decision-block__v">{d.trade}</p>
                          </div>
                        </div>
                        <div className="callout">
                          <span
                            className="decision-block__k"
                            style={{ display: "block", marginBottom: 4, color: "var(--coral)" }}
                          >
                            What would change my mind
                          </span>
                          {d.wrong}
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </Reveal>
            );
          })}
        </div>

        <Reveal>
          <p className="note" style={{ maxWidth: "72ch" }}>
            A pattern runs through all five: decide with a number, commit fully once decided, and make the
            failure observable early. The opposite — hedging quietly — is what makes small teams slow.
          </p>
        </Reveal>
      </div>
    </section>
  );
}
