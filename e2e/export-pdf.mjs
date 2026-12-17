/**
 * export-pdf.mjs — exports the whole submission as a print-ready PDF.
 *
 *   npm run dev        (in one terminal, port 5173)
 *   npm run pdf        -> writes TypeInPic-Audit-Assessment.pdf in the project root
 *
 * The PDF reflects the CURRENT state of the app: anything you filled in on the
 * page (probes, findings, credit ledger) lives in that browser's localStorage,
 * so run this from the same browser profile / after filling the page, and from
 * the same origin (http://localhost:5173) you used while filling it.
 */
import { chromium } from "playwright-core";
import { statSync, readFileSync } from "node:fs";

const CHROME = "C:/Program Files/Google/Chrome/Application/chrome.exe";
const BASE = process.env.TIP_URL || "http://localhost:5173/";
const OUT = process.argv[2] || "TypeInPic-Audit-Assessment.pdf";

const browser = await chromium.launch({ executablePath: CHROME, headless: true });
try {
  const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 } });
  const page = await ctx.newPage();
  // Reduced motion makes the print deterministic: CountUp renders its final
  // value immediately and no entrance animation is mid-flight when printing.
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto(BASE, { waitUntil: "load", timeout: 60000 });
  await page.waitForSelector(".hero .enter", { timeout: 20000 });
  // give Google Fonts + the 16 candidate faces time to load so the print
  // version uses the real typefaces
  await page.waitForTimeout(6000);
  await page.evaluate(async () => {
    try {
      await document.fonts.ready;
    } catch {}
  });
  // make sure every reveal has fired before printing
  await page.evaluate(async () => {
    const h = document.documentElement.scrollHeight;
    for (let y = 0; y <= h; y += 600) {
      window.scrollTo(0, y);
      await new Promise((r) => setTimeout(r, 60));
    }
    window.scrollTo(0, 0);
  });
  await page.waitForTimeout(1200);

  await page.pdf({
    path: OUT,
    format: "A4",
    printBackground: true,
    margin: { top: "10mm", bottom: "12mm", left: "8mm", right: "8mm" },
  });

  const buf = readFileSync(OUT);
  const pages = (buf.toString("latin1").match(/\/Type\s*\/Page[^s]/g) || []).length;
  console.log(JSON.stringify({ file: OUT, bytes: statSync(OUT).size, pages }, null, 1));
} finally {
  await browser.close();
}
