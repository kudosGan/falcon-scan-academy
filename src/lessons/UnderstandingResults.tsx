import "./Lesson.css";
import Callout from "../components/Callout";
import DataTable from "../components/DataTable";
import Figure from "../components/Figure";
import Heading from "../components/Heading";
import Key from "../components/Key";
import Question from "../components/Question";

export default function UnderstandingResults() {
  return (
    <>
      <Callout kind="goal" title="After this lesson you can">
      <ul><li>decide what to work on first</li><li>read a finding</li><li>record a decision, including a false alarm</li></ul>
      <p>Use the scan from chapter 3.</p></Callout>

      <Heading id="severity">Severity: what to do first</Heading>
      <DataTable
              head={["Severity", "A sensible reaction"]}
              rows={[
                [<><b>High</b></>, "Look now. Fix it before release, or have someone with the authority accept the risk in writing."],
                [<><b>Medium</b></>, "Plan it. Give it an owner and a date."],
                [<><b>Low</b></>, "Tidy up when you can, or note why it is acceptable."],
              ]}
            />
      <p>Severity is a starting point. A Medium finding on very sensitive data can matter more than a High one in a throw-away test.</p>

      <Heading id="read">Read a finding</Heading>
      <Figure image="triage.png" alt="A finding's details: description, rule code, related controls and how to fix it" />
      <ol>
      <li><b>What and where:</b> the title, a sentence about the problem, and the step it is in.</li>
      <li><b>Codes:</b> the rule code, and references such as CWE and OWASP that other security tools also use.</li>
      <li><b>Related controls:</b> NIST, ISO 27001, SOC 2, CIS, PCI DSS, HIPAA and ITSG-33 numbers. They show which controls a finding relates to. They have not been checked by an assessor and do not prove compliance.</li>
      <li><b>How to fix:</b> steps, sometimes a before and after example, and often another way to solve it.</li>
      </ol>

      <Heading id="false-alarm">Is it real? False alarms</Heading>
      <p>Falcon Scan works from patterns and names, so it can be wrong. Before you act:</p>
      <ol>
      <li>Open the place named in the finding and look at it.</li>
      <li>Ask: could the described harm happen here? For example, a column called "Bank account" might hold only a yes or no.</li>
      <li>If you are not sure, ask the person who built it.</li>
      </ol>
      <Callout kind="warn" title="A secret is exposed even if the rest is a false alarm">If a real password or key was in a file, change it. Deleting it from the file does not make the old value safe, because copies may exist.</Callout>

      <Heading id="status">Record your decision</Heading>
      <p>At the bottom of a finding's details, choose a <b>Status</b> and write a <b>Comment</b>.</p>
      <DataTable
              head={["Status", "Use it when", "Good comment"]}
              rows={[
                [<><b>Open</b></>, "Nobody has dealt with it yet.", ""],
                [<><b>In progress</b></>, "Someone is fixing it.", "Who, and by when."],
                [<><b>Fixed</b></>, "It has been corrected. Scan the new file to confirm.", "What was changed."],
                [<><b>Accepted risk</b></>, "It is real, and someone with authority accepts it.", "Who accepted it, why, and when to look again."],
                [<><b>Noise</b></>, "It is a false alarm.", "Why it is not a real problem."],
              ]}
            />
      <Callout kind="tip" title={"Setting \"Fixed\" does not change your file"}>It records what you say. The proof is a new scan of the corrected file, which you will do in chapter 5.</Callout>

      <Heading id="gate">Check before release</Heading>
      <p>Choose <Key>Scan ▸ Release gate check</Key>. In the workbench it fails while any High finding is <b>Open</b> or <b>In progress</b>. Findings marked Fixed, Accepted risk or Noise do not block it, so those decisions need to be honest and explained.</p>

      <Callout kind="check" title="Check yourself">
      <ol><li>Mark one finding <b>In progress</b> and write who would fix it.</li><li>Run <Key>Scan ▸ Release gate check</Key> and read the Console.</li></ol>
      <Question ask={"Why does the gate still fail?"}><p>High findings that are Open or In progress still block it.</p></Question>
      <Question ask={"A finding is real, but your manager wants to release today. Is \"Noise\" the right status?"}><p>No. Noise means it is not a real problem. Use Accepted risk, with the name of the person who accepted it and why.</p></Question></Callout>
    </>
  );
}
