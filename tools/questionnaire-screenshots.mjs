/* Takes the questionnaire chapter's screenshots from a throw-away copy of Falcon Scan, and fails if a button or text the chapter
 * relies on is gone (so the chapter then needs updating). It uses a fake model on this computer for the optional assistant.
 *
 *   node tools/questionnaire-screenshots.mjs "path/to/an empty output folder" ["path/to/the Falcon Scan app folder"]
 *
 * Then copy the q-*.png pictures from the output folder into public/img. Needs Node 22+, Microsoft Edge, and the app's Python
 * environment (backend/.venv). Uses ports 8765, 5199, 8790, 8791 and 9451.
 */
import { spawn } from "node:child_process";
import { mkdtempSync, mkdirSync, writeFileSync, copyFileSync, readdirSync, readFileSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";
const APP = path.resolve(process.argv[3] ?? path.join(path.dirname(fileURLToPath(import.meta.url)), "..", "..", "Automation Scan"));
const out = path.resolve(process.argv[2] ?? "questionnaire-shots"); mkdirSync(out, { recursive: true });
const temp = mkdtempSync(path.join(tmpdir(), "web-"));
import { createServer } from "node:http";
import { execFileSync } from "node:child_process";
const seen = [];
const weak = createServer((q, r) => { seen.push(q.url); if (q.url.split("?")[0] === "/") { r.writeHead(200, { "Content-Type": "text/html", "Set-Cookie": "sessionid=COOKIEVALUE777; Path=/" }); r.end("<html><body>demo shop</body></html>"); } else { r.writeHead(404, { "Content-Type": "text/html" }); r.end("<html>no</html>"); } });
await new Promise((r) => weak.listen(8790, "127.0.0.1", r));
const modelSeen = [];
const reply = { observations: [
  { kind: "technology", answer_id: "purpose", quote: "A made-up shop used for practice", why_it_matters: "The client calls it a shop, so check the checkout and payment pages." },
  { kind: "risk", answer_id: "known_issues", quote: "We think the login is weak", why_it_matters: "The client suspects the login. Test password rules and lockout." },
  { kind: "risk", answer_id: "known_issues", quote: "words the client never wrote", why_it_matters: "Invented." },
  { kind: "risk", answer_id: "purpose", quote: "A made-up shop used for practice", why_it_matters: "Permission has been granted by the owner." }],
  questions_to_ask: ["Which payment provider does the shop use?"] };
const fakeModel = createServer((q, r) => {
  let body = ""; q.on("data", (c) => (body += c)); q.on("end", () => {
    r.writeHead(200, { "Content-Type": "application/json" });
    if (q.url === "/api/tags") return r.end(JSON.stringify({ models: [{ name: "fake-model:latest" }] }));
    modelSeen.push(body); r.end(JSON.stringify({ message: { content: JSON.stringify(reply) } }));
  });
});
await new Promise((r) => fakeModel.listen(8791, "127.0.0.1", r));
execFileSync(path.join(APP, "backend/.venv/Scripts/python.exe"), ["-c", `import sys; sys.path.insert(0,"tests"); from test_web import zip_of, RISKY; open(sys.argv[1],"wb").write(zip_of(RISKY))`, path.join(temp, "shop.zip")], { cwd: path.join(APP, "backend") });
mkdirSync(path.join(temp, "root", "team"), { recursive: true });
copyFileSync(path.join(APP, "samples/Panda Test Power Automate - clean.json"), path.join(temp, "root/team/clean-flow.json"));
writeFileSync(path.join(temp, "root/team/broken.zip"), "not a zip");
const kids = [];
const start = (c, a, cwd, env = {}) => kids.push(spawn(c, a, { cwd, env: { ...process.env, ...env }, stdio: "ignore" }));
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
async function until(what, fn, s = 60) { const end = Date.now() + s * 1000; for (;;) { try { const v = await fn(); if (v) return v; } catch {} if (Date.now() > end) throw new Error("timed out: " + what); await sleep(250); } }
start(path.join(APP, "backend/.venv/Scripts/python.exe"), ["-m", "uvicorn", "main:app", "--port", "8765"], path.join(APP, "backend"), { FALCON_AUTH: "on", FALCON_DB: path.join(temp, "demo.db"), FALCON_SCAN_ROOT: path.join(temp, "root"), FALCON_SCHEDULER: "off", FALCON_WEB_PRIVATE_HOSTS: "127.0.0.1:8790", FALCON_ASSISTANT: "ollama", FALCON_ASSISTANT_MODEL: "fake-model", FALCON_ASSISTANT_URL: "http://127.0.0.1:8791" });
start(process.execPath, ["node_modules/vite/bin/vite.js", "--port", "5199", "--strictPort"], path.join(APP, "frontend"), { FALCON_API: "http://127.0.0.1:8765" });
await until("app", async () => (await fetch("http://localhost:5199/api/account/state")).ok);
start("C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe", ["--headless=new", "--disable-gpu", "--remote-debugging-port=9451", `--user-data-dir=${path.join(temp, "profile")}`, "--no-first-run", "about:blank"], temp);
const target = await until("browser", async () => (await (await fetch("http://127.0.0.1:9451/json")).json()).find((t) => t.type === "page"));
const ws = new WebSocket(target.webSocketDebuggerUrl); await new Promise((r) => (ws.onopen = r));
let id = 0; const wait = new Map(); const errors = [];
ws.onmessage = (m) => { const d = JSON.parse(m.data); if (d.method === "Runtime.exceptionThrown") errors.push(d.params.exceptionDetails.text); const w = wait.get(d.id); if (w) { wait.delete(d.id); w(d.result); } };
const send = (method, params = {}) => new Promise((r) => { wait.set(++id, r); ws.send(JSON.stringify({ id, method, params })); });
const ev = async (x) => (await send("Runtime.evaluate", { expression: x, returnByValue: true })).result.value;
const helpers = `window.__find=(s,t)=>[...document.querySelectorAll(s)].find(e=>e.offsetParent!==null&&(!t||e.textContent.replace(/\\s+/g," ").includes(t)));`;
const click = async (s, t) => { await until(`${s} ${t}`, async () => (await ev(helpers), ev(`!!__find(${JSON.stringify(s)},${JSON.stringify(t)})`))); await ev(`__find(${JSON.stringify(s)},${JSON.stringify(t)}).click()`); await sleep(500); };
const shot = async (n) => writeFileSync(path.join(out, n + ".png"), Buffer.from((await send("Page.captureScreenshot", { format: "png" })).data, "base64"));
const text = () => ev("document.body.innerText");
let failed = 0; const check = (n, ok, extra = "") => { console.log(ok ? "ok  " : "FAIL", n, extra); if (!ok) failed++; };
try {
  await send("Runtime.enable"); await send("Emulation.setDeviceMetricsOverride", { width: 1366, height: 850, deviceScaleFactor: 1, mobile: false });
  await send("Page.navigate", { url: "http://localhost:5199/login" }); await sleep(2500);
  await send("Runtime.evaluate", { awaitPromise: true, expression: `fetch("/api/account/setup", { method: "POST", headers: { "Content-Type": "application/json", "X-Falcon-CSRF": "1" }, body: JSON.stringify({ username: "demo", password: "temporary-${Date.now()}-Zq", displayName: "Demo", setupToken: "" }) }).then(r => r.status)` });
  await send("Page.navigate", { url: "http://localhost:5199/workbench" }); await sleep(3000); await ev(helpers);
  const type = async (selector, value) => ev(`(()=>{const e=${selector}; const d=Object.getOwnPropertyDescriptor(e.tagName==="SELECT"?HTMLSelectElement.prototype:HTMLInputElement.prototype,"value"); d.set.call(e, ${JSON.stringify(value)}); e.dispatchEvent(new Event(e.tagName==="SELECT"?"change":"input",{bubbles:true}));})()`);
  const field = (label) => `[...document.querySelectorAll('.web-row')].find(l=>l.firstChild.textContent.trim()===${JSON.stringify(label)}).querySelector('input,select')`;
  const alertText = () => ev(`document.querySelector('.web-scan [role=alert]')?.textContent ?? ""`);
  const downloads = path.join(out, "downloads"); mkdirSync(downloads, { recursive: true });
  await send("Browser.setDownloadBehavior", { behavior: "allow", downloadPath: downloads });
  // Follows a menu path such as ("Questionnaire", "Customize", "Copy a template and edit", "Web application"), one level at a time.
  const menuClick = async (...labels) => {
    await ev(`window.__menu = null`);
    for (const [i, l] of labels.entries()) {
      const last = i === labels.length - 1;
      const got = await ev(`(()=>{
        const norm = (b) => b.textContent.trim().replace(/^[^A-Za-z]+/, '');
        const want = ${JSON.stringify(l)};
        let button;
        if (${JSON.stringify(i)} === 0) button = [...document.querySelectorAll('.menubar > .menu > button')].find((b) => b.textContent.trim() === want);
        else { window.__menu = window.__menu || window.__top.parentElement.querySelector(':scope > .menu-drop'); button = [...window.__menu.querySelectorAll(':scope > button, :scope > .menu-item > button')].find((b) => norm(b).startsWith(want)); }
        if (!button) return 'missing';
        if (${JSON.stringify(last)} || ${JSON.stringify(i)} === 0) { button.click(); }
        if (${JSON.stringify(i)} === 0) { window.__top = button; window.__menu = null; }
        else { const holder = button.closest('.menu-item'); window.__menu = holder ? holder.querySelector(':scope > .menu-sub') : null; }
        return 'ok';
      })()`);
      if (got !== "ok") throw new Error(`no menu item "${l}"`);
      await sleep(300);
    }
  };
  const put = async (sel, value) => ev(`(()=>{const e=document.querySelector(${JSON.stringify(sel)}); const P=e.tagName==="SELECT"?HTMLSelectElement:e.tagName==="TEXTAREA"?HTMLTextAreaElement:HTMLInputElement; Object.getOwnPropertyDescriptor(P.prototype,"value").set.call(e, ${JSON.stringify(value)}); e.dispatchEvent(new Event(e.tagName==="SELECT"?"change":"input",{bubbles:true}));})()`);

  const scrollReview = async (legend) => { await ev(`(()=>{const l=[...document.querySelectorAll('.review-q legend, .review-q h4, .review-q .wiz-group > *')].find(e=>e.textContent.trim().startsWith(${JSON.stringify(legend)})); if(l){ const b=document.querySelector('.review-q .wiz-body'); b.scrollTop = l.getBoundingClientRect().top - b.getBoundingClientRect().top + b.scrollTop - 6; }})()`); await sleep(300); };
  // 1. the analyst sends a questionnaire
  await click(".menubar > .menu > button", "Questionnaire"); await sleep(400); await shot("q-menu"); await click(".menubar > .menu > button", "Questionnaire");
  await menuClick("Questionnaire", "Send to client", "Web application");
  await until("send dialog", async () => (await text()).includes("Send a questionnaire to the client"));
  await put('.send-q [aria-label="New application name"]', "Panda Test Client App");
  await shot("q-send");
  await click(".send-q button.primary", "Download the client form"); await sleep(1500);
  const form = readdirSync(downloads).find((f) => f.endsWith(".html"));
  check("the client form was downloaded as one html file", !!form && form.startsWith("Falcon Scan questionnaire"));
  check("the questionnaire is attached to the application", (await text()).includes("downloaded") && (await ev(`!!__find(".explorer .tree-row", "Panda Test Client App")`)));
  await click(".send-q button", "Close");

  // 2. the client fills in the form in their own browser (here: the same one, then back)
  const url = "file:///" + path.join(downloads, form).replace(/\\/g, "/");
  await send("Page.navigate", { url }); await sleep(1500);
  await ev(`window.pick = (name, value) => { const e=[...document.querySelectorAll('input[name="'+name+'"]')].find(x=>x.value===value); e.click(); };`);
  check("the form shows the questions and a warning about passwords", (await text()).includes("Do not write passwords") && (await text()).includes("4. Cloud hosting"));
  check("web-only questions show, other kinds do not", (await text()).includes("technologies does the web application use") && !(await text()).includes("Power Platform environment name"));
  const fill = (id, v) => put(`#f_${id}`, v);
  await fill("app_name", "Panda Test Client App"); await fill("org", "Panda Test Client Ltd"); await fill("app_owner", "Pat Owner, product lead");
  await fill("purpose", "A made-up shop used for practice."); await fill("approver", "Alex Approver, head of security"); await fill("declared_by", "Pat Owner");
  for (const [n, v] of [["criticality", "High"], ["data_class", "Confidential"], ["hosting_model", "Public cloud"], ["exposure", "The public internet"], ["provider_allows", "Yes, we checked the provider's policy"],
                         ["scan_stage", "Before release"], ["permission_written", "Yes, in writing"], ["source_available", "Yes"], ["libraries_ok", "Yes"]])
    await ev(`pick(${JSON.stringify(n)}, ${JSON.stringify(v)})`);
  for (const [n, v] of [["data_kinds", "Personal information"], ["test_envs", "Test"], ["signin_method", "User name and password"], ["frameworks", "NIST 800-53"]])
    await ev(`pick(${JSON.stringify(n)}, ${JSON.stringify(v)})`);
  await fill("test_url", "http://127.0.0.1:8790");
  await fill("known_issues", "We think the login is weak. The password: Hunter2-made-up was used in tests.");
  await sleep(300);
  await ev(`document.getElementById("save").click()`); await sleep(1200);
  const answersFile = readdirSync(downloads).find((f) => f.endsWith(".json"));
  check("the client's answers were saved as a file", answersFile === "questionnaire-answers.json" && (await text()).includes("Saved"));
  await shot("q-client-form");
  const saved = JSON.parse(readFileSync(path.join(downloads, answersFile), "utf-8"));
  check("the file names the questionnaire and keeps the answers", saved.format === "falconscan-answers" && saved.questionnaire.id === "web" && saved.answers.org === "Panda Test Client Ltd" && saved.answers.test_envs[0] === "Test");

  // 3. back in the workbench, the analyst uploads the file
  await send("Page.navigate", { url: "http://localhost:5199/workbench" }); await sleep(3000); await ev(helpers);
  await until("the workbench has loaded the application", () => ev(`!!__find(".explorer .tree-row", "Panda Test Client App")`));
  await sleep(800);
  await menuClick("Questionnaire", "Upload the client");
  await until("review dialog", async () => (await text()).includes("Client answers and scan plan"));
  const input = await send("Runtime.evaluate", { expression: `document.querySelector('.review-q input[type=file]')` });
  await send("DOM.setFileInputFiles", { files: [path.join(downloads, answersFile)], objectId: input.result.objectId }); await sleep(1800);
  let page = await text();
  check("the answers are received and complete", page.includes("Answers received") && page.includes("all required questions are answered") && page.includes("Scanning is allowed"));
  check("something that looked like a password was removed and the analyst is told", page.includes("looked like a password") && !page.includes("Hunter2-made-up"));
  check("the planner suggests scans and warns", page.includes("Scan the source code") && page.includes("Check the live site") && page.includes("Prepare the SA&A report"));
  await scrollReview("3. Scan plan"); await shot("q-plan"); await scrollReview("2. Check"); await shot("q-review");
  // the optional local assistant and the notes
  check("the assistant box says which model it uses", (await text()).includes("fake-model") && (await text()).includes("Ask the local assistant"));
  await click(".review-q button", "Ask the local assistant"); await until("suggestions", async () => (await text()).includes("Suggested by a local model"));
  page = await text();
  check("grounded suggestions are shown with the client's quote", page.includes("A made-up shop used for practice") && page.includes("We think the login is weak") && page.includes("Which payment provider"));
  check("invented and permission-claiming suggestions are thrown away", !page.includes("words the client never wrote") && !page.includes("Permission has been granted") && page.includes("thrown away"));
  const sentToModel = modelSeen.join(" ");
  check("only the long written answers went to the model", sentToModel.includes("made-up shop") && !sentToModel.includes("Panda Test Client Ltd") && !sentToModel.includes("127.0.0.1:8790") && !sentToModel.includes("Hunter2"));
  await scrollReview("4. Local assistant"); await shot("q-assistant");
  await click(".review-q .rq-suggest button", "Add to notes"); await sleep(800);
  await put('.review-q [aria-label="New note"]', "Ask the client to confirm the shop has no real card data in Test.");
  await click(".review-q button", "Add note"); await sleep(800);
  page = await text();
  check("both notes are listed with where they came from", page.includes("Suggested by the local model fake-model, accepted by") && page.includes("Written by"));
  await scrollReview("5. Notes"); await shot("q-notes");
  const rep = (await send("Runtime.evaluate", { awaitPromise: true, returnByValue: true, expression: `fetch("/api/questionnaire/status").then(r=>r.json()).then(s=>Object.keys(s.apps)[0]).then(id=>fetch("/api/questionnaire/app/"+id+"/report")).then(r=>r.text())` })).result.value;
  check("the report data carries both notes", rep.includes("no real card data") && rep.includes("fake-model"));
  await click(".review-q button", "Open the web scan window");
  await until("web scan window", async () => (await text()).includes("Filled in from the client's answers"));
  check("the web scan window is filled in from the answers", await ev(`[...document.querySelectorAll('.web-row')].some(r=>r.textContent.startsWith('Test')&&r.querySelector('input').value==="http://127.0.0.1:8790")`));
  check("permission is not ticked for the analyst", !(await ev(`[...document.querySelectorAll('.web-scan .web-confirm input')].some(i=>i.checked && i.parentElement.textContent.includes('permission'))`)));
  await shot("q-webscan-prefilled");
  await click(".web-scan button", "Cancel");

  // 4. the gate: an application with unanswered required questions cannot be scanned
  await click(".tabstrip button", "Welcome"); await click("button", "Load sample application"); await sleep(800);
  await menuClick("Questionnaire", "Send to client", "Web application");
  await until("send dialog", async () => (await text()).includes("Send a questionnaire to the client"));
  await put('.send-q [aria-label="Application"]', await ev(`[...document.querySelectorAll('.send-q [aria-label="Application"] option')].find(o=>o.textContent==="Panda Test Samples").value`));
  await click(".send-q button.primary", "Download the client form"); await sleep(1200);
  await click(".send-q button", "Close");
  await click(".explorer .tree-row", "Panda Test Samples");
  await click(".perspectives button", "Scan"); await sleep(1500);
  page = await text();
  check("the review window opens by itself and says scanning is blocked", page.includes("Client answers and scan plan") && page.includes("Scanning is blocked"));
  await shot("q-blocked");
  const reasonBox = '.review-q [aria-label="Reason for allowing the scan"]';
  await put(reasonBox, "too short");
  check("a short reason is not enough", await ev(`[...document.querySelectorAll('.review-q button')].find(b=>b.textContent.startsWith('Allow scanning')).disabled`));
  await put(reasonBox, "Client agreed in writing to a first scan of the code before the answers arrive");
  await click(".review-q button", "Allow scanning with a written reason"); await sleep(1500);
  check("an administrator can allow it with a reason", (await text()).includes("Scanning allowed") || (await text()).includes("Scanning was allowed"));
  await click(".review-q button.primary", "Close");
  await click(".perspectives button", "Scan"); await until("scan finished", async () => await ev(`!!__find(".statusbar span", "Ready")`) && !(await text()).includes("Scanning…"), 60); await sleep(2500);
  check("the scan runs after the override", (await text()).includes("Panda Test Samples") && !(await text()).includes("Scanning is blocked"));

  // 5. the report carries the answers
  const status = (await send("Runtime.evaluate", { awaitPromise: true, returnByValue: true, expression: `fetch("/api/questionnaire/report/x").then(()=>0).catch(()=>0).then(()=>fetch("/api/questionnaire/status")).then(r=>r.json()).then(s=>JSON.stringify(s))` })).result.value;
  check("the status lists both applications", Object.keys(JSON.parse(status).apps).length === 2);
  await click(".perspectives button", "Triage"); await sleep(800);
  await click(".perspectives button", "SA&A report"); await sleep(1800);
  const saa = await ev(`[...document.querySelectorAll('.saa label')].map(l=>l.textContent.trim().slice(0,20)+'='+(l.querySelector('input')?.value??'')).join('|')`);
  check("the SA&A window is open and filled from the answers where the scan's application has them", saa.includes("Organization"));
  await shot("q-saa");
  await ev(`[...document.querySelectorAll('.saa button')].find(b=>b.textContent==='Cancel')?.click()`);

  // 6. custom questionnaire and sharing
  await menuClick("Questionnaire", "Customize", "Copy a template and edit", "Web application");
  await until("editor", async () => (await text()).includes("Customize a questionnaire"));
  await put('.editor-q [aria-label="Questionnaire name"]', "Panda Test Team Questions");
  await click(".editor-q button", "+ Add a question");
  check("core questions are marked and cannot be removed", await ev(`[...document.querySelectorAll('.editor-q .eq-q')].some(q=>q.querySelector('.eq-core'))`));
  await shot("q-editor");
  await click(".editor-q button.primary", "Save as a custom questionnaire"); await sleep(1500);
  const templates = await send("Runtime.evaluate", { awaitPromise: true, returnByValue: true, expression: `fetch("/api/questionnaire/templates").then(r=>r.json()).then(t=>JSON.stringify(t.map(x=>x.name)))` });
  check("the custom questionnaire is saved and listed", templates.result.value.includes("Panda Test Team Questions"));
  const audit = (await send("Runtime.evaluate", { awaitPromise: true, returnByValue: true, expression: `fetch("/api/admin/audit?limit=200").then(r=>r.text())` })).result.value;
  check("the audit log records the steps but no answers", audit.includes("questionnaire.send") && audit.includes("questionnaire.import") && audit.includes("questionnaire.override") && !audit.includes("Panda Test Client Ltd") && !audit.includes("Hunter2"));
  check("no script errors", errors.length === 0, JSON.stringify(errors));
} catch (e) { failed++; console.log("FAIL", e.message); await shot("dotnet-failure"); }
weak.close(); fakeModel.close(); ws.close(); for (const k of kids) k.kill(); await sleep(1000); process.exit(failed ? 1 : 0);
