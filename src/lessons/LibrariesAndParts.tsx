import "./Lesson.css";
import Callout from "../components/Callout";
import DataTable from "../components/DataTable";
import Downloads from "../components/Downloads";
import Figure from "../components/Figure";
import Heading from "../components/Heading";
import Key from "../components/Key";
import Question from "../components/Question";

export default function LibrariesAndParts() {
  return (
    <>
      <Callout kind="goal" title="After this lesson you can">
        <ul>
          <li>check the libraries of a project for known weaknesses, and know what is sent outside to do it</li>
          <li>make a software parts list (SBOM) for a customer or auditor</li>
          <li>say what a library check can and cannot tell you</li>
        </ul>
        <p>Take chapter 10 first, because you use the same scan window. About 20 minutes. The practice needs the internet.</p>
      </Callout>

      <Heading id="libraries">Check libraries for known weaknesses</Heading>
      <p>After you choose a source code .zip, you can tick <b>Check libraries (vulnerabilities, maintenance, licences)</b>. Falcon Scan then asks three public services about your packages (npm, NuGet, Python, Java, Go, Ruby, PHP and Rust): <b>OSV.dev</b> for known problems, Google's <b>deps.dev</b> for licences, release dates and project health, and <b>FIRST</b> for how likely each problem is to be exploited.</p>
      <DataTable
        head={["Sent", "Not sent"]}
        rows={[["Package names, versions and the kind of package (for example npm or Python) to OSV.dev and deps.dev; the CVE numbers found to FIRST", "Your code, file names and application name"]]}
      />
      <Callout kind="warn" title="Ask before you tick it">The box starts empty. A list of packages can reveal private names or how your system is built. Check that your organisation allows sending it. Falcon Scan holds back packages it can see come from a private registry, but it cannot always tell. An administrator can name private prefixes in <code>FALCON_LIBRARY_PRIVATE_PREFIXES</code>, or turn the check off with <code>FALCON_LIBRARY_LOOKUP=off</code>.</Callout>
      <ul>
        <li>It needs exact versions, so include the lock file (such as <code>package-lock.json</code>, <code>poetry.lock</code>, <code>go.mod</code>, <code>Gemfile.lock</code> or <code>Cargo.lock</code>) or the project file. A file such as <code>requirements.txt</code> or <code>pom.xml</code> names direct libraries only, and a version written as a range is left out.</li>
        <li>The choice is saved with the code. Later and repeat scans send the list again, and the app records each time in the audit log.</li>
        <li><code>WEB-LIB-001</code> names the package, the advisory and, when known, the version with the fix.</li>
        <li>Each finding ends with <b>patch advice</b>. <b>PATCH AVAILABLE: update to X or later</b> is the one version that fixes every flaw listed for that library. It also says whether that is a <b>small update</b> (same major version, usually safe) or a <b>major upgrade</b> (test before release). <b>PARTIAL PATCH</b> means some flaws have no fix yet; <b>NO PATCH YET</b> means none do, so limit or replace the package. The summary counts how many libraries have a patch available.</li>
        <li>Each known flaw also shows an <b>EPSS</b> percentage: how likely it is to be exploited in the next 30 days, from FIRST, a global security community. 50% or more makes the finding High.</li>
        <li>The check also reports <b>deprecated or unmaintained</b> packages (<code>WEB-LIB-003</code>), <b>old versions</b> (<code>WEB-LIB-004</code>), <b>licences to review</b> such as GPL or AGPL (<code>WEB-LIB-005</code>), <b>immature</b> projects (<code>WEB-LIB-006</code>), and names that <b>look like a typo</b> of a popular package or are not in the public registry at all (<code>WEB-LIB-007</code>). These facts come from Google's deps.dev. Packages that run their own <b>install scripts</b> are listed even without the online check (<code>WEB-DEP-005</code>).</li>
        <li>Together these cover the <b>OWASP Top 10 Open Source Software Risks</b>, so the libraries card on the home page says <b>Full</b>. One risk, whether a package is worth its size, is a judgement for your team.</li>
        <li><b>Library flaw that attackers are already using</b> means the problem is on the <b>Known Exploited Vulnerabilities</b> list kept by CISA, a US government security agency. Fix these first. Falcon Scan downloads that public list and compares it on its own server. A finding without this mark still needs fixing.</li>
        <li><code>WEB-LIB-002</code> means the check was <b>not complete</b>. Do not treat the libraries as passed.</li>
        <li>No finding means the database listed nothing for those versions at that time. It does not prove a library is safe.</li>
      </ul>
      <p>The practice shop uses made-up packages, so <b>leave the box empty</b> for the shop. To see the check work, use the separate library practice below.</p>
      <h3>Practice: old libraries</h3>
      <p>A made-up project whose lock files name old, real public versions of Python, Go, Ruby and Rust libraries that have published flaws. There is no real code in it.</p>
      <Downloads files={[{ file: "panda-test-web-libraries.zip", label: "Download the old libraries project" }]} />
      <Callout kind="warn" title="This one is sent to outside services">Ticking the box sends the package names and versions in this practice file to OSV.dev and deps.dev, and the CVE numbers found to FIRST. They are public packages and nothing else is sent. Skip this practice if your organisation does not allow it.</Callout>
      <ol>
        <li>Click <Key>Create a new application</Key>, choose <b>Web, Node or C#/.NET application</b> and click <Key>Next</Key>.</li>
        <li>In <b>Application name</b>, type <code>Panda Test Libraries</code>.</li>
        <li>Choose <code>panda-test-web-libraries.zip</code> as the source code.</li>
        <li>Tick <b>Check libraries (vulnerabilities, maintenance, licences)</b>, then click <Key>Scan</Key>.</li>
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


      <Callout kind="check" title="Check yourself">
        <Question ask="The library check finds nothing. Are the libraries safe?"><p>No. It means the database listed nothing for those versions at that time.</p></Question>
        <Question ask="What does Falcon Scan send to OSV.dev?"><p>Package names, versions and the kind of package. Not your code, file names or application name.</p></Question>
      </Callout>
    </>
  );
}
