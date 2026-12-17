import { chromium } from "playwright-core";
import { existsSync, statSync } from "node:fs";

const file = "e2e/dl/typeinpic-edit-gym.png";
if (!existsSync(file)) {
  console.error("missing fixture", file);
  process.exit(1);
}

const browser = await chromium.launch({
  executablePath: "C:/Program Files/Google/Chrome/Application/chrome.exe",
  headless: true,
});
try {
  const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
  const errs = [];
  page.on("pageerror", (e) => errs.push(e.message));
  page.on("console", (m) => m.type() === "error" && errs.push(m.text()));
  await page.goto("http://localhost:5173/", { waitUntil: "load", timeout: 60000 });
  await page.waitForTimeout(3000);
  await page.evaluate(() => localStorage.clear());
  await page.reload({ waitUntil: "load" });
  await page.waitForTimeout(3000);

  const out = {};
  // let the workbench settle (font load + first sample)
  await page.locator("#workbench .wb").scrollIntoViewIfNeeded();
  await page.waitForTimeout(3500);

  out.beforeUpload = await page.evaluate(() => ({
    activeSample: document.querySelector(".sample-btn.is-on")?.getAttribute("title"),
    shell: !!document.querySelector(".canvas-shell"),
    panel: document.querySelector("#workbench .wb__panel .field__label span")?.textContent,
  }));

  // upload the previously exported gym edit (1200x900)
  await page.locator('input[type="file"]').setInputFiles(file);
  await page.waitForTimeout(1200);

  out.afterUpload = await page.evaluate(() => {
    const cv = document.querySelector(".canvas-shell canvas");
    return {
      shell: !!document.querySelector(".canvas-shell"),
      hasSplit: !!document.querySelector(".wb__split"),
      activeSample: document.querySelector(".sample-btn.is-on")?.getAttribute("title") ?? null,
      panel: document.querySelector("#workbench .wb__panel .field__label span")?.textContent,
      hint: document.querySelector(".canvas-shell > div > div")?.textContent?.trim(),
      canvas: cv ? { w: cv.width, h: cv.height, cw: Math.round(cv.getBoundingClientRect().width), ch: Math.round(cv.getBoundingClientRect().height) } : null,
      origInput: document.querySelector("#wb-orig")?.value ?? null,
      newInput: document.querySelector("#wb-new")?.value ?? null,
    };
  });

  // the stage should still be on screen after the panel switches to its short waiting state
  out.shellBoxBeforeScroll = await page.evaluate(() => {
    const r = document.querySelector(".canvas-shell").getBoundingClientRect();
    return { top: Math.round(r.top), bottom: Math.round(r.bottom), vh: window.innerHeight };
  });
  await page.locator(".canvas-shell").scrollIntoViewIfNeeded();
  await page.waitForTimeout(400);

  // drag over the headline "NO SHORTCUTS" in the uploaded 1200x900 image
  const sb = await page.locator(".canvas-shell").boundingBox();
  out.shellBox = sb && { x: Math.round(sb.x), y: Math.round(sb.y), w: Math.round(sb.width), h: Math.round(sb.height), vh: await page.evaluate(() => window.innerHeight) };
  await page.mouse.move(sb.x + sb.width * 0.06, sb.y + sb.height * 0.385);
  await page.mouse.down();
  await page.mouse.move(sb.x + sb.width * 0.72, sb.y + sb.height * 0.56, { steps: 10 });
  await page.mouse.up();
  await page.waitForTimeout(2600);

  out.afterDrag = await page.evaluate(() => ({
    hasSplit: !!document.querySelector(".wb__split"),
    rankRows: [...document.querySelectorAll(".rankrow")].map((r) => `${r.querySelector(".rankrow__name")?.textContent} ${r.querySelector(".rankrow__score")?.textContent}`).slice(0, 3),
    chips: [...document.querySelectorAll("#workbench .wb__stage > div:last-child .chip")].map((c) => c.textContent),
    panel: document.querySelector("#workbench .wb__panel .field__label span")?.textContent,
    readout: [...document.querySelectorAll("#workbench .readout div")].map((d) => `${d.querySelector("span")?.textContent}=${d.querySelector("b")?.textContent}`),
  }));

  await page.screenshot({ path: "shots/03f-workbench-upload.png" });

  // type what it says + what to replace with, then check split renders an edit
  if (await page.locator("#wb-orig").count()) {
    await page.locator("#wb-orig").fill("NO SHORTCUTS");
    await page.locator("#wb-new").fill("NO EXCUSES");
    await page.waitForTimeout(1500);
    out.withText = await page.evaluate(() => ({
      rankRows: [...document.querySelectorAll(".rankrow")].map((r) => `${r.querySelector(".rankrow__name")?.textContent} ${r.querySelector(".rankrow__score")?.textContent}`).slice(0, 3),
      exportDisabled: [...document.querySelectorAll("#workbench button")].find((b) => b.textContent?.includes("Download edited image"))?.disabled,
    }));

    // export from the uploaded flow
    const dl = page.waitForEvent("download", { timeout: 15000 }).catch(() => null);
    await page.getByRole("button", { name: /download edited image/i }).click();
    const d = await dl;
    if (d) {
      const p = `e2e/dl/${d.suggestedFilename()}`;
      await d.saveAs(p);
      out.export = { filename: d.suggestedFilename(), bytes: statSync(p).size };
    }
  } else {
    out.withText = "no #wb-orig — analysis did not run after drag";
  }

  out.errs = errs;
  console.log(JSON.stringify(out, null, 1));
} finally {
  await browser.close();
}
