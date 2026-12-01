import "./Lesson.css";
import Callout from "../components/Callout";
import CodeBlock from "../components/CodeBlock";
import DataTable from "../components/DataTable";
import Downloads from "../components/Downloads";
import Heading from "../components/Heading";
import Key from "../components/Key";
import Question from "../components/Question";

export default function ReleaseChecks() {
  return (
    <>
      <Callout kind="goal" title="After this lesson you can">
        <ul>
          <li>check a release in the workbench and on the command line</li>
          <li>allow an approved exception for a limited time</li>
          <li>understand how a pipeline can stop a risky release</li>
        </ul>
        <p>About 25 minutes. The command line part needs the Falcon Scan app on your computer and some comfort typing commands.</p>
      </Callout>

      <Heading id="gate">What a release gate is</Heading>
      <p>A <b>release gate</b> is a pass or fail check before something goes live. A <b>pipeline</b> is the set of automatic steps that builds and releases software. If the gate fails, the pipeline can stop.</p>

      <Heading id="workbench">In the workbench</Heading>
      <ol>
        <li>Select an assessment.</li>
        <li>Choose <b>Scan &#9656; Release gate check</b>.</li>
        <li>Read the result in the <Key>Console</Key>.</li>
      </ol>
      <p>This check fails while any <b>High</b> finding is not marked Fixed, Accepted risk or Noise. It uses your triage decisions. It has no expiry dates.</p>

      <Heading id="cli">On the command line</Heading>
      <p>The command line tool is <code>falconscan.py</code> in the app's <code>backend</code> folder. Open a terminal there, with the app's Python environment active. Use the two practice files from chapter 6.</p>
      <Downloads files={[{ file: "panda-test-power-automate-risky.zip", label: "Risky flows" }, { file: "panda-test-power-automate-fixed.zip", label: "Fixed flows" }]} />
      <CodeBlock code={"python falconscan.py panda-test-power-automate-risky.zip"} />
      <p>Give the path to wherever you saved the file. By default the gate fails on High findings.</p>
      <DataTable
        head={["Exit code", "Meaning"]}
        rows={[
          ["0", "The gate passed."],
          ["1", "The gate failed: there are blocking findings, or an archive in a folder was not scanned."],
          ["2", "Bad input, such as a file that does not exist or an unreadable policy."],
        ]}
      />
      <p>An <b>exit code</b> is the number a command leaves behind. A pipeline reads it to decide whether to continue.</p>
      <Callout kind="warn" title="A folder must be fully read">When you scan a folder, a <code>.zip</code> or <code>.nupkg</code> that is damaged or has nothing readable fails the gate, and is listed as <b>NOT SCANNED</b>. A waiver cannot cover it: fix or remove the file. With <code>--fail-on none</code> it is listed but does not fail. A <code>.zip</code> that was only partly read, or a damaged single file, does not fail the gate, so check the notes the command prints.</Callout>
      <Callout kind="warn" title="The command line ignores your triage">It does not read statuses from the workbench. To allow an exception, write a waiver in a policy file.</Callout>
      <h3>Choose how strict to be</h3>
      <CodeBlock code={"python falconscan.py panda-test-power-automate-fixed.zip --fail-on Medium"} />
      <Callout kind="check" title="Check your result">The fixed flows pass with the default setting, but with <code>--fail-on Medium</code> they fail with <b>2 blocking findings</b>.</Callout>

      <Heading id="waivers">Waivers: approved exceptions with an end date</Heading>
      <p>A <b>waiver</b> lets one kind of finding through for a limited time. Save this as <code>gate.json</code>. The names in it are made up.</p>
      <CodeBlock code={`{
  "failOn": "High",
  "waivers": [
    { "ruleId": "PA-CON-001",
      "flow": "Weekly order report",
      "location": "action:Copy_to_Dropbox",
      "reason": "Practice example: approved until the new archive is ready",
      "owner": "a.reviewer",
      "expires": "2027-03-31" }
  ]
}`} />
      <CodeBlock code={"python falconscan.py panda-test-power-automate-risky.zip --policy gate.json"} />
      <Callout kind="check" title="Check your result">The output marks one finding as <b>waived</b>. The gate still fails, with <b>3 blocking findings</b>. (While the example date is in the future.)</Callout>
      <ul>
        <li>A waiver needs a <code>ruleId</code>, a <code>reason</code> and an <code>expires</code> date written as year-month-day.</li>
        <li><code>flow</code> and <code>location</code> narrow it. Without them, it covers every finding of that rule.</li>
        <li>An expired or incomplete waiver is not applied, and the output says why.</li>
      </ul>
      <p>To see what happens after the date, pretend it is a later day:</p>
      <CodeBlock code={"python falconscan.py panda-test-power-automate-risky.zip --policy gate.json --today 2027-04-01"} />
      <p>The waiver no longer applies, and there are 4 blocking findings.</p>
      <Callout kind="tip" title="Narrow and short">Name the flow and the step, give a real reason and an owner, and choose a near date. Keep the policy file in version control so changes to it are reviewed.</Callout>
      <p>A policy file can also turn rules off (<code>disabled</code>), change severities (<code>severity</code>), add a connector rule (<code>dlp</code>, chapter 6) and add custom rules (<code>custom</code>). Because it can hide findings, protect who may edit it.</p>

      <Heading id="outputs">Reports for other tools</Heading>
      <CodeBlock code={"python falconscan.py panda-test-power-automate-risky.zip --format sarif --output falcon.sarif"} />
      <p><b>SARIF</b> is a standard file format that many code-scanning dashboards can read. <code>--format json</code> and <code>--format text</code> are also available.</p>
      <CodeBlock code={"python falconscan.py panda-test-power-automate-risky.zip --fix-dir fixed"} />
      <p><code>--fix-dir</code> writes corrected copies only where a safe automatic fix exists. Here it writes one copy. It does not change your files or your live flows, and the command still reports the result for the original files.</p>

      <Heading id="pipeline">Put the check in your CI/CD pipeline</Heading>
      <p>A <b>pipeline</b> is the set of automatic steps that build and release software. Falcon Scan has ready-to-copy templates for <b>GitHub Actions</b>, <b>Azure DevOps</b> and <b>GitLab CI</b> in the app's <code>deploy/pipelines</code> folder. The <a href="https://github.com/kudosGan/FalconScan-Automation-AI-Security-Analyzer/blob/main/docs/pipelines.md" target="_blank" rel="noopener noreferrer">pipeline guide</a> shows where to copy each one.</p>
      <Callout kind="warn" title="Try them in a test project first">Their check commands have been tested, but the templates have not been confirmed inside Azure DevOps or GitLab, or as a copied workflow in another GitHub project. They check web, Node and C#/.NET code. To check exported automations, change the scan command.</Callout>
      <p>Each template:</p>
      <ol>
        <li>downloads one exact version of Falcon Scan, so the check does not change by itself</li>
        <li>scans your code and fails on <b>High</b> findings</li>
        <li>saves the report, also when the release is stopped</li>
        <li>can check your live site after release, only when you give the address and say you may test it</li>
      </ol>
      <DataTable
        head={["Setting", "Starts as", "Think before you change it"]}
        rows={[
          ["Level that stops a release", "High", <><code>none</code> only reports, so nothing is stopped</>],
          ["Library check", "no", "yes sends package names and versions to an outside service"],
          ["Findings printed in the log", "no", "Anyone who can read the log would see your weaknesses"],
          ["Live site", "empty", "Only a site you own or may test. Put your deployment step before this check."],
        ]}
      />
      <h3>Practice: prove that the check can fail</h3>
      <p>A check that never fails proves nothing. In a <b>private practice repository</b>, set the code path to each made-up file from the app's <code>samples</code> folder.</p>
      <DataTable
        head={["File", "Expected"]}
        rows={[
          [<code>Panda Test .NET.zip</code>, "The check fails and a report is saved"],
          [<code>Panda Test Safe Web.zip</code>, "The check passes and a report is saved"],
        ]}
      />
      <ul>
        <li>A failed check only stops a release when something depends on it: require it in branch protection or release approval, or make the deployment wait for it.</li>
        <li>Penetration and signed-in tests are not part of the templates. A person starts them in the app.</li>
      </ul>
      <Callout kind="warn" title="Reports and exports are sensitive">Reports describe weaknesses in your system. In a public project other people may read logs and download reports. Never put real exports in a public repository.</Callout>

      <Heading id="not-checked">What a passing gate means</Heading>
      <p>It means no finding at your chosen level is left unwaived, among the files and rules that were scanned. It is one piece of evidence for a release decision, not the whole decision.</p>

      <Callout kind="check" title="Check yourself">
        <Question ask="You marked a finding Noise in the workbench, but the pipeline still fails. Why?"><p>The command line does not read workbench triage. It uses the policy file.</p></Question>
        <Question ask="A waiver has no expiry date. What happens?"><p>It is not applied, and the output reports the problem.</p></Question>
        <Question ask="The gate passes after someone disabled several rules in gate.json. Is that a good result?"><p>Not by itself. Rules that did not run cannot find anything. Review changes to the policy file.</p></Question>
      </Callout>
    </>
  );
}
