import "./Lesson.css";
import Callout from "../components/Callout";
import CodeBlock from "../components/CodeBlock";
import DataTable from "../components/DataTable";
import Downloads from "../components/Downloads";
import Heading from "../components/Heading";
import Key from "../components/Key";
import Question from "../components/Question";

export default function WebCodeLanguages() {
  return (
    <>
      <Callout kind="goal" title="After this lesson you can">
        <ul>
          <li>explain how Falcon Scan follows a value from a web request to a dangerous place in the code</li>
          <li>scan Python, Java, PHP, Go, JavaScript and C# projects and read the findings</li>
          <li>tell a real problem from a false alarm, and know what the scan cannot follow</li>
        </ul>
        <p>Take chapter 10 first, because you use the same scan window. About 45 minutes for the whole chapter, or 15 minutes for one language.</p>
      </Callout>

      <Heading id="how">How Falcon Scan follows data</Heading>
      <p>Most serious web flaws have the same shape. A value arrives from a visitor, travels through the code, and ends up somewhere dangerous: in a database query, a command, a file path or a web address. Falcon Scan calls the place where it arrives a <b>source</b> and the dangerous place a <b>sink</b>. It looks for a path from one to the other.</p>
      <ol>
        <li><b>Find the sources.</b> For example <code>request.args</code> in Flask, <code>@RequestParam</code> in Spring, <code>$_GET</code> in PHP, <code>r.URL.Query()</code> in Go, <code>req.query</code> in Express, and parameters marked <code>[FromQuery]</code> in ASP.NET.</li>
        <li><b>Follow the value.</b> It is followed when copied into another name, joined into text, or placed inside a template string. JavaScript and C# are followed through up to six copies.</li>
        <li><b>Stop at a cleaner.</b> Turning a value into a number (<code>int()</code>, <code>parseInt</code>), keeping only a file name (<code>basename</code>, <code>Path.GetFileName</code>), or escaping it for its destination ends the trace.</li>
        <li><b>Report at the sink.</b> If the value reaches a query, command, file, address or redirect, the finding names the line.</li>
      </ol>
      <p>Python is read with Python's own parser, so it is followed exactly. Java, PHP and Go are read by splitting each file into functions and following the value inside each one. JavaScript and C# are read by pattern, which is less exact, so more of their findings say "confirm it".</p>

      <Callout kind="warn" title="What it cannot follow">A value passed from one file to another, stored in an object and read back later, or changed by a framework setting is not followed. A clean result means the checks found nothing in what they could see.</Callout>

      <Heading id="languages">What each language gets</Heading>
      <DataTable
        head={["Language", "Files read", "Request data comes from"]}
        rows={[
          [<b>Python</b>, <><code>.py</code> (Flask, Django, FastAPI)</>, <><code>request.args</code>, <code>request.form</code>, <code>request.json</code>, Django's <code>request.GET</code> and <code>POST</code>, FastAPI route parameters</>],
          [<b>Java</b>, <><code>.java</code>, and Spring's <code>application.properties</code> or <code>.yml</code></>, <><code>@RequestParam</code>, <code>@PathVariable</code>, <code>@RequestBody</code>, <code>request.getParameter()</code></>],
          [<b>PHP</b>, <><code>.php</code>, Blade templates and <code>.env</code></>, <><code>$_GET</code>, <code>$_POST</code>, <code>$_COOKIE</code>, <code>php://input</code>, Laravel's <code>$request-&gt;input()</code></>],
          [<b>Go</b>, <><code>.go</code> (net/http, Gin, Echo, chi)</>, <><code>r.URL.Query()</code>, <code>r.FormValue()</code>, <code>mux.Vars</code>, <code>c.Query</code>, decoded JSON bodies</>],
          [<b>JavaScript and TypeScript</b>, <><code>.js</code>, <code>.ts</code>, <code>.jsx</code>, <code>.tsx</code>, <code>.vue</code></>, <><code>req.query</code>, <code>req.params</code>, <code>req.body</code>, <code>searchParams</code></>],
          [<b>C#</b>, <><code>.cs</code>, <code>.cshtml</code>, <code>web.config</code>, <code>appsettings.json</code></>, <><code>Request.Query</code>, <code>[FromQuery]</code> and the other <code>[From...]</code> attributes, plain <code>string</code> parameters of actions</>],
        ]}
      />
      <p>Other languages, such as Ruby, Kotlin and Rust, are listed as <b>not scanned</b>. Do not treat those files as passed.</p>

      <Heading id="findings">The findings you will meet most</Heading>
      <DataTable
        head={["Rule", "What it means", "What to do"]}
        rows={[
          [<code>WEB-SQL-001</code>, "A value from the request is put into the text of a database query (SQL injection). High.", "Use query parameters."],
          [<code>WEB-BD-002</code>, "Request data is run as a command, a template or code. High.", "Do not run it. Pass fixed commands with checked arguments."],
          [<code>WEB-CODE-003</code>, "A file path comes from the request, so a caller can read other files. High.", "Keep the file name only, join it to a fixed folder, check the result."],
          [<code>WEB-API-004</code>, "The server fetches an address chosen by the caller (SSRF). High.", "Map allowed names to fixed addresses."],
          [<code>WEB-CODE-001</code>, "Unsafe loading of saved objects (pickle, Java serialization, PHP unserialize). High.", "Use JSON, or safe loaders."],
          [<code>WEB-CODE-007</code>, "A redirect to an address from the request.", "Redirect only to your own paths."],
          [<><code>WEB-CODE-005</code> and <code>006</code></>, "Passwords hashed with a fast hash, weak ciphers, or tokens made with an ordinary random generator.", "Use bcrypt or Argon2, and the secure random generator."],
          [<code>WEB-CODE-008</code>, "A password or token is written to a log.", "Log that it happened, not the value."],
          [<><code>WEB-CODE-012</code> to <code>018</code></>, "Design weaknesses in every language: cookies, no limit on sign-in tries, tokens that never expire, error details shown to users, errors ignored, whole requests saved into records, uploads with no checks.", "See the table in the next section."],
        ]}
      />

      <Heading id="design">Design and sign-in weaknesses</Heading>
      <p>Seven checks look at how an application is built, not at one dangerous line. They work the same way in all six languages.</p>
      <DataTable
        head={["Rule", "Finds", "Safer"]}
        rows={[
          [<code>WEB-CODE-012</code>, "A sign-in cookie that scripts can read or that is sent without HTTPS.", "Secure, HttpOnly and SameSite on session cookies."],
          [<code>WEB-CODE-013</code>, "A sign-in address, but no rate limiter or lock-out anywhere in the project.", "Limit attempts per account and per address."],
          [<code>WEB-CODE-014</code>, "Tokens made with no expiry.", "Expire access tokens in minutes."],
          [<code>WEB-CODE-015</code>, "Stack traces or database errors sent back to the user.", "A short message and a reference number."],
          [<code>WEB-CODE-016</code>, "An empty catch block or <code>except: pass</code>.", "Log the error and handle it."],
          [<code>WEB-CODE-017</code>, <>The whole request saved into a record, such as <code>User::create($request-&gt;all())</code>. A caller could set a role or a price.</>, "Copy only the allowed fields."],
          [<code>WEB-CODE-018</code>, "File uploads with no check of type or size.", "Allow-list the type, limit the size, store outside the web folder."],
        ]}
      />
      <CodeBlock code={'// risky: the whole request body is saved, so a caller can send { "role": "admin" }\nawait User.findByIdAndUpdate(req.user.id, req.body);\n\n// safer: only the field a person may change\nawait User.findByIdAndUpdate(req.user.id, { displayName: req.body.displayName });'} />

      <Heading id="reading">Reading a finding well</Heading>
      <ol>
        <li><b>Read the detail first.</b> It names the file, the line and what reached what, for example <i>"query() with request data (line 8)"</i>.</li>
        <li><b>Open the file at that line.</b> Does the value really come from the visitor? Is there a check you can see above it?</li>
        <li><b>Look for what Falcon Scan cannot see.</b> A web application firewall, a filter configured elsewhere, or a framework setting may already protect the line. Record that as the reason when you mark the finding <b>Accepted risk</b> or <b>Noise</b>.</li>
        <li><b>Never skip a High because it looks familiar.</b> A fix takes minutes, and an injection flaw can expose the whole database.</li>
      </ol>
      <Callout kind="tip" title="Tests are not judged">Files in test folders (such as <code>tests/</code>, <code>src/test/</code> and <code>*_test.go</code>) are checked for typed passwords only, because test code often does unsafe things on purpose.</Callout>

      <Heading id="practice">Practice: one project for each language</Heading>
      <p>There is a risky and a fixed project for each language group. They are made up and unsafe on purpose. Nothing is ever run.</p>
      <Downloads files={[
        { file: "panda-test-web-python-risky.zip", label: "Python: risky" }, { file: "panda-test-web-python-fixed.zip", label: "Python: fixed" },
        { file: "panda-test-web-java-risky.zip", label: "Java: risky" }, { file: "panda-test-web-java-fixed.zip", label: "Java: fixed" },
        { file: "panda-test-web-php-risky.zip", label: "PHP: risky" }, { file: "panda-test-web-php-fixed.zip", label: "PHP: fixed" },
        { file: "panda-test-web-go-risky.zip", label: "Go: risky" }, { file: "panda-test-web-go-fixed.zip", label: "Go: fixed" },
        { file: "panda-test-web-node-dotnet-risky.zip", label: "JavaScript and C#: risky" }, { file: "panda-test-web-node-dotnet-fixed.zip", label: "JavaScript and C#: fixed" },
      ]} />
      <Callout kind="warn" title="Only scan these files">Do not run any of this code, and do not tick the library box for this practice.</Callout>
      <ol>
        <li>Click <Key>Create a new application</Key>, choose <b>Web, Node or C#/.NET application</b> and click <Key>Next</Key>.</li>
        <li>In <b>Application name</b>, type <code>Panda Test Web Python</code>.</li>
        <li>Choose <code>panda-test-web-python-risky.zip</code>, leave the box for libraries empty and click <Key>Scan</Key>.</li>
        <li>Click <Key>Triage</Key>, then <Key>Findings</Key>.</li>
      </ol>
      <DataTable
        head={["Project", "Risky: findings", "High", "Medium", "Low", "Fixed"]}
        rows={[
          [<code>python</code>, "26", "9", "16", "1", "0"],
          [<code>java</code>, "28", "10", "17", "1", "0"],
          [<code>php</code>, "27", "10", "16", "1", "0"],
          [<code>go</code>, "23", "8", "13", "2", "0"],
          [<code>node-dotnet</code>, "38", "4", "31", "3", "0"],
        ]}
      />
      <Callout kind="check" title="Check your result">The Python project should show <b>26 findings</b>: 9 High, 16 Medium and 1 Low. Find these first: the SQL query built from the <code>customer</code> parameter, the <code>ping</code> command, <code>pickle.loads</code> on the request body, and <code>verify=False</code>. The one Low is the errors that are silently ignored.</Callout>
      <ol>
        <li>Select the <b>High</b> finding for the SQL query. Read its detail, then open the file and find the line.</li>
        <li>Select <code>WEB-CODE-013</code>. It is reported once for the whole project, because the project has a <code>/login</code> address and no rate limiter anywhere.</li>
        <li>Repeat the steps for another language of your choice. Use a new application name each time, for example <code>Panda Test Web Java</code>.</li>
      </ol>
      <p>For the second scan, choose <b>Scan a web application</b>, pick the same application and use the matching <b>fixed</b> zip. The <b>Changes</b> tab should show <b>0 new</b> and every earlier finding as <b>fixed</b>: 26 for Python, 28 for Java, 27 for PHP, 23 for Go and 38 for JavaScript and C#. The fixed projects have no findings.</p>

      <Callout kind="tip" title="What changed between risky and fixed">Compare the two files side by side. Typical fixes: query parameters instead of joined text, a list of allowed values instead of a free address, <code>bcrypt</code> instead of <code>md5</code>, <code>secrets.token_urlsafe</code> instead of <code>random</code>, a rate limiter on the sign-in route, and <code>HttpOnly</code> and <code>Secure</code> on the cookie.</Callout>

      <Heading id="own">Now scan your own project</Heading>
      <ol>
        <li>Zip one application folder, without <code>node_modules</code>, <code>vendor</code>, <code>bin</code> and <code>obj</code>, which are skipped anyway.</li>
        <li>Scan it as in the practice. Include the lock file if you want the library check later (chapter 11).</li>
        <li>Start with the High findings, then the project-wide ones (<code>WEB-CODE-013</code>), then the Low ones.</li>
        <li>Fix, rescan, and keep the <b>Changes</b> tab as your evidence.</li>
      </ol>

      <Callout kind="check" title="Check yourself">
        <Question ask="A finding says a value reaches a query, but you see a validation function above it. What do you do?"><p>Open the validation. If it really limits the value to numbers or an allowed list, mark the finding with that reason. If you are not sure, fix it with query parameters, which is safe either way.</p></Question>
        <Question ask="The project has a sign-in address and the scan says there is no limit on attempts, but your company's gateway limits them. What do you record?"><p>Accept the risk and name the gateway as the reason, ideally with a link to its setting. The scan only sees the project's own files.</p></Question>
        <Question ask="A Ruby file is in the zip and the scan lists it as not scanned. Is it safe?"><p>Unknown. Falcon Scan does not read Ruby, so it needs another review.</p></Question>
      </Callout>
    </>
  );
}
