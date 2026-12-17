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
          [<code>WEB-APIDOC-005</code>, "An action picks a record by its ID and names no role or scope. Check that one user cannot reach another's record."],
          [<code>WEB-APIDOC-006</code>, "A weak or outdated sign-in method: Basic, or the OAuth implicit or password flow."],
          [<code>WEB-APIDOC-007</code>, "Callers can send fields the server should decide, such as role or price."],
          [<code>WEB-APIDOC-008</code>, "Answers include passwords, keys or personal numbers. High."],
          [<code>WEB-APIDOC-009</code>, "Inputs have no maximum size, number of items or page size."],
          [<code>WEB-APIDOC-010</code>, "An admin action asks only for sign-in, with no role or scope."],
          [<code>WEB-APIDOC-011</code>, "Sign-up, password reset, codes or payments with no visible limit on repeats."],
          [<code>WEB-APIDOC-012</code>, "An input is an address the server may fetch or send people to."],
          [<code>WEB-APIDOC-013</code>, "Error answers include stack traces or queries."],
          [<code>WEB-APIDOC-014</code>, "Test servers, old versions or deprecated actions are still listed."],
          [<code>WEB-APIDOC-015</code>, "Webhooks or callbacks with no sign-in, over http, or to an address the caller chose."],
        ]}
      />
      <p>Together these cover all ten risks of the <b>OWASP API Security Top 10 (2023)</b>, a public list of the most common API weaknesses. That is why the API card on the home page says <b>Full</b>. Each finding shows its risk number, for example <i>API1:2023 Broken Object Level Authorization</i>, under the finding and in the Rule Library.</p>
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
      <p>Terraform and Bicep files are measured against the <b>CIS AWS and Azure Foundations</b> benchmarks, public lists of good practice for each cloud:</p>
      <DataTable
        head={["Rule", "What it found"]}
        rows={[
          [<code>WEB-CLOUD-008</code>, "A weak password policy, or sign-in with shared keys or a built-in admin account."],
          [<code>WEB-CLOUD-009</code>, "A long-lived access key created in the code."],
          [<code>WEB-CLOUD-010</code>, "Backups, deletion protection, versioning or purge protection turned off."],
          [<code>WEB-CLOUD-011</code>, "Automatic security updates turned off."],
          [<code>WEB-CLOUD-012</code>, "Audit logging off or incomplete, or Defender left on the free tier."],
          [<code>WEB-CLOUD-013</code>, "An encryption key that is never rotated, or a secret with no expiry date."],
          [<code>WEB-CLOUD-014</code>, "A server that allows the old instance metadata version, which attackers use to steal cloud credentials."],
          [<code>WEB-CLOUD-015</code>, "Remote debugging or plain FTP turned on for a web app."],
        ]}
      />
      <p>With the Kubernetes and Docker checks below, every item of these standards that a file can show is checked, so the cloud card on the home page says <b>Full</b>. Seven items are account settings or processes (such as root account MFA or alarms) that no file shows: keep other evidence for those.</p>
      <p>Kubernetes files are measured against the <b>OWASP Kubernetes Top 10 (2022)</b>. Besides the rules above, Falcon Scan reports:</p>
      <DataTable
        head={["Rule", "What it found"]}
        rows={[
          [<code>WEB-K8S-001</code>, "Risky permissions: reading secrets, running commands in pods, or rights for anyone not signed in."],
          [<code>WEB-K8S-002</code>, "A namespace that does not refuse unsafe pods (no Pod Security label)."],
          [<code>WEB-K8S-003</code>, "A pod gets the default service account token without needing it."],
          [<code>WEB-K8S-004</code>, "No network policy in any file, so every pod can reach every other pod."],
          [<code>WEB-K8S-005</code>, "Secret values written in the file. Base64 is not encryption."],
          [<code>WEB-K8S-006</code>, "A cluster part (API server, kubelet, etcd) that lets anyone in. High."],
          [<code>WEB-K8S-007</code>, "API versions removed from current Kubernetes, a sign of an old cluster."],
          [<code>WEB-K8S-008</code>, "A container without limits, read-only files, non-root, dropped capabilities or seccomp."],
        ]}
      />
      <p>One risk, logging and monitoring, cannot be seen in these files. Show the cluster's audit settings as other evidence.</p>
      <p><b>Dockerfiles and Docker Compose files</b> are checked too, against the <b>CIS Docker Benchmark</b>, a public list of good practice for containers:</p>
      <DataTable
        head={["Rule", "What it found"]}
        rows={[
          [<code>WEB-CTR-001</code>, "The container runs as the administrator (root)."],
          [<code>WEB-CTR-002</code>, "No health check, so a broken container is not noticed."],
          [<code>WEB-CTR-003</code>, "The package list is updated in a step of its own, so later builds can install old versions."],
          [<code>WEB-CTR-004</code>, "ADD is used instead of COPY."],
          [<code>WEB-CTR-005</code>, "A key, credential or .env file is copied into the image. High."],
          [<code>WEB-CTR-006</code>, "Package signature or certificate checks are turned off."],
          [<code>WEB-CTR-007</code>, "SSH, sudo or network tools are installed, or setuid is added."],
          [<code>WEB-CTR-008</code>, "A Compose service gets the Docker socket or system folders of the host. High."],
          [<code>WEB-CTR-009</code>, "A Compose service has no memory or CPU limit, a writable file system or no no-new-privileges."],
        ]}
      />
      <p>Two items of that list cannot be seen in a file: scanning and rebuilding images for patches, and Docker Content Trust. Show other evidence for those, such as an image scan in your build pipeline.</p>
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
      <Callout kind="check" title="Check your result">You should see <b>10 findings</b>: 4 High, 2 Medium and 4 Low. Two come from the API description (no sign-in named, no encryption) and eight from the cloud files (open network, public storage, permission to do everything, a container with too much power, an image with no fixed version, the default service account token, no network policy, and container hardening not set).</Callout>
      <Figure image="web-cloud-findings.png" alt="Seven findings from the API and cloud practice files, with the open network finding selected" />
      <p>For the second scan, choose <b>Scan a web application</b>, pick the same application and use <code>panda-test-web-api-cloud-fixed.zip</code>. The <b>Changes</b> tab should show <b>0 new, 10 fixed, 0 unchanged</b>.</p>


      <Callout kind="check" title="Check yourself">
        <Question ask="The API description says every action needs sign-in. Is the API protected?"><p>Not necessarily. Falcon Scan checks the file, not the running API. Confirm with the people who run it.</p></Question>
        <Question ask="A Terraform setting comes from a variable. Will Falcon Scan judge it?"><p>No. Only settings written plainly in the files are judged, so a clean result is not proof the cloud is safe.</p></Question>
      </Callout>
    </>
  );
}
