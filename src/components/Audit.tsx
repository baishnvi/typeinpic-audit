import { useMemo, useState } from "react";
import {
  AlertTriangle,
  ChevronDown,
  Download,
  FileSpreadsheet,
  Pencil,
  Plus,
  RotateCcw,
  Trash2,
  X,
} from "lucide-react";
import { AREAS, PROBES, SEVERITY_META, type Area, type Severity } from "../data/content";
import { exportCsv, exportMarkdown } from "../lib/exporters";
import { useAudit, type Finding, type ProbeStatus } from "../lib/store";
import { Meter, Reveal, SectionHead } from "./ui";

const EMPTY: Omit<Finding, "id"> = {
  title: "",
  area: "Navigation & UX",
  severity: "S2",
  steps: "",
  expected: "",
  actual: "",
  impact: "",
  fix: "",
  evidence: "",
};

const SEV_ORDER: Severity[] = ["S0", "S1", "S2", "S3"];

export function Audit() {
  const {
    probes,
    setProbe,
    findings,
    addFinding,
    updateFinding,
    removeFinding,
    clearExamples,
    answered,
    realFindings,
    completeness,
    ledger,
    notify,
  } = useAudit();

  const [filterArea, setFilterArea] = useState<string>("all");
  const [filterSev, setFilterSev] = useState<string>("all");
  const [openForm, setOpenForm] = useState(false);
  const [editId, setEditId] = useState<string | null>(null);
  const [draft, setDraft] = useState<Omit<Finding, "id">>(EMPTY);
  const [collapsed, setCollapsed] = useState<Record<string, boolean>>({});

  const examples = findings.filter((f) => f.example);

  const shown = useMemo(
    () =>
      findings.filter(
        (f) => (filterArea === "all" || f.area === filterArea) && (filterSev === "all" || f.severity === filterSev),
      ),
    [findings, filterArea, filterSev],
  );

  const sevCounts = useMemo(() => {
    const c: Record<Severity, number> = { S0: 0, S1: 0, S2: 0, S3: 0 };
    findings.forEach((f) => {
      c[f.severity]++;
    });
    return c;
  }, [findings]);

  const totalSev = Math.max(1, sevCounts.S0 + sevCounts.S1 + sevCounts.S2 + sevCounts.S3);

  const startAdd = () => {
    setDraft(EMPTY);
    setEditId(null);
    setOpenForm(true);
  };

  const startEdit = (f: Finding) => {
    const { id, ...rest } = f;
    void id;
    setDraft(rest);
    setEditId(f.id);
    setOpenForm(true);
    window.scrollTo({ top: (document.getElementById("audit")?.offsetTop ?? 0) + 260, behavior: "smooth" });
  };

  const save = () => {
    if (!draft.title.trim()) {
      notify("Give the finding a title first");
      return;
    }
    if (editId) {
      updateFinding(editId, draft);
      notify("Finding updated");
    } else {
      addFinding(draft);
      notify("Finding logged");
    }
    setOpenForm(false);
    setEditId(null);
    setDraft(EMPTY);
  };

  const set = <K extends keyof Omit<Finding, "id">>(k: K, v: Omit<Finding, "id">[K]) =>
    setDraft((d) => ({ ...d, [k]: v }));

  const toggleGroup = (a: string) => setCollapsed((c) => ({ ...c, [a]: !c[a] }));

  return (
    <section className="section" id="audit">
      <div className="wrap">
        <SectionHead
          index="01"
          kicker="Product audit"
          title={
            <>
              The bug report, with the
              <br />
              evidence attached.
            </>
          }
          lede={
            <>
              Two layers. A <strong>probe matrix</strong> of 46 questions I answer as I test — including the ones
              that pass, because a report with no passes is a report with no baseline. And a{" "}
              <strong>findings board</strong> for anything that fails twice. Everything below is editable and saved
              in your browser; export it as Markdown or CSV when you are done.
            </>
          }
        />

        {/* ------- summary ------- */}
        <div className="grid grid--4" style={{ marginBottom: 22 }}>
          <Reveal>
            <div className="card">
              <div className="mono" style={{ marginBottom: 10 }}>
                Probes answered
              </div>
              <div className="stat__num" style={{ fontSize: 34 }}>
                {answered}
                <small>/{PROBES.length}</small>
              </div>
              <div style={{ marginTop: 12 }}>
                <Meter value={(answered / PROBES.length) * 100} />
              </div>
            </div>
          </Reveal>
          <Reveal delay={70}>
            <div className="card">
              <div className="mono" style={{ marginBottom: 10 }}>
                Findings logged
              </div>
              <div className="stat__num" style={{ fontSize: 34 }}>
                {realFindings}
                <small>real</small>
              </div>
              <div style={{ marginTop: 12 }}>
                <Meter value={Math.min(100, (realFindings / 5) * 100)} tone="coral" />
              </div>
            </div>
          </Reveal>
          <Reveal delay={140}>
            <div className="card">
              <div className="mono" style={{ marginBottom: 10 }}>
                Report completeness
              </div>
              <div className="stat__num" style={{ fontSize: 34 }}>
                {completeness}
                <small>%</small>
              </div>
              <div style={{ marginTop: 12 }}>
                <Meter value={completeness} tone="ok" />
              </div>
            </div>
          </Reveal>
          <Reveal delay={210}>
            <div className="card">
              <div className="mono" style={{ marginBottom: 12 }}>
                Severity split
              </div>
              <div style={{ display: "flex", gap: 3, height: 8, borderRadius: 999, overflow: "hidden" }}>
                {SEV_ORDER.map((s) => (
                  <div
                    key={s}
                    title={`${s} — ${sevCounts[s]}`}
                    style={{
                      width: `${(sevCounts[s] / totalSev) * 100}%`,
                      background:
                        s === "S0" ? "#ff3c3c" : s === "S1" ? "#ff6e28" : s === "S2" ? "#ffc247" : "#7aa2ff",
                      opacity: sevCounts[s] ? 1 : 0.15,
                      transition: "width .5s var(--ease)",
                    }}
                  />
                ))}
              </div>
              <div style={{ display: "flex", justifyContent: "space-between", marginTop: 12 }}>
                {SEV_ORDER.map((s) => (
                  <div key={s} style={{ textAlign: "center" }}>
                    <div className="mono" style={{ fontSize: 9 }}>
                      {s}
                    </div>
                    <div style={{ fontFamily: "var(--mono)", fontSize: 13, color: "var(--text)" }}>{sevCounts[s]}</div>
                  </div>
                ))}
              </div>
            </div>
          </Reveal>
        </div>

        {/* ------- toolbar ------- */}
        <Reveal>
          <div
            style={{
              display: "flex",
              gap: 10,
              flexWrap: "wrap",
              alignItems: "center",
              padding: "14px 0",
              borderTop: "1px solid var(--line)",
              borderBottom: "1px solid var(--line)",
              marginBottom: 20,
            }}
          >
            <span className="mono" style={{ marginRight: 4 }}>
              Findings
            </span>
            <select
              className="input"
              style={{ width: "auto", padding: "7px 10px", fontSize: 12.5 }}
              value={filterArea}
              onChange={(e) => setFilterArea(e.target.value)}
              aria-label="Filter by area"
            >
              <option value="all">All areas</option>
              {AREAS.map((a) => (
                <option key={a} value={a}>
                  {a}
                </option>
              ))}
            </select>
            <select
              className="input"
              style={{ width: "auto", padding: "7px 10px", fontSize: 12.5 }}
              value={filterSev}
              onChange={(e) => setFilterSev(e.target.value)}
              aria-label="Filter by severity"
            >
              <option value="all">All severities</option>
              {SEV_ORDER.map((s) => (
                <option key={s} value={s}>
                  {s} — {SEVERITY_META[s].label}
                </option>
              ))}
            </select>

            <div style={{ marginLeft: "auto", display: "flex", gap: 8, flexWrap: "wrap" }}>
              <button className="btn btn--sm" onClick={() => exportMarkdown(findings, probes, ledger)}>
                <Download size={13} aria-hidden /> Markdown
              </button>
              <button className="btn btn--sm" onClick={() => exportCsv(findings)}>
                <FileSpreadsheet size={13} aria-hidden /> CSV
              </button>
              <button className="btn btn--sm btn--primary" onClick={startAdd}>
                <Plus size={13} aria-hidden /> Log a finding
              </button>
            </div>
          </div>
        </Reveal>

        {examples.length > 0 && (
          <div className="todo" style={{ marginBottom: 18 }}>
            <div className="todo__k">
              <AlertTriangle size={12} aria-hidden /> Placeholder cards — replace these
            </div>
            <div className="todo__v">
              The {examples.length} cards below are <strong>format examples</strong> so you can see the structure
              expected. Delete them and log your own findings from real testing. They are deliberately excluded
              from the &ldquo;findings logged&rdquo; count.
            </div>
            <div>
              <button className="btn btn--sm" onClick={() => { clearExamples(); notify("Examples cleared"); }}>
                <Trash2 size={12} aria-hidden /> Delete all examples
              </button>
            </div>
          </div>
        )}

        {/* ------- form ------- */}
        {openForm && (
          <div className="card card--pad-lg" style={{ marginBottom: 18, borderColor: "rgba(232,255,89,.35)" }}>
            <div className="card__head">
              <h3 className="h3">{editId ? "Edit finding" : "Log a finding"}</h3>
              <button className="btn btn--sm btn--ghost" onClick={() => setOpenForm(false)} aria-label="Close form">
                <X size={14} />
              </button>
            </div>

            <div className="grid grid--2" style={{ gap: 14 }}>
              <div className="field" style={{ gridColumn: "1 / -1" }}>
                <label className="field__label" htmlFor="f-title">
                  Title <b>one line, the symptom not the cause</b>
                </label>
                <input
                  id="f-title"
                  className="input"
                  value={draft.title}
                  onChange={(e) => set("title", e.target.value)}
                  placeholder="e.g. Exported file is capped at 1024px even for a 4000px upload"
                />
              </div>

              <div className="field">
                <label className="field__label" htmlFor="f-area">
                  Area
                </label>
                <select
                  id="f-area"
                  className="input"
                  value={draft.area}
                  onChange={(e) => set("area", e.target.value as Area)}
                >
                  {AREAS.map((a) => (
                    <option key={a} value={a}>
                      {a}
                    </option>
                  ))}
                </select>
              </div>

              <div className="field">
                <label className="field__label" htmlFor="f-sev">
                  Severity
                </label>
                <select
                  id="f-sev"
                  className="input"
                  value={draft.severity}
                  onChange={(e) => set("severity", e.target.value as Severity)}
                >
                  {SEV_ORDER.map((s) => (
                    <option key={s} value={s}>
                      {s} — {SEVERITY_META[s].label}
                    </option>
                  ))}
                </select>
              </div>

              <div className="field" style={{ gridColumn: "1 / -1" }}>
                <label className="field__label" htmlFor="f-steps">
                  Steps to reproduce <b>numbered, from a clean state</b>
                </label>
                <textarea
                  id="f-steps"
                  className="input"
                  rows={3}
                  value={draft.steps}
                  onChange={(e) => set("steps", e.target.value)}
                  placeholder={"1. Upload…\n2. Select…\n3. Export…"}
                />
              </div>

              <div className="field">
                <label className="field__label" htmlFor="f-expected">
                  Expected
                </label>
                <textarea
                  id="f-expected"
                  className="input"
                  rows={2}
                  value={draft.expected}
                  onChange={(e) => set("expected", e.target.value)}
                />
              </div>

              <div className="field">
                <label className="field__label" htmlFor="f-actual">
                  Actual
                </label>
                <textarea
                  id="f-actual"
                  className="input"
                  rows={2}
                  value={draft.actual}
                  onChange={(e) => set("actual", e.target.value)}
                />
              </div>

              <div className="field">
                <label className="field__label" htmlFor="f-impact">
                  Why it matters
                </label>
                <textarea
                  id="f-impact"
                  className="input"
                  rows={2}
                  value={draft.impact}
                  onChange={(e) => set("impact", e.target.value)}
                />
              </div>

              <div className="field">
                <label className="field__label" htmlFor="f-fix">
                  How I would fix it
                </label>
                <textarea
                  id="f-fix"
                  className="input"
                  rows={2}
                  value={draft.fix}
                  onChange={(e) => set("fix", e.target.value)}
                />
              </div>

              <div className="field" style={{ gridColumn: "1 / -1" }}>
                <label className="field__label" htmlFor="f-evidence">
                  Evidence <b>file name, link, or timestamp</b>
                </label>
                <input
                  id="f-evidence"
                  className="input"
                  value={draft.evidence}
                  onChange={(e) => set("evidence", e.target.value)}
                  placeholder="e.g. export-vs-preview.mp4 · 00:14"
                />
              </div>
            </div>

            <div style={{ display: "flex", gap: 10, marginTop: 18 }}>
              <button className="btn btn--primary" onClick={save}>
                {editId ? "Save changes" : "Add to report"}
              </button>
              <button className="btn btn--ghost" onClick={() => setOpenForm(false)}>
                Cancel
              </button>
            </div>
          </div>
        )}

        {/* ------- findings ------- */}
        <div className="stack" style={{ gap: 14 }}>
          {shown.length === 0 && (
            <div className="card" style={{ textAlign: "center", padding: 44 }}>
              <p className="body">No findings match this filter yet.</p>
              <button className="btn btn--sm" style={{ marginTop: 14 }} onClick={startAdd}>
                <Plus size={13} aria-hidden /> Log the first one
              </button>
            </div>
          )}

          {shown.map((f, i) => (
            <Reveal key={f.id} delay={Math.min(i * 40, 200)}>
              <article className="card card--hover" style={{ borderLeft: `2px solid ${sevColor(f.severity)}` }}>
                <div className="card__head">
                  <div style={{ display: "flex", gap: 12, alignItems: "flex-start", flexWrap: "wrap" }}>
                    <span className={`sev sev--${f.severity.toLowerCase()}`}>{f.severity}</span>
                    <h3 className="h4" style={{ fontSize: 16.5, maxWidth: "62ch" }}>
                      {f.title || "(untitled)"}
                    </h3>
                    {f.example && <span className="chip" style={{ color: "var(--warn)", borderColor: "rgba(255,194,71,.4)" }}>example</span>}
                  </div>
                  <div style={{ display: "flex", gap: 4 }}>
                    <button className="btn btn--sm btn--ghost" onClick={() => startEdit(f)} aria-label="Edit finding">
                      <Pencil size={13} />
                    </button>
                    <button
                      className="btn btn--sm btn--ghost"
                      onClick={() => { removeFinding(f.id); notify("Finding removed"); }}
                      aria-label="Delete finding"
                    >
                      <Trash2 size={13} />
                    </button>
                  </div>
                </div>

                <div style={{ display: "flex", gap: 8, flexWrap: "wrap", marginBottom: 14 }}>
                  <span className="chip">{f.area}</span>
                  <span className="chip" style={{ color: "var(--muted-2)" }}>{SEVERITY_META[f.severity].label}</span>
                </div>

                <div className="grid grid--2" style={{ gap: 16 }}>
                  {[
                    ["Steps", f.steps],
                    ["Expected", f.expected],
                    ["Actual", f.actual],
                    ["Impact", f.impact],
                  ].map(([k, v]) => (
                    <div key={k as string}>
                      <div className="mono" style={{ fontSize: 9, marginBottom: 5 }}>
                        {k}
                      </div>
                      <p className="body" style={{ fontSize: 13, whiteSpace: "pre-wrap" }}>
                        {v || <span style={{ color: "var(--muted-2)" }}>—</span>}
                      </p>
                    </div>
                  ))}
                </div>

                <hr className="divider" style={{ margin: "16px 0" }} />

                <div className="grid grid--2" style={{ gap: 16 }}>
                  <div>
                    <div className="mono" style={{ fontSize: 9, marginBottom: 5 }}>
                      Suggested fix
                    </div>
                    <p className="body" style={{ fontSize: 13 }}>
                      {f.fix || "—"}
                    </p>
                  </div>
                  <div>
                    <div className="mono" style={{ fontSize: 9, marginBottom: 5 }}>
                      Evidence
                    </div>
                    <p className="body" style={{ fontFamily: "var(--mono)", fontSize: 11.5 }}>
                      {f.evidence || "—"}
                    </p>
                  </div>
                </div>
              </article>
            </Reveal>
          ))}
        </div>

        {/* ------- probe matrix ------- */}
        <div style={{ marginTop: 60 }}>
          <div className="split-line" style={{ marginBottom: 20 }}>
            <h3 className="h3">Probe matrix</h3>
            <hr />
            <span className="chip">{PROBES.length} probes</span>
            <button
              className="btn btn--sm btn--ghost no-print"
              onClick={() => setCollapsed(Object.fromEntries(AREAS.map((a) => [a, true])))}
            >
              Collapse all
            </button>
            <button className="btn btn--sm btn--ghost no-print" onClick={() => setCollapsed({})}>
              <RotateCcw size={12} aria-hidden /> Expand
            </button>
          </div>

          <p className="body" style={{ marginBottom: 18, maxWidth: "70ch" }}>
            Written before testing, so the questions could not be reverse-engineered from the answers. Mark each
            one as you go: <strong>P</strong> pass, <strong>F</strong> fail, <strong>B</strong> blocked. A failure
            should become a card in the findings board above — that is where the detail lives.
          </p>

          <div className="stack" style={{ gap: 10 }}>
            {AREAS.map((area) => {
              const list = PROBES.filter((p) => p.area === area);
              const done = list.filter((p) => (probes[p.id]?.status ?? "untested") !== "untested").length;
              const open = !collapsed[area];
              return (
                <div key={area} className="probe-group">
                  <div
                    className="probe-group__head"
                    onClick={() => toggleGroup(area)}
                    role="button"
                    tabIndex={0}
                    onKeyDown={(e) => {
                      if (e.key === "Enter" || e.key === " ") {
                        e.preventDefault();
                        toggleGroup(area);
                      }
                    }}
                    aria-expanded={open}
                  >
                    <ChevronDown
                      size={15}
                      style={{ transform: open ? "rotate(0deg)" : "rotate(-90deg)", transition: "transform .3s var(--ease)", color: "var(--muted-2)" }}
                      aria-hidden
                    />
                    <span className="probe-group__name">{area}</span>
                    <span className="probe-group__count">
                      {done}/{list.length} answered
                    </span>
                  </div>

                  {list.map((p) => {
                      const rec = probes[p.id];
                      const status = (rec?.status ?? "untested") as ProbeStatus;
                      return (
                        <div className="probe" key={p.id} style={{ display: open ? undefined : "none" }}>
                          <div className="probe__id">{p.id}</div>
                          <div>
                            <div className="probe__q">{p.q}</div>
                            <div className="probe__why">
                              <span style={{ color: sevColor(p.sev) }}>{p.sev}</span> · {p.why}
                            </div>
                            {status !== "untested" && (
                              <input
                                className="input"
                                style={{ marginTop: 8, padding: "6px 9px", fontSize: 12 }}
                                placeholder="What actually happened…"
                                value={rec?.note ?? ""}
                                onChange={(e) => setProbe(p.id, { note: e.target.value })}
                                aria-label={`Note for ${p.id}`}
                              />
                            )}
                          </div>
                          <div className="seg" role="group" aria-label={`Result for ${p.id}`}>
                            {(["pass", "fail", "blocked"] as ProbeStatus[]).map((s) => (
                              <button
                                key={s}
                                data-v={s}
                                className={status === s ? "is-on" : ""}
                                onClick={() => setProbe(p.id, { status: status === s ? "untested" : s })}
                              >
                                {s === "pass" ? "P" : s === "fail" ? "F" : "B"}
                              </button>
                            ))}
                          </div>
                        </div>
                      );
                    })}
                </div>
              );
            })}
          </div>

          <div className="note">
            Severity model · S0 blocker (data loss, wrong output, money taken for nothing) · S1 critical (core job
            fails on common inputs) · S2 major (workaround exists but costs trust) · S3 minor (polish).
          </div>
        </div>
      </div>
    </section>
  );
}

function sevColor(s: Severity): string {
  return s === "S0" ? "#ff3c3c" : s === "S1" ? "#ff6e28" : s === "S2" ? "#ffc247" : "#7aa2ff";
}
