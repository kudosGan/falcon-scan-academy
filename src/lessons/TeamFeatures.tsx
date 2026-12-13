import "./Lesson.css";
import Callout from "../components/Callout";
import DataTable from "../components/DataTable";
import Figure from "../components/Figure";
import Heading from "../components/Heading";
import Key from "../components/Key";
import Question from "../components/Question";

export default function TeamFeatures() {
  return (
    <>
      <Callout kind="goal" title="After this lesson you can">
        <ul>
          <li>add people with the right role and read the audit log</li>
          <li>schedule a repeat scan</li>
          <li>change which rules run, and add a rule of your own</li>
          <li>know what is needed for tickets</li>
        </ul>
        <p>Some steps need the <b>Administrator</b> role. These features need sign-in, which is on by default. About 20 minutes.</p>
      </Callout>

      <Heading id="shared">One shared workspace</Heading>
      <p>With sign-in on, everyone uses the same applications, assessments, triage decisions and scan configuration. They are stored in a database file on the Falcon Scan server. It holds uploaded files, findings and password fingerprints, so whoever runs the server must keep it private and back it up.</p>
      <p>Before an uploaded file or a scan result is saved, Falcon Scan replaces the passwords, keys and tokens it recognises with a stand-in of the same shape, such as <code>ghp_QQQQ…7777</code>. The real value is never stored, and later scans still report the secret. It cannot recognise every secret, and other private data in the files is kept.</p>
      <p>The database file itself is <b>encrypted</b>. Copied on its own, it cannot be read. The key is kept in a separate file next to it, which on Windows opens only for the Windows account that runs Falcon Scan, or is given by the server's secret store. Whoever runs the server should keep a copy of the key apart from the backups (<code>python dbcrypt.py show-key</code>), because without it a backup cannot be opened. BitLocker on the PC is still a good idea.</p>

      <Heading id="users">Add people</Heading>
      <ol>
        <li>Click <Key>Administration</Key> at the top right, next to <Key>Connect</Key>. A window opens on <Key>Users</Key>. Only administrators see this button. Close the window with &#10005; or the Escape key.</li>
        <li>Under <b>Add a user</b>, type a username, a display name and a password of at least 12 characters.</li>
        <li>Choose a role and click <Key>Add user</Key>.</li>
      </ol>
      <Figure image="admin-users.png" alt="The Users screen with the user table and the Add a user form" />
      <DataTable
        head={["Role", "Give it to"]}
        rows={[
          [<b>viewer</b>, "People who only read results and make reports"],
          [<b>assessor</b>, "People who scan, triage, schedule scans and create tickets"],
          [<b>admin</b>, "The few people who manage users and the audit log"],
        ]}
      />
      <p>Give each person the lowest role that lets them work, and their own account. Here you can also change a role, turn an account off, unlock it or reset its password. There must always be at least one active administrator. Changing a role or a password signs that person out. Send passwords by a safe route, and ask people to change them with the <Key>Password</Key> button.</p>

      <Heading id="two-step">Two-step sign-in</Heading>
      <p>With two-step sign-in, signing in needs a password <b>and</b> a 6-digit code from an authenticator app on your phone, so a stolen password is not enough on its own. It is for local accounts; directory and GitHub accounts use their own provider's second step.</p>
      <ol>
        <li>Click <Key>Two-step</Key> at the top right, then <Key>Set up</Key>.</li>
        <li>In your authenticator app, add an account and choose to <b>enter a setup key</b>. Type the key Falcon Scan shows.</li>
        <li>Type the 6-digit code the app shows and click <Key>Turn on</Key>.</li>
        <li>Save the ten <b>recovery codes</b> somewhere safe and offline. Each works once, if you lose your phone. They are shown only once.</li>
      </ol>
      <p>From then on the sign-in page asks for the code after the password. The button shows <b>Two-step &#10003;</b> while it is on.</p>
      <Callout kind="tip" title="Lost your phone?">Type a recovery code instead of the app code. If you have none left, an administrator clicks <Key>Reset two-step</Key> next to your name under <Key>Administration</Key> &#9656; <Key>Users</Key>. That also signs you out, and you set it up again.</Callout>
      <p>An administrator of the server can make it compulsory with <code>FALCON_MFA_REQUIRED=admins</code> (administrators) or <code>all</code> (everyone). Until you set it up, Falcon Scan shows only the set-up window. Wrong codes count towards the account lock, just like wrong passwords.</p>

      <Heading id="audit">The audit log</Heading>
      <p><b>Administration &#9656; Audit log</b> records sign-ins (including failed ones), refused requests, user changes, scans, report exports, deletions, triage changes, schedules and tickets. It does not record passwords or tokens.</p>
      <Figure image="audit-log.png" alt="The audit log with the Log intact indicator" />
      <ul>
        <li><b>Log intact</b> means the chain of entries still matches. <b>Log altered</b> means an entry was changed or removed in the middle: tell whoever is responsible for security.</li>
        <li>Removing the newest entries cannot be detected from inside the log alone. So the person who runs the server can set an <b>outside copy</b>: a file on another disk or a shared folder (<code>FALCON_AUDIT_ANCHOR</code>). Falcon Scan adds the newest entry number and its fingerprint to that file at start-up, at shut-down and about every hour.</li>
        <li>Next to <b>Log intact</b> you then see <b>Outside copy: entry N</b> with the time. If recent entries were removed, an older copy of the database was put back, or the file was edited, the badge turns red and says what it found. Tell whoever is responsible for security, and keep the file as evidence.</li>
        <li>If it says <b>No outside copy of the log head is set up</b>, ask the person who runs the server to set one.</li>
        <li><Key>Export CSV</Key> saves the <b>whole log</b>, oldest entry first. Export copies too, and keep them somewhere else.</li>
      </ul>

      <Heading id="directory">Sign in with Active Directory or LDAP</Heading>
      <p>The person who runs the server can connect one or more directories. Passwords stay in the directory.</p>
      <ul>
        <li><b>Group rules</b> set the role: for example, members of one directory group become assessors. Someone in no listed group cannot sign in.</li>
        <li>An account is created at first sign-in, named <code>name@directory</code>. Its role and password are managed in the directory.</li>
        <li>A timed sync, normally every 15 minutes, signs out people who were disabled or removed. Until then an open session can continue.</li>
        <li>Keep a <b>local administrator</b> account for the day the directory is unreachable.</li>
        <li><Key>Administration</Key> &#9656; <b>Directory &amp; access</b> shows the rules, tests the connection and syncs on demand.</li>
      </ul>
      <Callout kind="warn" title="Not confirmed with a real directory">This has been tested with a simulated directory only. Try it in a test environment first. Single sign-on, multi-factor sign-in and Windows Group Policy extensions are not included.</Callout>

      <Heading id="access">Who can see an application and its reports</Heading>
      <p>In <b>Directory &amp; access</b>, an administrator can give an application a list of people (<code>user:name</code>) and directory groups (<code>group:directory/full group name</code>). Then only administrators and those listed can see it, with its results, notes, tickets and schedules.</p>
      <ul>
        <li>An application <b>without a list is open</b> to every signed-in user, so restrict new ones when needed.</li>
        <li>Roles still apply: a listed viewer can read but not change.</li>
        <li>Report exports made with the app's buttons, access changes and refused requests are recorded in the audit log. Screen viewing is not recorded.</li>
        <li>A report someone has downloaded cannot be taken back.</li>
      </ul>

      <Heading id="questionnaire">Ask the client before you scan</Heading>
      <p>The <b>Questionnaire</b> menu collects facts about the client's application before you scan it, fills in your scan windows and the SA&amp;A report from the answers, and can hold a scan until the required answers arrive. The next chapter, <b>Questionnaire for the client</b>, walks through it step by step with pictures.</p>

      <Heading id="schedules">Scheduled scans</Heading>
      <ol>
        <li>Open the <Key>Schedules</Key> tab.</li>
        <li>Under <b>New schedule</b>, type a name and choose a saved application.</li>
        <li>Choose how often: every hour, 6 hours, day or week.</li>
        <li>Choose when the check fails, or <b>Report only</b>, then click <Key>Create schedule</Key>.</li>
        <li>Click <Key>Run now</Key> to test it.</li>
      </ol>
      <Figure image="schedules.png" alt="A schedule for a saved application with its last result" />
      <Callout kind="warn" title="What a schedule does not do">It scans the files <b>saved in Falcon Scan</b> again. The exception is a saved website address, which is visited again each time. It does not fetch new versions from your live platform, so it cannot see a change you have not uploaded. It does not send email or chat alerts. The backend must be running.</Callout>
      <p>A server administrator can also allow schedules for a folder on the server, by setting <code>FALCON_SCAN_ROOT</code>. The result then covers whatever exports are in that folder. If a <code>.zip</code> or <code>.nupkg</code> there cannot be read at all, the schedule shows <b>NOT scanned</b> and the gate fails (a <b>Report only</b> schedule shows that the scan is incomplete). A schedule's result ignores findings marked Fixed, Accepted risk or Noise.</p>

      <Heading id="config">Choose which rules run</Heading>
      <p>Choose <b>Tools &#9656; Scan Configuration…</b> to turn rules on or off or change their severity. The <b>Normal scan</b> setting runs every built-in rule. The configuration applies from the next scan.</p>
      <Callout kind="warn" title="Presets leave checks out">
        <p><b>High &amp; Medium only</b> turns off the rules that are Low by default.</p>
        <p><b>Secrets, data &amp; AI</b> keeps the checks about secrets, data leaving and AI, and turns off the others, such as most checks on roles, connections and settings. Use <b>Normal scan</b> for a full review.</p>
        <p>A saved configuration keeps the list of rules it was saved with. If you chose a preset before an update, choose it again and click <b>Save</b>.</p>
      </Callout>
      <p>A finding that disappears because its rule was turned off has not been fixed. The <b>Changes</b> view leaves out rules that were off in either scan.</p>

      <Heading id="custom">Add your own rule</Heading>
      <p>A custom rule flags a word or phrase that must not appear in a file, such as an old server name.</p>
      <ol>
        <li>Choose <b>View &#9656; Custom Rules</b>.</li>
        <li>Click <Key>+ Add custom rule</Key>.</li>
        <li>Type a title such as <code>Retired server</code>, the text to look for such as <code>old-sql-01</code>, a severity and how to fix it.</li>
        <li>Click <Key>Save custom rules</Key>, then scan.</li>
      </ol>
      <Figure image="custom-rules.png" alt="A custom rule being added in the Rule Library" />
      <p>The text is matched exactly as written, ignoring capital letters; it is not a pattern. You can have up to 50 rules. The finding does not repeat the matched text.</p>
      <Callout kind="warn" title="Never use a real secret as the text">The rule's text is saved in the scan configuration, where other people can see it.</Callout>

      <Heading id="tickets">Tickets in Jira or Azure DevOps</Heading>
      <p>A server administrator can connect Falcon Scan to Jira or Azure DevOps with settings on the server. The names of the settings are in the app's <a href="https://github.com/kudosGan/FalconScan-Automation-AI-Security-Analyzer/blob/main/docs/guide.md" target="_blank" rel="noopener noreferrer">guide</a>. Never type access tokens into a lesson, a file you share or the browser.</p>
      <p>When it is set up, a finding's details show <b>Create Jira ticket</b> or <b>Create Azure DevOps ticket</b>. After you confirm, Falcon Scan sends the title, rule, location, explanation and fix steps, not file contents or secret values. Each finding gets one ticket. Remember that a location or step name may itself be sensitive.</p>
      <Callout kind="warn" title="Not confirmed against live services">These connections follow the products' documented interfaces and are tested against a local stand-in only. Try them with a test project first.</Callout>

      <Heading id="not-built">Not built yet</Heading>
      <p>Single sign-on with Microsoft Entra ID, SAML or Kerberos, a second sign-in step (multi-factor), automatic account provisioning (SCIM), password reset by email, and email or chat alerts.</p>

      <Callout kind="check" title="Check yourself">
        <Question ask="A colleague only needs to download reports. Which role?"><p>viewer.</p></Question>
        <Question ask="A daily schedule keeps passing, but the live flow was changed yesterday. Why was nothing found?"><p>The schedule scans the saved files. The new version was never uploaded.</p></Question>
      </Callout>
    </>
  );
}
