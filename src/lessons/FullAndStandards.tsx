import "./Lesson.css";
import Callout from "../components/Callout";
import DataTable from "../components/DataTable";
import Heading from "../components/Heading";
import Key from "../components/Key";
import Question from "../components/Question";

export default function FullAndStandards() {
  return (
    <>
      <Callout kind="goal" title="After this lesson you can">
        <ul>
          <li>explain what the word <b>Full</b> on a home page card promises, and what it does not</li>
          <li>name the public standard behind each card</li>
          <li>find which rules answer each category, and report coverage honestly</li>
        </ul>
        <p>No practice files are needed. About 25 minutes, with Falcon Scan open.</p>
      </Callout>

      <Heading id="meaning">What "Full" means</Heading>
      <p>Every card on the home page says <b>Full</b> and names a public standard underneath. That is a precise claim:</p>
      <ol>
        <li>The standard is a published list, such as the OWASP Top 10, with a fixed number of items.</li>
        <li><b>Every item that a file can show has at least one rule.</b> A test in Falcon Scan fails if a category loses its last rule.</li>
        <li>Every item that no file can show is listed as <b>needing other evidence</b>, so it is not quietly skipped.</li>
        <li>Falcon Scan's tests use made-up risky and fixed files to prove that the risky ones are found and the fixed ones come out clean.</li>
      </ol>
      <Callout kind="warn" title="What Full does not mean">It is not a penetration test, and it is not a guarantee. A rule is a pattern in a file. It can miss a flaw that is written in an unusual way, and it cannot see how the system behaves when it runs. A clean result means "these checks found nothing in the files they could read".</Callout>

      <Heading id="cards">The standard behind each card</Heading>
      <DataTable
        head={["Card", "Standard", "Items", "Needs other evidence"]}
        rows={[
          [<b>API description files</b>, "OWASP API Security Top 10 (2023)", "10 of 10", "A file can only point at three risks: records chosen by ID (API1), admin actions (API5) and sensitive flows (API6). Confirm them in the code or by testing with two accounts."],
          [<b>Cloud setup files</b>, "CIS Docker Benchmark section 4, OWASP Kubernetes Top 10, CIS AWS and Azure Foundations", "9 of 11, 9 of 10 and 23 of 27", "Seven items: image patch scanning, Docker Content Trust, cluster logging, root account MFA, identity provider settings, alarms and alerts (chapter 19)."],
          [<b>Libraries and parts list</b>, "OWASP Top 10 Open Source Software Risks (2023)", "9 of 10", "Whether a library is worth its size. The online parts run only when you tick the box."],
          [<b>Web applications</b>, "OWASP Top 10 (2021)", "10 of 10", "A design review for A04. Library flaws (A06) need the library box. Ruby, Kotlin and Rust code is not read."],
          [<b>Power Automate, model-driven apps, UiPath, n8n and Make, MCP servers and AI agents</b>, "OWASP Low-Code/No-Code Top 10", "10 of 10 for each", "Settings that live in the product, not in the export, such as who may share an app. Some AI agent checks are judgements."],
          [<b>Automation Anywhere and Blue Prism</b>, "OWASP Low-Code/No-Code Top 10", "10 of 10", "Which accounts run the bots (a control room setting). Tried on made-up files only, not on real exports."],
        ]}
      />

      <Heading id="lcnc">The ten low-code categories</Heading>
      <p>Most platforms in this course are measured against the same list. Knowing it helps you read a report quickly.</p>
      <DataTable
        head={["#", "Category", "In plain words"]}
        rows={[
          ["01", "Account impersonation", "Something acts as a person: a personal connection, or a token tied to one user."],
          ["02", "Authorization misuse", "More power than the job needs."],
          ["03", "Data leakage and unexpected consequences", "Data goes somewhere it should not, or an action has an effect nobody planned."],
          ["04", "Authentication and secure communication failures", "Open triggers, plain HTTP, certificate checks off."],
          ["05", "Security misconfiguration", "Settings that weaken protection, such as ignored errors or any website allowed."],
          ["06", "Injection handling failures", "Data that becomes a command, a query or code."],
          ["07", "Vulnerable and untrusted components", "Community code, old libraries, things downloaded while running."],
          ["08", "Data and secret handling failures", "Passwords and keys written in the file or kept where others can read them."],
          ["09", "Asset management failures", "No owner, no description, forgotten test copies."],
          ["10", "Security logging and monitoring failures", "No trail when something goes wrong."],
        ]}
      />

      <Heading id="rule-library">Find the rules for a category</Heading>
      <ol>
        <li>Open <Key>View</Key> and choose <b>Rule Library</b>.</li>
        <li>Type <code>LCNC-SEC-10</code> in the search box. You see every rule that answers logging and monitoring, for every platform.</li>
        <li>Type <code>API1:2023</code>. One rule appears: the one for records chosen by an ID in the address.</li>
        <li>Type <code>A09:2021</code> to see the web rules for logging failures.</li>
      </ol>
      <Callout kind="check" title="Check your result">Searching <code>LCNC-SEC-09</code> should list rules from several platforms, for example the default publisher of a solution, an agent with no owner, and a bot with no description. If you see only one platform, clear the category filter.</Callout>
      <p>Each rule also shows its <b>CWE</b> number (a public list of weakness types) and, in the report, its control numbers for NIST, ISO 27001, SOC 2, CIS, PCI, HIPAA and ITSG-33 (chapter 13).</p>

      <Heading id="report">Reporting coverage honestly</Heading>
      <DataTable
        head={["Say", "Do not say"]}
        rows={[
          ["\"Falcon Scan checked every category of the OWASP Top 10 (2021) that source files can show, and found nothing High.\"", "\"The application is secure.\""],
          ["\"The cloud setup files passed the benchmark items a file can show. Root account MFA and alarms need other evidence, which we attach.\"", "\"The cloud account is compliant.\""],
          ["\"The bots were checked against the low-code Top 10. The rules have only been tried on made-up exports, so a person also reviewed them.\"", "\"The RPA estate is fully assessed.\""],
          ["\"A design review is still needed for insecure design (A04).\"", "\"Falcon Scan did a full vulnerability assessment.\""],
        ]}
      />
      <Callout kind="tip" title="Attach the evidence">Export the SA&amp;A report from the scan (chapter 13). It lists the controls the findings relate to, the open findings, and the controls that need other evidence. Add your own notes for the items in the last column of the table above.</Callout>

      <Callout kind="check" title="Check yourself">
        <Question ask="A card says Full. The scan finds nothing. A client asks, 'So it is safe?' What do you answer?"><p>The files passed every check Falcon Scan has for that standard. It cannot see how the system behaves when it runs, or settings that are not in the files, so add the other evidence before calling it safe.</p></Question>
        <Question ask="Why does the web card still need a design review?"><p>Insecure design (A04) is about decisions, such as whether a feature should exist or who may use it. Rules can spot some symptoms, such as error details shown to users, but not whether the design is sound.</p></Question>
        <Question ask="You want to know which rules check the 'logging and monitoring' risks across every platform. How?"><p>Search the Rule Library for <code>LCNC-SEC-10</code>, and for <code>A09:2021</code> for the web code.</p></Question>
      </Callout>
    </>
  );
}
