/* Takes the tutorial's screenshots from a throw-away copy of Falcon Scan, clicking through it like a learner would.
 *
 *   node tools/screenshots.mjs ["path/to/the Falcon Scan app folder"]
 *
 * It starts its own backend (port 8765, empty temporary database) and frontend (port 5199), and a headless browser with a
 * new profile, so no real data, account or saved application can appear in a picture. It also fails when a button or text
 * the lessons rely on is gone, which means a lesson needs updating. Needs Node 22+, and Microsoft Edge or Chrome.
 */
import { spawn } from "node:child_process";
import { randomBytes } from "node:crypto";
import { existsSync, mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const APP = path.resolve(process.argv[2] ?? path.join(ROOT, "..", "Automation Scan"));
const OUT = path.join(ROOT, "public", "img");
const SITE = "http://localhost:5199";
const DEBUG_PORT = 9333;
const WIDTH = 1366, HEIGHT = 850;

const python = [path.join(APP, "backend", ".venv", "Scripts", "python.exe"), path.join(APP, "backend", ".venv", "bin", "python")].find(existsSync);
const browser = [process.env.FALCON_BROWSER, "C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe",
  "C:/Program Files/Microsoft/Edge/Application/msedge.exe", "C:/Program Files/Google/Chrome/Application/chrome.exe"].find((p) => p && existsSync(p));
if (!python) throw new Error(`No Python environment found in ${APP}/backend/.venv`);
if (!browser) throw new Error("No Edge or Chrome found. Set FALCON_BROWSER to the browser's full path.");

const temp = mkdtempSync(path.join(tmpdir(), "falcon-academy-"));
const children = [];
const start = (cmd, args, cwd, env = {}) => {
  const child = spawn(cmd, args, { cwd, env: { ...process.env, ...env }, stdio: "ignore" });
  children.push(child);
  return child;
};
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
async function until(what, fn, seconds = 40) {
  const end = Date.now() + seconds * 1000;
  for (;;) {
    try { const v = await fn(); if (v) return v; } catch { /* not ready yet */ }
    if (Date.now() > end) throw new Error(`Timed out waiting for: ${what}`);
    await sleep(250);
  }
}

// ---- a very small DevTools client ------------------------------------------------------------------------------------
let socket, nextId = 0;
const waiting = new Map();
function send(method, params = {}) {
  const id = ++nextId;
  socket.send(JSON.stringify({ id, method, params }));
  return new Promise((resolve, reject) => waiting.set(id, { resolve, reject }));
}
async function evaluate(expression, byValue = true) {
  const r = await send("Runtime.evaluate", { expression, returnByValue: byValue, awaitPromise: true });
  if (r.exceptionDetails) throw new Error(r.exceptionDetails.exception?.description ?? r.exceptionDetails.text);
  return byValue ? r.result.value : r.result;
}

// Runs inside the page.
const HELPERS = `
window.__find = (selector, text) => [...document.querySelectorAll(selector)]
  .find((e) => e.offsetParent !== null && (!text || e.textContent.replace(/\\s+/g, " ").trim().includes(text)));
window.__type = (el, value) => {
  const proto = el.tagName === "TEXTAREA" ? HTMLTextAreaElement.prototype : HTMLInputElement.prototype;
  Object.getOwnPropertyDescriptor(proto, "value").set.call(el, value);
  el.dispatchEvent(new Event("input", { bubbles: true }));
};`;

const q = JSON.stringify;
const sees = (text) => until(`the text "${text}"`, () => evaluate(`document.body.innerText.includes(${q(text)})`));
async function click(selector, text) {
  await until(`${selector} "${text ?? ""}"`, () => evaluate(`!!__find(${q(selector)}, ${q(text ?? "")})`));
  await evaluate(`__find(${q(selector)}, ${q(text ?? "")}).click()`);
  await sleep(250);
}
async function fill(labelText, value, scope = "label") {
  await until(`field "${labelText}"`, () => evaluate(`!!__find(${q(scope)}, ${q(labelText)})?.querySelector("input")`));
  await evaluate(`__type(__find(${q(scope)}, ${q(labelText)}).querySelector("input"), ${q(value)})`);
}
async function choose(selector, files) {
  const el = await evaluate(`document.querySelector(${q(selector)})`, false);
  if (!el.objectId) throw new Error(`No file field: ${selector}`);
  await send("DOM.setFileInputFiles", { files, objectId: el.objectId });
}
async function shot(name) {
  await sleep(500);
  const r = await send("Page.captureScreenshot", { format: "png" });
  writeFileSync(path.join(OUT, `${name}.png`), Buffer.from(r.data, "base64"));
  console.log("  took", name);
}
const go = async (url) => { await send("Page.navigate", { url: SITE + url }); await sleep(900); await evaluate(HELPERS); };
const practice = (name) => path.join(ROOT, "public", "practice", name);

async function newApplication(type, name, file, shots = {}) {
  await click(".wiz-radio", type);
  if (shots.type) await shot(shots.type);
  await click(".wiz-foot button", "Next");
  await fill("Name:", name, ".wiz-row");
  await choose('.wiz input[type=file][accept]', [file]);
  await sees("file(s) loaded");
  if (shots.files) await shot(shots.files);
  await click(".wiz-foot button", "Finish");
  await sees(name);
}

async function scan() {
  await click(".perspectives button", "Scan");
  await until("the scan to finish", () => evaluate(`!!__find(".statusbar span", "Ready")`));
  await sleep(600);
}

async function run() {
  mkdirSync(OUT, { recursive: true });
  start(python, ["-m", "uvicorn", "main:app", "--port", "8765"], path.join(APP, "backend"), { FALCON_DB: path.join(temp, "demo.db"), FALCON_AUTH: "on" });
  start(process.execPath, [path.join("node_modules", "vite", "bin", "vite.js"), "--port", "5199", "--strictPort"], path.join(APP, "frontend"),
    { FALCON_API: "http://127.0.0.1:8765" });
  await until("the demo app", async () => (await fetch(`${SITE}/api/account/state`)).ok, 90);
  const state = await (await fetch(`${SITE}/api/account/state`)).json();
  if (!state.setupRequired) throw new Error("The demo database is not empty. Is another copy using port 8765?");

  start(browser, ["--headless=new", "--disable-gpu", `--remote-debugging-port=${DEBUG_PORT}`, `--user-data-dir=${path.join(temp, "profile")}`,
    "--no-first-run", `--window-size=${WIDTH},${HEIGHT}`, "about:blank"], temp);
  const target = await until("the browser", async () => (await (await fetch(`http://127.0.0.1:${DEBUG_PORT}/json`)).json()).find((t) => t.type === "page"));
  socket = new WebSocket(target.webSocketDebuggerUrl);
  await new Promise((resolve, reject) => { socket.onopen = resolve; socket.onerror = reject; });
  socket.onmessage = (m) => {
    const d = JSON.parse(m.data);
    const w = waiting.get(d.id);
    if (!w) return;
    waiting.delete(d.id);
    if (d.error) w.reject(new Error(d.error.message)); else w.resolve(d.result);
  };
  await send("Emulation.setDeviceMetricsOverride", { width: WIDTH, height: HEIGHT, deviceScaleFactor: 1, mobile: false });

  const password = `Demo-${randomBytes(12).toString("base64url")}`;      // lives only as long as the temporary database

  await go("/login");
  await sees("Create the first administrator");
  await fill("Username", "demo.user");
  await fill("Password", password);
  await fill("Repeat the password", password);
  await click("button", "Create account");
  await until("sign-in", async () => !(await evaluate(`document.body.innerText.includes("Create the first administrator")`)));
  await send("Network.clearBrowserCookies");
  await go("/login");
  await sees("Sign in");
  await shot("sign-in");
  await fill("Username", "demo.user");
  await fill("Password", password);
  await click("button.big", "Sign in");
  await sleep(1200);
  await go("/workbench");

  await sees("Welcome to Falcon Scan");
  await shot("welcome");
  await click(".tabstrip button", "Help Hint");
  await sees("What Falcon Scan needs");
  await shot("help-hint");

  // Chapter 3: the first scan
  await click("button", "Create a new application");
  await newApplication("Power Automate cloud flows", "My first scan", practice("risky-flow.json"), { type: "wizard-type", files: "wizard-files" });
  await shot("properties");
  await scan();
  await shot("analysis");
  await click(".perspectives button", "Triage");
  await click("table.grid tr.row", "Hard-coded secret");
  await shot("triage");

  // Chapter 5: the model-driven app, before and after
  await click(".perspectives button", "Configuration");
  await click(".tabstrip button", "Welcome");
  await click("button", "Create a new application");
  await newApplication("Model-driven app (solution .zip)", "Claims app", practice("model-driven-risky.zip"), { files: "md-wizard" });
  await shot("md-properties");
  await scan();
  await click(".perspectives button", "Triage");
  await sees("25 finding(s)");
  await click("table.grid tr.row", "Role can act on behalf of another user");
  await shot("md-findings");
  await evaluate(`__type(__find(".filter-row input", ""), "MD-SEC-001")`);
  await sleep(300);
  await click("table.grid tr.row", "Hard-coded secret in the solution");
  await shot("md-secret");
  await evaluate(`__type(__find(".filter-row input", ""), "")`);

  await click(".perspectives button", "Configuration");
  await click(".tabstrip button", "Properties");
  await choose(".center-body input[type=file]", [practice("model-driven-fixed.zip")]);
  await click(".bottom .tabstrip button", "Console");
  await sees("flow file(s) added");
  await scan();
  await click(".perspectives button", "Triage");
  await click(".bottom .tabstrip button", "Changes");
  await sees("0 new · 23 fixed · 2 unchanged");
  await shot("md-changes");
}

let failed = false;
try {
  await run();
  console.log("screenshots done");
} catch (e) {
  failed = true;
  console.error("FAILED:", e.message);
  try { await shot("_failure"); console.error(`See ${path.join(OUT, "_failure.png")}`); } catch { /* no browser yet */ }
} finally {
  socket?.close();
  for (const c of children) c.kill();
  await sleep(1500);
  try { rmSync(temp, { recursive: true, force: true }); } catch { /* the browser can hold files for a moment */ }
  process.exit(failed ? 1 : 0);
}
