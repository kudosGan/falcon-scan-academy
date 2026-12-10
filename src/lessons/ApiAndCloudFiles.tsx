import "./Lesson.css";
import Callout from "../components/Callout";
import DataTable from "../components/DataTable";
import Downloads from "../components/Downloads";
import Figure from "../components/Figure";
import Heading from "../components/Heading";
import Key from "../components/Key";
import Question from "../components/Question";

export default function ApiAndCloudFiles() {
  return (
    <>
      <Callout kind="goal" title="After this lesson you can">
        <ul>
          <li>scan an API description file (OpenAPI or Swagger) and read the findings</li>
          <li>scan Terraform, Bicep and Kubernetes files for open networks, public storage and too much permission</li>
          <li>prove a fix with a second scan, and know that your real cloud is never contacted</li>
        </ul>
        <p>Take chapter 10 first, because you use the same scan window. About 20 minutes. The practice needs no cloud account.</p>
      </Callout>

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


      <Callout kind="check" title="Check yourself">
        <Question ask="The API description says every action needs sign-in. Is the API protected?"><p>Not necessarily. Falcon Scan checks the file, not the running API. Confirm with the people who run it.</p></Question>
        <Question ask="A Terraform setting comes from a variable. Will Falcon Scan judge it?"><p>No. Only settings written plainly in the files are judged, so a clean result is not proof the cloud is safe.</p></Question>
      </Callout>
    </>
  );
}
