import "./Lesson.css";
import Callout from "../components/Callout";
import CodeBlock from "../components/CodeBlock";
import DataTable from "../components/DataTable";
import Downloads from "../components/Downloads";
import Figure from "../components/Figure";
import Heading from "../components/Heading";
import Key from "../components/Key";
import Question from "../components/Question";
import SectionLink from "../components/SectionLink";

export default function ModelDrivenApps() {
  return (
    <>
      <Callout kind="goal" title="After this lesson you can">
      <ul><li>export a model-driven app as a solution file</li><li>scan it</li><li>fix a problem and prove with a second scan that it is gone</li></ul>
      <p>About 25 minutes. You can do the practice without a Power Apps account.</p></Callout>

      <Callout kind="warn" title="Know this first">Model-driven scanning has been tested on made-up solutions, not yet confirmed on a real export. When you scan your own app, compare the results with what you know is in it.</Callout>

      <Heading id="what-is-scanned">What Falcon Scan looks at</Heading>
      <p>A model-driven app is built from parts. Falcon Scan reads them from the app's <b>solution</b>, which is the package Power Platform uses to move an app between environments.</p>
      <DataTable
              head={["Part", "In plain words", "Examples of what is flagged"]}
              rows={[
                ["Security roles", "Who may do what", "Acting as another user, administration rights, changing everyone's records"],
                ["Apps, tables and columns", "The screens and the data", "Sensitive-looking data without column security, stored passwords, auditing off"],
                ["Web resources", "JavaScript and HTML files", <>Typed keys, unsafe HTML, <code>eval</code>, old code</>],
                ["Plug-ins and environment variables", "Server code and settings", "No sandbox, running as a chosen user, typed secrets"],
                ["Cloud flows", "Automations in the solution", "Each flow is scanned on its own"],
              ]}
            />
      <p><b>Not analysed:</b> canvas apps, custom components (PCF), compiled plug-in code, classic workflows and business rules. Who is assigned to a role and your environment's settings are not in a solution.</p>

      <Heading id="export">Export your own app</Heading>
      <p>For the practice, skip to <SectionLink section="practice">the claims app</SectionLink>. Menu names can differ slightly between versions.</p>
      <ol>
      <li>Go to <a href="https://make.powerapps.com" target="_blank" rel="noopener noreferrer">make.powerapps.com</a> and choose the <b>development</b> environment where the app was built.</li>
      <li>Open <b>Solutions</b>. Open the solution that holds the app, or create one with <b>New solution</b>.</li>
      <li>Use <b>Add existing</b> to add anything missing from the table below.</li>
      <li>Choose <b>Publish all customizations</b>, if shown.</li>
      <li>Choose <b>Export solution</b>. Pick <b>Unmanaged</b> for a development review, or <b>Managed</b> to check the package you will deploy.</li>
      <li>Choose <b>Download</b> when it is ready. Keep the file zipped.</li>
      </ol>
      <DataTable
              head={["Add", "Where under \"Add existing\""]}
              rows={[
                ["The app", "App ▸ Model-driven app"],
                ["Tables and their columns", "Table (include the columns or all table objects)"],
                ["Security roles", "Security ▸ Security role"],
                ["JavaScript and HTML files", "More ▸ Web resource"],
                ["Cloud flows", "Automation ▸ Cloud flow"],
                ["Environment variables", "More ▸ Environment variable"],
                ["Plug-ins and their steps", "Under More"],
              ]}
            />
      <Callout kind="warn" title="What you leave out is not checked">Adding only the app does not bring everything it uses. Check security roles and web resources in particular.</Callout>
      <Callout kind="tip" title="Cannot export?">Ask your Power Platform administrator or the developer for the solution <code>.zip</code>. A managed copy installed in test or production generally cannot be exported again.</Callout>
      <Callout kind="warn" title="Protect the file">It can hold internal addresses and secrets. Scan only apps you are allowed to review, and do not share the file or paste its contents into chats.</Callout>

      <Heading id="practice">Practice: the claims app</Heading>
      <p>Imagine you are reviewing a made-up insurance <b>claims app</b> before it goes live. It has been built with deliberate mistakes. Every password and key in it is fake.</p>
      <Downloads files={[{ file: "panda-test-model-driven-risky.zip", label: "Download the risky app" }, { file: "panda-test-model-driven-fixed.zip", label: "Download the fixed app" }]} />
      <p>These two files are simplified practice files for Falcon Scan. Do not import them into Power Apps.</p>

      <Heading id="step-scan">Step 1: scan the risky app</Heading>
      <ol>
      <li>Create a new application. Choose <b>Model-driven app (solution .zip)</b>.</li>
      <li>Name it <code>Panda Test Model-driven App</code>, click <Key>Files…</Key> and choose <code>panda-test-model-driven-risky.zip</code>.</li>
      </ol>
      <Figure image="md-wizard.png" alt="The wizard after loading the model-driven solution file" />
      <ol start={3}>
      <li>Click <Key>Finish</Key>. The file list shows <b>ClaimsDemo - model-driven</b>.</li>
      </ol>
      <Figure image="md-properties.png" alt="The Properties tab listing the model-driven item" caption={"The solution's model-driven parts appear as one item. Cloud flows, when a solution has them, are listed separately."} />
      <ol start={4}>
      <li>Click <Key>▶ Scan</Key>, then <Key>Triage</Key>.</li>
      </ol>
      <Callout kind="check" title="Check your result">You should see <b>26 findings</b>: 9 High, 11 Medium and 6 Low.</Callout>
      <Figure image="md-findings.png" alt="Twenty-five findings, with the role that can act on behalf of another user selected" />

      <Heading id="step-script">Step 2: investigate a password in JavaScript</Heading>
      <p>Type <code>MD-SEC-001</code> in the search box above the findings. Select the one whose description names <code>new_/scripts/claimform.js</code>.</p>
      <Figure image="md-secret.png" alt="The hard-coded secret finding for claimform.js, with the value hidden" caption={"Falcon Scan names the file and the line, and hides the value."} />
      <p>Here is the start of the risky script:</p>
      <CodeBlock code={"function onLoad(executionContext) {\n  var apiKey = \"…a key typed here…\";                               // anyone using the app can read this\n  var name = Xrm.Page.getAttribute(\"new_name\").getValue();         // old, deprecated code\n  document.getElementById(\"note\").innerHTML = name;                // data inserted as HTML\n  eval(name);                                                      // data run as code\n  localStorage.setItem(\"authToken\", name);                         // token saved in the browser\n  window.parent.postMessage({ claim: name }, \"*\");                 // message sent to any website"} />
      <p><b>Why it matters:</b> a web resource is sent to the user's browser. A key inside it is not a secret.</p>
      <p>The corrected script keeps no key, uses the supported form context, and shows the text with a form notification:</p>
      <CodeBlock code={"function onLoad(executionContext) {\n  var formContext = executionContext.getFormContext();\n  var name = formContext.getAttribute(\"new_name\").getValue();\n  formContext.ui.setFormNotification(\"Claim: \" + name, \"INFO\", \"claimName\");\n}"} />
      <p>If the app really must call an outside service with a key, the call belongs on the server, for example in a custom API or plug-in that keeps the secret away from the browser.</p>
      <Callout kind="warn" title="In real life, change the key too">A key that was in a script must be treated as stolen. Replace it with a new one.</Callout>

      <Heading id="step-others">Step 3: what else was wrong</Heading>
      <DataTable
              head={["Problem in the risky app", "What the fixed app does"]}
              rows={[
                ["A role can act on behalf of another user", "The role is removed"],
                ["\"Claims Admin\" can change roles and scripts, and bulk delete", "Those rights are removed"],
                ["\"Claims Clerk\" can change and delete every claim in the organisation", "Access is limited to the business unit"],
                ["The app names no security role", "It is limited to a role"],
                ["Date of birth has no column security", "Column security is on"],
                ["A column stores a portal password", "The column is removed"],
                ["Auditing is off for claims", "Auditing is on"],
                ["An old jQuery library is bundled", "The library is removed"],
                ["The plug-in has full trust, runs as a chosen user and has a typed secret", "It is sandboxed, runs normally, and the secret is gone"],
                ["An environment variable holds a typed key", "It becomes a secret-type variable with nothing typed in"],
              ]}
            />

      <Heading id="step-rescan">Step 4: prove the fix with a second scan</Heading>
      <ol>
      <li>Click <Key>Configuration</Key>, select <b>Panda Test Model-driven App</b> and open <Key>Properties</Key>.</li>
      <li>Add <code>panda-test-model-driven-fixed.zip</code> in the file box. It has the same solution name, so it replaces the risky item.</li>
      <li>Click <Key>▶ Scan</Key>, then <Key>Triage</Key>, then <Key>Changes</Key> in the bottom panel.</li>
      </ol>
      <Figure image="md-changes.png" alt="The Changes tab showing no new findings, 23 fixed and 2 unchanged" />
      <Callout kind="check" title="Check your result"><b>0 new, 24 fixed, 2 unchanged.</b></Callout>

      <p>A solution that still belongs to the environment's <b>default publisher</b> has no clear owner, so Falcon Scan notes it (<code>MD-GOV-001</code>). Create your own publisher and record the owner and purpose.</p>
      <Heading id="remaining">The two findings that remain</Heading>
      <DataTable
              head={["Finding", "Why it is still there", "What a reviewer does"]}
              rows={[
                [<><code>MD-PLG-003</code> Custom plug-in code needs its own review</>, "Falcon Scan does not open compiled code.", "Review the source code another way, and record that you did."],
                [<><code>MD-ALM-001</code> Solution is unmanaged</>, "The practice file is a development export.", "Fine in development. Deploy a managed solution to test and production."],
              ]}
            />
      <p>A good review does not aim to make every finding vanish. It aims to deal with each one honestly.</p>

      <Heading id="own-app">Now scan your own app</Heading>
      <ol>
      <li>Export it as described <SectionLink section="export">above</SectionLink>, and scan it in a new application.</li>
      <li>Count what you expect: security roles, tables, and JavaScript files. Compare with what Falcon Scan lists.</li>
      <li>If something is missing, check first that it is in the solution.</li>
      <li>Also run Microsoft's Solution Checker. Each tool finds things the other does not.</li>
      </ol>

      <Callout kind="check" title="Check yourself">
      <Question ask={"You exported only the app and got no role findings. Are the roles fine?"}><p>You cannot tell. Roles that are not in the solution were not checked.</p></Question>
      <Question ask={"You removed a real key from a script and the finding disappeared. Are you done?"}><p>No. Change the key. The old one may be in earlier exports or version history.</p></Question>
      <Question ask={"Falcon Scan flags a column because of its name, but it holds no sensitive data. What do you do?"}><p>Confirm with the owner, mark it Noise and write why.</p></Question></Callout>
    </>
  );
}
