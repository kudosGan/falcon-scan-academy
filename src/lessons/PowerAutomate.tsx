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

export default function PowerAutomate() {
  return (
    <>
      <Callout kind="goal" title="After this lesson you can">
        <ul>
          <li>give Falcon Scan your cloud flows</li>
          <li>fix the common risks in a flow, and prove it with a second scan</li>
          <li>use auto-fix, and know what it leaves for you</li>
        </ul>
        <p>Take chapters 3 and 4 first. About 25 minutes. You can do the practice without a Power Automate account.</p>
      </Callout>

      <Heading id="basics">A flow in four words</Heading>
      <p>A <b>cloud flow</b> is an automation built in Power Automate.</p>
      <DataTable
        head={["Word", "Meaning", "Example"]}
        rows={[
          [<b>Trigger</b>, "What starts the flow", "A web request arrives, or every Monday"],
          [<b>Action</b>, "One step the flow performs", "Send an email"],
          [<b>Connector</b>, "The link to a service that a step uses", "SharePoint, Outlook, Dropbox"],
          [<b>Solution</b>, <>A package that holds flows and other parts, downloaded as a <code>.zip</code></>, "OrdersDemo"],
        ]}
      />
      <p>Falcon Scan reads each flow's definition: its triggers, actions, settings and connectors. It does not read your run history, and it does not run the flow.</p>

      <Heading id="export">Get your own flows</Heading>
      <p>For the practice, skip to <SectionLink section="practice">the order flows</SectionLink>. Menu names can differ slightly between versions.</p>
      <h3>Best: export a solution</h3>
      <ol>
        <li>Go to <a href="https://make.powerapps.com" target="_blank" rel="noopener noreferrer">make.powerapps.com</a> and choose the environment where the flows are.</li>
        <li>Open <b>Solutions</b>. Open the solution that holds your flows, or create one with <b>New solution</b>.</li>
        <li>Add any missing flow: <b>Add existing &#9656; Automation &#9656; Cloud flow</b>.</li>
        <li>Choose <b>Export solution</b>, follow the prompts, then <b>Download</b>. Keep the file zipped.</li>
      </ol>
      <h3>If you only have a flow's package download</h3>
      <p>On a flow's page, <b>Export &#9656; Package (.zip)</b> makes a different kind of file. Give it to Falcon Scan as it is: there is no need to unzip it. Then check that your flow is listed.</p>
      <p>Package reading has been tested on made-up packages, not yet on a real export. If your flow is not listed, unzip the file, open <code>Microsoft.Flow</code>, then <code>flows</code>, then the flow's folder, and give Falcon Scan the <code>definition.json</code> file.</p>
      <Callout kind="warn" title="A warning means nothing was scanned">If Falcon Scan says that nothing in a file could be read, or that a file type is not supported, that file was not checked. It does not mean the flow is safe.</Callout>
      <Callout kind="warn" title="Protect the file">A flow definition can hold internal addresses, email addresses and secrets. Scan only flows you are allowed to review, and do not share the file or paste its contents into chats.</Callout>

      <Heading id="practice">Practice: the order flows</Heading>
      <p>A made-up shop has two flows. <b>Send order to partner</b> passes each new order to another company. <b>Weekly order report</b> emails the orders every Monday. Both have deliberate mistakes. Every password and key is fake.</p>
      <Downloads files={[{ file: "panda-test-power-automate-risky.zip", label: "Download the risky flows" }, { file: "panda-test-power-automate-fixed.zip", label: "Download the fixed flows" }]} />
      <p>These are simplified practice files for Falcon Scan. Do not import them into Power Automate.</p>

      <Heading id="step-scan">Step 1: scan the risky flows</Heading>
      <ol>
        <li>Create a new application and choose <b>Power Platform solution package</b>.</li>
        <li>Name it <code>Panda Test Power Automate</code>, click <Key>Files…</Key> and choose <code>panda-test-power-automate-risky.zip</code>.</li>
        <li>Click <Key>Finish</Key>. The application lists two flows.</li>
        <li>Click <Key>&#9654; Scan</Key>, then <Key>Triage</Key>.</li>
      </ol>
      <Callout kind="check" title="Check your result">You should see <b>11 findings</b>: 4 High, 3 Medium and 4 Low.</Callout>
      <Figure image="pa-findings.png" alt="Eleven findings from the two order flows, with the open trigger selected" />

      <Heading id="step-trigger">Step 2: who can start the flow?</Heading>
      <p>Select <b>HTTP trigger open to anyone</b>. The flow starts when a web request arrives, and its setting lets any caller who has the address run it.</p>
      <p>In the risky file:</p>
      <CodeBlock code={'"triggerAuthenticationType": "All"        any caller who has the address'} />
      <p>In the fixed file:</p>
      <CodeBlock code={'"triggerAuthenticationType": "Tenant"     signed-in users of your organisation'} />
      <p><b>To change it in Power Automate:</b> open the trigger and find <b>Who can trigger the flow?</b> Allow only specific users where you can. Every user in your organisation may still be more people than the flow needs.</p>
      <Callout kind="warn" title="Check the callers first">Changing who may call a flow can stop a system that uses it today. Find out who calls it, and test the change.</Callout>

      <Heading id="step-secret">Step 3: the partner call</Heading>
      <p>The step <code>Send_to_partner</code> has several findings at once:</p>
      <DataTable
        head={["Finding", "The problem", "The fix"]}
        rows={[
          ["Hard-coded secret", "A key is typed into the step, so people who can see the definition can read it.", "Change the key. Keep the new one in a key vault or a secret-type environment variable."],
          ["Unencrypted HTTP call", <>The order is sent to an <code>http://</code> address.</>, <>Use <code>https://</code>, after checking that the partner supports it.</>],
          ["HTTP action without authentication", "The step has no proper sign-in setting.", "Use the action's authentication setting, with the secret kept outside the step."],
          ["Secure inputs/outputs not enabled", "The values sent and received can appear in run history.", <>In the action's settings, turn on <b>Secure Inputs</b> and <b>Secure Outputs</b>.</>],
        ]}
      />
      <p>The fixed step uses an authentication setting. Each value that starts with <code>@parameters</code> is filled in from a setting instead of being typed into the step:</p>
      <CodeBlock code={`"uri": "https://partner.example.com/api/orders",
"authentication": {
  "type": "ActiveDirectoryOAuth",
  "tenant": "@parameters('TenantId')",
  "audience": "https://partner.example.com",
  "clientId": "@parameters('ClientId')",
  "secret": "@parameters('PartnerSecret')"
}`} />
      <p>Which sign-in method you can use depends on what the partner's service accepts. Moving a value into a parameter is not enough if the real value is still saved in the exported file.</p>
      <Callout kind="warn" title="A removed secret is still exposed">Replace any real key that was typed into a flow. Old exports and earlier versions may still contain it.</Callout>
      <p>The other step in this flow, <code>Stop_if_it_failed</code>, ends the run as <b>Succeeded</b> after the call has failed, so nobody notices. The fixed flow ends it as <b>Failed</b>, with a message.</p>

      <p>Two more checks: a flow that can be started by a request but uses the <b>author's own connection</b> lets every caller act with the author's access (<code>PA-CON-004</code>), and a <b>query built from dynamic content</b> can be changed by whoever sends the data (<code>PA-ACT-005</code>). Use run-only users or a service account, and pass values as parameters.</p>
      <Heading id="step-data">Step 4: where does the data go?</Heading>
      <p>Select <b>Sensitive data flows to a third party</b>. The weekly flow reads orders from SharePoint and then copies them to Dropbox. Falcon Scan follows the reference from one step to the next and reports where the data goes.</p>
      <p>A second finding shows the report being emailed to a personal mailbox. Ask the same questions about both:</p>
      <ol>
        <li>Does the business need this copy at all?</li>
        <li>Is the destination approved for this kind of data?</li>
        <li>Who can read it once it is there?</li>
      </ol>
      <p>The fixed flow removes the Dropbox step and sends the report to a company address.</p>
      <Callout kind="tip" title="The Analysis view shows connections">While the scan replays, the lower panels show each connector, where it sends data and how sensitive that data may be. These are estimates from the connector and the operation, not from your real data.</Callout>

      <Heading id="autofix">Step 5: try auto-fix</Heading>
      <p>Auto-fix makes a <b>corrected copy</b> for a few simple problems.</p>
      <ol>
        <li>Click <Key>Configuration</Key>. In the Explorer, click the arrow beside <b>Panda Test Power Automate</b>.</li>
        <li>Right-click <b>Send order to partner.json</b>.</li>
        <li>Choose <b>Generate fixed copy…</b></li>
      </ol>
      <Figure image="pa-autofix-menu.png" alt="The menu that opens on a flow, with Generate fixed copy" />
      <p>Your browser downloads the copy, and the <Key>Console</Key> lists what was and was not changed.</p>
      <Figure image="pa-autofix-console.png" alt="The Console listing three fixes and the findings that were not changed" />
      <DataTable
        head={["Auto-fix can change", "It leaves these for you"]}
        rows={[[
          <ul><li><code>http://</code> to <code>https://</code>, when the address is typed in</li><li>Turning on secure inputs and outputs</li><li>A "Succeeded" ending on an error path to "Failed"</li></ul>,
          "Everything else, including secrets, who may start the flow, how to sign in, and where data may go",
        ]]}
      />
      <Callout kind="check" title="Check your result">For this flow the Console reports findings going from <b>7 to 5</b>, and High from <b>3 to 2</b>.</Callout>
      <Callout kind="warn" title="A copy to review, not a finished fix">Your saved flow and your Power Automate environment are not changed. The copy still contains the typed key, so protect it like the original. Check that the partner accepts <code>https://</code> before you use it.</Callout>

      <Heading id="step-rescan">Step 6: prove the fix with a second scan</Heading>
      <ol>
        <li>Click <b>Panda Test Power Automate</b>, then open <Key>Properties</Key>.</li>
        <li>Add <code>panda-test-power-automate-fixed.zip</code> in the file box. The flow names match, so both risky flows are replaced.</li>
        <li>Click <Key>&#9654; Scan</Key>, then <Key>Triage</Key>, then <Key>Changes</Key> in the bottom panel.</li>
      </ol>
      <Callout kind="check" title="Check your result"><b>1 new, 9 fixed, 2 unchanged.</b> That leaves 3 findings, and none of them is High.</Callout>
      <Figure image="pa-changes.png" alt="The Changes tab showing one new finding, nine fixed and two unchanged" />
      <h3>Why is there a new finding?</h3>
      <p>The call used to be <b>Unencrypted HTTP call</b>. Now that it is encrypted, Falcon Scan reports it as <b>External HTTP call</b>: data still leaves for another company. The risk is smaller, and someone still has to confirm the destination is approved. Read new findings before you assume your change made things worse.</p>

      <Heading id="remaining">The three findings that remain</Heading>
      <DataTable
        head={["Finding", "What a reviewer does", "A possible decision"]}
        rows={[
          ["HTTP request trigger", "Confirm who may call the flow, and who knows its address.", "Accepted risk, with the approver and reason, if the remaining access is approved"],
          ["External HTTP call", "Confirm the partner is approved to receive orders.", "Accepted risk, with the agreement it relies on"],
          ["Scheduled trigger", "Confirm the flow has an owner and is still needed.", "Accepted risk, naming the owner and a review date"],
        ]}
      />
      <p>If you cannot confirm a point, leave the finding <b>Open</b> or mark it <b>In progress</b>.</p>

      <Heading id="policy">Optional: enforce a connector rule</Heading>
      <p>Your organisation may forbid some connectors. You can give that rule to Falcon Scan on the <b>command line</b> or through its API. The workbench has no screen for it yet. This step needs the Falcon Scan app on your computer.</p>
      <p>Save this as <code>gate.json</code>:</p>
      <CodeBlock code={`{
  "failOn": "High",
  "dlp": { "blocked": ["dropbox"] }
}`} />
      <p>From the app's <code>backend</code> folder, with its Python environment active, run:</p>
      <CodeBlock code={"python falconscan.py panda-test-power-automate-risky.zip --policy gate.json"} />
      <p>The risky flows gain a <b>Connector blocked by DLP policy</b> finding and the check fails. With the fixed file it passes, because no High finding remains. This checks the files against the rule you wrote. It does not read or change the data loss prevention (DLP) policies in your Power Platform environment.</p>

      <Heading id="not-checked">What is not checked</Heading>
      <ul>
        <li>Run history and what the flow really processed</li>
        <li>Who owns or shares the flow, and what each connection is allowed to do</li>
        <li>Desktop flows</li>
        <li>Your environment's own settings and policies</li>
      </ul>

      <Callout kind="check" title="Check yourself">
        <Question ask={<>You uploaded a <code>.zip</code> and saw a warning that nothing could be read. Is the flow safe?</>}><p>You cannot tell: nothing was scanned. Check that you downloaded the right file, and that your flow is listed after you add it.</p></Question>
        <Question ask="You ran auto-fix. Is the flow in Power Automate fixed?"><p>No. Auto-fix only makes a copy. Somebody has to review it and make the change in Power Automate.</p></Question>
        <Question ask="After auto-fix, the typed key is still in the copy. Why?"><p>Auto-fix does not guess where secrets should be kept. A person has to replace the key and move it to a safe place.</p></Question>
      </Callout>
    </>
  );
}
