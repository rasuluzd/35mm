// Renders textures/product-label.html into the four label maps product.py reads:
//   textures/product-label-color.png, product-label-metal.png, product-label-rough.png  (4160 × 2080)
//   textures/product-label-field.png  (1040 × 520): the paper/petrol grounds, softened to a 2.5 mm ramp across the cut
// node assets/cgi-cases/product_label.mjs [previewDir]
// Uses the installed Chrome over the DevTools protocol; Python/Pillow then stores the masks as 8-bit grey.
import { spawn, execFileSync } from "node:child_process";
import fs from "node:fs/promises";
import path from "node:path";
import os from "node:os";
import { fileURLToPath, pathToFileURL } from "node:url";

const here = path.dirname(fileURLToPath(import.meta.url));
const textures = path.join(here, "textures");
const page = pathToFileURL(path.join(textures, "product-label.html")).href;
const chrome = "C:/Program Files/Google/Chrome/Application/chrome.exe";
const python = "C:/Users/rasul/AppData/Local/Programs/Python/Python313/python.exe";
const W = 4160, H = 2080;

const port = 9700 + Math.floor(Math.random() * 200);
const profile = await fs.mkdtemp(path.join(os.tmpdir(), "label-"));
const proc = spawn(chrome, ["--headless=new", `--remote-debugging-port=${port}`, `--user-data-dir=${profile}`, "--no-first-run",
  "--allow-file-access-from-files", "--hide-scrollbars", "--force-color-profile=srgb", "--font-render-hinting=none"], { stdio: "ignore" });
const sleep = ms => new Promise(r => setTimeout(r, ms));
let version;
for (let i = 0; i < 60; i++) { try { version = await (await fetch(`http://127.0.0.1:${port}/json/version`)).json(); break; } catch { await sleep(200); } }
const ws = new WebSocket(version.webSocketDebuggerUrl);
await new Promise(r => ws.addEventListener("open", r, { once: true }));
let id = 0; const pending = new Map();
ws.addEventListener("message", e => { const m = JSON.parse(e.data); if (m.id && pending.has(m.id)) { const { resolve, reject } = pending.get(m.id); pending.delete(m.id); m.error ? reject(new Error(JSON.stringify(m.error))) : resolve(m.result); } });
const send = (method, params = {}, sessionId) => new Promise((resolve, reject) => { const n = ++id; pending.set(n, { resolve, reject }); ws.send(JSON.stringify({ id: n, method, params, sessionId })); });

const written = [];
for (const mode of ["color", "metal", "rough", "field"]) {
  const { targetId } = await send("Target.createTarget", { url: "about:blank" });
  const { sessionId } = await send("Target.attachToTarget", { targetId, flatten: true });
  const s = (m, p) => send(m, p, sessionId);
  await s("Page.enable"); await s("Runtime.enable");
  await s("Emulation.setDeviceMetricsOverride", { width: W, height: H, deviceScaleFactor: 1, mobile: false });
  await s("Page.navigate", { url: `${page}?mode=${mode}` });
  for (let i = 0; i < 100; i++) {
    const r = await s("Runtime.evaluate", { expression: "document.body && document.body.dataset.ready", returnByValue: true });
    if (r.result.value === "1") break;
    await sleep(100);
  }
  await sleep(400);
  if (mode === "color") {
    const c = await s("Runtime.evaluate", { expression: "document.body.dataset.collisions", returnByValue: true });
    const bad = JSON.parse(c.result.value || "[]");
    console.log(bad.length ? "TYPE TOO CLOSE TO THE CUT:\n  " + bad.join("\n  ") : "cut check: no type within the gap");
  }
  const { data } = await s("Page.captureScreenshot", { format: "png", clip: { x: 0, y: 0, width: W, height: H, scale: 1 }, captureBeyondViewport: false });
  const out = path.join(textures, `product-label-${mode}.png`);
  await fs.writeFile(out, Buffer.from(data, "base64"));
  written.push(out);
  await send("Target.closeTarget", { targetId });
}
ws.close(); proc.kill();

// Masks as single-channel 8-bit; colour stays RGB. Optional preview for review.
const preview = process.argv[2] || "";
execFileSync(python, ["-c", `
import sys
from PIL import Image, ImageFilter
color, metal, rough, field, prev = sys.argv[1:6]
for p in (metal, rough):
    Image.open(p).convert("L").save(p, optimize=True)
# The ground mask drives drop density and mist bloom: soft across the cut (sigma 1 mm, about 2.5 mm from 10 to 90 %).
Image.open(field).convert("L").filter(ImageFilter.GaussianBlur(20)).resize((1040, 520), Image.LANCZOS).save(field, optimize=True)
Image.open(color).convert("RGB").save(color, optimize=True)
if prev:
    Image.open(color).convert("RGB").resize((2080, 1040), Image.LANCZOS).save(prev, quality=90)
`, ...written, preview], { stdio: "inherit" });
console.log("label maps:", written.join(", "));
