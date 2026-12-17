import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import { PROBES, type Area, type Severity } from "../data/content";

/* ------------------------------------------------------------------ */

export type ProbeStatus = "untested" | "pass" | "fail" | "blocked";
export type ProbeRecord = { status: ProbeStatus; note: string };

export type Finding = {
  id: string;
  title: string;
  area: Area;
  severity: Severity;
  steps: string;
  expected: string;
  actual: string;
  impact: string;
  fix: string;
  evidence: string;
  example?: boolean;
};

export type LedgerRow = { image: string; test: string; outcome: string };

type State = {
  probes: Record<string, ProbeRecord>;
  findings: Finding[];
  ledger: LedgerRow[];
};

const KEY = "tip-audit-v1";

const EXAMPLE_FINDINGS: Finding[] = [
  {
    id: "ex-1",
    title: "Downloaded file does not match the preview",
    area: "Preview vs export",
    severity: "S0",
    steps: "1. Upload a 3000px-wide image.\n2. Replace a headline.\n3. Screenshot the preview.\n4. Download the result and compare at 100%.",
    expected: "The downloaded file is the same composition, resolution and text position as the preview.",
    actual: "Position/size shifts by a few pixels and the export is capped at a lower width than the upload.",
    impact: "The user pays a credit for an output they did not approve. This is the single most damaging class of bug for a paid image tool.",
    fix: "Render preview and export through one code path (same canvas/engine, same scale factor). Add a CI pixel-diff test that compares preview bitmap vs export bitmap for a fixture set.",
    evidence: "screenshot + file properties",
    example: true,
  },
  {
    id: "ex-2",
    title: "Credit consumed when the generation fails",
    area: "Credits & billing",
    severity: "S0",
    steps: "1. Note the credit balance.\n2. Upload a large or unusual image.\n3. Trigger a processing failure (network throttle or unsupported content).\n4. Check the balance.",
    expected: "Balance is unchanged, or restored automatically within a few seconds.",
    actual: "Balance drops by one and there is no refund path in the UI.",
    impact: "Charging for a failure is the fastest way to lose a paying user permanently. It also creates support load that a solo team cannot absorb.",
    fix: "Debit on success only, or debit-then-refund with an idempotent job id. Show 'refunded' in the credit history so the user sees it happened.",
    evidence: "before/after balance screenshots",
    example: true,
  },
  {
    id: "ex-3",
    title: "Matched font is wrong with no way to correct it",
    area: "Font matching",
    severity: "S1",
    steps: "1. Upload a poster with a condensed display face.\n2. Select the headline.\n3. Accept the suggested font.",
    expected: "Either the correct family, or a ranked shortlist with a confidence indicator and a manual override.",
    actual: "One unlabelled guess is applied; the only way to try another is to run the whole job again.",
    impact: "The user cannot tell whether the match is good until after paying, and correcting costs another credit. This is the core retention leak.",
    fix: "Show top-3 candidates rendered on the actual image with a confidence score, plus a searchable font list. Log every override as training data.",
    evidence: "screen recording of the attempt",
    example: true,
  },
];

const DEFAULT_STATE: State = {
  probes: {},
  findings: EXAMPLE_FINDINGS,
  ledger: [
    { image: "Product photo", test: "", outcome: "" },
    { image: "Product photo", test: "", outcome: "" },
    { image: "Signage", test: "", outcome: "" },
    { image: "Menu / print", test: "", outcome: "" },
    { image: "Old / damaged scan", test: "", outcome: "" },
    { image: "Non-Latin text", test: "", outcome: "" },
    { image: "Mobile upload", test: "", outcome: "" },
  ],
};

function load(): State {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return DEFAULT_STATE;
    const parsed = JSON.parse(raw) as Partial<State>;
    return {
      probes: parsed.probes ?? {},
      findings: parsed.findings ?? DEFAULT_STATE.findings,
      ledger: parsed.ledger ?? DEFAULT_STATE.ledger,
    };
  } catch {
    return DEFAULT_STATE;
  }
}

/* ------------------------------------------------------------------ */

type Ctx = {
  probes: Record<string, ProbeRecord>;
  setProbe: (id: string, patch: Partial<ProbeRecord>) => void;
  findings: Finding[];
  addFinding: (f: Omit<Finding, "id">) => void;
  updateFinding: (id: string, patch: Partial<Finding>) => void;
  removeFinding: (id: string) => void;
  clearExamples: () => void;
  ledger: LedgerRow[];
  setLedger: (i: number, patch: Partial<LedgerRow>) => void;
  completeness: number;
  answered: number;
  realFindings: number;
  toast: string;
  notify: (msg: string) => void;
  reset: () => void;
};

const AuditContext = createContext<Ctx | null>(null);

export function AuditProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<State>(load);
  const [toast, setToast] = useState("");

  useEffect(() => {
    try {
      localStorage.setItem(KEY, JSON.stringify(state));
    } catch {
      /* quota or private mode — the app still works, it just will not persist */
    }
  }, [state]);

  const notify = useCallback((msg: string) => {
    setToast(msg);
    window.setTimeout(() => setToast(""), 2600);
  }, []);

  const setProbe = useCallback((id: string, patch: Partial<ProbeRecord>) => {
    setState((s) => {
      const prev: ProbeRecord = s.probes[id] ?? { status: "untested", note: "" };
      return { ...s, probes: { ...s.probes, [id]: { ...prev, ...patch } } };
    });
  }, []);

  const addFinding = useCallback((f: Omit<Finding, "id">) => {
    setState((s) => ({
      ...s,
      findings: [{ ...f, id: `f-${Date.now()}` }, ...s.findings],
    }));
  }, []);

  const updateFinding = useCallback((id: string, patch: Partial<Finding>) => {
    setState((s) => ({
      ...s,
      findings: s.findings.map((f) => (f.id === id ? { ...f, ...patch } : f)),
    }));
  }, []);

  const removeFinding = useCallback((id: string) => {
    setState((s) => ({ ...s, findings: s.findings.filter((f) => f.id !== id) }));
  }, []);

  const clearExamples = useCallback(() => {
    setState((s) => ({ ...s, findings: s.findings.filter((f) => !f.example) }));
  }, []);

  const setLedger = useCallback((i: number, patch: Partial<LedgerRow>) => {
    setState((s) => ({
      ...s,
      ledger: s.ledger.map((row, idx) => (idx === i ? { ...row, ...patch } : row)),
    }));
  }, []);

  const reset = useCallback(() => {
    setState(DEFAULT_STATE);
    notify("Workbench reset");
  }, [notify]);

  const answered = useMemo(
    () => PROBES.filter((p) => (state.probes[p.id]?.status ?? "untested") !== "untested").length,
    [state.probes],
  );

  const realFindings = useMemo(() => state.findings.filter((f) => !f.example).length, [state.findings]);

  const completeness = useMemo(() => {
    const probePart = answered / PROBES.length;
    const findingPart = Math.min(realFindings, 5) / 5;
    return Math.round((probePart * 0.6 + findingPart * 0.4) * 100);
  }, [answered, realFindings]);

  const value: Ctx = {
    probes: state.probes,
    setProbe,
    findings: state.findings,
    addFinding,
    updateFinding,
    removeFinding,
    clearExamples,
    ledger: state.ledger,
    setLedger,
    completeness,
    answered,
    realFindings,
    toast,
    notify,
    reset,
  };

  return <AuditContext.Provider value={value}>{children}</AuditContext.Provider>;
}

export function useAudit(): Ctx {
  const ctx = useContext(AuditContext);
  if (!ctx) throw new Error("useAudit must be used inside AuditProvider");
  return ctx;
}
