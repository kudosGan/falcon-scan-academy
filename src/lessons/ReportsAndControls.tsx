import "./Lesson.css";
import Callout from "../components/Callout";
import DataTable from "../components/DataTable";
import Figure from "../components/Figure";
import Heading from "../components/Heading";
import Key from "../components/Key";
import Question from "../components/Question";

export default function ReportsAndControls() {
  return (
    <>
      <Callout kind="goal" title="After this lesson you can">
        <ul>
          <li>choose the right report for your reader</li>
          <li>make an assessment report and a list of open work</li>
          <li>use control numbers without claiming more than they show</li>
        </ul>
        <p>Use the claims app from chapter 5, or any scan you have. About 20 minutes.</p>
      </Callout>

      <Heading id="before">Before you make a report</Heading>
      <p>Reports use your triage decisions. First, give findings a status and a comment (chapter 4). A report full of unexplained "Open" or "Accepted risk" entries does not help its reader.</p>
      <DataTable
        head={["Word", "Meaning"]}
        rows={[
          [<b>SA&amp;A</b>, "Security assessment and authorization: checking a system and deciding whether it may be used."],
          [<b>POA&amp;M</b>, "Plan of action and milestones: the open problems, with who will fix them and by when."],
          [<b>Control</b>, "A safeguard that a security standard expects you to have."],
        ]}
      />

      <Heading id="choose">Choose a report</Heading>
      <p>Select the assessment, then open <b>File &#9656; Reports</b>.</p>
      <DataTable
        head={["Menu item", "Best for", "What you get"]}
        rows={[
          ["SA&A Assessment Report…", "Assessors and approvers", "A full assessment document with sign-off lines"],
          ["Executive Summary (PDF)…", "Managers", "A short view across all your applications"],
          ["Export POA&M (CSV)…", "Whoever tracks the fixes", "A spreadsheet of open findings"],
          ["Export Report (CSV)…", "Analysts", "A spreadsheet of the findings with statuses and comments"],
          ["Export Report (HTML / PDF)…", "A simple record of one assessment", "A page you can print to PDF"],
          ["Software Parts List (SBOM)…", "Customers and auditors", "The libraries in the selected web application (see chapter 11)"],
        ]}
      />

      <Heading id="saa">Make the SA&amp;A report</Heading>
      <ol>
        <li>Click <Key>SA&amp;A report</Key> in the toolbar.</li>
        <li>Fill in the system name, organization, assessor and authorizing official. <b>Assessor</b> starts with your own name: change it if someone else did the assessment. A field left blank prints as "Not stated".</li>
        <li>Choose a <b>Report type</b>.</li>
        <li>Decide whether to keep <b>List High findings only</b> ticked.</li>
        <li>Choose the control frameworks to include. NIST is ticked to start with.</li>
        <li>Click <Key>Download PDF</Key>, <Key>Open (print)</Key> or <Key>Download (.html)</Key>.</li>
      </ol>
      <Figure image="report-dialog.png" alt="The SA&A assessment report dialog with report type, High only and control mapping choices" />
      <DataTable
        head={["Choice", "What changes"]}
        rows={[
          ["Summary attestation", "Counts, scope, the list of open work and sign-off, without the detailed findings or data exposure sections"],
          ["Full report", "Everything, including the detail. Keep it as evidence."],
          ["List High findings only", "Medium and Low findings are still counted, but not listed. It is ticked when the dialog opens."],
        ]}
      />
      <Callout kind="warn" title="Check the High-only box">If your reader needs every finding, untick it. The report states which choice you made.</Callout>
      <Callout kind="tip" title="No PDF?">The PDF is made by Microsoft Edge or Google Chrome on the computer that runs Falcon Scan. If neither is there, the report opens instead: use your browser's <b>Print &#9656; Save as PDF</b>.</Callout>

      <Heading id="poam">The POA&amp;M spreadsheet</Heading>
      <p><b>File &#9656; Reports &#9656; Export POA&amp;M (CSV)…</b> saves the findings that are <b>Open</b> or <b>In progress</b>. It leaves these columns blank for you: responsible party, resources required, scheduled completion date and milestones. Open it in a spreadsheet and fill them in. A plan with no owner or date is only a list.</p>

      <Heading id="exec">Executive summary</Heading>
      <p><b>File &#9656; Reports &#9656; Executive Summary (PDF)…</b> looks at the latest assessment of each application: the current position, open High findings and how long they have been open, where the risk is concentrated, progress and suggested next steps.</p>

      <Heading id="controls">Control mapping</Heading>
      <p>Built-in rules list related control numbers from seven frameworks:</p>
      <ul>
        <li>NIST SP 800-53 Rev. 5</li>
        <li>ISO/IEC 27001:2022 Annex A</li>
        <li>SOC 2 Trust Services Criteria</li>
        <li>CIS Controls v8</li>
        <li>PCI DSS v4.0.1, the rules for handling payment card data</li>
        <li>HIPAA Security Rule, the United States rules for protecting health information</li>
        <li>ITSG-33 Annex 3A, the security control catalogue of the Canadian Centre for Cyber Security</li>
      </ul>
      <p>ITSG-33 numbers its controls like NIST 800-53, so the two lists are nearly the same. Where they differ, Falcon Scan uses the ITSG-33 number: NIST's supply chain control <code>SR-3</code> appears as <code>SA-12</code>, and <code>AU-3(3)</code>, which ITSG-33 does not have, is left out.</p>
      <Callout kind="tip" title="ITSG-33 is a process, not a pass mark">In an ITSG-33 assessment the department chooses a profile, such as Protected B with medium integrity and availability (PBMM), and gathers evidence for every control in it. A Falcon Scan report is evidence for some technical controls only. Policies, people, physical security and operations need other evidence, and a person still has to accept the remaining risk.</Callout>
      <p>When you tick <b>ITSG-33 Annex 3A</b> in the SA&amp;A report window, an <b>ITSG-33 profile</b> box appears. Type the profile's name, such as <code>PBMM</code>, and paste its control list from your department's copy of the profile. The report then gets an <b>ITSG-33 coverage</b> table with every control marked one of three ways:</p>
      <DataTable
        head={["Mark", "What it means"]}
        rows={[
          [<b>Open findings</b>, "The scan found problems related to this control. They are in the POA&M."],
          [<b>Checked: no open findings</b>, "Falcon Scan has checks related to this control and they found nothing open in the files scanned. It does not show the control is met."],
          [<b>Needs other evidence</b>, "Falcon Scan has no check for this control. Assess it another way, for example from policies, interviews or other tools."],
        ]}
      />
      <p>If you leave the list empty, the table shows the 17 control families instead, with the controls Falcon Scan has checks for in each.</p>
      <p>You see them in a finding's details, in the Rule Library, in the POA&amp;M, in the SA&amp;A report and in SARIF files. To browse them, choose <b>View &#9656; Pattern Rule Library</b>, then pick a framework in the <b>Controls</b> list. You can search for a control number.</p>
      <Figure image="rule-library.png" alt="The Rule Library showing rules with their related controls" />
      <p>Findings also carry a category from the <b>OWASP Low-Code/No-Code Top 10</b>, a list of common risks in tools like these. Where that table in the SA&amp;A report says "None yet", Falcon Scan has no check for that risk. An empty row is not evidence that the risk is absent.</p>
      <Callout kind="warn" title="What a control number does not mean">
        <ul>
          <li>The mappings are indicative. No assessor has reviewed them.</li>
          <li>A finding does not by itself mean a control has failed.</li>
          <li>A control with no findings has not been shown to be met.</li>
          <li>Many controls, such as training or physical security, cannot be checked from an export.</li>
          <li>Custom rules have no control mapping.</li>
        </ul>
        <p>Ask your assessor to confirm the mapping. Do not write "compliant" because of a Falcon Scan report.</p>
      </Callout>

      <Heading id="share">Share reports safely</Heading>
      <p>A report describes your weak points: file names, step names and how to find each problem. Falcon Scan hides the secrets it detects, but it cannot detect every secret. Read the report before you send it, send it only to people who need it, and store it where access is controlled.</p>

      <Callout kind="check" title="Check yourself">
        <Question ask="A report lists no Medium findings. Does the system have none?"><p>Check the "Findings listed" line. With High only, Medium and Low are counted but not listed.</p></Question>
        <Question ask="A report shows no findings under a control. Can you tell the auditor the control is met?"><p>No. It only means no finding was linked to it. The auditor needs other evidence.</p></Question>
      </Callout>
    </>
  );
}
