// Renders ste100-loop workflow to PNG + writes ste100-loop.excalidraw
import { chromium } from "playwright";
import { existsSync, readFileSync, writeFileSync } from "fs";
import path from "path";
import { fileURLToPath } from "url";

const here = path.dirname(fileURLToPath(import.meta.url));

let seed = 1;
const rnd = () => {
  seed = (seed * 1103515245 + 12345) % 2147483648;
  return seed / 2147483648;
};
let elId = 0;
const els = [];

function base(type, x, y, w, h, extra = {}) {
  return {
    id: `el${elId++}`,
    type,
    x, y,
    width: w, height: h,
    angle: 0,
    strokeColor: "#1e1e1e",
    backgroundColor: "transparent",
    fillStyle: "solid",
    strokeWidth: 2,
    strokeStyle: "solid",
    roughness: 1,
    opacity: 100,
    groupIds: [],
    frameId: null,
    roundness: { type: 3 },
    seed: Math.floor(rnd() * 2 ** 31),
    version: 1,
    versionNonce: Math.floor(rnd() * 2 ** 31),
    isDeleted: false,
    boundElements: null,
    updated: 1,
    link: null,
    locked: false,
    ...extra,
  };
}

function rect(x, y, w, h, opts = {}) {
  const e = base("rectangle", x, y, w, h, opts);
  els.push(e);
  return e;
}

function text(x, y, str, opts = {}) {
  const fontSize = opts.fontSize ?? 20;
  const lines = str.split("\n");
  const width = opts.width ?? Math.max(...lines.map((l) => l.length)) * fontSize * 0.70;
  const height = opts.height ?? lines.length * fontSize * 1.25;
  const e = base("text", x, y, width, height, {
    text: str,
    fontSize,
    fontFamily: 1,
    textAlign: opts.textAlign ?? "left",
    verticalAlign: opts.verticalAlign ?? "top",
    containerId: opts.containerId ?? null,
    originalText: str,
    lineHeight: 1.25,
    strokeColor: opts.strokeColor ?? "#1e1e1e",
    roundness: null,
    ...opts.extra,
  });
  els.push(e);
  return e;
}

function labelIn(container, str, opts = {}) {
  const t = text(container.x, container.y, str, {
    containerId: container.id,
    textAlign: "center",
    verticalAlign: "middle",
    width: container.width,
    height: container.height,
    ...opts,
  });
  container.boundElements = (container.boundElements ?? []).concat({ id: t.id, type: "text" });
  return t;
}

function arrow(x1, y1, x2, y2, opts = {}) {
  const e = base("arrow", x1, y1, x2 - x1, y2 - y1, {
    points: [[0, 0], [x2 - x1, y2 - y1]],
    lastCommittedPoint: null,
    startBinding: opts.startBinding ?? null,
    endBinding: opts.endBinding ?? null,
    startArrowhead: null,
    endArrowhead: "arrow",
    roundness: { type: 2 },
    ...opts.extra,
  });
  els.push(e);
  return e;
}

const bind = (e) => ({ elementId: e.id, focus: 0, gap: 8 });

const M = 50, GAP = 30;
const canvasW = 1280;
const cardW = (canvasW - 2 * M - GAP) / 2;

rect(0, 0, canvasW, 1180, { backgroundColor: "#fffdf8", strokeColor: "#fffdf8", roughness: 0 });

text(M, 48, "take this picture, give it to your agent", { fontSize: 30 });
text(M, 100, "the ste100 clarity loop · 3 files, 3 minutes", { fontSize: 17, strokeColor: "#5f5a52" });

const boxY = 170, boxW = 220, boxH = 110;
const gapX = (canvasW - 2 * M - 3 * boxW) / 2;
const x1 = M, x2 = M + boxW + gapX, x3 = M + 2 * (boxW + gapX);
const draft = rect(x1, boxY, boxW, boxH, { backgroundColor: "#dbeafe", strokeColor: "#1e40af" });
const ste = rect(x2, boxY, boxW, boxH, { backgroundColor: "#dcfce7", strokeColor: "#166534" });
const gate = rect(x3, boxY, boxW, boxH, { backgroundColor: "#fef3c7", strokeColor: "#92400e" });

labelIn(draft, "DRAFT\ninput text", { fontSize: 19 });
labelIn(ste, "STE100\nsimplify", { fontSize: 19 });
labelIn(gate, "GRADER\nscore /10", { fontSize: 19 });

const midY = boxY + boxH / 2;
arrow(x1 + boxW, midY, x2, midY, { startBinding: bind(draft), endBinding: bind(ste) });
text(x1 + boxW + 22, midY - 40, "draft.md", { fontSize: 15, strokeColor: "#5f5a52" });
arrow(x2 + boxW, midY, x3, midY, { startBinding: bind(ste), endBinding: bind(gate) });
text(x2 + boxW + 34, midY - 40, "score", { fontSize: 15, strokeColor: "#5f5a52" });

const spanX = x3 - x1, dropY = 64;
const ax = x1 + boxW / 2, ay = boxY + boxH;
const ret = base("arrow", ax, ay, spanX, dropY, {
  points: [[spanX, 0], [spanX, dropY], [0, dropY], [0, 0]],
  lastCommittedPoint: null,
  startBinding: bind(gate),
  endBinding: bind(draft),
  startArrowhead: null,
  endArrowhead: "arrow",
  roundness: { type: 2 },
  strokeColor: "#92400e",
  strokeStyle: "dashed",
});
els.push(ret);
text(canvasW / 2 - 130, ay + dropY - 26, "below 8 -> back through the loop", { fontSize: 15, strokeColor: "#92400e" });
text(M, boxY + boxH + 110, "anything above an 8 ships. everything below goes back through the loop.", { fontSize: 17, strokeColor: "#5f5a52" });

const cardY = boxY + boxH + 170, cardH = 470;
rect(M, cardY, cardW, cardH, { backgroundColor: "#ffffff", strokeColor: "#166534" });
rect(M + cardW + GAP, cardY, cardW, cardH, { backgroundColor: "#ffffff", strokeColor: "#92400e" });

text(M + 20, cardY + 18, "file 1: ste100-grader.md", { fontSize: 21, strokeColor: "#166534" });
text(M + 20, cardY + 66,
`You are the STE100 grader.

Read the draft and score it out of 10
for clear understanding, using
first-principles-writing.md as the rubric.

Score it against:
- One idea per sentence
- Plain words, active voice
- No hedging, no "not this but that"
- No words performing clarity instead
  of being clear

Output exactly:
score: N/10
notes: the specific lines that lost points

If the score is 8 or below, the draft
goes back through the loop.`, { fontSize: 17, strokeColor: "#1e1e1e" });

text(M + cardW + GAP + 20, cardY + 18, "file 2: first-principles-writing.md", { fontSize: 21, strokeColor: "#92400e" });
text(M + cardW + GAP + 20, cardY + 66,
`# First-principles writing

## Clarity
- One idea per sentence
- The subject does the action
- No abstraction where a concrete
  word works

## Plainness
- Plain words, active voice
- Short sentences
- No words performing clarity instead
  of being clear

## Honesty
- No hedging
- No "not this but that" framing that
  dodges a direct claim
- State the fact, the claim, or the
  instruction directly`, { fontSize: 17, strokeColor: "#1e1e1e" });

const footY = cardY + cardH + 30;
text(M, footY, 'setup: paste both files to your agent -> say "run this as a /loop automation"', { fontSize: 18 });
text(M, footY + 42, "the grader catches it first.", { fontSize: 16, strokeColor: "#5f5a52" });

const scene = {
  type: "excalidraw",
  version: 2,
  source: "ste100-loop",
  elements: els,
  appState: { viewBackgroundColor: "#fffdf8", gridSize: null },
  files: {},
};
writeFileSync(path.join(here, "ste100-loop.excalidraw"), JSON.stringify(scene, null, 2));

writeFileSync(
  path.join(here, "_entry.js"),
  `
import * as exc from "@excalidraw/excalidraw";
window.__exc = exc;
window.__scene = ${JSON.stringify(scene)};
`
);
const esbuild = await import("esbuild");
await esbuild.build({
  entryPoints: [path.join(here, "_entry.js")],
  bundle: true,
  format: "iife",
  platform: "browser",
  outfile: path.join(here, "_bundle.js"),
  loader: { ".woff2": "file", ".woff": "file", ".ttf": "file" },
  logLevel: "warning",
});

const html = `<!doctype html>
<html>
<head><meta charset="utf-8"></head>
<body>
<div id="app"></div>
<script src="./_bundle.js"></script>
<script>
async function main() {
  const exc = window.__exc;
  const scene = window.__scene;
  const blob = await exc.exportToBlob({
    elements: scene.elements,
    appState: { ...scene.appState, exportWithDarkMode: false, exportBackground: true, exportEmbedScene: false },
    files: scene.files,
    mimeType: "image/png",
    exportingFrame: null,
    getDimensions: (w, h) => ({ width: w, height: h, scale: 1 }),
  });
  const buf = await blob.arrayBuffer();
  let binary = "";
  const bytes = new Uint8Array(buf);
  const chunk = 8192;
  for (let i = 0; i < bytes.length; i += chunk) binary += String.fromCharCode.apply(null, bytes.subarray(i, i + chunk));
  window.__png = "data:image/png;base64," + btoa(binary);
}
main().catch((e) => { window.__pngError = String(e && e.stack || e); });
</script>
</body>
</html>`;
writeFileSync(path.join(here, "_render.html"), html);

const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1400, height: 1400 }, deviceScaleFactor: 1 });
page.on("console", (m) => console.log("[page]", m.text()));
page.on("pageerror", (e) => console.log("[pageerror]", e.message));
const MIME = {
  ".html": "text/html", ".js": "application/javascript", ".mjs": "application/javascript",
  ".css": "text/css", ".woff2": "font/woff2", ".json": "application/json", ".map": "application/json",
};
await page.route("http://mc.local/**", async (route) => {
  const url = new URL(route.request().url());
  const rel = decodeURIComponent(url.pathname).replace(/^\//, "");
  const file = path.join(here, rel);
  if (!file.startsWith(here)) return route.fulfill({ status: 403 });
  try {
    const body = readFileSync(file);
    const type = MIME[path.extname(file)] ?? "application/octet-stream";
    await route.fulfill({ body, contentType: type });
  } catch {
    await route.fulfill({ status: 404, body: "not found: " + rel });
  }
});
await page.goto("http://mc.local/_render.html");
await page.waitForFunction(() => window.__png || window.__pngError, null, { timeout: 120000 });
const err = await page.evaluate(() => window.__pngError);
if (err) throw new Error(err);
const dataUrl = await page.evaluate(() => window.__png);
const png = Buffer.from(dataUrl.split(",")[1], "base64");
writeFileSync(path.join(here, "ste100-loop.png"), png);
await browser.close();
console.log("wrote ste100-loop.png", png.length, "bytes");
