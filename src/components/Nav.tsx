import { useEffect, useRef, useState } from "react";
import { Printer, Command } from "lucide-react";
import { useAudit } from "../lib/store";

const SECTIONS = [
  { id: "method", label: "Method" },
  { id: "audit", label: "Audit" },
  { id: "market", label: "Market" },
  { id: "opinion", label: "Opinion" },
  { id: "workbench", label: "Prototype" },
  { id: "plan", label: "30 days" },
  { id: "decisions", label: "Decisions" },
];

export function Nav() {
  const [active, setActive] = useState("method");
  const [progress, setProgress] = useState(0);
  const [stuck, setStuck] = useState(false);
  const navRef = useRef<HTMLElement | null>(null);
  const { completeness } = useAudit();

  // keep the current section visible inside the horizontally scrolling nav on phones
  useEffect(() => {
    const box = navRef.current;
    if (!box || box.scrollWidth <= box.clientWidth + 1) return;
    const el = box.querySelector<HTMLElement>(".nav__link.is-active");
    if (!el) return;
    const r = el.getBoundingClientRect();
    const b = box.getBoundingClientRect();
    const target = box.scrollLeft + (r.left - b.left) - box.clientWidth / 2 + r.width / 2;
    box.scrollTo({ left: Math.max(0, target), behavior: "smooth" });
  }, [active]);

  useEffect(() => {
    let raf = 0;
    const onScroll = () => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => {
        const doc = document.documentElement;
        const max = doc.scrollHeight - window.innerHeight;
        setProgress(max > 0 ? Math.min(100, (window.scrollY / max) * 100) : 0);
        setStuck(window.scrollY > 24);

        const line = window.innerHeight * 0.36;
        let current = SECTIONS[0].id;
        for (const s of SECTIONS) {
          const el = document.getElementById(s.id);
          if (el && el.getBoundingClientRect().top <= line) current = s.id;
        }
        setActive(current);
      });
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      cancelAnimationFrame(raf);
    };
  }, []);

  return (
    <>
      <div className="progressbar" style={{ width: `${progress}%` }} />
      <header className={`nav ${stuck ? "is-stuck" : ""}`}>
        <div className="nav__inner">
          <a href="#top" className="brand" aria-label="Back to top">
            <span className="brand__mark">T</span>
            <span>
              TypeInPic Audit <span className="brand__sub">/ Feb 2027</span>
            </span>
          </a>

          <nav className="nav__links" aria-label="Sections" ref={navRef}>
            {SECTIONS.map((s) => (
              <a
                key={s.id}
                href={`#${s.id}`}
                className={`nav__link ${active === s.id ? "is-active" : ""}`}
                aria-current={active === s.id ? "true" : undefined}
              >
                {s.label}
              </a>
            ))}
          </nav>

          <div className="nav__meter" title="How much of the workbench you have filled in">
            <Command size={12} aria-hidden />
            <span>
              <b>{completeness}%</b> complete
            </span>
          </div>

          <button className="btn btn--sm no-print" onClick={() => window.print()} title="Print / save as PDF">
            <Printer size={13} aria-hidden />
            PDF
          </button>
        </div>
      </header>
    </>
  );
}
