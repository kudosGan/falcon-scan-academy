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

export default function Rpa() {
  return (
    <>
      <Callout kind="goal" title="After this lesson you can">
        <ul>
          <li>give Falcon Scan a UiPath project</li>
          <li>fix the common risks in a robot, and prove it with a second scan</li>
          <li>explain how much less is checked for Automation Anywhere and Blue Prism</li>
        </ul>
        <p>Take chapters 3 and 4 first. About 25 minutes. You can do the practice without UiPath.</p>
      </Callout>

      <Heading id="basics">What RPA means</Heading>
      <p><b>Robotic process automation (RPA)</b> uses software "robots" that do a person's clicking and typing: opening applications, copying data and filling in forms. A robot often signs in to many systems, so a password typed into it can open a lot of doors.</p>
      <DataTable
        head={["Product", "What you give Falcon Scan", "Level of checking"]}
        rows={[
          [<b>UiPath</b>, <><code>project.json</code> and <code>.xaml</code> files, or a <code>.nupkg</code> or <code>.zip</code> package</>, "Built"],
          [<b>Automation Anywhere</b>, <><code>.bot</code> or <code>.atmx</code> files</>, "Basic checks only"],
          [<b>Blue Prism</b>, <><code>.bprelease</code>, <code>.bpobject</code> or <code>.bpprocess</code> files</>, "Basic checks only"],
        ]}
      />

      <Heading id="export">Get your own UiPath project</Heading>
      <p>For the practice, skip to <SectionLink section="practice">the invoice robot</SectionLink>. Menu names can differ between versions.</p>
      <ul>
        <li><b>Project folder:</b> get it from the developer or from source control. In the New Application Wizard, use the folder button <Key>…</Key> beside <b>Working Directory</b> and choose the folder.</li>
        <li><b>Package:</b> in UiPath Studio, publish the project to a local folder, then give Falcon Scan the <code>.nupkg</code> file it creates.</li>
      </ul>
      <Callout kind="warn" title="Protect the files">Project files can hold passwords, connection details and personal data. Scan only projects you are allowed to review, and do not share them or paste their contents into chats.</Callout>

      <Heading id="practice">Practice: the invoice robot</Heading>
      <p>A made-up robot called <b>InvoiceBot</b> reads supplier invoices, calls a partner and looks up users in a database. It has deliberate mistakes. Every password and key is fake.</p>
      <Downloads files={[{ file: "panda-test-uipath-risky.zip", label: "Download the risky robot" }, { file: "panda-test-uipath-fixed.zip", label: "Download the fixed robot" }]} />
      <p>These are simplified practice files for Falcon Scan. They are not meant to run in UiPath.</p>

      <Heading id="step-scan">Step 1: scan the risky robot</Heading>
      <ol>
        <li>Create a new application and choose <b>UiPath</b>.</li>
        <li>Name it <code>Panda Test UiPath</code>, click <Key>Files…</Key> and choose <code>panda-test-uipath-risky.zip</code>.</li>
        <li>Click <Key>Finish</Key>. The application lists <code>project.json</code> and <code>Main.xaml</code>.</li>
        <li>Click <Key>&#9654; Scan</Key>, then <Key>Triage</Key>.</li>
      </ol>
      <Callout kind="check" title="Check your result">You should see <b>12 findings</b>: 4 High, 5 Medium and 3 Low.</Callout>
      <Figure image="rpa-findings.png" alt="Twelve findings from the invoice robot, with a hard-coded credential selected" />

      <Heading id="step-findings">Step 2: read the findings in groups</Heading>
      <DataTable
        head={["Problem", "Where in the practice robot", "The fix"]}
        rows={[
          [<>Passwords and keys typed in (<code>RPA-SEC-001</code>)</>, "A variable's default value, an assigned token and a database connection string", "Change the secret. Read the new one at run time from a credential store, such as an Orchestrator credential asset or a key vault."],
          [<>Plain HTTP (<code>RPA-NET-001</code>)</>, "The call to the partner", <>Use <code>https://</code>, after checking the service supports it.</>],
          [<>SQL built by joining text (<code>UIP-DB-001</code>)</>, "The user look-up", "Use a query with parameters, so a value cannot change the command."],
          [<>A secret written to the log (<code>UIP-LOG-001</code>)</>, "The sign-in log message", "Log what happened, never the password or key."],
          [<>Commands and scripts (<code>RPA-CODE-001</code>, <code>002</code>)</>, "A command shell, a PowerShell step and a code step", "Remove them, or review each one and record why it is needed."],
          [<>Project settings (<code>UIP-PRJ-001</code> to <code>003</code>)</>, <><code>project.json</code>: loose package versions, secrets not kept out of logs, the legacy framework</>, "Pin exact versions, exclude sensitive values from logs, and plan the move to a current framework."],
        ]}
      />
      <p>The risky query joins a name straight into the command:</p>
      <CodeBlock code={'["SELECT * FROM Users WHERE Name = \'" & userName & "\'"]'} />
      <p>If the name is typed by someone else, they may be able to add their own commands. This is called <b>SQL injection</b>. The corrected query uses a placeholder, and the value is passed separately:</p>
      <CodeBlock code={"SELECT * FROM Users WHERE Name = @name"} />
      <Callout kind="tip" title="The practice file is shortened">In a real workflow you also have to supply the value of <code>@name</code> in the activity's parameters.</Callout>

      <Heading id="autofix">Step 3: what auto-fix can do</Heading>
      <p>Right-click a file in the Explorer and choose <b>Generate fixed copy…</b>, as in chapter 6. For UiPath it changes only two things:</p>
      <ul>
        <li><code>http://</code> addresses in a workflow become <code>https://</code></li>
        <li>a plain version number in <code>project.json</code>, such as <code>24.10.7</code>, becomes the exact form <code>[24.10.7]</code></li>
      </ul>
      <p>It never guesses a version for <code>*</code>, and it does not move secrets. The copy still has to be reviewed and tested by a person.</p>

      <Heading id="step-rescan">Step 4: prove the fix with a second scan</Heading>
      <ol>
        <li>Click <Key>Configuration</Key>, select <b>Panda Test UiPath</b> and open <Key>Properties</Key>.</li>
        <li>Add <code>panda-test-uipath-fixed.zip</code> in the file box. The file names match, so they replace the risky ones.</li>
        <li>Click <Key>&#9654; Scan</Key>, then <Key>Triage</Key>, then <Key>Changes</Key>.</li>
      </ol>
      <Callout kind="check" title="Check your result"><b>0 new, 11 fixed, 1 unchanged.</b></Callout>
      <p>The finding that remains is the <b>code step</b>. Falcon Scan reports that custom code exists; it cannot say whether the code is safe. A reviewer reads it and records the result.</p>
      <Callout kind="warn" title="Change real secrets">Removing a password from a project does not make the old one safe. Change it, and remember that source control history may still hold it.</Callout>

      <Heading id="other-rpa">Automation Anywhere and Blue Prism</Heading>
      <Callout kind="warn" title="Basic checks only, not confirmed on real exports">Treat the results as a first pass. No findings tells you very little for these products.</Callout>
      <ol>
        <li>Ask the developer for the exported bot files, or the Blue Prism release, object or process export.</li>
        <li>Create a new application and choose <b>Automation Anywhere</b> or <b>Blue Prism</b>.</li>
      </ol>
      <p>Falcon Scan looks for credential-looking values, passwords in connection strings, plain HTTP and shell commands. For Blue Prism it also reports code stages. It has no rules that understand how these products work.</p>

      <Heading id="not-checked">What is not checked</Heading>
      <ul>
        <li>UiPath Orchestrator assets, queues, robot settings and <code>Config.xlsx</code></li>
        <li>What the robot's account is allowed to do</li>
        <li>What happens when the robot runs</li>
      </ul>

      <Callout kind="check" title="Check yourself">
        <Question ask="A Blue Prism release shows no findings. What do you report?"><p>That the basic checks found nothing. Product-specific risks were not checked, so it still needs a review.</p></Question>
        <Question ask="Auto-fix pinned one package. Why is the package finding still there?"><p>Another package uses <code>*</code>. Auto-fix does not choose a version for you.</p></Question>
        <Question ask="The password is now in an Excel configuration file that was not scanned. Is the problem fixed?"><p>No. It only moved to a place Falcon Scan does not read. Put secrets in a credential store.</p></Question>
      </Callout>
    </>
  );
}
