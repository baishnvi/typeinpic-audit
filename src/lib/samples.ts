/**
 * samples.ts — synthetic test posters.
 *
 * Drawn on a canvas instead of shipped as bitmaps so the demo has no external
 * assets, always loads, and deliberately exercises different typographic
 * classes: serif display, condensed grotesque, small serif, formal capitals.
 *
 * Each sample also tags the region of its headline (__region) and knows what
 * the text says, so the workbench can pre-select it for a one-click demo.
 */

import type { Rect } from "./typeMatch";

export type SampleCanvas = HTMLCanvasElement & { __region?: Rect };

export type Sample = {
  id: string;
  name: string;
  hint: string;
  /** what the tagged text currently says */
  text: string;
  /** a suggested replacement of a similar length */
  replace: string;
  draw: () => SampleCanvas;
};

const W = 1200;
const H = 900;

function blank(bg: string): { c: SampleCanvas; ctx: CanvasRenderingContext2D } {
  const c = document.createElement("canvas") as SampleCanvas;
  c.width = W;
  c.height = H;
  const ctx = c.getContext("2d")!;
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, W, H);
  return { c, ctx };
}

/** Record the ink box of a just-drawn line so the workbench can pre-select it. */
function tag(c: SampleCanvas, ctx: CanvasRenderingContext2D, text: string, left: number, baseline: number, pad = 16) {
  const m = ctx.measureText(text);
  const asc = m.actualBoundingBoxAscent || 0;
  const desc = m.actualBoundingBoxDescent || 0;
  c.__region = {
    x: Math.max(0, left - pad),
    y: Math.max(0, baseline - asc - pad),
    w: Math.min(W - Math.max(0, left - pad), m.width + pad * 2),
    h: asc + desc + pad * 2,
  };
}

/** draw text with manual tracking — canvas letterSpacing is not universal */
function spaced(
  ctx: CanvasRenderingContext2D,
  text: string,
  x: number,
  y: number,
  track: number,
  align: "left" | "center" | "right" = "left",
) {
  const widths = [...text].map((ch) => ctx.measureText(ch).width);
  const total = widths.reduce((a, b) => a + b, 0) + track * Math.max(0, text.length - 1);
  let cx = align === "center" ? x - total / 2 : align === "right" ? x - total : x;
  [...text].forEach((ch, i) => {
    ctx.fillText(ch, cx, y);
    cx += widths[i] + track;
  });
}

function grain(ctx: CanvasRenderingContext2D, amount = 0.035) {
  ctx.save();
  ctx.globalAlpha = amount;
  for (let i = 0; i < 2600; i++) {
    ctx.fillStyle = Math.random() > 0.5 ? "#000" : "#fff";
    ctx.fillRect(Math.random() * W, Math.random() * H, 1.4, 1.4);
  }
  ctx.restore();
}

function coffee(): SampleCanvas {
  const { c, ctx } = blank("#f2e9db");
  const g = ctx.createRadialGradient(980, 180, 40, 980, 180, 520);
  g.addColorStop(0, "rgba(168,69,44,0.10)");
  g.addColorStop(1, "rgba(168,69,44,0)");
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, W, H);

  ctx.fillStyle = "#8a7660";
  ctx.font = "500 18px Inter, Arial, sans-serif";
  spaced(ctx, "EST. 2019 · SMALL BATCH ROASTERY", 90, 128, 4.2);

  ctx.strokeStyle = "rgba(36,26,18,0.16)";
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(90, 158);
  ctx.lineTo(1110, 158);
  ctx.stroke();

  ctx.fillStyle = "#241a12";
  ctx.font = "bold 100px Georgia, 'Times New Roman', serif";
  ctx.fillText("SLOW MORNING", 86, 436);
  tag(c, ctx, "SLOW MORNING", 86, 436);

  ctx.fillStyle = "#6b5a48";
  ctx.font = "italic 34px Georgia, 'Times New Roman', serif";
  ctx.fillText("single origin, roasted in small batches", 90, 500);

  ctx.fillStyle = "#a8452c";
  ctx.font = "bold 46px Georgia, 'Times New Roman', serif";
  ctx.textAlign = "right";
  ctx.fillText("₹240", 1110, 762);
  ctx.textAlign = "left";

  ctx.fillStyle = "#8a7660";
  ctx.font = "500 16px Inter, Arial, sans-serif";
  spaced(ctx, "OPEN DAILY 7:30 — 19:00", 90, 758, 3);

  grain(ctx, 0.03);
  return c;
}

function gym(): SampleCanvas {
  const { c, ctx } = blank("#0d0d0f");
  ctx.fillStyle = "#e8ff59";
  ctx.fillRect(0, 0, 9, H);

  const g = ctx.createRadialGradient(1000, 620, 60, 1000, 620, 620);
  g.addColorStop(0, "rgba(232,255,89,0.09)");
  g.addColorStop(1, "rgba(232,255,89,0)");
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, W, H);

  ctx.fillStyle = "#9a9a9a";
  ctx.font = "500 24px Inter, Arial, sans-serif";
  spaced(ctx, "OPEN 5AM — 11PM", 96, 168, 6);

  ctx.fillStyle = "#ffffff";
  ctx.font = "400 158px Impact, 'Arial Narrow', sans-serif";
  ctx.fillText("NO EXCUSES", 92, 500);
  tag(c, ctx, "NO EXCUSES", 92, 500, 20);

  ctx.fillStyle = "#e8ff59";
  ctx.font = "600 22px Inter, Arial, sans-serif";
  spaced(ctx, "STRENGTH · CONDITIONING · MOBILITY", 96, 566, 3.4);

  ctx.fillStyle = "#5c5c5c";
  ctx.font = "500 16px Inter, Arial, sans-serif";
  spaced(ctx, "UNIT 4, LINK ROAD, BANDRA WEST", 96, 800, 3);

  grain(ctx, 0.05);
  return c;
}

function menu(): SampleCanvas {
  const { c, ctx } = blank("#10241b");

  ctx.strokeStyle = "rgba(240,231,210,0.22)";
  ctx.lineWidth = 1;
  ctx.strokeRect(56, 56, W - 112, H - 112);

  ctx.fillStyle = "#f0e7d2";
  ctx.font = "400 62px Georgia, 'Times New Roman', serif";
  ctx.textAlign = "center";
  ctx.fillText("TODAY'S SPECIAL", W / 2, 216);
  {
    const m = ctx.measureText("TODAY'S SPECIAL");
    tag(c, ctx, "TODAY'S SPECIAL", W / 2 - m.width / 2, 216, 16);
  }
  ctx.textAlign = "left";

  ctx.strokeStyle = "rgba(240,231,210,0.28)";
  ctx.beginPath();
  ctx.moveTo(360, 252);
  ctx.lineTo(840, 252);
  ctx.stroke();

  const items: [string, string][] = [
    ["Masala Chai", "₹80"],
    ["Filter Coffee", "₹120"],
    ["Bun Maska", "₹60"],
    ["Keema Pav", "₹260"],
  ];
  ctx.font = "400 30px Georgia, 'Times New Roman', serif";
  items.forEach(([name, price], i) => {
    const y = 356 + i * 84;
    ctx.fillStyle = "#f0e7d2";
    ctx.fillText(name, 150, y);
    ctx.fillStyle = "#9dbfa9";
    ctx.textAlign = "right";
    ctx.fillText(price, 1050, y);
    ctx.textAlign = "left";
    ctx.strokeStyle = "rgba(240,231,210,0.14)";
    ctx.beginPath();
    ctx.moveTo(150, y + 26);
    ctx.lineTo(1050, y + 26);
    ctx.stroke();
  });

  ctx.fillStyle = "#7e9a88";
  ctx.font = "500 17px Inter, Arial, sans-serif";
  spaced(ctx, "ALL PRICES INCLUSIVE OF TAXES", 150, 780, 3.2);

  grain(ctx, 0.03);
  return c;
}

function certificate(): SampleCanvas {
  const { c, ctx } = blank("#f8f4ea");

  ctx.strokeStyle = "rgba(36,26,18,0.35)";
  ctx.lineWidth = 2;
  ctx.strokeRect(44, 44, W - 88, H - 88);
  ctx.lineWidth = 1;
  ctx.strokeRect(56, 56, W - 112, H - 112);

  ctx.fillStyle = "#241a12";
  ctx.font = "bold 74px 'Times New Roman', Georgia, serif";
  ctx.textAlign = "center";
  spaced(ctx, "CERTIFICATE", W / 2, 262, 9, "center");

  ctx.font = "italic 34px Georgia, serif";
  ctx.fillStyle = "#6b5a48";
  ctx.fillText("of achievement", W / 2, 322);

  ctx.fillStyle = "#8a7660";
  ctx.font = "500 16px Inter, Arial, sans-serif";
  spaced(ctx, "THIS IS TO CERTIFY THAT", W / 2, 424, 4.4, "center");

  ctx.fillStyle = "#1a1208";
  ctx.font = "400 60px 'Times New Roman', Georgia, serif";
  ctx.fillText("AARAV MEHTA", W / 2, 522);
  {
    const m = ctx.measureText("AARAV MEHTA");
    tag(c, ctx, "AARAV MEHTA", W / 2 - m.width / 2, 522, 16);
  }
  ctx.textAlign = "left";

  ctx.strokeStyle = "rgba(36,26,18,0.25)";
  ctx.beginPath();
  ctx.moveTo(360, 552);
  ctx.lineTo(840, 552);
  ctx.stroke();

  ctx.fillStyle = "#4a3d2e";
  ctx.font = "400 27px Georgia, serif";
  ctx.textAlign = "center";
  ctx.fillText("has completed the Advanced Typography programme", W / 2, 616);
  ctx.fillText("with distinction, December 2026", W / 2, 660);
  ctx.textAlign = "left";

  ctx.fillStyle = "#8a7660";
  ctx.font = "500 15px Inter, Arial, sans-serif";
  spaced(ctx, "12 DECEMBER 2026", W / 2, 754, 4, "center");

  grain(ctx, 0.025);
  return c;
}

export const SAMPLES: Sample[] = [
  { id: "coffee", name: "Coffee poster", hint: "serif display face", text: "SLOW MORNING", replace: "SUNDAY BRUNCH", draw: coffee },
  { id: "gym", name: "Gym sign", hint: "condensed grotesque", text: "NO EXCUSES", replace: "NO SHORTCUTS", draw: gym },
  { id: "menu", name: "Menu board", hint: "small serif, dark ground", text: "TODAY'S SPECIAL", replace: "CHEF'S SPECIAL", draw: menu },
  { id: "cert", name: "Certificate", hint: "formal capitals on paper", text: "AARAV MEHTA", replace: "PRIYA SHARMA", draw: certificate },
];
