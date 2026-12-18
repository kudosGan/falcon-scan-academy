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
  await newApplication("Power Automate cloud flows", "Panda Test Flow", practice("panda-test-flow.json"), { type: "wizard-type", files: "wizard-files" });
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
  await newApplication("Model-driven app (solution .zip)", "Panda Test Model-driven App", practice("panda-test-model-driven-risky.zip"), { files: "md-wizard" });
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
  await choose(".center-body input[type=file]", [practice("panda-test-model-driven-fixed.zip")]);
  await click(".bottom .tabstrip button", "Console");
  await sees("flow file(s) added");
  await scan();
  await click(".perspectives button", "Triage");
  await click(".bottom .tabstrip button", "Changes");
  await sees("0 new · 24 fixed · 2 unchanged");
  await shot("md-changes");

  // Chapter 6: the Power Automate order flows, auto-fix, then before and after
  await click(".perspectives button", "Configuration");
  await click(".tabstrip button", "Welcome");
  await click("button", "Create a new application");
  await newApplication("Power Platform solution package", "Panda Test Power Automate", practice("panda-test-power-automate-risky.zip"));
  await scan();
  await click(".perspectives button", "Triage");
  await sees("11 finding(s)");
  await click(".bottom .tabstrip button", "Findings");
  await click("table.grid tr.row", "HTTP trigger open to anyone");
  await shot("pa-findings");

  await click(".perspectives button", "Configuration");
  await evaluate(`__find(".explorer .tree-row", "Panda Test Power Automate").querySelector(".tw").click()`);
  await sees("Send order to partner.json");
  await evaluate(`(() => { const row = __find(".explorer .tree-row", "Send order to partner.json"), r = row.getBoundingClientRect();
    row.dispatchEvent(new MouseEvent("contextmenu", { bubbles: true, cancelable: true, clientX: r.left + 90, clientY: r.top + 10 })); })()`);
  await sees("Generate fixed copy");
  await shot("pa-autofix-menu");
  await send("Browser.setDownloadBehavior", { behavior: "allow", downloadPath: temp });     // the copy stays in the throw-away folder
  await click("button, [role=menuitem], li, .ctx-item", "Generate fixed copy");
  await sees("Findings 7 -> 5 (High 3 -> 2)");
  await evaluate(`(() => { const c = document.querySelector(".console"); c.scrollTop = c.scrollHeight; })()`);
  await shot("pa-autofix-console");

  await click(".explorer .tree-row", "Panda Test Power Automate");
  await click(".tabstrip button", "Properties");
  await choose(".center-body input[type=file]", [practice("panda-test-power-automate-fixed.zip")]);
  await click(".bottom .tabstrip button", "Console");
  await sees("2 flow file(s) added");
  await sleep(600);
  await scan();
  await click(".perspectives button", "Triage");
  await click(".bottom .tabstrip button", "Changes");
  await sees("1 new · 9 fixed · 2 unchanged");
  await shot("pa-changes");

  // Chapters 7 to 9: one picture of each platform's risky practice file
  async function platform(type, name, file, count, row, picture) {
    await click(".perspectives button", "Configuration");
    await click(".tabstrip button", "Welcome");
    await click("button", "Create a new application");
    await newApplication(type, name, practice(file));
    await scan();
    await click(".perspectives button", "Triage");
    await sees(`${count} finding(s)`);
    await click(".bottom .tabstrip button", "Findings");
    await click("table.grid tr.row", row);
    if (picture) await shot(picture);
  }
  await platform("UiPath", "Panda Test UiPath", "panda-test-uipath-risky.zip", 12, "Hard-coded credential", "rpa-findings");
  await platform("n8n workflow", "Panda Test n8n", "risky/panda-test-n8n.json", 10, "Webhook trigger open to anyone", "n8n-findings");
  await platform("MCP server configuration", "Panda Test MCP", "risky/panda-test-mcp.json", 11, "Hard-coded secret", "mcp-findings");

  // chapter 9 quotes the auto-fix totals, so check them on the real screen
  await click(".perspectives button", "Configuration");
  await evaluate(`__find(".explorer .tree-row", "Panda Test MCP").querySelector(".tw").click()`);
  await sees("panda-test-mcp.json");
  await evaluate(`(() => { const row = __find(".explorer .tree-row", "panda-test-mcp.json"), r = row.getBoundingClientRect();
    row.dispatchEvent(new MouseEvent("contextmenu", { bubbles: true, cancelable: true, clientX: r.left + 90, clientY: r.top + 10 })); })()`);
  await click("[role=menuitem]", "Generate fixed copy");
  await click(".bottom .tabstrip button", "Console");
  await sees("Findings 11 -> 8 (High 6 -> 4)");

  // every "prove the fix" step in chapters 7 to 9
  async function rescan(app, file, added, summary) {
    await click(".perspectives button", "Configuration");
    await click(".explorer .tree-row", app);
    await click(".tabstrip button", "Properties");
    await choose(".center-body input[type=file]", [practice(file)]);
    await click(".bottom .tabstrip button", "Console");
    await sees(`${added} flow file(s) added`);
    await sleep(500);
    await scan();
    await click(".perspectives button", "Triage");
    await click(".bottom .tabstrip button", "Changes");
    await sees(summary);
    console.log("  checked", app, summary);
  }
  await rescan("Panda Test MCP", "fixed/panda-test-mcp.json", 1, "0 new · 12 fixed · 0 unchanged");
  await rescan("Panda Test UiPath", "panda-test-uipath-fixed.zip", 2, "0 new · 11 fixed · 1 unchanged");
  await rescan("Panda Test n8n", "fixed/panda-test-n8n.json", 1, "0 new · 9 fixed · 1 unchanged");

  await platform("AI agent definition", "Panda Test AI Agent", "risky/panda-test-ai-agent.json", 14, "Prompt-injection path", "agent-findings");
  await rescan("Panda Test AI Agent", "fixed/panda-test-ai-agent.json", 1, "0 new · 15 fixed · 1 unchanged");
  await platform("Make scenario blueprint", "Panda Test Make", "panda-test-make.json", 7, "Webhook trigger", "");   // chapter 8 quotes the count; no picture
  await platform("Automation Anywhere", "Panda Test Automation Anywhere", "risky/panda-test-automation-anywhere.bot", 3, "Hard-coded credential", "aa-findings");
  await platform("Blue Prism", "Panda Test Blue Prism", "risky/panda-test-blue-prism.bpprocess", 3, "Hard-coded credential", "bp-findings");
  await rescan("Panda Test Automation Anywhere", "fixed/panda-test-automation-anywhere.bot", 1, "0 new · 3 fixed · 0 unchanged");
  await rescan("Panda Test Blue Prism", "fixed/panda-test-blue-prism.bpprocess", 1, "0 new · 3 fixed · 0 unchanged");

  // The web applications chapter: the setup window, the findings, then the fixed code in the same application
  async function webDialog(name, file, picture, beforeScan) {
    await fill(name ? "Application name" : "", name ?? "", ".web-row").catch((e) => { if (name) throw e; });
    await choose(".web-scan input[type=file]", [practice(file)]);
    await sleep(400);
    if (beforeScan) await beforeScan();
    if (picture) await shot(picture);
    await click(".web-scan button.primary", "Scan");
    await sleep(1500);
    await until("the scan to finish", () => evaluate(`!!__find(".statusbar span", "Ready")`));
    await sleep(2500);
    await click(".perspectives button", "Triage");
  }
  await click(".perspectives button", "Configuration");
  await click(".tabstrip button", "Welcome");
  await click("button", "Create a new application");
  await click(".wiz-radio", "Web, Node or C#/.NET application");
  await click(".wiz-foot button", "Next");
  await sees("Web application scan");
  await webDialog("Panda Test Web Shop", "panda-test-web-shop-risky.zip", "web-dialog");
  await sees("15 finding(s)");
  await click(".bottom .tabstrip button", "Findings");
  await click("table.grid tr.row", "Database query built from request input");
  await shot("web-findings");
  await click(".perspectives button", "Configuration");
  await click(".tabstrip button", "Welcome");
  await click("button", "Scan a web application");
  await evaluate(`(() => { const s = document.querySelector(".web-scan select"); const o = [...s.options].find((x) => x.textContent === "Panda Test Web Shop");
    Object.getOwnPropertyDescriptor(HTMLSelectElement.prototype, "value").set.call(s, o.value); s.dispatchEvent(new Event("change", { bubbles: true })); })()`);
  await sleep(300);
  await webDialog(null, "panda-test-web-shop-fixed.zip", "");
  await click(".bottom .tabstrip button", "Changes");
  await sees("0 new · 15 fixed · 1 unchanged");
  console.log("  checked Panda Test Web Shop 0 new · 15 fixed · 1 unchanged");

  // API description and cloud setup files, then the library check (this one asks OSV.dev, so it needs the internet)
  async function newWebApplication() {
    await click(".perspectives button", "Configuration");
    await click(".tabstrip button", "Welcome");
    await click("button", "Create a new application");
    await click(".wiz-radio", "Web, Node or C#/.NET application");
    await click(".wiz-foot button", "Next");
    await sees("Web application scan");
    await evaluate(`(() => { const s = document.querySelector(".web-scan select"); if (!s) return;
      Object.getOwnPropertyDescriptor(HTMLSelectElement.prototype, "value").set.call(s, ""); s.dispatchEvent(new Event("change", { bubbles: true })); })()`);
    await sleep(300);
  }
  await newWebApplication();
  await webDialog("Panda Test Web API and Cloud", "panda-test-web-api-cloud-risky.zip", "");
  await sees("7 finding(s)");
  await click(".bottom .tabstrip button", "Findings");
  await click("table.grid tr.row", "Network open to the whole internet");
  await shot("web-cloud-findings");
  await click(".perspectives button", "Configuration");
  await click(".tabstrip button", "Welcome");
  await click("button", "Scan a web application");
  await evaluate(`(() => { const s = document.querySelector(".web-scan select"); const o = [...s.options].find((x) => x.textContent === "Panda Test Web API and Cloud");
    Object.getOwnPropertyDescriptor(HTMLSelectElement.prototype, "value").set.call(s, o.value); s.dispatchEvent(new Event("change", { bubbles: true })); })()`);
  await sleep(300);
  await webDialog(null, "panda-test-web-api-cloud-fixed.zip", "");
  await click(".bottom .tabstrip button", "Changes");
  await sees("0 new · 10 fixed · 0 unchanged");
  console.log("  checked Panda Test Web API and Cloud 0 new · 10 fixed · 0 unchanged");
  await newWebApplication();
  await webDialog("Panda Test Libraries", "panda-test-web-libraries.zip", "web-libraries-dialog",
    () => evaluate(`document.querySelector(".web-confirm input").click()`));
  await click(".bottom .tabstrip button", "Findings");
  await click("table.grid tr.row", "Library with a known vulnerability");
  await shot("web-library-findings");

  // Report dialog, rule library, custom rules, schedules, users and audit log, rule library, custom rules, schedules, users and audit log
  await click(".perspectives button", "SA&A report");
  await sees("Control mapping");
  await shot("report-dialog");
  await click(".saa-foot button", "Cancel");
  await click(".perspectives button", "Configuration");
  await click("button", "View");
  await click("button, [role=menuitem], li, .menu-item", "Pattern Rule Library");
  await sees("Related controls");
  await evaluate(`__find(".rules-filter", "Bundle").scrollIntoView()`);
  await shot("rule-library");
  await click(".rules-tab button", "+ Add custom rule");
  await fill("", "Retired server", ".rules-table tbody tr td:nth-child(3)");
  await fill("", "old-sql-01", ".rules-table tbody tr td:nth-child(4)");
  await evaluate(`document.querySelector("#custom-rules").scrollIntoView()`);
  await shot("custom-rules");
  await click(".tabstrip button", "Schedules");
  await sees("New schedule");
  await evaluate(`__type(__find(".admin-form input[placeholder=Name]", ""), "Daily order check")`);
  await click(".admin-form button", "Create schedule");
  await sees("created");
  await click("button", "Run now");
  await sees("ran.");
  await shot("schedules");
  await click(".wb-title button", "Administration");
  await sees("Add a user");
  await shot("admin-users");
  await click(".subtabs button", "Audit log");
  await sees("Log intact");
  await shot("audit-log");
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
