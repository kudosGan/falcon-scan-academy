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

export default function WebApps() {
  return (
    <>
      <Callout kind="goal" title="After this lesson you can">
        <ul>
          <li>scan the source code of a web or C#/.NET application</li>
          <li>recognise findings about APIs, SQL injection, possible backdoors, packages and build pipelines</li>
          <li>check a running website safely, and know what that check cannot do</li>
        </ul>
        <p>Take chapters 3 and 4 first. About 35 minutes. The practice needs no website and no development tools.</p>
      </Callout>

      <Heading id="basics">Words for this lesson</Heading>
      <DataTable
        head={["Word", "Meaning"]}
        rows={[
          [<b>API</b>, "A door that lets one program ask another for data or actions."],
          [<b>SQL injection</b>, "Typed text that changes what a database command does."],
          [<b>Backdoor</b>, "A hidden way into a program, such as a secret password in the code."],
          [<b>Package</b>, "Code written by someone else that your project downloads and uses."],
          [<b>Build pipeline</b>, "Automatic steps that build, test or release your code."],
          [<b>Static check</b>, "Reading files without running them."],
        ]}
      />

      <Heading id="what">What can be scanned</Heading>
      <DataTable
        head={["What you give", "What Falcon Scan does"]}
        rows={[
          ["A .zip of the source code", "Reads HTML, CSS, JavaScript, TypeScript, React, Next.js, Node, C# (.cs, .cshtml), .sql files, settings files, package files and pipeline files. Nothing is installed or run."],
          ["The address of a running site", "Visits it with a few read-only requests. It does not sign in, fill in forms or send attack input."],
          ["Both", "Does each, and keeps the results in one application."],
        ]}
      />
      <Callout kind="warn" title="Python, PHP, Java and other languages are not checked">When the scan sees program files in a language it cannot read, it reports that part of the application was not scanned. Do not treat those files as passed.</Callout>

      <Heading id="prepare">Prepare your own project</Heading>
      <ol>
        <li>Zip the project folder. Include <code>package.json</code> or the <code>.csproj</code> file, the lock file and the <code>.github</code> folder if you have them.</li>
        <li>You do not need <code>node_modules</code> or build output. They are skipped.</li>
        <li>Check that you are allowed to scan the code.</li>
      </ol>
      <Callout kind="warn" title="Code can hold secrets">Falcon Scan removes the secrets it recognises before it saves the code. It cannot recognise every secret, so treat saved results and your .zip as private.</Callout>

      <Heading id="practice">Practice: the Panda Test Web Shop</Heading>
      <p>A made-up online shop with a Node server, a React screen, one C# file and a GitHub Actions pipeline. It has deliberate mistakes. Every password, key and address is fake.</p>
      <Downloads files={[{ file: "panda-test-web-shop-risky.zip", label: "Download the risky shop" }, { file: "panda-test-web-shop-fixed.zip", label: "Download the fixed shop" }]} />
      <Callout kind="warn" title="Only scan the practice code">Do not run it, install it or publish it. It is unsafe on purpose.</Callout>
      <ol>
        <li>Click <Key>Create a new application</Key>.</li>
        <li>Under <b>Web applications</b>, choose <b>Web, Node or C#/.NET application</b>, then click <Key>Next</Key>. The <b>Web application scan</b> window opens.</li>
        <li>In <b>Application name</b>, type <code>Panda Test Web Shop</code>.</li>
        <li>Under <b>Source code</b>, choose <code>panda-test-web-shop-risky.zip</code>. Leave the addresses empty.</li>
        <li>Leave <b>Before release</b> selected and click <Key>Scan</Key>.</li>
        <li>When the scan finishes, click <Key>Triage</Key>.</li>
      </ol>
      <Figure image="web-dialog.png" alt="The Web application scan window with the Panda Test Web Shop source code chosen" />
      <Callout kind="check" title="Check your result">You should see <b>15 findings</b>: 7 High, 6 Medium and 2 Low.</Callout>
      <Figure image="web-findings.png" alt="Fifteen findings from the Panda Test Web Shop, with a database query built from request input selected" />

      <Heading id="read">Read the findings in groups</Heading>
      <DataTable
        head={["Group", "In the practice shop", "The fix"]}
        rows={[
          [<>SQL injection (<code>WEB-SQL-001</code>, <code>002</code>)</>, "A name from the request, and a C# value, are put into the text of a query", "Keep the query text fixed and pass values as parameters."],
          [<>API (<code>WEB-API-001</code>, <code>003</code>, <code>004</code>)</>, "A key in a web address, actions with no visible sign-in check, and a server that calls any address the visitor sends", "Send keys in a header, require sign-in and permission, and call only addresses from your own list."],
          [<>Possible backdoor (<code>WEB-BD-001</code>)</>, "A password written into the sign-in code gives administrator access", <>Remove it. See <SectionLink section="backdoors">what to do about a possible backdoor</SectionLink>.</>],
          [<>Secrets (<code>WEB-SEC-001</code>, <code>WEB-ENV-001</code>)</>, "A password in the code, and a secret with a public name that would be built into the browser code", "Change the secret and keep it on the server only."],
          [<>Unsafe screen code (<code>WEB-REACT-001</code>)</>, "A review comment is shown as raw HTML", "Show it as text."],
          [<>Packages (<code>WEB-DEP-002</code>, <code>004</code>)</>, "A package that accepts any version, and no lock file", "Fix the version and keep the lock file."],
          [<>Build pipeline (<code>WEB-CI-001</code>, <code>003</code>)</>, "An outside step that can change, and a request title placed into a command", "Pin the outside step to a full commit ID, and pass the title in a variable."],
        ]}
      />
      <p>The risky query joins the name into the command:</p>
      <CodeBlock code={'db.query("SELECT * FROM orders WHERE customer = \'" + req.query.name + "\'");'} />
      <p>The fixed one sends the name separately, so it cannot change the command:</p>
      <CodeBlock code={'db.query("SELECT * FROM orders WHERE customer = $1", [req.query.name]);'} />
      <Callout kind="tip" title="Secrets are hidden">Open the secret findings. Falcon Scan shows the file and line, not the value.</Callout>

      <Heading id="fix">Prove the fix with a second scan</Heading>
      <p>There is no auto-fix for web applications. A developer changes the code, and you scan the new code.</p>
      <ol>
        <li>Choose <b>Scan</b> &#9656; <b>Web application scan…</b></li>
        <li>In <b>Add to</b>, choose <b>Panda Test Web Shop</b>.</li>
        <li>Choose <code>panda-test-web-shop-fixed.zip</code> and click <Key>Scan</Key>. The new code replaces the old code.</li>
        <li>Click <Key>Triage</Key>, then <Key>Changes</Key>.</li>
      </ol>
      <Callout kind="check" title="Check your result"><b>0 new, 14 fixed, 1 unchanged.</b></Callout>
      <h3>Judge what remains</h3>
      <p>The finding that stays is <b>API action with no visible sign-in check</b> in the C# file. A comment says that sign-in is required for the whole application in another file. Falcon Scan reads one file at a time, so it cannot see that rule.</p>
      <p>A comment is not proof. On a real project, find the rule, check that it covers this action and requires the right role, and test that a visitor who is not signed in is refused. Only then mark the finding <b>Noise</b> and write what you checked. If you cannot confirm it, keep it open.</p>

      <Heading id="backdoors">What to do about a possible backdoor</Heading>
      <p>A <code>WEB-BD</code> finding means <b>a person must look</b>. It is not proof that someone attacked you, and normal code can look this way.</p>
      <ol>
        <li>Do not just delete it quietly. Note the file, the line and when it was added.</li>
        <li>Ask the people responsible why it is there. Your source control history shows who changed it.</li>
        <li>If nobody can explain it, or it reached a shared or live system, follow your organisation's security incident process.</li>
        <li>Change the passwords and keys it could reach, after your security team agrees on the timing, and review access logs.</li>
      </ol>
      <Callout kind="warn" title="No finding is not a clean bill of health">A well hidden backdoor will not match these checks. Libraries and compiled files are not examined.</Callout>

      <Heading id="supply">Packages, pipelines and suppliers</Heading>
      <ul>
        <li>Falcon Scan reads package settings and build pipeline files: GitHub Actions, Azure Pipelines, GitLab CI and Dockerfiles. Several pipeline rules work for GitHub Actions only.</li>
        <li>Known weaknesses in libraries are checked <b>only if you ask for it</b>. See <SectionLink section="libraries">the library check</SectionLink>.</li>
        <li>The scan details list outside addresses named in the files. Use it to start a list of suppliers to review. It cannot judge whether a supplier is safe, and it is not a complete list.</li>
        <li>Hardware and operational technology cannot be checked by scanning code.</li>
      </ul>

      <Heading id="libraries">Check libraries for known weaknesses</Heading>
      <p>After you choose a source code .zip, you can tick <b>Check libraries for known vulnerabilities</b>. Falcon Scan then asks <b>OSV.dev</b>, a public database of known problems, about your packages (npm, NuGet, Python, Java, Go, Ruby, PHP and Rust).</p>
      <DataTable
        head={["Sent to OSV.dev", "Not sent"]}
        rows={[["Package names, versions and the kind of package (for example npm or Python)", "Your code, file names and application name"]]}
      />
      <Callout kind="warn" title="Ask before you tick it">The box starts empty. A list of packages can reveal private names or how your system is built. Check that your organisation allows sending it. Falcon Scan holds back packages it can see come from a private registry, but it cannot always tell. An administrator can name private prefixes in <code>FALCON_LIBRARY_PRIVATE_PREFIXES</code>, or turn the check off with <code>FALCON_LIBRARY_LOOKUP=off</code>.</Callout>
      <ul>
        <li>It needs exact versions, so include the lock file (such as <code>package-lock.json</code>, <code>poetry.lock</code>, <code>go.mod</code>, <code>Gemfile.lock</code> or <code>Cargo.lock</code>) or the project file. A file such as <code>requirements.txt</code> or <code>pom.xml</code> names direct libraries only, and a version written as a range is left out.</li>
        <li>The choice is saved with the code. Later and repeat scans send the list again, and the app records each time in the audit log.</li>
        <li><code>WEB-LIB-001</code> names the package, the advisory and, when known, the version with the fix. Update, then test your application.</li>
        <li><b>Library flaw that attackers are already using</b> means the problem is on the <b>Known Exploited Vulnerabilities</b> list kept by CISA, a US government security agency. Fix these first. Falcon Scan downloads that public list and compares it on its own server. A finding without this mark still needs fixing.</li>
        <li><code>WEB-LIB-002</code> means the check was <b>not complete</b>. Do not treat the libraries as passed.</li>
        <li>No finding means the database listed nothing for those versions at that time. It does not prove a library is safe.</li>
      </ul>
      <p>The practice shop uses made-up packages, so <b>leave the box empty</b> for the shop. To see the check work, use the separate library practice below.</p>
      <h3>Practice: old libraries</h3>
      <p>A made-up project whose lock files name old, real public versions of Python, Go, Ruby and Rust libraries that have published flaws. There is no real code in it.</p>
      <Downloads files={[{ file: "panda-test-web-libraries.zip", label: "Download the old libraries project" }]} />
      <Callout kind="warn" title="This one is sent to OSV.dev">Ticking the box sends the package names and versions in this practice file to OSV.dev. They are public packages and nothing else is sent. Skip this practice if your organisation does not allow it.</Callout>
      <ol>
        <li>Click <Key>Create a new application</Key>, choose <b>Web, Node or C#/.NET application</b> and click <Key>Next</Key>.</li>
        <li>In <b>Application name</b>, type <code>Panda Test Libraries</code>.</li>
        <li>Choose <code>panda-test-web-libraries.zip</code> as the source code.</li>
        <li>Tick <b>Check libraries for known vulnerabilities</b>, then click <Key>Scan</Key>.</li>
        <li>Click <Key>Triage</Key>, then <Key>Findings</Key>. The <b>Source</b> column names each library and its version.</li>
      </ol>
      <Figure image="web-libraries-dialog.png" alt="The Web application scan window with the old libraries project chosen and the library check ticked" />
      <Callout kind="check" title="Check your result">You should see about <b>seven findings</b>, each <b>Library with a known vulnerability</b>. Without the tick there are none. The public database changes over time, so the exact number can differ a little.</Callout>
      <Figure image="web-library-findings.png" alt="Library findings listing each package name, its version and its system in the Source column" />

      <Heading id="sbom">Download a software parts list</Heading>
      <p>A <b>software parts list</b>, often called an <b>SBOM</b>, names the libraries inside an application. Customers and auditors may ask for one.</p>
      <ol>
        <li>Select your web application.</li>
        <li>Choose <b>File</b> &#9656; <b>Reports</b> &#9656; <b>Software Parts List (SBOM)…</b></li>
        <li>A file ending in <code>.cdx.json</code> is saved. It uses a common format called CycloneDX.</li>
      </ol>
      <p>Nothing is sent outside to make it, and you do not need the library check. It lists the libraries with an exact version in your files (the same languages as the library check), so it <b>can be incomplete</b>. It also names private libraries, so think before you share it.</p>

      <Heading id="api-files">API description files</Heading>
      <p>Many teams describe their API in a file, called <b>OpenAPI</b> or <b>Swagger</b>. If your .zip holds one (<code>.json</code> or <code>.yaml</code>, up to 2 MB), Falcon Scan finds it and checks it.</p>
      <DataTable
        head={["Rule", "What the file says"]}
        rows={[
          [<code>WEB-APIDOC-001</code>, "An action can be used without signing in. Changing data is Medium, reading is Low."],
          [<code>WEB-APIDOC-002</code>, "No action asks for sign-in at all."],
          [<code>WEB-APIDOC-003</code>, "A key or password goes in the web address."],
          [<code>WEB-APIDOC-004</code>, "The API is offered without encryption (http://)."],
        ]}
      />
      <Callout kind="warn" title="It checks the description, not the API">The real API may be better protected than the file says, or worse. Nothing is called. Confirm each finding with the people who run the API.</Callout>

      <Heading id="cloud-files">Cloud setup files</Heading>
      <p>Teams often write their cloud setup as files, so servers, storage and networks are built the same way every time. Falcon Scan reads <b>Terraform</b> (<code>.tf</code>), <b>Bicep</b> and <b>Kubernetes</b> (<code>.yaml</code>) files in your .zip.</p>
      <DataTable
        head={["Rule", "What it found"]}
        rows={[
          [<code>WEB-CLOUD-001</code>, "A network anyone on the internet can reach, or an allow-list that includes every address."],
          [<code>WEB-CLOUD-002</code>, "Storage or a database open to the public, or a policy that lets any user in."],
          [<code>WEB-CLOUD-003</code>, "Encryption turned off, or an old version of it."],
          [<code>WEB-CLOUD-004</code>, "Permission to do everything, or everything in a whole service."],
          [<code>WEB-CLOUD-005</code>, "A container with more power than it should have."],
          [<code>WEB-CLOUD-006</code>, "A container image with no fixed version."],
          [<code>WEB-CLOUD-007</code>, "A Terraform state file, which often holds passwords. It is reported and never read or saved."],
        ]}
      />
      <Callout kind="warn" title="No finding does not mean the cloud is safe">Only settings written plainly in the files are judged. Values from variables or templates are not followed, settings that are left out are not reported, and your real cloud account is never contacted. Helm templates cannot be judged until Helm fills them in, so you get one note about them: run <code>helm template</code> and scan the result. These checks were tried on public practice projects with deliberately weak settings, but not yet on real company files.</Callout>

      <Heading id="api-cloud-practice">Practice: API and cloud setup files</Heading>
      <p>One .zip with an API description, a Terraform file and a Kubernetes file. They are made up and unsafe on purpose. The fixed version closes the same holes.</p>
      <Downloads files={[{ file: "panda-test-web-api-cloud-risky.zip", label: "Download the risky files" }, { file: "panda-test-web-api-cloud-fixed.zip", label: "Download the fixed files" }]} />
      <Callout kind="warn" title="Only scan these files">Do not apply the Terraform file or the Kubernetes file. Nothing here is ever contacted.</Callout>
      <ol>
        <li>Click <Key>Create a new application</Key>, choose <b>Web, Node or C#/.NET application</b> and click <Key>Next</Key>.</li>
        <li>In <b>Application name</b>, type <code>Panda Test Web API and Cloud</code>.</li>
        <li>Choose <code>panda-test-web-api-cloud-risky.zip</code>, leave the box for libraries empty and click <Key>Scan</Key>.</li>
        <li>Click <Key>Triage</Key>, then <Key>Findings</Key>.</li>
      </ol>
      <Callout kind="check" title="Check your result">You should see <b>7 findings</b>: 4 High, 2 Medium and 1 Low. Two come from the API description (no sign-in named, no encryption) and five from the cloud files (open network, public storage, permission to do everything, a container with too much power, an image with no fixed version).</Callout>
      <Figure image="web-cloud-findings.png" alt="Seven findings from the API and cloud practice files, with the open network finding selected" />
      <p>For the second scan, choose <b>Scan a web application</b>, pick the same application and use <code>panda-test-web-api-cloud-fixed.zip</code>. The <b>Changes</b> tab should show <b>0 new, 7 fixed, 0 unchanged</b>.</p>

      <Heading id="dotnet">C# and .NET</Heading>
      <p>Use the same window. Falcon Scan reads <code>.cs</code>, <code>.cshtml</code>, <code>.sql</code>, <code>.csproj</code> and the common settings files. It skips <code>obj</code>, <code>bin/Debug</code> and <code>bin/Release</code>. It does not open compiled <code>.dll</code> or <code>.exe</code> files. <code>.aspx</code> pages and Visual Basic code are reported as not scanned.</p>
      <p>The app's code includes a second practice file, <code>samples/Panda Test .NET.zip</code>.</p>
      <Callout kind="warn" title="Tested with made-up code only">The C# checks have not yet been confirmed on real projects. Compare the results with what you know about your code.</Callout>

      <Heading id="site">Check a running website</Heading>
      <Callout kind="warn" title="Only sites you may test">Scan a site only if you own it or have written permission. Do not practise on other people's websites. Your hosting provider may have its own rules.</Callout>
      <ol>
        <li>Open <b>Scan</b> &#9656; <b>Web application scan…</b></li>
        <li>Enter the addresses under <b>Development</b>, <b>Test</b> or <b>Production</b>.</li>
        <li>Tick the box that says you own the sites or have permission to test them.</li>
        <li>Choose <b>Before release</b>, <b>After release</b> or <b>Routine check</b>, then click <Key>Scan</Key>.</li>
      </ol>
      <DataTable
        head={["The site check looks at", "Examples"]}
        rows={[
          ["Encryption", "HTTPS, the certificate and redirects from HTTP"],
          ["Browser protection settings", "Security headers, cookie settings and which websites may read responses"],
          ["What the browser receives", "Secrets and source maps in the main page and some of its scripts"],
          ["Two private files", "Whether /.env or /.git/HEAD can be downloaded. Their contents are not kept."],
        ]}
      />
      <ul>
        <li>Falcon Scan records your permission statement and logs each visit. It <b>does not verify</b> that you own the site.</li>
        <li>Sites on your computer or a private network are blocked until an administrator allows the host with <code>FALCON_WEB_PRIVATE_HOSTS</code> on the server.</li>
        <li>If a site cannot be checked, it is listed as <b>not scanned</b> and the release check fails.</li>
        <li>This website check is <b>not a penetration test</b>. It does not try attacks, sign in or explore other pages. See <SectionLink section="pentest">the separate safe penetration check</SectionLink>.</li>
      </ul>

      <Heading id="pentest">Safe penetration check</Heading>
      <p>This is a separate action: <b>Scan</b> &#9656; <b>Safe penetration check…</b>. Unlike the other checks, it <b>sends test input to a running site</b>. There is no practice site, so read this section and use it only on a site you are allowed to test.</p>
      <DataTable
        head={["Rule", "What it means"]}
        rows={[
          ["Approved sites only", "An administrator lists the site and sets a key on the server. Without both, the feature is off."],
          ["The site agrees", "The site publishes a verification line that Falcon Scan checks before every run."],
          ["Development or Test only", "Production cannot be chosen."],
          ["Run by hand", "You confirm each run. Saved scans, schedules and release checks never start it."],
          ["Limited", "Only the pages you list, using GET with pauses and a fixed maximum. Nothing is explored."],
          ["Three probes", "Input shown without escaping, a database error after one quote, and a redirect to another site."],
        ]}
      />
      <Callout kind="warn" title="Use a test copy with made-up data">A GET request can still change data on a badly built site. Falcon Scan skips pages whose names suggest deleting, paying, sending or signing out, but names cannot be trusted completely. Agree the test with the people who run the site first.</Callout>
      <p>Save results in their own application. A finding is a strong sign to check the code. No finding does not mean the site is secure. This is <b>not a full penetration test</b>: there is no exploring, data extraction or testing by a person.</p>

      <Heading id="signed-in">Test pages behind a login</Heading>
      <DataTable
        head={["Way to sign in", "When to use it"]}
        rows={[
          [<b>Session cookie</b>, "You sign in yourself, including any extra sign-in step, and give the cookie. Some sites will not accept it from another computer."],
          [<b>Access token</b>, "An API or app that uses a token."],
          [<b>Sign-in form</b>, "A simple form with a user name and password on the same site."],
          [<b>Sign-in API</b>, "The app signs in by sending JSON to an address."],
        ]}
      />
      <Callout kind="warn" title="Treat sign-in details like passwords">Use dedicated test accounts with made-up data and as little access as possible. Never use your own or an administrator's real account. Falcon Scan uses the details for that one run and does not save them. Do not paste them into chats, tickets or screenshots, and sign the test session out afterwards.</Callout>
      <ul>
        <li>Give a <b>signed-in check page</b>, and text that only a signed-in user sees there. If the sign-in cannot be confirmed, nothing is tested.</li>
        <li>A password is tried once, so a mistake does not keep retrying. There are no scheduled sign-ins.</li>
        <li>Plain HTTP is refused, except for a practice site on the same computer.</li>
        <li>Single sign-on and extra sign-in steps are not automated. Use a cookie or token.</li>
      </ul>
      <Callout kind="tip" title="Pick a check page that treats visitors differently">The check page must open for your test account and show something a visitor does not get. A &ldquo;who am I&rdquo; address often answers everyone, even with no sign-in. Use a page that belongs to the test user, such as their profile or basket. If visitors can open that page too, give text that only the signed-in user sees, such as the test account's user name. If you leave the text empty, visitors must not be able to open the page at all.</Callout>

      <Heading id="permissions">Can one user see another user's information?</Heading>
      <p>This is called <b>broken access control</b>. The <b>two-account permission test</b> opens the first account's pages with no sign-in, and with a second account.</p>
      <ol>
        <li>Make two test accounts. Give the first one a record the second must not see.</li>
        <li>List its address and add some made-up text only the owner should see, such as <code>/orders/101 | Panda Test address</code>.</li>
        <li>If that text shows to someone else, you get a <b>High</b> finding. Without the text, results are weaker and need checking by hand.</li>
      </ol>
      <Callout kind="tip" title="Script-built pages">Many apps send everyone the same page and load the data afterwards. List the API address that returns the data.</Callout>
      <p>The test only reads the pages you list. It does not show that changing or deleting is protected, or that other records are safe.</p>

      <Heading id="repeat">Scan again on a schedule</Heading>
      <p>When sign-in is on, <b>How often</b> can repeat the scan every hour, 6 hours, day or week. The server must stay running. Each repeat visits the sites again but checks <b>the same code you uploaded</b>. Upload new code after changes.</p>
      <p>A pipeline can check the code before a release and the site after it. Run these from the app's <code>backend</code> folder:</p>
      <CodeBlock code={'python falconscan.py --web-code ./my-app\npython falconscan.py --web-url https://www.your-site.com --environment Production --when "After release" --i-am-authorized'} />

      <Heading id="not-checked">What is not checked</Heading>
      <ul>
        <li>How input travels through functions or from one file to another</li>
        <li>Known weaknesses in libraries, unless you chose the library check. Container images and operating system packages are never checked.</li>
        <li>Pages behind sign-in, other pages of a site, and attacks beyond the three safe probes</li>
        <li>Server settings that cannot be seen from outside</li>
      </ul>
      <p>Say <b>"basic web code and website security checks"</b>. Do not call this a full vulnerability assessment.</p>

      <Callout kind="check" title="Check yourself">
        <Question ask="The code scan shows no WEB-BD findings. Can you say there is no backdoor?"><p>No. You can only say these checks found no sign of one in the files they read.</p></Question>
        <Question ask="You uploaded new code to your server. Will tomorrow's repeat scan check it?"><p>No. A repeat scan checks the code that was uploaded to Falcon Scan. Add the new .zip to the application.</p></Question>
      </Callout>
    </>
  );
}
