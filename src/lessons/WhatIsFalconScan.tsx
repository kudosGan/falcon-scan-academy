import "./Lesson.css";
import Callout from "../components/Callout";
import DataTable from "../components/DataTable";
import Heading from "../components/Heading";
import Question from "../components/Question";

export default function WhatIsFalconScan() {
  return (
    <>
      <Callout kind="goal" title="After this lesson you can">
      <ul><li>say what Falcon Scan does in one sentence</li><li>say what a clean result does and does not mean</li><li>understand the main words used in these lessons</li></ul></Callout>

      <Heading id="in-one-sentence">In one sentence</Heading>
      <p>Falcon Scan reads the files that describe an automation, an app or an AI agent, and lists the security risks it recognises, with advice on how to fix them. For a web app, it can also check the running website.</p>
      <p>Think of a building inspector who checks the <em>plans</em>. The inspector can spot a missing fire door on paper, but cannot tell you whether somebody leaves a real door propped open. Falcon Scan reads the plans. It does not run your automation or your uploaded code. The one live check is for websites: if you give an address and confirm you may test it, Falcon Scan makes a few read-only visits.</p>

      <Heading id="what-it-reads">What it can read</Heading>
      <DataTable
              head={["You work with", "You give Falcon Scan", "Level of checking"]}
              rows={[
                ["Power Platform model-driven apps", <>A solution <code>.zip</code></>, "Full: OWASP Low-Code/No-Code Top 10. Not yet confirmed on a real export"],
                ["Power Automate cloud flows", <>A solution <code>.zip</code> or a flow <code>.json</code></>, "Full: OWASP Low-Code/No-Code Top 10"],
                ["UiPath", <>Project files or a <code>.nupkg</code> package</>, "Full: OWASP Low-Code/No-Code Top 10"],
                ["n8n and Make", <>An exported <code>.json</code></>, "Full: OWASP Low-Code/No-Code Top 10. Not yet confirmed on real exports"],
                ["MCP servers and AI agents", <>A configuration <code>.json</code></>, "Full: OWASP Low-Code/No-Code Top 10; some checks are judgements"],
                ["Automation Anywhere and Blue Prism", "Exported bot or release files", "Full: OWASP Low-Code/No-Code Top 10. Tried on made-up files, not real exports"],
                ["Web apps: JavaScript, C#, Python, Java, PHP and Go", <>A source <code>.zip</code>, the site's address, or both</>, "Full: OWASP Top 10 (2021). See the Web applications chapters"],
                ["API description files, cloud setup files and libraries", <>OpenAPI or Swagger files, Terraform, Bicep, Kubernetes, Dockerfile and Docker Compose files, and lock files</>, "Full: OWASP API Top 10, CIS and OWASP Kubernetes benchmarks, OWASP open source risks"],
              ]}
            />

      <p><b>"Full"</b> on the home page does not mean "nothing can go wrong". It means every category of a named public standard has at least one rule and a test, and what a file cannot show is listed as needing other evidence. Full is not a penetration test, and a clean result is only as good as what a file shows.</p>

      <Heading id="what-it-looks-for">What it looks for</Heading>
      <p>The checks depend on the kind of file. Typical examples are:</p>
      <ul>
      <li>passwords and keys typed into a file where others can read them</li>
      <li>data sent over <code>http://</code>, which is not encrypted</li>
      <li>people or programs with more access than they need</li>
      <li>code that can be tricked into running something it should not</li>
      <li>data leaving for outside or AI services</li>
      </ul>

      <Heading id="clean-result">What a clean result means</Heading>
      <Callout kind="warn" title={"No findings does not mean \"safe\""}>
      It means that none of the checks that ran found a problem in the files you gave. A part that was not in the file, a check that is switched off, or a risk Falcon Scan does not know about will not appear. Falcon Scan helps a person make a decision; it does not make the decision.</Callout>

      <Heading id="words">Words you will meet</Heading>
      <DataTable
              head={["Word", "Meaning"]}
              rows={[
                [<><b>Application</b></>, "In Falcon Scan, a named group of files that you scan together."],
                [<><b>Assessment</b></>, "The saved result of one scan."],
                [<><b>Finding</b></>, "One risk that a check found, with its place and advice."],
                [<><b>Rule</b></>, <>One check. Each has a code, such as <code>MD-SEC-001</code>.</>],
                [<><b>Severity</b></>, "How serious a finding is: High, Medium or Low."],
                [<><b>Triage</b></>, "Going through the findings and deciding what to do with each one."],
                [<><b>Secret</b></>, "Anything that gives access, such as a password, key or token."],
              ]}
            />

      <Callout kind="check" title="Check yourself">
      <Question ask={"A scan shows no findings. Can you report that the app is secure?"}><p>No. You can report that the checks that ran found nothing in the files that were scanned. Say which files and rules were covered.</p></Question>
      <Question ask={"Does Falcon Scan run your automation to test it?"}><p>No. It reads the exported files.</p></Question>
      </Callout>
    </>
  );
}
