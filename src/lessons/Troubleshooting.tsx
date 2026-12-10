import "./Lesson.css";
import Callout from "../components/Callout";
import CodeBlock from "../components/CodeBlock";
import DataTable from "../components/DataTable";
import Heading from "../components/Heading";
import Key from "../components/Key";
import Question from "../components/Question";

export default function Troubleshooting() {
  return (
    <>
      <Callout kind="goal" title="After this lesson you can">
        <ul>
          <li>solve common problems with opening, signing in, adding files and scanning</li>
          <li>ask for help without sharing private data</li>
          <li>explain what Falcon Scan cannot tell you</li>
        </ul>
      </Callout>

      <Heading id="open">Falcon Scan does not open</Heading>
      <DataTable
        head={["What you see", "What to try"]}
        rows={[
          ["The page does not load on your own computer", "Start both parts: the backend and the frontend (below)."],
          [<>"Cannot reach the backend…"</>, "The screens are running but the scanner is not. Start the backend."],
          ["An online copy takes about a minute to answer", "A free hosting plan can sleep when it is not used. Wait, then reload."],
        ]}
      />
      <p>On your own computer, open two terminals in the app's folder. This is the form used on Windows, after the app has been installed as its guide describes. First terminal:</p>
      <CodeBlock code={"cd backend\n.venv\\Scripts\\python -m uvicorn main:app --port 8000"} />
      <p>Second terminal:</p>
      <CodeBlock code={"cd frontend\nnpm run dev"} />
      <p>Then open <code>http://localhost:5173</code>. Keep both terminals open. If a copy is already running, do not start another.</p>

      <Heading id="sign-in">Signing in</Heading>
      <DataTable
        head={["Problem", "What to try"]}
        rows={[
          ["The password is not accepted", "Check the username and capital letters. Five wrong tries lock the account for 15 minutes."],
          [<>"Too many failed attempts…"</>, "Wait, or ask an administrator to unlock the account."],
          ["You are signed out unexpectedly", "Sessions end after 2 hours without activity and after 12 hours in all. A change to your role or password also signs you out."],
          ["Creating the first administrator is refused", "From another computer you need the server's setup token. Ask whoever runs the server. Never share the token."],
          ["The new password is refused", "Use at least 12 characters, more varied, and without your username."],
          ["A free online copy forgot every account", "If the server has no permanent disk, its database is wiped when it restarts. This needs a change in hosting."],
        ]}
      />

      <Heading id="files">Adding files</Heading>
      <DataTable
        head={["Problem", "Likely cause and fix"]}
        rows={[
          ["A warning says nothing could be read, or a file type is not supported", <>That file was not scanned. Check that it is the right export (see Help Hint). For a flow package, you can also unzip it and add <code>definition.json</code> (chapter 6).</>],
          ["The file is not recognised", "Check it is a supported export, not a screenshot, document or YAML file. Help Hint shows which file each product needs."],
          [<>"… is not valid JSON"</>, "The file is damaged or is not JSON. Export it again, and do not edit it by hand."],
          ["Parts of a model-driven app are missing", "Add them to the solution and export again. Canvas apps, compiled plug-in code and classic workflows are not analysed."],
          ["Some files in a folder or .zip are skipped", "Only supported automation files are read. Read the message or the Console to see what was skipped."],
          ["A second download will not replace the first file", <>Falcon Scan replaces a file only when the name is the same. Rename a copy such as <code>mcp (1).json</code> back to its original name.</>],
        ]}
      />

      <Heading id="scanning">Scanning and results</Heading>
      <DataTable
        head={["Problem", "What to check"]}
        rows={[
          [<><Key>&#9654; Scan</Key> is greyed out</>, "Select an application that has files. A viewer cannot scan."],
          ["Fewer findings than expected", "Check the Scan Configuration for rules that are off (chapter 15), and that the part you expect is really in the file."],
          ["A finding you think is wrong", "Look at the place it names. If it is a false alarm, mark it Noise and say why (chapter 4)."],
          ["No guidance on an old finding", "Scan again to refresh it."],
          ["Changes is empty", "It needs an earlier assessment of the same application."],
          ["Everything shows as new and fixed at once", "The file name or step names may have changed, so Falcon Scan cannot match the old findings."],
          ["An old assessment seems to be gone", "New scan only clears the view. Open My Assessments, and choose to show all if a filter is on."],
          ["No PDF is downloaded", "The server needs Microsoft Edge or Google Chrome to make it. Otherwise use Print and Save as PDF."],
        ]}
      />

      <Heading id="help">Ask for help safely</Heading>
      <p>Include these:</p>
      <ul>
        <li>what you were doing, step by step</li>
        <li>what you expected, and what happened</li>
        <li>the exact error message</li>
        <li>the rule code, if it is about a finding</li>
        <li>the kind of file, not the file itself</li>
      </ul>
      <Callout kind="warn" title="Remove private data first">Never send passwords, keys, setup tokens, real exports or the database file. Hide names, addresses and secrets in screenshots. If you already shared a secret, change it.</Callout>

      <Heading id="limits">The limits of Falcon Scan</Heading>
      <ul>
        <li>It never runs your automations or your code. A website scan uses only read-only requests. Test input is sent only by the separate safe penetration check, on approved test sites. It is not a full penetration test.</li>
        <li>It finds what its rules look for. It can miss problems and raise false alarms.</li>
        <li>It sees only what is in the files you give it.</li>
        <li>Some support is basic or not yet confirmed on real exports. Each platform chapter says so.</li>
        <li>Control numbers help with audit preparation. They do not certify compliance.</li>
      </ul>
      <p>Use it with review by people, the platform's own security tools and your organisation's release process.</p>

      <Callout kind="check" title="Check yourself">
        <Question ask="Your scan shows 0 findings and your manager asks whether the system is secure. What do you say?"><p>Say what was scanned, which rules ran and that they found nothing. List what was not checked. Do not call the system secure on that basis alone.</p></Question>
      </Callout>
    </>
  );
}
