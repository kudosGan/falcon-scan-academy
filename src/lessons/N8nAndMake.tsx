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

export default function N8nAndMake() {
  return (
    <>
      <Callout kind="goal" title="After this lesson you can">
        <ul>
          <li>export an n8n workflow or a Make scenario and scan it</li>
          <li>fix open webhooks, typed keys and risky queries</li>
          <li>prove the fix with a second scan</li>
        </ul>
        <p>Take chapters 3 and 4 first. About 20 minutes. You can do the practice without an n8n or Make account.</p>
      </Callout>

      <Callout kind="warn" title="Know this first">These checks follow the field names that n8n and Make document, and are tested on made-up files. They have not yet been confirmed on real exports. A field that is missing or named differently in your export means its check does not run.</Callout>

      <Heading id="basics">Words for this lesson</Heading>
      <DataTable
        head={["Word", "Meaning"]}
        rows={[
          [<b>Workflow</b>, "An n8n automation. Make calls it a scenario."],
          [<b>Node</b>, "One step in n8n. Make calls it a module."],
          [<b>Webhook</b>, "A web address that starts the automation when something calls it."],
          [<b>Pinned data</b>, "Sample data saved inside an n8n workflow for testing."],
        ]}
      />

      <Heading id="export">Get your own file</Heading>
      <p>For the practice, skip to <SectionLink section="practice">the lead intake workflow</SectionLink>. Menu names can differ between versions.</p>
      <DataTable
        head={["Product", "Steps", "You get"]}
        rows={[
          [<b>n8n</b>, "Open the workflow, open the workflow menu (⋯) and choose Download.", <>A <code>.json</code> file</>],
          [<b>Make</b>, "Open the scenario, open the scenario menu (⋯) and choose Export blueprint.", <>A <code>.json</code> file</>],
        ]}
      />
      <Callout kind="warn" title="Look before you share">An export can hold typed keys, internal addresses and, in n8n, pinned records about real people. Scan only workflows you are allowed to review.</Callout>

      <Heading id="practice">Practice: the lead intake workflow</Heading>
      <p>A made-up n8n workflow receives sales leads, saves them to a partner's system, looks up the customer and asks an AI model for a summary. It has deliberate mistakes. Every key is fake, and so is the person in its sample data.</p>
      <Downloads files={[{ file: "risky/panda-test-n8n.json", label: "Download the risky workflow" }, { file: "fixed/panda-test-n8n.json", label: "Download the fixed workflow" }]} />
      <Callout kind="warn" title="Both files are called panda-test-n8n.json">That is on purpose: Falcon Scan compares scans file by file. Your browser may save the second one as <code>lead-intake (1).json</code>. If it does, delete or move the first download and rename the second back to <code>panda-test-n8n.json</code>.</Callout>

      <Heading id="step-scan">Step 1: scan the risky workflow</Heading>
      <ol>
        <li>Create a new application and choose <b>n8n workflow</b>.</li>
        <li>Name it <code>Panda Test n8n</code>, click <Key>Files…</Key> and choose the risky <code>panda-test-n8n.json</code>.</li>
        <li>Click <Key>Finish</Key>, then <Key>&#9654; Scan</Key>, then <Key>Triage</Key>.</li>
      </ol>
      <Callout kind="check" title="Check your result">You should see <b>10 findings</b>: 5 High, 3 Medium and 2 Low.</Callout>
      <Figure image="n8n-findings.png" alt="Ten findings from the lead intake workflow, with the open webhook selected" />

      <Heading id="step-webhook">Step 2: lock the front door</Heading>
      <p>The webhook's <b>Authentication</b> is set to <b>None</b>, so anyone who learns its address can start the workflow. The fixed file uses a header check instead:</p>
      <CodeBlock code={'risky:   "authentication": "none"\nfixed:   "authentication": "headerAuth"'} />
      <p>In n8n you also have to create the credential that holds the expected header value, and give it only to systems that are allowed to call. Check who calls today before you change it.</p>

      <Heading id="step-others">Step 3: the other findings</Heading>
      <DataTable
        head={["Finding", "The problem", "What the fixed file does"]}
        rows={[
          ["Hard-coded secret", "A key is typed into a request header.", "The typed header is gone. The step refers to a saved credential setting instead. Change the old key."],
          ["Unencrypted HTTP address", "Lead details travel unencrypted.", <>Uses <code>https://</code></>],
          ["TLS certificate checking disabled", "The step accepts any certificate, so an impostor could answer.", "Removes the setting that ignored certificate errors"],
          ["SQL built from workflow data", "Text from the lead is pasted into a database command.", <>Uses a placeholder, <code>$1</code>, and passes the email separately</>],
          ["Shell or system command", "A command built with incoming text deletes files.", "Removes the step"],
          ["Errors ignored", "That step carried on after failing.", "Gone with the step"],
          ["Test data pinned", "A person's email and phone number are saved in the file.", "Removes the pinned data"],
          ["No error workflow", "Nobody is told when a run fails.", "Names an error workflow"],
        ]}
      />

      <Heading id="step-rescan">Step 4: prove the fix with a second scan</Heading>
      <ol>
        <li>Click <Key>Configuration</Key>, select <b>Panda Test n8n</b> and open <Key>Properties</Key>.</li>
        <li>Add the fixed <code>panda-test-n8n.json</code> in the file box. It replaces the risky one.</li>
        <li>Click <Key>&#9654; Scan</Key>, then <Key>Triage</Key>, then <Key>Changes</Key>.</li>
      </ol>
      <Callout kind="check" title="Check your result"><b>0 new, 9 fixed, 1 unchanged.</b></Callout>
      <h3>The finding that remains</h3>
      <p><b>Data sent to an AI service</b> is still there, because the workflow still sends text to an AI model. Falcon Scan cannot know whether that is allowed. Find out what is sent, whether it contains personal data, whether the service is approved and how long it keeps the data. Then record your decision.</p>
      <p>There is no automatic fix for n8n or Make findings. If you choose <b>Generate fixed copy…</b>, the Console lists each finding as needing a decision.</p>

      <p>More n8n checks: a webhook that uses a <b>personal OAuth connection</b> lets callers act as that person (<code>WF-ACC-001</code>); a file path, workflow ID or n8n administration step <b>controlled by incoming data</b> lets a caller choose what the workflow touches (<code>WF-ACT-001</code>); a webhook that allows <b>every origin</b>, or a workflow that <b>any other workflow</b> may start (<code>WF-CFG-004</code>); and <b>community nodes</b>, which are unreviewed code inside n8n (<code>WF-DEP-001</code>).</p>
      <Heading id="make">Make</Heading>
      <p>Make works the same way. This made-up scenario has open webhook, typed key, plain HTTP, certificate, database, AI and ignored-error problems, including one step inside a router branch.</p>
      <Downloads files={[{ file: "panda-test-make.json", label: "Download the Make practice scenario" }]} />
      <ol>
        <li>Create a new application, choose <b>Make scenario blueprint</b> and add the file.</li>
        <li>Scan it and open <Key>Triage</Key>.</li>
      </ol>
      <Callout kind="check" title="Check your result"><b>7 findings</b>: 3 High, 3 Medium and 1 Low.</Callout>
      <Callout kind="tip" title="Why is the Make webhook only Medium?">A Make export does not show whether callers are restricted in some other way, so Falcon Scan asks you to check. In n8n the export says Authentication is None, so that finding is High.</Callout>

      <Heading id="not-checked">What is not checked</Heading>
      <ul>
        <li>Saved credentials and connections, and what they may access</li>
        <li>Server settings, team permissions and run history</li>
        <li>Zapier, Workato and ServiceNow Flow Designer, which are not supported yet</li>
      </ul>

      <Callout kind="check" title="Check yourself">
        <Question ask="You deleted the pinned data and scanned again. Is the person's data gone everywhere?"><p>Not necessarily. Earlier exports, backups and version history may still contain it.</p></Question>
        <Question ask="Your real export gets no findings, although you know it has an open webhook. What now?"><p>Do not report it as safe. The field may be named differently from what the check expects. Remove any private data before you share an example with whoever maintains Falcon Scan.</p></Question>
      </Callout>
    </>
  );
}
