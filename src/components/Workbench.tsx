import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  Check,
  Download,
  Eye,
  ImageUp,
  RefreshCw,
  ScanSearch,
  Sparkles,
  Upload,
} from "lucide-react";
import {
  analyzeRegion,
  confidenceLabel,
  describeAnalysis,
  drawEdit,
  ensureFonts,
  FONTS,
  fontPxForCap,
  rankFonts,
  type FontCandidate,
  type RankedFont,
  type Rect,
  type RegionAnalysis,
} from "../lib/typeMatch";
import { SAMPLES, type SampleCanvas } from "../lib/samples";
import { Reveal } from "./ui";

const MAX_PREVIEW = 8;

export function Workbench() {
  const [base, setBase] = useState<SampleCanvas | null>(null);
  const [sampleId, setSampleId] = useState<string>("coffee");
  const [selection, setSelection] = useState<Rect | null>(null);
  const [analysis, setAnalysis] = useState<RegionAnalysis | null>(null);
  const [ranked, setRanked] = useState<RankedFont[]>([]);
  const [chosenId, setChosenId] = useState<string | null>(null);
  const [fontsReady, setFontsReady] = useState(false);

  const [originalText, setOriginalText] = useState("");
  const [newText, setNewText] = useState("");
  const [capHeight, setCapHeight] = useState(80);
  const [tracking, setTracking] = useState(0);
  const [color, setColor] = useState("#ffffff");
  const [bgColor, setBgColor] = useState("#000000");
  const [align, setAlign] = useState<"left" | "center" | "right">("left");
  const [offsetX, setOffsetX] = useState(0);
  const [offsetY, setOffsetY] = useState(0);
  const [cover, setCover] = useState(true);
  const [opacity, setOpacity] = useState(1);
  const [softness, setSoftness] = useState(0);
  const [showSplit, setShowSplit] = useState(true);
  const [split, setSplit] = useState(50);
  const [showAll, setShowAll] = useState(false);

  const [trials, setTrials] = useState(0);
  const [accepted, setAccepted] = useState(false);
  const [busy, setBusy] = useState(false);

  const viewRef = useRef<HTMLCanvasElement>(null);
  const baseRef = useRef<HTMLCanvasElement>(null);
  const shellRef = useRef<HTMLDivElement>(null);
  const splitRef = useRef<HTMLDivElement>(null);

  const [dragStart, setDragStart] = useState<{ x: number; y: number } | null>(null);
  const [live, setLive] = useState<Rect | null>(null);
  const [splitting, setSplitting] = useState(false);

  /* ---------------- fonts ---------------- */
  useEffect(() => {
    let alive = true;
    ensureFonts().then(() => {
      if (alive) setFontsReady(true);
    });
    return () => {
      alive = false;
    };
  }, []);

  /* ---------------- load sample ---------------- */
  const loadSample = useCallback((id: string) => {
    const s = SAMPLES.find((x) => x.id === id);
    if (!s) return;
    const c = s.draw() as SampleCanvas;
    setSampleId(id);
    setBase(c);
    setSelection(c.__region ?? null);
    setAnalysis(null);
    setOriginalText(s.text);
    setNewText(s.replace);
    setChosenId(null);
    setTrials(0);
    setAccepted(false);
    setShowSplit(true);
    setOffsetX(0);
    setOffsetY(0);
    setTracking(0);
    setSoftness(0);
    setOpacity(1);
    setCover(s.id !== "cert" ? true : false);
  }, []);

  useEffect(() => {
    if (!base) loadSample("coffee");
  }, [base, loadSample]);

  /* ---------------- analyse on selection change ---------------- */
  useEffect(() => {
    if (!base || !selection) {
      setAnalysis(null);
      return;
    }
    const a = analyzeRegion(base, selection);
    setAnalysis(a);
    if (a) {
      setCapHeight(Math.max(8, Math.round(a.capHeight)));
      setColor(a.color);
      setBgColor(a.bgColor);
      setAccepted(false);
    }
  }, [base, selection]);

  /* ---------------- rank ---------------- */
  useEffect(() => {
    if (!analysis) {
      setRanked([]);
      return;
    }
    setRanked(rankFonts(analysis, originalText));
  }, [analysis, originalText, fontsReady]);

  const active: FontCandidate = useMemo(() => {
    const hit = ranked.find((r) => r.font.id === chosenId);
    return hit?.font ?? ranked[0]?.font ?? FONTS[0];
  }, [ranked, chosenId]);

  const topScore = ranked[0]?.score ?? 0;
  const conf = confidenceLabel(topScore);
  const hasEdit = Boolean(analysis && newText.trim().length > 0);

  /* ---------------- render ---------------- */
  useEffect(() => {
    const cv = viewRef.current;
    if (!cv || !base) return;
    if (cv.width !== base.width) cv.width = base.width;
    if (cv.height !== base.height) cv.height = base.height;
    const ctx = cv.getContext("2d")!;
    ctx.clearRect(0, 0, cv.width, cv.height);

    let edited: HTMLCanvasElement | null = null;
    if (analysis && selection && newText.trim()) {
      edited = drawEdit(base, {
        rect: selection,
        text: newText,
        font: active,
        capHeight,
        color,
        tracking,
        align,
        offsetX,
        offsetY,
        cover,
        bgColor,
        opacity,
        softness,
      });
    }
    ctx.drawImage(edited ?? base, 0, 0);

    if (showSplit && analysis && baseRef.current) {
      const bc = baseRef.current;
      if (bc.width !== base.width) bc.width = base.width;
      if (bc.height !== base.height) bc.height = base.height;
      const bctx = bc.getContext("2d")!;
      bctx.clearRect(0, 0, bc.width, bc.height);
      bctx.drawImage(base, 0, 0);
    }
  }, [
    base,
    analysis,
    selection,
    newText,
    active,
    capHeight,
    tracking,
    color,
    align,
    offsetX,
    offsetY,
    cover,
    bgColor,
    opacity,
    softness,
    showSplit,
    fontsReady,
  ]);

  /* ---------------- selection pointer logic ---------------- */
  const toImg = (clientX: number, clientY: number) => {
    const cv = viewRef.current;
    if (!cv) return { x: 0, y: 0 };
    const r = cv.getBoundingClientRect();
    return {
      x: ((clientX - r.left) * cv.width) / Math.max(1, r.width),
      y: ((clientY - r.top) * cv.height) / Math.max(1, r.height),
    };
  };

  const normRect = (a: { x: number; y: number }, b: { x: number; y: number }, w: number, h: number): Rect => {
    const x = Math.max(0, Math.min(a.x, b.x));
    const y = Math.max(0, Math.min(a.y, b.y));
    return {
      x,
      y,
      w: Math.min(w - x, Math.abs(b.x - a.x)),
      h: Math.min(h - y, Math.abs(b.y - a.y)),
    };
  };

  const onShellDown = (e: React.PointerEvent) => {
    if (analysis || !base) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    const p = toImg(e.clientX, e.clientY);
    setDragStart(p);
    setLive({ x: p.x, y: p.y, w: 0, h: 0 });
  };
  const onShellMove = (e: React.PointerEvent) => {
    if (!dragStart || !base) return;
    setLive(normRect(dragStart, toImg(e.clientX, e.clientY), base.width, base.height));
  };
  const onShellUp = () => {
    if (live && live.w > 14 && live.h > 10) {
      setSelection(live);
      setChosenId(null);
      setShowSplit(true); // bring the before/after wipe back for the new box
      setTrials(0);
      setAccepted(false);
    }
    setDragStart(null);
    setLive(null);
  };

  const reselect = () => {
    setAnalysis(null);
    setSelection(null);
    setLive(null);
    setShowSplit(false);
  };

  /* ---------------- split drag ---------------- */
  const onSplitDown = (e: React.PointerEvent) => {
    e.currentTarget.setPointerCapture(e.pointerId);
    setSplitting(true);
    updateSplit(e.clientX);
  };
  const updateSplit = (clientX: number) => {
    const el = splitRef.current;
    if (!el) return;
    const r = el.getBoundingClientRect();
    setSplit(Math.max(2, Math.min(98, ((clientX - r.left) / r.width) * 100)));
  };
  const onSplitMove = (e: React.PointerEvent) => {
    if (splitting) updateSplit(e.clientX);
  };
  const onSplitUp = () => setSplitting(false);

  /* ---------------- upload ---------------- */
  const onFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const url = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      const scale = Math.min(1, 2400 / Math.max(img.width, img.height));
      const c = document.createElement("canvas") as SampleCanvas;
      c.width = Math.round(img.width * scale);
      c.height = Math.round(img.height * scale);
      c.getContext("2d")!.drawImage(img, 0, 0, c.width, c.height);
      URL.revokeObjectURL(url);
      setSampleId("custom");
      setBase(c);
      setSelection(null);
      setAnalysis(null);
      setOriginalText("");
      setNewText("");
      setChosenId(null);
      setTrials(0);
      setAccepted(false);
      setShowSplit(false);
      setOffsetX(0);
      setOffsetY(0);
      setTracking(0);
      // The panel collapses to its short "waiting" state for a new upload, so
      // the page gets shorter; bring the canvas back to the middle of the
      // viewport so the user is looking at the thing they must drag on.
      requestAnimationFrame(() =>
        requestAnimationFrame(() => shellRef.current?.scrollIntoView({ block: "center", behavior: "smooth" }))
      );
    };
    img.onerror = () => URL.revokeObjectURL(url);
    img.src = url;
    e.target.value = "";
  };

  /* ---------------- actions ---------------- */
  const pick = (id: string) => {
    if (id === active.id) return;
    setChosenId(id);
    setTrials((t) => t + 1);
    setAccepted(false);
  };

  const accept = () => {
    if (!analysis) return;
    setAccepted(true);
  };

  const exportPng = () => {
    const src = viewRef.current;
    if (!src) return;
    setBusy(true);
    src.toBlob((blob) => {
      setBusy(false);
      if (!blob) return;
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `typeinpic-edit-${sampleId}.png`;
      a.click();
      setTimeout(() => URL.revokeObjectURL(url), 1500);
    }, "image/png");
  };

  /* ---------------- derived ---------------- */
  const box = live ?? selection;
  const pct = (v: number, total: number) => `${(v / total) * 100}%`;
  const readout = analysis ? describeAnalysis(analysis) : [];
  const list = showAll ? ranked : ranked.slice(0, MAX_PREVIEW);
  const fontPx = fontPxForCap(active, capHeight);

  return (
    <section className="section" id="workbench">
      <div className="wrap">
        {/* ---------------- framing ---------------- */}
        <Reveal>
          <p className="eyebrow">
            Task 04 <span style={{ color: "var(--muted-2)" }}>/</span> Bring something to the table
          </p>
          <h2 className="h2" style={{ maxWidth: "18ch" }}>
            The <em className="serif-em">Type Match</em> Workbench.
          </h2>
          <div className="grid grid--2" style={{ gap: 28, alignItems: "start", marginTop: 8 }}>
            <div className="stack">
              <p className="lede">
                Font matching is shipped as a black box: one invisible guess, no confidence, no way to correct
                it without paying again. The fix is not a better model. It is to show the evidence, and let the
                user steer.
              </p>
              <p className="body">
                This is that flow, running for real in your browser. It reads the selected region's ink mask and
                measures <strong>cap height, x-height, stroke width, serif tendency and contrast</strong>; scores
                sixteen candidate faces on those measurements plus a normalised glyph correlation against the
                actual pixels; and composites your replacement text back into the image with sub-pixel controls.
                No server, no upload, no credits.
              </p>
              <div style={{ display: "flex", gap: 8, flexWrap: "wrap", marginTop: 4 }}>
                <span className="chip chip--accent">100% client-side</span>
                <span className="chip">16 candidate faces</span>
                <span className="chip">PNG export</span>
                <span className="chip">zero credits</span>
              </div>
            </div>

            <div className="stack" style={{ gap: 10 }}>
              {[
                ["01", "Measure", "Ink mask, band segmentation, cap/x-height, stroke width, serif ratio, ink + background colour."],
                ["02", "Rank", "Sixteen faces scored on stroke weight, serif tendency, line width and 48×48 glyph correlation."],
                ["03", "Correct", "Top candidates preview on the actual image. Click to swap. Every swap is a labelled pair."],
                ["04", "Composite", "Cover, size, tracking, baseline nudge, alignment, softness — then PNG out."],
              ].map(([n, t, d]) => (
                <div key={n} style={{ display: "flex", gap: 14, padding: "10px 0", borderBottom: "1px solid var(--line)" }}>
                  <span className="mono" style={{ color: "var(--accent)", paddingTop: 2 }}>
                    {n}
                  </span>
                  <div style={{ flex: 1 }}>
                    <div className="h4">{t}</div>
                    <p className="tiny" style={{ marginTop: 2 }}>
                      {d}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </Reveal>

        {/* ---------------- the tool ---------------- */}
        <Reveal>
          <div className="wb" style={{ marginTop: 34 }}>
            <div className="wb__bar">
              <div className="wb__dots" aria-hidden>
                <i />
                <i />
                <i />
              </div>
              <span className="wb__title">type-match-workbench — live</span>
              <span className="chip chip--accent" style={{ marginLeft: "auto" }}>
                <Sparkles size={10} aria-hidden /> working prototype
              </span>
            </div>

            <div className="wb__body">
              {/* ============ stage ============ */}
              <div className="wb__stage">
                {/* sample strip */}
                <div className="samples">
                  {SAMPLES.map((s) => (
                    <SampleThumb
                      key={s.id}
                      id={s.id}
                      name={s.name}
                      hint={s.hint}
                      active={sampleId === s.id}
                      onPick={() => loadSample(s.id)}
                    />
                  ))}
                  <label
                    className="sample-btn"
                    style={{
                      display: "grid",
                      placeItems: "center",
                      height: 60,
                      fontSize: 10,
                      fontFamily: "var(--mono)",
                      color: "var(--muted)",
                      gap: 4,
                      textAlign: "center",
                      padding: 6,
                      borderStyle: "dashed",
                    }}
                    title="Upload your own image — it never leaves your browser"
                  >
                    <Upload size={15} aria-hidden />
                    upload
                    <input type="file" accept="image/*" onChange={onFile} hidden aria-label="Upload an image" />
                  </label>
                </div>

                {/* the canvas(es) */}
                {analysis && showSplit ? (
                  <div
                    className="wb__split"
                    ref={splitRef}
                    onPointerDown={onSplitDown}
                    onPointerMove={onSplitMove}
                    onPointerUp={onSplitUp}
                    style={{ aspectRatio: `${base?.width ?? 4} / ${base?.height ?? 3}` }}
                  >
                    <canvas ref={baseRef} />
                    <div className="after" style={{ clipPath: `inset(0 0 0 ${split}%)` }}>
                      <canvas ref={viewRef} />
                    </div>
                    <div className="wb__handle" style={{ left: `${split}%` }} />
                    <span className="wb__label wb__label--l">Original</span>
                    <span className="wb__label wb__label--r">Edited · drag ↔</span>
                  </div>
                ) : (
                  <div
                    className="canvas-shell"
                    ref={shellRef}
                    onPointerDown={onShellDown}
                    onPointerMove={onShellMove}
                    onPointerUp={onShellUp}
                    style={{ cursor: analysis ? "default" : "crosshair" }}
                  >
                    <canvas ref={viewRef} />
                    {!analysis && box && base && (
                      <div
                        className="selbox"
                        style={{
                          left: pct(box.x, base.width),
                          top: pct(box.y, base.height),
                          width: pct(box.w, base.width),
                          height: pct(box.h, base.height),
                        }}
                      >
                        <span className="selbox__hint">
                          {box.w > 14 && box.h > 10 ? `${Math.round(box.w)} × ${Math.round(box.h)} px` : "drag over text"}
                        </span>
                      </div>
                    )}
                    {!analysis && !box && (
                      <div
                        style={{
                          position: "absolute",
                          inset: 0,
                          display: "grid",
                          placeItems: "center",
                          pointerEvents: "none",
                        }}
                      >
                        <div
                          style={{
                            fontFamily: "var(--mono)",
                            fontSize: 11,
                            letterSpacing: "0.12em",
                            textTransform: "uppercase",
                            color: "var(--accent)",
                            background: "rgba(10,10,11,.82)",
                            border: "1px solid rgba(232,255,89,.35)",
                            padding: "10px 16px",
                            borderRadius: 10,
                          }}
                        >
                          Drag a box around the text you want to replace
                        </div>
                      </div>
                    )}
                  </div>
                )}

                {/* stage toolbar */}
                <div style={{ display: "flex", gap: 8, flexWrap: "wrap", alignItems: "center" }}>
                  {analysis ? (
                    <>
                      <button className="btn btn--sm" onClick={reselect}>
                        <ScanSearch size={13} aria-hidden /> New selection
                      </button>
                      <button
                        className="btn btn--sm"
                        onClick={() => setShowSplit((s) => !s)}
                        aria-pressed={showSplit}
                      >
                        <Eye size={13} aria-hidden /> {showSplit ? "Result only" : "Before / after"}
                      </button>
                      {showSplit && (
                        <input
                          type="range"
                          min={2}
                          max={98}
                          step={0.5}
                          value={split}
                          onChange={(e) => setSplit(Number(e.target.value))}
                          aria-label="Before after wipe"
                          style={{ width: 110 }}
                        />
                      )}
                    </>
                  ) : (
                    <span className="tiny" style={{ display: "inline-flex", alignItems: "center", gap: 6 }}>
                      <ImageUp size={13} aria-hidden /> Pick a sample or upload a photo, then drag over any text.
                    </span>
                  )}

                  <span style={{ marginLeft: "auto", display: "flex", gap: 8 }}>
                    <button className="btn btn--sm" onClick={reselect} disabled={!analysis}>
                      <RefreshCw size={12} aria-hidden /> Reset selection
                    </button>
                    <button className="btn btn--sm btn--primary" onClick={exportPng} disabled={!hasEdit || busy}>
                      <Download size={13} aria-hidden /> {busy ? "Rendering…" : "Export PNG"}
                    </button>
                  </span>
                </div>

                {analysis && (
                  <div style={{ display: "flex", gap: 8, flexWrap: "wrap", alignItems: "center" }}>
                    <span
                      className={`chip ${conf.tone === "high" ? "chip--accent" : ""}`}
                      style={conf.tone === "low" ? { color: "var(--coral)", borderColor: "rgba(255,92,53,.4)" } : undefined}
                    >
                      {conf.label} · {Math.round(topScore * 100)}%
                    </span>
                    <span className="chip">
                      {analysis.color} on {analysis.bgColor}
                    </span>
                    <span className="chip">{analysis.lines} line{analysis.lines > 1 ? "s" : ""} detected</span>
                    <span className="chip" title="Corrections made in this session — the event I would ship as match_accepted">
                      trials: {trials}
                    </span>
                  </div>
                )}
              </div>

              {/* ============ panel ============ */}
              <div className="wb__panel">
                {!analysis ? (
                  <>
                    <div className="field__label">
                      <span>Waiting for a selection</span>
                      <span>step 1 / 4</span>
                    </div>
                    <p className="tiny">
                      The workbench needs one region. Choose a sample poster (they are pre-tagged) or upload your
                      own image and draw a box tightly around a single line of text.
                    </p>
                    <div className="readout">
                      <div>
                        <span>runs on</span>
                        <b>your device</b>
                      </div>
                      <div>
                        <span>upload</span>
                        <b>never</b>
                      </div>
                    </div>
                    <p className="tiny">
                      Tip: select one line at a time. The engine looks at the tallest text band inside your box,
                      which is usually the line you mean.
                    </p>
                  </>
                ) : (
                  <>
                    <div className="field__label">
                      <span>1 · what it measured</span>
                      <span>{Math.round(analysis.bbox.w)}×{Math.round(analysis.bbox.h)}px</span>
                    </div>
                    <div className="readout">
                      {readout.map((r) => (
                        <div key={r.k}>
                          <span>{r.k}</span>
                          <b>{r.v}</b>
                        </div>
                      ))}
                    </div>

                    <div className="field__label" style={{ marginTop: 6 }}>
                      <span>2 · candidates</span>
                      <span>{fontsReady ? "16 faces scored" : "loading fonts…"}</span>
                    </div>

                    <div className="field">
                      <label className="field__label" htmlFor="wb-orig">
                        <span>original text in this box</span>
                        <b>sharpens ranking</b>
                      </label>
                      <input
                        id="wb-orig"
                        className="input input--mono"
                        value={originalText}
                        onChange={(e) => setOriginalText(e.target.value)}
                        placeholder="type what it says…"
                        spellCheck={false}
                      />
                    </div>

                    <div className="ranklist" role="listbox" aria-label="Font candidates">
                      {list.map((r, i) => (
                        <button
                          key={r.font.id}
                          className={`rankrow ${r.font.id === active.id ? "is-on" : ""}`}
                          onClick={() => pick(r.font.id)}
                          role="option"
                          aria-selected={r.font.id === active.id}
                        >
                          <span className="rankrow__n">{String(i + 1).padStart(2, "0")}</span>
                          <span style={{ minWidth: 0 }}>
                            <span
                              className="rankrow__name"
                              style={{
                                display: "block",
                                fontFamily: `"${r.font.family}", serif`,
                                fontWeight: r.font.weight,
                                fontSize: 15,
                              }}
                            >
                              {r.font.label}
                            </span>
                            <span className="rankrow__meta">
                              {r.correlation !== null
                                ? `corr ${Math.round(r.correlation * 100)} · `
                                : ""}
                              {r.reasons[0] ?? "metrics only"}
                            </span>
                            <span className="scorebar">
                              <i style={{ width: `${Math.round(r.score * 100)}%` }} />
                            </span>
                          </span>
                          <span className="rankrow__score">{Math.round(r.score * 100)}</span>
                        </button>
                      ))}
                    </div>

                    {ranked.length > MAX_PREVIEW && (
                      <button className="btn btn--sm btn--ghost" onClick={() => setShowAll((s) => !s)}>
                        {showAll ? "Show top 8" : `Show all ${ranked.length}`}
                      </button>
                    )}

                    <div style={{ display: "flex", gap: 8, alignItems: "center" }}>
                      <button className="btn btn--sm btn--primary" onClick={accept} disabled={accepted}>
                        <Check size={13} aria-hidden /> {accepted ? "Match accepted" : "Accept this match"}
                      </button>
                      <span className="tiny">
                        {accepted
                          ? `logged · ${active.label} · ${trials} correction${trials === 1 ? "" : "s"}`
                          : `${active.label} · ${Math.round(fontPx)}px font`}
                      </span>
                    </div>

                    <div className="field__label" style={{ marginTop: 6 }}>
                      <span>3 · replacement</span>
                      <span>live preview</span>
                    </div>

                    <div className="field">
                      <label className="field__label" htmlFor="wb-new">
                        <span>replace with</span>
                      </label>
                      <input
                        id="wb-new"
                        className="input"
                        value={newText}
                        onChange={(e) => setNewText(e.target.value)}
                        placeholder="new wording…"
                      />
                    </div>

                    <div className="grid grid--2" style={{ gap: 10 }}>
                      <div className="field">
                        <label className="field__label" htmlFor="wb-size">
                          <span>cap height</span>
                          <b>
                            {Math.round(capHeight)}px · {Math.round(fontPx)}px font
                          </b>
                        </label>
                        <input
                          id="wb-size"
                          type="range"
                          min={8}
                          max={Math.max(40, Math.round((analysis.capHeight || 40) * 2.4))}
                          step={1}
                          value={capHeight}
                          onChange={(e) => setCapHeight(Number(e.target.value))}
                        />
                      </div>
                      <div className="field">
                        <label className="field__label" htmlFor="wb-track">
                          <span>tracking</span>
                          <b>{tracking.toFixed(2)}em</b>
                        </label>
                        <input
                          id="wb-track"
                          type="range"
                          min={-0.04}
                          max={0.3}
                          step={0.005}
                          value={tracking}
                          onChange={(e) => setTracking(Number(e.target.value))}
                        />
                      </div>
                    </div>

                    <div className="grid grid--2" style={{ gap: 10 }}>
                      <div className="field">
                        <label className="field__label" htmlFor="wb-col">
                          <span>ink colour</span>
                          <button
                            className="btn btn--sm btn--ghost"
                            style={{ padding: "1px 6px", fontSize: 10 }}
                            onClick={() => setColor(analysis.color)}
                          >
                            auto
                          </button>
                        </label>
                        <input id="wb-col" type="color" value={color} onChange={(e) => setColor(e.target.value)} />
                      </div>
                      <div className="field">
                        <label className="field__label" htmlFor="wb-bg">
                          <span>cover colour</span>
                          <button
                            className="btn btn--sm btn--ghost"
                            style={{ padding: "1px 6px", fontSize: 10 }}
                            onClick={() => setBgColor(analysis.bgColor)}
                          >
                            auto
                          </button>
                        </label>
                        <input id="wb-bg" type="color" value={bgColor} onChange={(e) => setBgColor(e.target.value)} />
                      </div>
                    </div>

                    <div className="field">
                      <span className="field__label">
                        <span>alignment</span>
                        <b>inside the selected box</b>
                      </span>
                      <div className="seg" style={{ width: "fit-content" }}>
                        {(["left", "center", "right"] as const).map((a) => (
                          <button key={a} className={align === a ? "is-on" : ""} style={align === a ? { background: "rgba(232,255,89,.16)", color: "var(--accent)" } : undefined} onClick={() => setAlign(a)}>
                            {a}
                          </button>
                        ))}
                      </div>
                    </div>

                    <div className="grid grid--2" style={{ gap: 10 }}>
                      <div className="field">
                        <label className="field__label" htmlFor="wb-ox">
                          <span>nudge x</span>
                          <b>{offsetX}px</b>
                        </label>
                        <input id="wb-ox" type="range" min={-60} max={60} step={1} value={offsetX} onChange={(e) => setOffsetX(Number(e.target.value))} />
                      </div>
                      <div className="field">
                        <label className="field__label" htmlFor="wb-oy">
                          <span>nudge y</span>
                          <b>{offsetY}px</b>
                        </label>
                        <input id="wb-oy" type="range" min={-60} max={60} step={1} value={offsetY} onChange={(e) => setOffsetY(Number(e.target.value))} />
                      </div>
                    </div>

                    <div className="grid grid--2" style={{ gap: 10 }}>
                      <div className="field">
                        <label className="field__label" htmlFor="wb-op">
                          <span>opacity</span>
                          <b>{Math.round(opacity * 100)}%</b>
                        </label>
                        <input id="wb-op" type="range" min={0.4} max={1} step={0.01} value={opacity} onChange={(e) => setOpacity(Number(e.target.value))} />
                      </div>
                      <div className="field">
                        <label className="field__label" htmlFor="wb-soft">
                          <span>print softness</span>
                          <b>{softness.toFixed(1)}px</b>
                        </label>
                        <input id="wb-soft" type="range" min={0} max={2} step={0.1} value={softness} onChange={(e) => setSoftness(Number(e.target.value))} />
                      </div>
                    </div>

                    <label
                      style={{
                        display: "flex",
                        gap: 9,
                        alignItems: "center",
                        fontSize: 12.5,
                        color: "var(--muted)",
                        cursor: "pointer",
                        paddingTop: 2,
                      }}
                    >
                      <input type="checkbox" checked={cover} onChange={(e) => setCover(e.target.checked)} />
                      Paint out the original text with the sampled background
                    </label>

                    <hr className="divider no-print" />

                    <div className="field__label no-print">
                      <span>4 · export</span>
                      <span>png · original resolution</span>
                    </div>
                    <button className="btn btn--primary" onClick={exportPng} disabled={!hasEdit || busy}>
                      <Download size={14} aria-hidden /> {busy ? "Rendering…" : "Download edited image"}
                    </button>
                    <p className="tiny">
                      Nothing here touches a server. The same measurement pass costs about{" "}
                      <strong style={{ color: "var(--text)" }}>40 ms</strong> on a 1200×900 image and can run
                      before the upload is acknowledged — which is how this ships without adding GPU spend.
                    </p>
                  </>
                )}
              </div>
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  );
}

/* ------------------------------------------------------------------ */

function SampleThumb({
  id,
  name,
  hint,
  active,
  onPick,
}: {
  id: string;
  name: string;
  hint: string;
  active: boolean;
  onPick: () => void;
}) {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const src = SAMPLES.find((s) => s.id === id);
    const cv = ref.current;
    if (!src || !cv) return;
    const full = src.draw();
    cv.width = 168;
    cv.height = 126;
    const ctx = cv.getContext("2d")!;
    ctx.drawImage(full, 0, 0, cv.width, cv.height);
  }, [id]);

  return (
    <button
      className={`sample-btn ${active ? "is-on" : ""}`}
      onClick={onPick}
      title={`${name} — ${hint}`}
      aria-pressed={active}
    >
      <canvas ref={ref} aria-hidden />
    </button>
  );
}
