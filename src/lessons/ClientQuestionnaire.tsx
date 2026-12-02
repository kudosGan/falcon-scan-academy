import "./Lesson.css";
import Callout from "../components/Callout";
import DataTable from "../components/DataTable";
import Downloads from "../components/Downloads";
import Figure from "../components/Figure";
import Heading from "../components/Heading";
import Key from "../components/Key";
import Question from "../components/Question";

export default function ClientQuestionnaire() {
  return (
    <>
      <Callout kind="goal" title="After this lesson you can">
        <ul>
          <li>send a questionnaire to a client and get their answers back</li>
          <li>upload the answers and let the scan planner set up your scans</li>
          <li>use the optional local assistant, and add notes to the report</li>
          <li>allow a scan before the answers arrive (administrators), and make your own questionnaire</li>
        </ul>
        <p>Take chapters 3 and 4 first. About 30 minutes. You can do the practice without a client: a made-up answers file is provided.</p>
      </Callout>

      <Heading id="why">Why ask before you scan</Heading>
      <p>When a client needs a security assessment (SA&amp;A) before an application goes live, you cannot scan it well until you know what it is. Is it a website, a flow or a robot? Where is it hosted? Is there a test copy? Who may approve the testing? The questionnaire collects those facts <b>before</b> the scan, keeps them with the application, and puts them in the report as scope and assumptions.</p>
      <Callout kind="warn" title="Answers are not proof">Falcon Scan does not check the answers against the client's systems. An answer such as &ldquo;permission was given in writing&rdquo; is only what the client says. You still need the real permission, and you still confirm each test yourself.</Callout>

      <Heading id="words">Words for this lesson</Heading>
      <DataTable
        head={["Word", "Meaning"]}
        rows={[
          [<b>Questionnaire</b>, "A list of questions about the application. There is one for each kind of application, and you can make your own."],
          [<b>Client form</b>, "One web page file you email to the client. They fill it in offline in their own browser."],
          [<b>Answers file</b>, <>The file the client sends back, called <code>questionnaire-answers.json</code>.</>],
          [<b>Scan plan</b>, "The list of scans Falcon Scan suggests from the answers. It follows fixed rules, not artificial intelligence."],
          [<b>Notes</b>, "Your own comments, shown in the report. You can also keep suggestions from the optional local assistant here."],
        ]}
      />

      <Heading id="send">Step 1: send the questionnaire</Heading>
      <ol>
        <li>Open the <Key>Questionnaire</Key> menu at the top of the window.</li>
        <li>Point to <Key>Send to client</Key> and choose the kind of application. For this practice choose <Key>Web application</Key>.</li>
        <li>In <b>Application</b> choose <b>A new application&hellip;</b>, and in <b>New application name</b> type <code>Panda Test Client App</code>. (To use an application you already made, choose it instead.)</li>
        <li>Click <Key>Download the client form</Key>. You get one file. Email it to the client.</li>
      </ol>
      <Figure image="q-menu.png" alt="The Questionnaire menu with Send to client, Upload the client's answers, Review answers and scan plan, Customize and Share" />
      <Figure image="q-send.png" alt="The Send a questionnaire to the client window with the name Panda Test Client App typed in" />
      <p>The menu offers the standard questionnaire and templates for web applications, model-driven apps, flows, AI agents and RPA robots. Each template asks only the questions that fit that kind of application.</p>

      <Heading id="client">Step 2: what the client does</Heading>
      <p>You do not do this step in real life, but you should know what the client sees.</p>
      <ol>
        <li>The client opens the file in their browser. It works offline and sends nothing over the internet.</li>
        <li>They answer the questions. Questions marked with a red star are required. They are told never to write passwords, keys or tokens.</li>
        <li>They click <Key>Save my answers</Key>. A file called <code>questionnaire-answers.json</code> is saved on their computer. They email it back to you.</li>
      </ol>
      <Figure image="q-client-form.png" alt="The client form with the first answers filled in and the Saved message at the bottom" />
      <p>For the practice, these are the answers used (you do not need to type them):</p>
      <DataTable
        head={["Question", "Example answer"]}
        rows={[
          ["Application name", <code>Panda Test Client App</code>],
          ["Client organisation", <code>Panda Test Client Ltd</code>],
          ["Who approves the deployment?", <code>Alex Approver, head of security</code>],
          ["Where is it hosted? Who can reach it?", "Public cloud; the public internet"],
          ["Which test copies exist?", "Test"],
          ["How do people sign in?", "User name and password"],
          ["Is permission to test given in writing?", "Yes, in writing"],
        ]}
      />
      <Downloads files={[{ file: "panda-test-questionnaire-answers.json", label: "Download the practice answers file" }]} />
      <Callout kind="warn" title="Do not scan the practice address">The practice file names a made-up test address on your own computer. It is there to show how the planner fills in the windows. It is not a real site.</Callout>

      <Heading id="upload">Step 3: upload the answers</Heading>
      <ol>
        <li>Choose <Key>Questionnaire</Key> &#9656; <Key>Upload the client's answers&hellip;</Key>.</li>
        <li>Make sure <b>Panda Test Client App</b> is chosen next to <b>Application</b>.</li>
        <li>Under <b>1. Upload the client's answers</b> click <Key>Choose answers file&hellip;</Key> and pick the file (the practice file or the one from the client).</li>
      </ol>
      <Figure image="q-review.png" alt="The review window after the upload: a yellow message about a password that was removed and the answers filled in" />
      <Callout kind="check" title="Check your result">
        <ul>
          <li>The heading says <b>Check the answers (all required answered)</b>.</li>
          <li>Near the bottom you read <b>The required questions are answered. Scanning is allowed.</b></li>
          <li>A yellow message says something that looked like a password or key was removed from <b>Known security issues or open risks</b>. The practice file contains a made-up password on purpose, to show this.</li>
        </ul>
      </Callout>
      <p>Falcon Scan keeps only answers to the questions it sent, limits their length and removes anything that looks like a password or key. You can also type or fix an answer in this window, for example after a phone call, and click <Key>Save answers</Key>.</p>

      <Heading id="plan">Step 4: read the scan plan</Heading>
      <p>Scroll down to <b>3. Scan plan</b>. The planner reads the answers with fixed rules and lists what to do.</p>
      <Figure image="q-plan.png" alt="The scan plan with Ready and Not ready scans" />
      <DataTable
        head={["The plan says", "It means"]}
        rows={[
          [<b>Ready:</b>, "You can run this scan now. Example: scan the source code, or check the live site (Test)."],
          [<b>Not ready:</b>, "Something is missing. Example: signed-in probes need an administrator to approve the site, and a second test account for the permission test."],
          [<b>Warnings</b>, <>Risky or odd answers. Example: &ldquo;Permission is said to be in writing, but nobody is named as the person who allows testing.&rdquo; Contradictions are listed here too, such as &ldquo;no test copy&rdquo; together with a Test address.</>],
        ]}
      />
      <p>Click <Key>Open the web scan window with these details</Key>. The window opens already filled in from the answers, and says <b>Filled in from the client's answers</b>.</p>
      <Figure image="q-webscan-prefilled.png" alt="The web scan window with the Test address filled in and the permission box not ticked" />
      <Callout kind="warn" title="Permission is never ticked for you">The planner fills in addresses and the report details. The box that confirms you have permission to test stays empty. Only you can tick it.</Callout>

      <Heading id="assistant">Step 5 (optional): the local assistant and notes</Heading>
      <p>Section <b>4. Local assistant (optional)</b> reads the long written answers and points out things you may want to check. It is <b>off by default</b>. If it is off, the box says so and you can skip this step.</p>
      <ol>
        <li>If it is on, click <Key>Ask the local assistant to read the answers</Key>. It can take from a few seconds to a few minutes.</li>
        <li>Read each suggestion. It shows the client's own words in quotes, and why it may matter.</li>
        <li>Click <Key>Add to notes</Key> on the ones you want to keep. Leave the others.</li>
      </ol>
      <Figure image="q-assistant.png" alt="Three assistant suggestions: a technology note, a risk and a question to ask, each with an Add to notes button" />
      <Callout kind="tip" title="What keeps the assistant safe">
        <ul>
          <li>It runs on the same computer. Nothing is sent to the internet.</li>
          <li>It reads only the long written answers, not names, addresses or test accounts.</li>
          <li>Every suggestion must quote the client's exact words. Suggestions that do not, or that say permission was given, are thrown away. The yellow box tells you how many.</li>
          <li>It cannot change an answer, a permission, a scan setting or the rule that stops a scan. It only suggests.</li>
          <li>It is a small model. It can miss things and can be wrong. The scan plan stays in charge.</li>
        </ul>
      </Callout>
      <p>Section <b>5. Notes for the report</b> lists your notes. To write your own, type in the box, for example <code>Ask the client to confirm the shop has no real card data in Test.</code>, and click <Key>Add note</Key>. <Key>Remove</Key> deletes a note. Notes appear in the SA&amp;A report. A note that came from the assistant is marked as drafted by a model and accepted by you.</p>
      <Figure image="q-notes.png" alt="Two notes in the list: one suggested by the local model and accepted, one written by the analyst" />
      <Callout kind="warn" title="Turning it on is an administrator's job">An administrator sets it up on the server (see the guide, &ldquo;Notes and the optional local assistant&rdquo;). The model must run on that computer, and its licence must allow your use.</Callout>

      <Heading id="gate">Step 6: scans wait for the answers</Heading>
      <p>When an application has a questionnaire with required questions unanswered, <Key>&#9654; Scan</Key> does not start. The review window opens instead and says <b>Scanning is blocked</b>.</p>
      <Figure image="q-blocked.png" alt="The review window saying Scanning is blocked, with the box for an administrator's reason" />
      <ul>
        <li>Normal fix: get the answers from the client and upload them.</li>
        <li>Exception: an <b>administrator</b> can allow it. Type a reason of at least 10 characters, for example <code>Client agreed in writing to a first scan of the code before the answers arrive</code>, and click <Key>Allow scanning with a written reason</Key>.</li>
        <li>The reason is recorded in the audit log and shown in the report.</li>
        <li>The block applies in the workbench and to scheduled scans. The command line and pipelines are not blocked.</li>
        <li>An administrator can also choose <Key>Questionnaire</Key> &#9656; <Key>Require a questionnaire for every application</Key>.</li>
      </ul>

      <Heading id="report">Step 7: see it in the report</Heading>
      <p>Open the <Key>SA&amp;A report</Key> from the toolbar. The organisation, the approver and similar details are filled in from the answers. In the report, the questions and answers appear as scope and assumptions, with notes and a line saying they were given by the client and not verified. If a scan went ahead without complete answers, the report says so.</p>
      <Figure image="q-saa.png" alt="The SA&A report window with details filled in from the questionnaire" />

      <Heading id="custom">Make your own questionnaire</Heading>
      <ol>
        <li>Choose <Key>Questionnaire</Key> &#9656; <Key>Customize</Key> &#9656; <Key>Copy a template and edit</Key> &#9656; <Key>Web application</Key>.</li>
        <li>In <b>Questionnaire name</b> type <code>Panda Test Team Questions</code>.</li>
        <li>Click <Key>+ Add a question</Key> and fill in the wording and the kind of answer (text, long text, choice, yes or no, date).</li>
        <li>Click <Key>Save as a custom questionnaire</Key>. It now appears under <b>Send to client</b>.</li>
      </ol>
      <Figure image="q-editor.png" alt="The questionnaire editor with core questions marked and a new question added" />
      <ul>
        <li>A few <b>core questions</b> (name, organisation, approver, kind of application, permission, who completed it) are marked and cannot be removed or made optional.</li>
        <li>You can show a question only when an earlier answer applies.</li>
        <li><Key>Questionnaire</Key> &#9656; <Key>Share</Key> exports a questionnaire to a file for another analyst, and imports one. The file holds questions only, never answers.</li>
      </ul>

      <Heading id="limits">What the questionnaire does not do</Heading>
      <ul>
        <li>It does not prove permission. Penetration and signed-in tests still need the approved site list, the verification file and your confirmation for each run.</li>
        <li>It does not store passwords. It asks only <em>how</em> people sign in and whether test accounts exist.</li>
        <li>It does not check that the answers are true.</li>
        <li>The answers belong to the client. Protect them and delete them as agreed.</li>
      </ul>

      <Callout kind="check" title="Check yourself">
        <Question ask="The client writes that permission to test was given in writing. Can you start a penetration test?"><p>No. It is only the client's statement. You still need the real permission, the site on the approved list and the verification file, and you confirm each run.</p></Question>
        <Question ask="The assistant suggests a risk, but the quote is not what the client wrote. What happens?"><p>Falcon Scan throws it away. A suggestion has to quote the client's exact words.</p></Question>
        <Question ask="The client sends the file late. The release is tomorrow. How can the first scan still go ahead?"><p>An administrator allows it with a written reason. The reason is recorded and appears in the report.</p></Question>
      </Callout>
    </>
  );
}
