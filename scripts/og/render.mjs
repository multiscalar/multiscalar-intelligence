// Renders scripts/og/og.html into public/og/<name>.jpg with headless Chrome.
// Usage: node scripts/og/render.mjs   (needs Google Chrome and macOS sips)
import { spawn, execFileSync } from "node:child_process";
import { writeFileSync, mkdtempSync, mkdirSync } from "node:fs";
import { tmpdir } from "node:os";
import { resolve } from "node:path";

const NAMES = ["research", "econsec", "manifesto"];
const page = resolve("scripts/og/og.html");
const out = resolve("public/og");
mkdirSync(out, { recursive: true });

const port = 9400 + Math.floor(Math.random() * 400);
const chrome = spawn("/Applications/Google Chrome.app/Contents/MacOS/Google Chrome", [
  "--headless=new", `--remote-debugging-port=${port}`, "--hide-scrollbars", "--allow-file-access-from-files",
  `--user-data-dir=${mkdtempSync(tmpdir() + "/og")}`, "about:blank",
]);
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
let ws;
for (let i = 0; i < 40 && !ws; i++) {
  try {
    const t = await (await fetch(`http://127.0.0.1:${port}/json`)).json();
    const p = t.find((x) => x.type === "page");
    if (p) {
      ws = new WebSocket(p.webSocketDebuggerUrl);
      await new Promise((r) => ws.addEventListener("open", r));
      break;
    }
  } catch {}
  await sleep(250);
}
let id = 0;
const pending = new Map();
ws.addEventListener("message", (e) => {
  const m = JSON.parse(e.data);
  if (m.id && pending.has(m.id)) { pending.get(m.id)(m.result); pending.delete(m.id); }
});
const send = (method, params = {}) => new Promise((r) => { const i = ++id; pending.set(i, r); ws.send(JSON.stringify({ id: i, method, params })); });

await send("Page.enable");

// Twice the size, then scaled down: sharper type.
await send("Emulation.setDeviceMetricsOverride", { width: 1200, height: 630, deviceScaleFactor: 2, mobile: false });
for (const name of NAMES) {
  await send("Page.navigate", { url: `file://${page}?p=${name}` });
  await sleep(1200);
  const shot = await send("Page.captureScreenshot", { format: "png" });
  const png = `${tmpdir()}/og-${name}.png`;
  writeFileSync(png, Buffer.from(shot.data, "base64"));
  execFileSync("sips", ["-z", "630", "1200", "-s", "format", "jpeg", "-s", "formatOptions", "88", png, "--out", `${out}/${name}.jpg`], { stdio: "ignore" });
  console.log(`public/og/${name}.jpg`);
}
chrome.kill();
process.exit(0);
