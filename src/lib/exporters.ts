import { PROBES, SEVERITY_META } from "../data/content";
import type { Finding, LedgerRow, ProbeRecord } from "./store";

function download(name: string, text: string, type = "text/markdown") {
  const blob = new Blob([text], { type });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = name;
  a.click();
  URL.revokeObjectURL(url);
}

export function exportMarkdown(
  findings: Finding[],
  probes: Record<string, ProbeRecord>,
  ledger: LedgerRow[],
) {
  const real = findings.filter((f) => !f.example);
  const lines: string[] = [
    "# TypeInPic — audit findings",
    "",
    `Exported ${new Date().toLocaleString()}`,
    "",
    `- Findings logged: **${real.length}**`,
    `- Probes answered: **${PROBES.filter((p) => (probes[p.id]?.status ?? "untested") !== "untested").length}/${PROBES.length}**`,
    "",
    "---",
    "",
    "## Findings",
    "",
  ];

  if (!real.length) lines.push("_No findings logged yet._", "");

  real
    .slice()
    .sort((a, b) => a.severity.localeCompare(b.severity))
    .forEach((f, i) => {
      lines.push(
        `### ${i + 1}. ${f.title || "(untitled)"}`,
        "",
        `- **Severity:** ${f.severity} — ${SEVERITY_META[f.severity].label}`,
        `- **Area:** ${f.area}`,
        "",
        "**Steps to reproduce**",
        "",
        f.steps || "_not recorded_",
        "",
        `**Expected:** ${f.expected || "_not recorded_"}`,
        "",
        `**Actual:** ${f.actual || "_not recorded_"}`,
        "",
        `**Impact:** ${f.impact || "_not recorded_"}`,
        "",
        `**Suggested fix:** ${f.fix || "_not recorded_"}`,
        "",
        `**Evidence:** ${f.evidence || "_not recorded_"}`,
        "",
        "---",
        "",
      );
    });

  lines.push("## Probe matrix", "");
  PROBES.forEach((p) => {
    const r = probes[p.id];
    if (!r || r.status === "untested") return;
    lines.push(`- \`${p.id}\` **${r.status.toUpperCase()}** — ${p.q}${r.note ? `  \n  ↳ ${r.note}` : ""}`);
  });

  const used = ledger.filter((l) => l.test.trim() || l.outcome.trim());
  if (used.length) {
    lines.push("", "## Credit ledger", "", "| # | Image | Test | Outcome |", "| --- | --- | --- | --- |");
    used.forEach((l, i) => lines.push(`| ${i + 1} | ${l.image} | ${l.test} | ${l.outcome} |`));
  }

  download("typeinpic-audit.md", lines.join("\n"));
}

export function exportCsv(findings: Finding[]) {
  const esc = (v: string) => `"${(v || "").replace(/"/g, '""').replace(/\n/g, " ")}"`;
  const rows = [
    ["id", "title", "area", "severity", "steps", "expected", "actual", "impact", "fix", "evidence"],
    ...findings
      .filter((f) => !f.example)
      .map((f) => [f.id, f.title, f.area, f.severity, f.steps, f.expected, f.actual, f.impact, f.fix, f.evidence]),
  ];
  download("typeinpic-findings.csv", rows.map((r) => r.map(esc).join(",")).join("\n"), "text/csv");
}
