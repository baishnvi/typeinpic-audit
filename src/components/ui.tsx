import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";

/** Adds .is-in when scrolled into view (once). */
export function useInView<T extends HTMLElement>(rootMargin = "0px 0px -6% 0px") {
  const ref = useRef<T | null>(null);
  const [seen, setSeen] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el || seen) return;

    const vh = window.innerHeight || document.documentElement.clientHeight;
    const r = el.getBoundingClientRect();
    // already on screen at mount: reveal on the next tick so the transition still plays
    if (r.top < vh && r.bottom > 0) {
      const t = window.setTimeout(() => setSeen(true), 30);
      return () => window.clearTimeout(t);
    }

    if (typeof IntersectionObserver === "undefined") {
      setSeen(true);
      return;
    }
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((e) => {
          if (e.isIntersecting) {
            setSeen(true);
            io.disconnect();
          }
        });
      },
      { rootMargin, threshold: 0.02 },
    );
    io.observe(el);
    return () => io.disconnect();
  }, [seen, rootMargin]);
  return { ref, seen };
}

export function Reveal({
  children,
  delay = 0,
  className = "",
  style,
}: {
  children: ReactNode;
  delay?: number;
  className?: string;
  style?: CSSProperties;
}) {
  const { ref, seen } = useInView<HTMLDivElement>();
  return (
    <div
      ref={ref}
      className={`reveal ${seen ? "is-in" : ""} ${className}`}
      style={{ transitionDelay: `${delay}ms`, ...style }}
    >
      {children}
    </div>
  );
}

export function SectionHead({
  index,
  kicker,
  title,
  lede,
}: {
  index: string;
  kicker: string;
  title: ReactNode;
  lede?: ReactNode;
}) {
  return (
    <div className="section-head">
      <Reveal>
        <p className="eyebrow">
          Task {index} <span style={{ color: "var(--muted-2)" }}>/</span> {kicker}
        </p>
      </Reveal>
      <Reveal delay={70}>
        <h2 className="h2">{title}</h2>
      </Reveal>
      {lede ? (
        <Reveal delay={140}>
          <p className="lede">{lede}</p>
        </Reveal>
      ) : null}
    </div>
  );
}

export function Meter({
  value,
  tone = "accent",
  label,
  right,
}: {
  value: number;
  tone?: "accent" | "coral" | "ok";
  label?: ReactNode;
  right?: ReactNode;
}) {
  const { ref, seen } = useInView<HTMLDivElement>();
  const clamped = Math.max(0, Math.min(100, value));
  return (
    <div ref={ref}>
      {label || right ? (
        <div className="field__label" style={{ marginBottom: 8 }}>
          <span>{label}</span>
          <b>{right}</b>
        </div>
      ) : null}
      <div className="meter" role="progressbar" aria-valuenow={Math.round(clamped)} aria-valuemin={0} aria-valuemax={100}>
        <div
          className={`meter__fill ${tone === "coral" ? "meter__fill--coral" : tone === "ok" ? "meter__fill--ok" : ""}`}
          style={{ width: seen ? `${clamped}%` : "0%", transitionDelay: "120ms" }}
        />
      </div>
    </div>
  );
}

export function CountUp({
  to,
  suffix = "",
  prefix = "",
  duration = 1300,
}: {
  to: number;
  suffix?: string;
  prefix?: string;
  duration?: number;
}) {
  const { ref, seen } = useInView<HTMLSpanElement>();
  const [n, setN] = useState(0);
  useEffect(() => {
    if (!seen) return;
    if (window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) {
      setN(to);
      return;
    }
    let raf = 0;
    const start = performance.now();
    const tick = (t: number) => {
      const p = Math.min(1, (t - start) / duration);
      const eased = 1 - Math.pow(1 - p, 3);
      setN(Math.round(to * eased));
      if (p < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [seen, to, duration]);
  return (
    <span ref={ref}>
      {prefix}
      {n}
      {suffix}
    </span>
  );
}
