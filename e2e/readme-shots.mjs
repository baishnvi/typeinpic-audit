/**
 * readme-shots.mjs - captures the screenshots embedded in README.md.
 *
 *   npm run dev        (in one terminal, port 5173)
 *   npm run shots      (writes PNGs into shots/readme/)
 *
 * Viewport screenshots are taken with the section scrolled just below the
 * sticky nav, after giving the reveal animations time to finish.
 */
import { chromium } from "playwright-core";
import { mkdirSync, readdirSync } from "node:fs";

const CHROME = "C:/Program Files/Google/Chrome/Application/chrome.exe";
const BASE = process.env.TIP_URL || "http://localhost:5173/";
const OUT = "shots/readme";
mkdirSync(OUT, { recursive: true });

const browser = await chromium.launch({ executablePath: CHROME, headless: true });
try {
  const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 }, deviceScaleFactor: 1 });
  const page = await ctx.newPage();
  const errors = [];
  page.on("pageerror", (e) => errors.push(e.message));
  page.on("console", (m) => m.type() === "error" && errors.push(m.text()));

  await page.goto(BASE, { waitUntil: "load", timeout: 60000 });
  await page.waitForSelector(".hero .enter", { timeout: 20000 });
  await page.waitForTimeout(3500);
  // Screenshots must not race the page's smooth scrolling or reveal fades.
  await page.addStyleTag({ content: "html { scroll-behavior: auto !important; }" });

  const navH = await page.evaluate(() => {
    const n = document.querySelector(".nav");
    return n ? Math.round(n.getBoundingClientRect().height) : 68;
  });

  const scrollTo = async (selector, extra = 0) => {
    await page.evaluate(
      ({ selector, navH, extra }) => {
        const el = document.querySelector(selector);
        if (!el) return;
        const y = el.getBoundingClientRect().top + window.scrollY - navH - extra;
        window.scrollTo(0, Math.max(0, y));
      },
      { selector, navH, extra },
    );
    await page.waitForTimeout(1700);
  };

  // 01 - hero
  await page.screenshot({ path: `${OUT}/01-hero.png` });

  // 02 - method (top: setup + environment), then the credit ledger
  await scrollTo("#method", 0);
  await page.screenshot({ path: `${OUT}/02-method.png` });
  await scrollTo("#method .tbl-wrap", 210);
  await page.screenshot({ path: `${OUT}/02b-credit-ledger.png` });

  // 03 - audit top (heading + summary cards + toolbar)
  await scrollTo("#audit", 0);
  await page.screenshot({ path: `${OUT}/03-audit.png` });

  // 03b - probe matrix
  await page.evaluate(() => {
    const el = document.querySelector("#audit .probe-group");
    if (el) window.scrollTo(0, el.getBoundingClientRect().top + window.scrollY - 90);
  });
  await page.waitForTimeout(1700);
  await page.screenshot({ path: `${OUT}/03b-probes.png` });

  // 04 - market: positioning map + three conclusions (scroll the cards into view)
  await page.evaluate(() => {
    const el = document.querySelector("#market .grid");
    if (el) window.scrollTo(0, el.getBoundingClientRect().top + window.scrollY - 92);
  });
  await page.waitForTimeout(1700);
  await page.screenshot({ path: `${OUT}/04-market.png` });

  // 04b - competitor cards
  await page.evaluate(() => {
    const el = document.querySelector("#market .comp");
    if (el) window.scrollTo(0, el.getBoundingClientRect().top + window.scrollY - 100);
  });
  await page.waitForTimeout(1700);
  await page.screenshot({ path: `${OUT}/04b-competitors.png` });

  // 05 - opinion
  await scrollTo("#opinion", 0);
  await page.screenshot({ path: `${OUT}/05-opinion.png` });

  // 06 - workbench intro (heading + approach), wait for fonts so the tool renders
  await scrollTo("#workbench", 0);
  await page.waitForTimeout(1800);
  await page.screenshot({ path: `${OUT}/06-workbench-intro.png` });

  // 06b-06d - the tool itself, as element shots. The tool is taller than the
  // viewport, so the fixed nav + progress bar are hidden while capturing or
  // they get stitched into the middle of the image.
  const hideChrome = () =>
    page.evaluate(() => {
      document.querySelectorAll(".nav, .progressbar").forEach((el) => {
        el.style.visibility = "hidden";
      });
    });
  const showChrome = () =>
    page.evaluate(() => {
      document.querySelectorAll(".nav, .progressbar").forEach((el) => {
        el.style.visibility = "";
      });
    });

  await page.waitForTimeout(2500);
  await hideChrome();

  // 06b - coffee sample (serif, dark on light)
  await page.locator("#workbench .wb").screenshot({ path: `${OUT}/06b-workbench-tool.png` });

  // 06c - gym sample (light on dark, condensed sans)
  await page.locator(".samples button.sample-btn").nth(1).click();
  await page.waitForTimeout(1200);
  await page.locator("#workbench .wb").screenshot({ path: `${OUT}/06c-workbench-gym.png` });

  // 06d - trial click + edited replacement
  await page.locator(".rankrow").nth(1).click();
  await page.waitForTimeout(400);
  await page.locator("#wb-new").fill("NO SHORTCUTS");
  await page.waitForTimeout(900);
  await page.locator("#workbench .wb").screenshot({ path: `${OUT}/06d-workbench-edited.png` });

  await showChrome();

  // 07 - plan
  await scrollTo("#plan", 0);
  await page.screenshot({ path: `${OUT}/07-plan.png` });

  // 08 - decisions
  await scrollTo("#decisions", 0);
  await page.screenshot({ path: `${OUT}/08-decisions.png` });

  // 09 - summary / footer
  await scrollTo("#summary", 0);
  await page.screenshot({ path: `${OUT}/09-summary.png` });

  await ctx.close();

  /* ---------------- mobile 390 x 844 ---------------- */
  const mctx = await browser.newContext({
    viewport: { width: 390, height: 844 },
    deviceScaleFactor: 2,
    isMobile: true,
    hasTouch: true,
  });
  const m = await mctx.newPage();
  m.on("pageerror", (e) => errors.push(e.message));
  await m.goto(BASE, { waitUntil: "load", timeout: 60000 });
  await m.waitForSelector(".hero .enter", { timeout: 20000 });
  await m.waitForTimeout(3200);
  await m.addStyleTag({ content: "html { scroll-behavior: auto !important; }" });

  const mScrollTo = async (selector, offset = 62) => {
    await m.evaluate(
      ({ selector, offset }) => {
        const el = document.querySelector(selector);
        if (el) window.scrollTo(0, el.getBoundingClientRect().top + window.scrollY - offset);
      },
      { selector, offset },
    );
    await m.waitForTimeout(1700);
  };

  await m.screenshot({ path: `${OUT}/10-mobile-hero.png` });
  await mScrollTo("#audit");
  await m.screenshot({ path: `${OUT}/11-mobile-audit.png` });
  await mScrollTo("#workbench .wb", 110);
  await m.waitForTimeout(1800);
  await m.screenshot({ path: `${OUT}/12-mobile-workbench.png` });
  await mScrollTo("#market");
  await m.screenshot({ path: `${OUT}/13-mobile-market.png` });
  await mScrollTo("#decisions");
  await m.screenshot({ path: `${OUT}/14-mobile-decisions.png` });

  const mOverflow = await m.evaluate(() => ({ sw: document.documentElement.scrollWidth, iw: window.innerWidth }));
  await mctx.close();

  const files = readdirSync(OUT).filter((f) => f.endsWith(".png")).sort();
  console.log(JSON.stringify({ out: OUT, count: files.length, files, errors, mOverflow }, null, 1));
} finally {
  await browser.close();
}
