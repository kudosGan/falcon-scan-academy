import "./Lesson.css";
import Callout from "../components/Callout";
import DataTable from "../components/DataTable";
import Figure from "../components/Figure";
import Heading from "../components/Heading";
import Key from "../components/Key";
import Question from "../components/Question";

export default function SignInAndTour() {
  return (
    <>
      <Callout kind="goal" title="After this lesson you can">
      <ul><li>sign in</li><li>name the main parts of the screen</li><li>find help on which file to scan</li></ul></Callout>

      <Heading id="get-access">Get access</Heading>
      <p>You need an address for Falcon Scan and an account.</p>
      <ul>
      <li><b>Someone else runs it:</b> ask your Falcon Scan administrator for the address and an account. If your organisation connected Active Directory or LDAP, you may use your work account.</li>
      <li><b>You run it yourself:</b> follow the <a href="https://github.com/kudosGan/FalconScan-Automation-AI-Security-Analyzer/blob/main/docs/guide.md" target="_blank" rel="noopener noreferrer">Falcon Scan guide</a>. On your own computer the address is usually <code>http://localhost:5173</code>. The first time, it asks you to create the first administrator.</li>
      </ul>
      <Figure image="sign-in.png" alt="The Falcon Scan sign-in screen with username and password fields" caption={"The sign-in screen. Your version may also show \"Sign in with GitHub\" if your administrator turned it on."} />
      <Callout kind="tip" title="Tip">Passwords need at least 12 characters. Five wrong passwords lock the account for 15 minutes. You are signed out after 2 hours without activity, and after 12 hours in any case.</Callout>
      <Callout kind="tip" title="Asked for a code?">If your account has two-step sign-in, the page asks for the 6-digit code from your authenticator app after the password. Chapter 15 shows how to set it up, and what to do if you lose your phone.</Callout>
      <Callout kind="tip" title="Set up GitHub sign-in?">If you run the server and expected the GitHub button, open the first-administrator screen before any account exists. It names the settings the server cannot see, and similar names it can see, so you can spot a typo. It never shows values, and it disappears once an account exists.</Callout>

      <Heading id="roles">Roles: what you are allowed to do</Heading>
      <DataTable
              head={["Role", "Can do"]}
              rows={[
                [<><b>Viewer</b></>, "Read results and make reports."],
                [<><b>Assessor</b></>, "Everything a viewer can, plus add applications, scan, triage, schedule scans and create tickets."],
                [<><b>Administrator</b></>, "Everything, plus manage users and read the audit log."],
              ]}
            />
      <p>If a button is greyed out, your role may not allow it, or there is nothing selected yet.</p>

      <Heading id="tour">A tour of the screen</Heading>
      <Figure image="welcome.png" alt="The Falcon Scan workbench showing the Welcome tab, the Explorer on the left and the findings panel below" caption={"The workbench, signed in as a demo administrator."} />
      <DataTable
              head={["Part", "Where", "What it is for"]}
              rows={[
                [<><b>Menus</b></>, "Top", <>All actions, including reports under <Key>File</Key> and checks under <Key>Scan</Key>.</>],
                [<><b>Perspectives</b></>, "Under the menus", <><Key>Configuration</Key> to set up, <Key>Triage</Key> to work on findings, <Key>Analysis</Key> to watch the steps, <Key>Dashboard</Key> for totals.</>],
                [<><b>Toolbar buttons</b></>, "Beside the perspectives", <><Key>New scan</Key> clears the view, <Key>SA&A report</Key> builds a report, <Key>▶ Scan</Key> scans the selected application.</>],
                [<><b>Explorer</b></>, "Left", "Your applications. Click one to select it."],
                [<><b>Centre tabs</b></>, "Middle", "Welcome, Properties (an application's files), My Assessments, Help Hint and more."],
                [<><b>Bottom panel</b></>, "Bottom", <><Key>Console</Key> (messages), <Key>Findings</Key>, and <Key>Changes</Key> (what is new or fixed).</>],
              ]}
            />
      <Callout kind="tip" title="New scan does not delete anything">It clears what you are looking at. Saved assessments stay under My Assessments.</Callout>

      <Heading id="help-hint">Find the right file with Help Hint</Heading>
      <p>Open the <Key>Help Hint</Key> tab (or <Key>Help</Key> in the menus), then choose your kind of application on the left. It shows which file Falcon Scan needs, how to get it, and what is not checked.</p>
      <Figure image="help-hint.png" alt="The Help Hint tab with application types on the left and instructions for model-driven apps" />

      <Callout kind="check" title="Check yourself">
      <ol><li>Sign in and open <b>Help Hint</b>.</li><li>Choose <b>n8n</b>. What file does Falcon Scan need?</li><li>Find <Key>Console</Key> in the bottom panel.</li></ol>
      <Question ask={"Show the answer to step 2"}><p>The workflow exported as a <code>.json</code> file.</p></Question></Callout>
    </>
  );
}
