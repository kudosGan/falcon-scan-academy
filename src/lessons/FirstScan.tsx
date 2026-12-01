import "./Lesson.css";
import Callout from "../components/Callout";
import Downloads from "../components/Downloads";
import Figure from "../components/Figure";
import Heading from "../components/Heading";
import Key from "../components/Key";
import Question from "../components/Question";

export default function FirstScan() {
  return (
    <>
      <Callout kind="goal" title="After this lesson you can">
      <ul><li>create an application</li><li>add a file to it</li><li>run a scan and open the findings</li></ul>
      <p>You need an account with the <b>Assessor</b> or <b>Administrator</b> role. About 10 minutes.</p></Callout>

      <Heading id="practice-file">Get the practice file</Heading>
      <Downloads files={[{ file: "panda-test-flow.json", label: "Download panda-test-flow.json" }]} />
      <p>It is a made-up Power Automate flow with deliberate mistakes. Its password is fake.</p>

      <Heading id="create">Step 1: create an application</Heading>
      <ol>
      <li>On the <Key>Welcome</Key> tab, click <Key>Create a new application…</Key></li>
      <li>Choose the project type <b>Power Automate cloud flows</b>, then click <Key>Next</Key>.</li>
      </ol>
      <Figure image="wizard-type.png" alt="The New Application Wizard asking for the project type" caption={"The project type decides which files the browse button offers."} />

      <Heading id="add-file">Step 2: name it and add the file</Heading>
      <ol>
      <li>In <b>Name</b>, type <code>Panda Test Flow</code>.</li>
      <li>Click <Key>Files…</Key> and choose <code>panda-test-flow.json</code>.</li>
      <li>Check that you see <b>1 flow file(s) loaded</b>, then click <Key>Finish</Key>.</li>
      </ol>
      <Figure image="wizard-files.png" alt="The wizard with the name filled in and one flow file loaded" />
      <Callout kind="tip" title="A folder or single files?">The <Key>…</Key> button takes a whole folder, and your browser asks you to confirm. <Key>Files…</Key> takes the files you pick.</Callout>
      <Figure image="properties.png" alt="The Properties tab listing the file in the new application" caption={"The Properties tab lists the application's files. You can add more here later."} />

      <Heading id="scan">Step 3: scan</Heading>
      <p>With the application selected, click <Key>▶ Scan</Key> in the toolbar. The <b>Analysis</b> view replays the scan one step at a time. Use <Key>Skip to end</Key> if you do not want to watch.</p>
      <Figure image="analysis.png" alt="The Analysis view inspecting the first step of the flow" caption={"Left: the steps. Middle: the part being inspected. Right: findings so far."} />

      <Heading id="results">Step 4: open the findings</Heading>
      <p>Click <Key>Triage</Key>, then click a row. Try <b>Hard-coded secret</b>. The left side explains the problem and how to fix it.</p>
      <Figure image="triage.png" alt="The Triage view with seven findings and the details of the hard-coded secret" />

      <Callout kind="check" title="Check your result">
      <p>The bottom panel shows <b>7 findings</b>: 2 High, 3 Medium and 2 Low. If you see a different number, check that you chose the practice file and ask whether your team switched any rules off under <Key>Tools ▸ Scan Configuration</Key>.</p>
      <Question ask={"Which two findings are High?"}><p>"Unencrypted HTTP call" and "Hard-coded secret", both in the step <code>Call_Partner_API</code>.</p></Question></Callout>
    </>
  );
}
