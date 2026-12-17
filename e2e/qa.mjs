import { chromium } from "playwright-core";
import { mkdirSync, statSync, readFileSync, existsSync, rmSync } from "node:fs";

const CHROME = "C:/Program Files/Google/Chrome/Application/chrome.exe";
mkdirSync("shots", { recursive: true });
mkdirSync("e2e/dl", { recursive: true });

const browser = await chromium.launch({ executablePath: CHROME, headless: true });
const errors = [];
const out = {};

async function open(viewport) {
  const ctx = await browser.newContext({ viewport, deviceScaleFactor: 1, acceptDownloads: true });
  const page = await ctx.newPage();
  page.on("console", (m) => {
    if (m.type() === "error") errors.push(`console: ${m.text()}`);
  });
  page.on("pageerror", (e) => errors.push(`pageerror: ${e.message}`));
  await page.goto("http://localhost:5173/", { waitUntil: "load", timeout: 60000 });
  await page.waitForSelector(".hero .enter", { timeout: 20000 });
  await page.waitForTimeout(3200);
  return { ctx, page };
}

try {
  /* ================= DESKTOP ================= */
  const { page } = await open({ width: 1440, height: 900 });
  await page.screenshot({ path: "shots/01-hero.png" });

  /* ---- workbench ---- */
  await page.locator("#workbench").scrollIntoViewIfNeeded();
  await page.waitForTimeout(1600);
  await page.locator(".wb").screenshot({ path: "shots/03-workbench-el.png" });

  // switch to gym sample
  await page.locator(".samples button.sample-btn").nth(1).click();
  await page.waitForTimeout(700);
  out.gym = await page.evaluate(() => ({
    top: [...document.querySelectorAll(".rankrow")].slice(0, 3).map((r) => ({
      name: r.querySelector(".rankrow__name")?.textContent,
      score: r.querySelector(".rankrow__score")?.textContent,
      meta: r.querySelector(".rankrow__meta")?.textContent,
    })),
    fontChips: [...document.querySelectorAll("#workbench .chip")].map((c) => c.textContent),
    orig: document.querySelector("#wb-orig")?.value,
    repl: document.querySelector("#wb-new")?.value,
    active: document.querySelector(".rankrow.is-on .rankrow__name")?.textContent,
  }));
  await page.locator(".wb").screenshot({ path: "shots/03c-workbench-gym.png" });

  // trial: pick second candidate
  await page.locator(".rankrow").nth(1).click();
  await page.waitForTimeout(500);
  out.afterTrial = await page.evaluate(() => ({
    active: document.querySelector(".rankrow.is-on .rankrow__name")?.textContent,
    trialChip: [...document.querySelectorAll("#workbench .chip")].map((c) => c.textContent).find((t) => t?.includes("trials")),
    acceptLabel: [...document.querySelectorAll("#workbench button")].map((b) => b.textContent).find((t) => t?.includes("Accept")),
  }));

  // accept
  await page.getByRole("button", { name: /accept this match/i }).click();
  await page.waitForTimeout(250);
  out.afterAccept = await page.evaluate(() => ({
    acceptLabel: [...document.querySelectorAll("#workbench button")].map((b) => b.textContent).find((t) => t?.includes("Match accepted") || t?.includes("Accept")),
    note: document.querySelector("#workbench .btn--primary")?.parentElement?.querySelector(".tiny")?.textContent,
  }));

  // change replacement text
  await page.locator("#wb-new").fill("NO SHORTCUTS");
  await page.waitForTimeout(500);
  await page.locator(".wb").screenshot({ path: "shots/03d-workbench-gym-edited.png" });

  // export PNG
  const dlPromise = page.waitForEvent("download", { timeout: 15000 });
  await page.getByRole("button", { name: /download edited image/i }).click();
  const dl = await dlPromise;
  const dlPath = `e2e/dl/${dl.suggestedFilename()}`;
  if (existsSync(dlPath)) rmSync(dlPath);
  await dl.saveAs(dlPath);
  const buf = readFileSync(dlPath);
  out.export = {
    filename: dl.suggestedFilename(),
    bytes: statSync(dlPath).size,
    pngSignature: buf.subarray(0, 8).toString("hex"),
    width: buf.readUInt32BE(16),
    height: buf.readUInt32BE(20),
  };

  // new selection -> drag -> re-analyse
  await page.getByRole("button", { name: /new selection/i }).click();
  await page.waitForTimeout(400);
  const shell = page.locator(".canvas-shell");
  const sb = await shell.boundingBox();
  out.reselectBefore = await page.evaluate(() => ({
    hasShell: !!document.querySelector(".canvas-shell"),
    rankRows: document.querySelectorAll(".rankrow").length,
    stageChip: document.querySelector("#workbench .wb__panel .field__label span")?.textContent,
  }));
  await page.screenshot({ path: "shots/03e-workbench-reselect.png" });
  if (sb) {
    await page.mouse.move(sb.x + sb.width * 0.08, sb.y + sb.height * 0.42);
    await page.mouse.down();
    await page.mouse.move(sb.x + sb.width * 0.68, sb.y + sb.height * 0.57, { steps: 8 });
    await page.mouse.up();
    await page.waitForTimeout(2600);
  }
  out.reselectAfter = await page.evaluate(() => ({
    hasSplit: !!document.querySelector(".wb__split"),
    rankRows: document.querySelectorAll(".rankrow").length,
    panelStep: document.querySelector("#workbench .wb__panel .field__label span")?.textContent,
    top: document.querySelector(".rankrow__name")?.textContent,
    conf: [...document.querySelectorAll("#workbench .chip")].map((c) => c.textContent).find((t) => t?.includes("match")),
    inkBg: [...document.querySelectorAll("#workbench .wb__stage .chip")].map((c) => c.textContent),
    readout: [...document.querySelectorAll("#workbench .readout div")].map((d) => d.textContent),
  }));
  await page.locator(".wb").screenshot({ path: "shots/03f-workbench-redrag.png" });

  // switch to cert sample (different split default), then check screenshot
  await page.locator(".samples button.sample-btn").nth(3).click();
  await page.waitForTimeout(700);

  /* ---- audit: log finding + mark probe, then persist across reload ---- */
  await page.locator("#audit").scrollIntoViewIfNeeded();
  await page.waitForTimeout(800);
  await page.screenshot({ path: "shots/02-audit.png" });

  const firstProbe = page.locator(".probe").first();
  await firstProbe.getByRole("button", { name: "F", exact: true }).click();
  await firstProbe.locator("input").fill("QA note: persisted after reload");
  await page.waitForTimeout(250);

  await page.getByRole("button", { name: "Log a finding", exact: true }).click();
  await page.locator("#f-title").fill("QA: export caps width at 1024px for 4000px uploads");
  await page.locator("#f-area").selectOption("Preview vs export");
  await page.locator("#f-sev").selectOption("S1");
  await page.locator("#f-steps").fill("1. Upload a 4000px photo\n2. Replace text\n3. Export");
  await page.getByRole("button", { name: "Add to report", exact: true }).click();
  await page.waitForTimeout(400);
  out.findingsBeforeReload = await page.locator("#audit article.card").count();
  out.completenessBefore = await page.locator(".nav__meter b").textContent();

  // export markdown / csv
  const dlMd = page.waitForEvent("download", { timeout: 10000 }).catch(() => null);
  const mdBtn = page.getByRole("button", { name: "Markdown", exact: true }).first();
  await mdBtn.click();
  const d = await dlMd;
  if (d) {
    const p = `e2e/dl/${d.suggestedFilename()}`;
    await d.saveAs(p);
    out.mdExport = { filename: d.suggestedFilename(), bytes: statSync(p).size, head: readFileSync(p, "utf8").slice(0, 150) };
  }

  await page.reload({ waitUntil: "load" });
  await page.waitForSelector(".hero .enter", { timeout: 20000 });
  await page.waitForTimeout(2600);
  out.persisted = await page.evaluate(() => {
    const p = document.querySelector(".probe");
    return {
      firstProbeText: p?.textContent?.replace(/\s+/g, " ").slice(0, 120),
      findings: document.querySelectorAll("#audit article.card").length,
      completeness: document.querySelector(".nav__meter b")?.textContent,
      ls: Object.keys(localStorage),
    };
  });

  /* ---- print PDF ---- */
  await page.pdf({ path: "shots/typeinpic-audit-print.pdf", format: "A4", printBackground: true });
  out.pdfBytes = statSync("shots/typeinpic-audit-print.pdf").size;

  /* ---- plan card closeup ---- */
  await page.locator("#plan").scrollIntoViewIfNeeded();
  await page.waitForTimeout(900);
  await page.screenshot({ path: "shots/07-plan.png" });
  await page.locator("#plan .card").nth(1).screenshot({ path: "shots/07b-plan-support.png" });

  out.overflowDesktop = await page.evaluate(() => ({
    sw: document.documentElement.scrollWidth,
    iw: window.innerWidth,
  }));

  await page.context().close();

  /* ================= MOBILE ================= */
  const m = await open({ width: 390, height: 844 });
  await m.page.screenshot({ path: "shots/09-mobile-hero.png" });
  out.overflowMobile = await m.page.evaluate(() => ({
    sw: document.documentElement.scrollWidth,
    iw: window.innerWidth,
  }));

  await m.page.locator("#audit").scrollIntoViewIfNeeded();
  await m.page.waitForTimeout(1200);
  out.mobileNav = await m.page.evaluate(() => {
    const links = document.querySelector(".nav__links");
    const active = document.querySelector(".nav__link.is-active");
    if (!links || !active) return null;
    const r = active.getBoundingClientRect();
    const b = links.getBoundingClientRect();
    return {
      active: active.textContent,
      activeLeft: Math.round(r.left),
      activeRight: Math.round(r.right),
      boxLeft: Math.round(b.left),
      boxRight: Math.round(b.right),
      inView: r.left >= b.left - 1 && r.right <= b.right + 1,
      scrollLeft: Math.round(links.scrollLeft),
    };
  });
  await m.page.screenshot({ path: "shots/11-mobile-audit.png" });

  // mobile probe header screenshot
  await m.page.locator(".split-line").first().scrollIntoViewIfNeeded();
  await m.page.waitForTimeout(600);
  await m.page.screenshot({ path: "shots/12-mobile-probe-head.png" });

  await m.page.locator("#workbench").scrollIntoViewIfNeeded();
  await m.page.waitForTimeout(1600);
  await m.page.screenshot({ path: "shots/10-mobile-workbench.png" });

  // market + opinion mobile
  await m.page.locator("#market").scrollIntoViewIfNeeded();
  await m.page.waitForTimeout(900);
  await m.page.screenshot({ path: "shots/13-mobile-market.png" });
  const ov2 = await m.page.evaluate(() => ({ sw: document.documentElement.scrollWidth, iw: window.innerWidth }));
  out.overflowMobileAfter = ov2;

  await m.ctx.close();

  out.errors = errors.slice(0, 20);
  console.log(JSON.stringify(out, null, 1));
} catch (e) {
  console.error("FAILED:", e?.message || e);
  console.log(JSON.stringify({ errors }, null, 1));
  process.exitCode = 1;
} finally {
  await browser.close();
}
