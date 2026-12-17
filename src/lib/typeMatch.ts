/**
 * typeMatch.ts — a client-side "type match" engine.
 *
 * Pipeline:
 *   1. analyse a user-selected region  -> ink mask, cap/x-height, stroke width,
 *      serif tendency, ink colour, background colour, text bands
 *   2. score a font shortlist against those measurements
 *   3. when the user supplies the original string, also run a normalised
 *      bitmap correlation between the real pixels and each candidate's
 *      rendering (this is what makes the ranking feel "right")
 *   4. composite the replacement text back onto the image
 *
 * Everything runs in the browser. No server, no upload, no credits.
 */

export type Rect = { x: number; y: number; w: number; h: number };

export type FontCandidate = {
  id: string;
  label: string;
  family: string;
  weight: number;
  serif: boolean;
  width: "condensed" | "normal" | "wide";
};

export type Band = { y0: number; y1: number; x0: number; x1: number; ink: number };

export type RegionAnalysis = {
  /** ink bounding box, in image pixels */
  bbox: Rect;
  /** the tallest single text line inside the selection */
  band: Band;
  capHeight: number;
  xHeight: number;
  strokeWidth: number;
  /** foot-zone run ratio (bounded); > ~1.3 suggests slab/serif feet */
  serifRatio: number;
  /** debiased serif verdict: the band shows feet that flare and then fall back */
  serif: boolean;
  inkCoverage: number;
  color: string;
  bgColor: string;
  contrast: number;
  /** normalised 48x48 soft mask of the tallest band, for correlation */
  signature: Float32Array;
  lines: number;
  isLightOnDark: boolean;
};

export type RankedFont = {
  font: FontCandidate;
  score: number;
  correlation: number | null;
  reasons: string[];
};

/* ------------------------------------------------------------------ */
/* font shortlist                                                      */
/* ------------------------------------------------------------------ */

export const FONTS: FontCandidate[] = [
  { id: "playfair", label: "Playfair Display", family: "Playfair Display", weight: 700, serif: true, width: "normal" },
  { id: "lora", label: "Lora", family: "Lora", weight: 500, serif: true, width: "normal" },
  { id: "libre", label: "Libre Baskerville", family: "Libre Baskerville", weight: 400, serif: true, width: "wide" },
  { id: "merriweather", label: "Merriweather", family: "Merriweather", weight: 700, serif: true, width: "normal" },
  { id: "cormorant", label: "Cormorant Garamond", family: "Cormorant Garamond", weight: 600, serif: true, width: "condensed" },
  { id: "dmserif", label: "DM Serif Display", family: "DM Serif Display", weight: 400, serif: true, width: "wide" },
  { id: "robotoslab", label: "Roboto Slab", family: "Roboto Slab", weight: 700, serif: true, width: "normal" },
  { id: "inter", label: "Inter", family: "Inter", weight: 500, serif: false, width: "normal" },
  { id: "poppins", label: "Poppins", family: "Poppins", weight: 600, serif: false, width: "normal" },
  { id: "montserrat", label: "Montserrat", family: "Montserrat", weight: 700, serif: false, width: "normal" },
  { id: "spacegrotesk", label: "Space Grotesk", family: "Space Grotesk", weight: 600, serif: false, width: "normal" },
  { id: "oswald", label: "Oswald", family: "Oswald", weight: 600, serif: false, width: "condensed" },
  { id: "barlow", label: "Barlow Condensed", family: "Barlow Condensed", weight: 600, serif: false, width: "condensed" },
  { id: "archivo", label: "Archivo Black", family: "Archivo Black", weight: 400, serif: false, width: "wide" },
  { id: "anton", label: "Anton", family: "Anton", weight: 400, serif: false, width: "condensed" },
  { id: "bebas", label: "Bebas Neue", family: "Bebas Neue", weight: 400, serif: false, width: "condensed" },
];

export function fontStack(f: FontCandidate): string {
  return `${f.weight} 100px "${f.family}", Georgia, sans-serif`;
}

/** Wait (bounded) for the webfonts we care about. */
export async function ensureFonts(timeoutMs = 4500): Promise<void> {
  const jobs = FONTS.map((f) => {
    try {
      return document.fonts.load(`${f.weight} 100px "${f.family}"`);
    } catch {
      return Promise.resolve([]);
    }
  });
  await Promise.race([
    Promise.allSettled(jobs),
    new Promise((r) => setTimeout(r, timeoutMs)),
  ]);
}

/* ------------------------------------------------------------------ */
/* small helpers                                                       */
/* ------------------------------------------------------------------ */

const scratch = (w: number, h: number) => {
  const c = document.createElement("canvas");
  c.width = Math.max(1, Math.round(w));
  c.height = Math.max(1, Math.round(h));
  const ctx = c.getContext("2d", { willReadFrequently: true })!;
  return { c, ctx };
};

const clamp01 = (v: number) => (v < 0 ? 0 : v > 1 ? 1 : v);

function otsu(hist: Float64Array, total: number): number {
  let sum = 0;
  for (let i = 0; i < 256; i++) sum += i * hist[i];
  let sumB = 0;
  let wB = 0;
  let best = 0;
  let bestVar = -1;
  for (let t = 0; t < 256; t++) {
    wB += hist[t];
    if (wB === 0) continue;
    const wF = total - wB;
    if (wF === 0) break;
    sumB += t * hist[t];
    const mB = sumB / wB;
    const mF = (sum - sumB) / wF;
    const between = wB * wF * (mB - mF) * (mB - mF);
    if (between > bestVar) {
      bestVar = between;
      best = t;
    }
  }
  return best;
}

function median(arr: number[]): number {
  if (!arr.length) return 0;
  const a = [...arr].sort((x, y) => x - y);
  return a[Math.floor(a.length / 2)];
}

export function rgbToHex(r: number, g: number, b: number): string {
  const h = (n: number) => Math.round(Math.max(0, Math.min(255, n))).toString(16).padStart(2, "0");
  return `#${h(r)}${h(g)}${h(b)}`;
}

export function hexToRgb(hex: string): [number, number, number] {
  const m = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex.trim());
  if (!m) return [255, 255, 255];
  return [parseInt(m[1], 16), parseInt(m[2], 16), parseInt(m[3], 16)];
}

/** Resample a binary mask into a normalised square, preserving aspect ratio. */
function signatureOf(mask: Uint8Array, w: number, h: number, box: Band, N = 48): Float32Array {
  const out = new Float32Array(N * N);
  const bw = Math.max(1, box.x1 - box.x0);
  const bh = Math.max(1, box.y1 - box.y0);
  const scale = N / Math.max(bw, bh);
  const ow = Math.max(1, Math.round(bw * scale));
  const oh = Math.max(1, Math.round(bh * scale));
  const ox = Math.floor((N - ow) / 2);
  const oy = Math.floor((N - oh) / 2);

  for (let y = 0; y < oh; y++) {
    const sy0 = box.y0 + Math.floor((y * bh) / oh);
    const sy1 = box.y0 + Math.max(sy0 + 1, Math.floor(((y + 1) * bh) / oh));
    for (let x = 0; x < ow; x++) {
      const sx0 = box.x0 + Math.floor((x * bw) / ow);
      const sx1 = box.x0 + Math.max(sx0 + 1, Math.floor(((x + 1) * bw) / ow));
      let hit = 0;
      let n = 0;
      for (let sy = sy0; sy < sy1 && sy < h; sy++) {
        for (let sx = sx0; sx < sx1 && sx < w; sx++) {
          hit += mask[sy * w + sx];
          n++;
        }
      }
      out[(oy + y) * N + (ox + x)] = n ? hit / n : 0;
    }
  }
  return out;
}

/** Jaccard-style similarity of two soft masks. */
function similarity(a: Float32Array, b: Float32Array): number {
  let inter = 0;
  let union = 0;
  for (let i = 0; i < a.length; i++) {
    const x = a[i] > 0.5 ? 1 : a[i];
    const y = b[i] > 0.5 ? 1 : b[i];
    inter += Math.min(x, y);
    union += Math.max(x, y);
  }
  return union === 0 ? 0 : inter / union;
}

/* ------------------------------------------------------------------ */
/* 1. analyse                                                          */
/* ------------------------------------------------------------------ */

export function analyzeRegion(base: HTMLCanvasElement, rect: Rect): RegionAnalysis | null {
  const x = Math.max(0, Math.round(rect.x));
  const y = Math.max(0, Math.round(rect.y));
  const w = Math.min(base.width - x, Math.round(rect.w));
  const h = Math.min(base.height - y, Math.round(rect.h));
  if (w < 8 || h < 8) return null;

  const ctx = base.getContext("2d", { willReadFrequently: true })!;
  const { data } = ctx.getImageData(x, y, w, h);

  const lum = new Float32Array(w * h);
  for (let i = 0, p = 0; i < data.length; i += 4, p++) {
    lum[p] = 0.2126 * data[i] + 0.7152 * data[i + 1] + 0.0722 * data[i + 2];
  }

  // Background = modal luminance on the selection's outer ring. Using the
  // modal colour of the whole region inverts ink and ground on heavy display
  // type, where the glyphs cover more than half of a tight crop (white on
  // black then reads as dark on white). Fall back to the region mode when
  // the ring is too busy to have a clear mode.
  const lumAt = (p: number) => Math.min(255, Math.max(0, Math.round(lum[p])));
  const regionHist = new Float64Array(256);
  for (let p = 0; p < lum.length; p++) regionHist[lumAt(p)]++;
  const ring = Math.max(1, Math.min(3, Math.floor(Math.min(w, h) * 0.05)));
  const ringHist = new Float64Array(256);
  let ringN = 0;
  for (let py = 0; py < h; py++) {
    for (let px = 0; px < w; px++) {
      if (px < ring || py < ring || px >= w - ring || py >= h - ring) {
        ringHist[lumAt(py * w + px)]++;
        ringN++;
      }
    }
  }
  const modeOf = (hist: Float64Array): number => {
    let idx = 0;
    let best = -1;
    for (let i = 0; i < 256; i++) {
      const c = (hist[i - 1] ?? 0) + hist[i] + (hist[i + 1] ?? 0);
      if (c > best) {
        best = c;
        idx = i;
      }
    }
    return idx;
  };
  const ringMode = modeOf(ringHist);
  const ringSupport =
    ringN > 0
      ? (ringHist[Math.max(0, ringMode - 1)] + ringHist[ringMode] + ringHist[Math.min(255, ringMode + 1)]) / ringN
      : 0;
  const bgL = ringSupport >= 0.3 ? ringMode : modeOf(regionHist);

  // ink = pixels far from the background level
  const diff = new Float32Array(w * h);
  const diffHist = new Float64Array(256);
  let maxDiff = 0;
  for (let p = 0; p < lum.length; p++) {
    const d = Math.abs(lum[p] - bgL);
    diff[p] = d;
    diffHist[Math.min(255, Math.round(d))]++;
    if (d > maxDiff) maxDiff = d;
  }
  if (maxDiff < 22) return null; // flat patch, nothing to match

  const t = otsu(diffHist, w * h);
  const thresh = Math.max(t, maxDiff * 0.28);

  const mask = new Uint8Array(w * h);
  let minX = w;
  let minY = h;
  let maxX = -1;
  let maxY = -1;
  let inkCount = 0;
  for (let py = 0; py < h; py++) {
    for (let px = 0; px < w; px++) {
      const p = py * w + px;
      if (diff[p] > thresh) {
        mask[p] = 1;
        inkCount++;
        if (px < minX) minX = px;
        if (px > maxX) maxX = px;
        if (py < minY) minY = py;
        if (py > maxY) maxY = py;
      }
    }
  }
  if (inkCount < 24 || maxX < 0) return null;

  const bbox: Rect = { x: x + minX, y: y + minY, w: maxX - minX + 1, h: maxY - minY + 1 };

  // row projection -> text bands
  const rowInk = new Float32Array(h);
  for (let py = minY; py <= maxY; py++) {
    let c = 0;
    for (let px = minX; px <= maxX; px++) c += mask[py * w + px];
    rowInk[py] = c;
  }
  const maxRow = Math.max(...Array.from(rowInk));
  const rowOn = (py: number) => rowInk[py] > Math.max(1, maxRow * 0.03);

  const bands: Band[] = [];
  let start = -1;
  for (let py = minY; py <= maxY + 1; py++) {
    const on = py <= maxY && rowOn(py);
    if (on && start < 0) start = py;
    if (!on && start >= 0) {
      if (py - start >= 2) {
        let bx0 = w;
        let bx1 = -1;
        let ink = 0;
        for (let yy = start; yy < py; yy++) {
          for (let px = minX; px <= maxX; px++) {
            if (mask[yy * w + px]) {
              ink++;
              if (px < bx0) bx0 = px;
              if (px > bx1) bx1 = px;
            }
          }
        }
        bands.push({ y0: start, y1: py, x0: bx0, x1: bx1 + 1, ink });
      }
      start = -1;
    }
  }
  if (!bands.length) return null;

  const primary = bands.reduce((a, b) => (b.ink > a.ink ? b : a), bands[0]);
  const capHeight = Math.max(4, primary.y1 - primary.y0);

  // x-height ≈ the dense core of the band
  let peak = 0;
  for (let py = primary.y0; py < primary.y1; py++) peak = Math.max(peak, rowInk[py]);
  let x0 = -1;
  let x1 = -1;
  for (let py = primary.y0; py < primary.y1; py++) {
    if (rowInk[py] > peak * 0.55) {
      if (x0 < 0) x0 = py;
      x1 = py;
    }
  }
  const xHeight = x0 >= 0 && x1 > x0 ? x1 - x0 + 1 : capHeight * 0.68;

  // stroke width: median horizontal run length inside the x-height zone
  const runs: number[] = [];
  const yTop = x0 >= 0 ? x0 : primary.y0;
  const yBot = x1 > x0 ? x1 : primary.y1;
  for (let py = yTop; py < yBot; py++) {
    let run = 0;
    for (let px = primary.x0; px < primary.x1; px++) {
      if (mask[py * w + px]) run++;
      else if (run) {
        runs.push(run);
        run = 0;
      }
    }
    if (run) runs.push(run);
  }
  const strokeWidth = Math.max(1, median(runs));

  // serif tendency: with serifs, horizontal runs right above the baseline
  // flare out (the feet) and then fall back to stem width. We compare the
  // mean run length in the foot zone (0–9% of the band) with the stem zone
  // (12–18%), and require the profile to actually drop after the foot —
  // without that, round-bottomed sans faces (O, S, U) look like serifs.
  // Measured across 16 calibration faces this pegs every sans as sans and
  // the didone hairline serifs as sans, which is why it is only one of four
  // ranking signals and the glyph correlation carries most of the weight.
  const rowsMeanRun = (fromFrac: number, toFrac: number) => {
    const from = Math.max(primary.y0, Math.round(primary.y1 - (primary.y1 - primary.y0) * fromFrac));
    const to = Math.min(primary.y1, Math.round(primary.y1 - (primary.y1 - primary.y0) * toFrac));
    let total = 0;
    let count = 0;
    for (let py = Math.min(from, to); py < Math.max(from, to); py++) {
      let run = 0;
      for (let px = primary.x0; px < primary.x1; px++) {
        if (mask[py * w + px]) run++;
        else if (run) {
          total += run;
          count++;
          run = 0;
        }
      }
      if (run) {
        total += run;
        count++;
      }
    }
    return count ? total / count : 0;
  };
  const footZone = rowsMeanRun(0.09, 0);
  const stemZone = rowsMeanRun(0.18, 0.12);
  const footCore = rowsMeanRun(0.085, 0.04);
  const afterFoot = rowsMeanRun(0.13, 0.1);
  const hump = stemZone > 0.05 ? footZone / stemZone : 1;
  const drop = footCore > 0.05 ? 1 - afterFoot / footCore : 0;
  const serif = hump >= 2.0 || (hump >= 1.3 && drop >= 0.15);
  const serifRatio = Math.max(0.4, Math.min(3, hump));

  // colours
  let ir = 0;
  let ig = 0;
  let ib = 0;
  let iw = 0;
  let br = 0;
  let bg = 0;
  let bb = 0;
  let bw = 0;
  for (let py = 0; py < h; py++) {
    for (let px = 0; px < w; px++) {
      const p = py * w + px;
      const o = p * 4;
      if (mask[p]) {
        const wt = diff[p];
        ir += data[o] * wt;
        ig += data[o + 1] * wt;
        ib += data[o + 2] * wt;
        iw += wt;
      } else {
        br += data[o];
        bg += data[o + 1];
        bb += data[o + 2];
        bw++;
      }
    }
  }
  if (!iw || !bw) return null;

  const color = rgbToHex(ir / iw, ig / iw, ib / iw);
  const bgColor = rgbToHex(br / bw, bg / bw, bb / bw);
  const [cr, cg, cb] = hexToRgb(color);
  const [gr, gg, gb] = hexToRgb(bgColor);
  const contrast =
    (Math.abs(0.2126 * cr + 0.7152 * cg + 0.0722 * cb) -
      (0.2126 * gr + 0.7152 * gg + 0.0722 * gb)) /
    255;

  return {
    bbox,
    band: primary,
    capHeight,
    xHeight,
    strokeWidth,
    serifRatio,
    serif,
    inkCoverage: inkCount / (bbox.w * bbox.h),
    color,
    bgColor,
    contrast: Math.abs(contrast),
    signature: signatureOf(mask, w, h, primary),
    lines: bands.length,
    isLightOnDark: bgL < 128,
  };
}

/* ------------------------------------------------------------------ */
/* 2 + 3. score & rank                                                 */
/* ------------------------------------------------------------------ */

/** nominal stroke/cap ratio for a CSS weight, used to score stroke width */
const WEIGHT_STROKE: Record<number, number> = {
  300: 0.062,
  400: 0.075,
  500: 0.086,
  600: 0.099,
  700: 0.113,
  800: 0.128,
  900: 0.142,
};

function renderTextMask(
  text: string,
  font: FontCandidate,
  targetCap: number,
  tracking: number,
): { mask: Uint8Array; w: number; h: number; box: Band; width: number } | null {
  const probe = scratch(8, 8);
  probe.ctx.font = `${font.weight} 100px "${font.family}", Georgia, sans-serif`;
  const cap100 = probe.ctx.measureText("H").actualBoundingBoxAscent || 70;
  const size = (targetCap / cap100) * 100;

  probe.ctx.font = `${font.weight} ${size}px "${font.family}", Georgia, sans-serif`;
  const m = probe.ctx.measureText(text);
  const width = Math.ceil(m.width + size * tracking * Math.max(1, text.length) + 8);
  const height = Math.ceil(size * 1.6);
  if (width < 4 || width > 4000) return null;

  const { ctx } = scratch(width, height);
  ctx.font = `${font.weight} ${size}px "${font.family}", Georgia, sans-serif`;
  ctx.fillStyle = "#fff";
  ctx.textBaseline = "alphabetic";
  const trackingPx = size * tracking;
  if (trackingPx > 0.1 && "letterSpacing" in ctx) {
    (ctx as unknown as { letterSpacing: string }).letterSpacing = `${trackingPx}px`;
  }
  ctx.fillText(text, 4, size * 1.15);

  const img = ctx.getImageData(0, 0, width, height).data;
  const mask = new Uint8Array(width * height);
  let minX = width;
  let minY = height;
  let maxX = -1;
  let maxY = -1;
  for (let py = 0; py < height; py++) {
    for (let px = 0; px < width; px++) {
      const a = img[(py * width + px) * 4 + 3];
      if (a > 100) {
        mask[py * width + px] = 1;
        if (px < minX) minX = px;
        if (px > maxX) maxX = px;
        if (py < minY) minY = py;
        if (py > maxY) maxY = py;
      }
    }
  }
  if (maxX < 0) return null;
  return {
    mask,
    w: width,
    h: height,
    box: { y0: minY, y1: maxY + 1, x0: minX, x1: maxX + 1, ink: 0 },
    width: maxX - minX + 1,
  };
}

export function rankFonts(analysis: RegionAnalysis, originalText: string): RankedFont[] {
  const text = originalText.trim();
  const measuredWidth = analysis.band.x1 - analysis.band.x0;
  const measuredStroke = (analysis.strokeWidth / analysis.capHeight) * 0.5;
  const serifish = analysis.serif;

  return FONTS.map((font) => {
    const reasons: string[] = [];

    // stroke weight fit
    const nominal = WEIGHT_STROKE[font.weight] ?? 0.09;
    const weightScore = 1 - Math.min(1, Math.abs(nominal - measuredStroke) / 0.05);
    if (weightScore > 0.75) reasons.push("stroke weight fits");

    // serif tendency fit
    const serifScore = serifish ? (font.serif ? 1 : 0.18) : font.serif ? 0.25 : 1;
    if (serifScore > 0.9) reasons.push(serifish ? "serif feet detected" : "sans stems detected");

    let widthScore = 0.6;
    let correlation: number | null = null;

    if (text) {
      const rendered = renderTextMask(text, font, analysis.capHeight, 0);
      if (rendered) {
        widthScore = 1 - Math.min(1, Math.abs(rendered.width - measuredWidth) / Math.max(measuredWidth, 1));
        if (widthScore > 0.8) reasons.push("line width matches");

        const sig = signatureOf(rendered.mask, rendered.w, rendered.h, rendered.box);
        correlation = similarity(analysis.signature, sig);
        if (correlation > 0.6) reasons.push("glyph shapes correlate");
      }
    } else {
      // Without the string there is no honest way to use line width: a long
      // sentence is wide in every face. Stay neutral and let serif tendency
      // and stroke weight decide.
      widthScore = 0.6;
    }

    const score =
      text && correlation !== null
        ? clamp01(correlation * 0.6 + widthScore * 0.2 + serifScore * 0.12 + weightScore * 0.08)
        : clamp01(widthScore * 0.34 + serifScore * 0.36 + weightScore * 0.3);

    return { font, score, correlation, reasons };
  }).sort((a, b) => b.score - a.score);
}

export function confidenceLabel(score: number): { label: string; tone: "high" | "mid" | "low" } {
  if (score >= 0.68) return { label: "Strong match", tone: "high" };
  if (score >= 0.5) return { label: "Probable", tone: "mid" };
  if (score >= 0.34) return { label: "Loose", tone: "mid" };
  return { label: "Guess", tone: "low" };
}

/* ------------------------------------------------------------------ */
/* 4. composite                                                        */
/* ------------------------------------------------------------------ */

export type EditOptions = {
  rect: Rect;
  text: string;
  font: FontCandidate;
  /** cap height in px, already scaled to the image */
  capHeight: number;
  color: string;
  tracking: number;
  align: "left" | "center" | "right";
  offsetX: number;
  offsetY: number;
  cover: boolean;
  bgColor: string;
  opacity: number;
  softness: number;
};

export function fontPxForCap(font: FontCandidate, capHeight: number): number {
  const probe = scratch(8, 8);
  probe.ctx.font = `${font.weight} 100px "${font.family}", Georgia, sans-serif`;
  const cap100 = probe.ctx.measureText("H").actualBoundingBoxAscent || 70;
  return (capHeight / cap100) * 100;
}

export function drawEdit(base: HTMLCanvasElement, o: EditOptions): HTMLCanvasElement {
  const out = document.createElement("canvas");
  out.width = base.width;
  out.height = base.height;
  const ctx = out.getContext("2d")!;
  ctx.drawImage(base, 0, 0);

  if (o.cover) {
    // paint out the old text using the sampled background, feathered so the
    // seam does not read as a rectangle
    const pad = Math.round(o.capHeight * 0.22);
    const x0 = o.rect.x - pad;
    const y0 = o.rect.y - pad;
    const w = o.rect.w + pad * 2;
    const h = o.rect.h + pad * 2;
    const g = ctx.createLinearGradient(0, y0, 0, y0 + h);
    const [r, gg, b] = hexToRgb(o.bgColor);
    g.addColorStop(0, `rgba(${r},${gg},${b},0.82)`);
    g.addColorStop(0.18, `rgba(${r},${gg},${b},1)`);
    g.addColorStop(0.82, `rgba(${r},${gg},${b},1)`);
    g.addColorStop(1, `rgba(${r},${gg},${b},0.82)`);
    ctx.fillStyle = g;
    ctx.fillRect(x0, y0, w, h);
  }

  const size = fontPxForCap(o.font, o.capHeight);
  ctx.font = `${o.font.weight} ${size}px "${o.font.family}", Georgia, sans-serif`;
  ctx.textBaseline = "alphabetic";
  ctx.fillStyle = o.color;
  ctx.globalAlpha = o.opacity;

  const trackingPx = size * o.tracking;
  if (trackingPx > 0.05 && "letterSpacing" in ctx) {
    (ctx as unknown as { letterSpacing: string }).letterSpacing = `${trackingPx}px`;
  }

  const m = ctx.measureText(o.text);
  const tw = m.width;
  let tx = o.rect.x;
  if (o.align === "center") tx = o.rect.x + (o.rect.w - tw) / 2;
  if (o.align === "right") tx = o.rect.x + o.rect.w - tw;
  const baseline = o.rect.y + o.rect.h * 0.78;
  const ty = baseline + o.offsetY;

  if (o.softness > 0.05) ctx.filter = `blur(${o.softness.toFixed(2)}px)`;
  ctx.fillText(o.text, tx + o.offsetX, ty);
  ctx.filter = "none";
  ctx.globalAlpha = 1;

  return out;
}

/* ------------------------------------------------------------------ */
/* diagnostics                                                         */
/* ------------------------------------------------------------------ */

export function describeAnalysis(a: RegionAnalysis): { k: string; v: string }[] {
  return [
    { k: "cap height", v: `${a.capHeight}px` },
    { k: "x-height", v: `${a.xHeight}px (${Math.round((a.xHeight / a.capHeight) * 100)}%)` },
    { k: "stroke", v: `${a.strokeWidth}px` },
    { k: "weight est.", v: `${Math.round((a.strokeWidth / a.capHeight) * 1000) / 10}% of cap` },
    { k: "serif tendency", v: `${a.serif ? "serif" : "sans"} · ${a.serifRatio.toFixed(1)}×` },
    { k: "ink coverage", v: `${Math.round(a.inkCoverage * 100)}%` },
    { k: "contrast", v: `${Math.round(a.contrast * 100)}%` },
    { k: "text lines", v: `${a.lines}` },
  ];
}
