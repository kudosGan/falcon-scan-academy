import "./Lesson.css";
import Callout from "../components/Callout";
import CodeBlock from "../components/CodeBlock";
import DataTable from "../components/DataTable";
import Downloads from "../components/Downloads";
import Heading from "../components/Heading";
import Key from "../components/Key";
import Question from "../components/Question";

export default function CloudBenchmarks() {
  return (
    <>
      <Callout kind="goal" title="After this lesson you can">
        <ul>
          <li>scan a Dockerfile, a Docker Compose file, Kubernetes files, Terraform and Bicep in one go</li>
          <li>say which public benchmark each kind of file is measured against</li>
          <li>list what no file can show, so the evidence is not forgotten</li>
        </ul>
        <p>Take chapter 12 first. About 40 minutes. Nothing is built or deployed, and your cloud account is never contacted.</p>
      </Callout>

      <Heading id="three">Three benchmarks, one scan</Heading>
      <p>A benchmark is a public checklist of good practice that many organisations agree on. Falcon Scan measures each kind of file against the checklist that fits it. When you put them all in one <code>.zip</code>, one scan checks all three.</p>
      <DataTable
        head={["Files", "Benchmark", "Items", "A file can show", "Needs other evidence"]}
        rows={[
          [<><code>Dockerfile</code>, <code>docker-compose.yml</code></>, <b>CIS Docker Benchmark, section 4: images and the build file</b>, "11", "9", "Scanning and rebuilding images for patches; Docker Content Trust"],
          [<>Kubernetes <code>.yaml</code></>, <b>OWASP Kubernetes Top 10 (2022)</b>, "10", "9", "Logging and monitoring of the cluster"],
          [<>Terraform <code>.tf</code>, Bicep <code>.bicep</code></>, <b>CIS AWS Foundations and CIS Azure Foundations</b>, "27 groups", "23", "Root account MFA, identity provider settings, metric alarms, activity log alerts"],
        ]}
      />
      <p>Falcon Scan shows the benchmark on the home page card, and the guide lists every item and the rule that checks it. The seven items that no file can show are the reason a clean result never means the cloud is safe.</p>

      <Heading id="docker">Dockerfiles and Docker Compose</Heading>
      <p>A <b>Dockerfile</b> is the recipe for a container image. Falcon Scan reads it from the top and checks what the image would contain.</p>
      <DataTable
        head={["Rule", "Finds", "Fix"]}
        rows={[
          [<code>WEB-CTR-001</code>, "No USER line, or USER root: the program runs as the administrator.", <>Add <code>RUN adduser -D app</code> and <code>USER app</code>.</>],
          [<code>WEB-CLOUD-006</code>, <>A base image with no version or with <code>:latest</code>, such as <code>FROM node:latest</code>.</>, "Name an exact version, ideally with its digest."],
          [<code>WEB-CTR-002</code>, "No HEALTHCHECK.", "Add one that calls a light endpoint."],
          [<code>WEB-CTR-003</code>, <>An <code>apt-get update</code> in a step of its own, which Docker caches.</>, <>Update and install in the same <code>RUN</code> step.</>],
          [<code>WEB-CTR-004</code>, "ADD used instead of COPY, especially to download a file.", "Use COPY, or download and check a checksum."],
          [<code>WEB-CTR-005</code>, <>A <code>.env</code>, a key or a credential file copied into the image. High.</>, "Pass secrets at run time or use build secrets."],
          [<code>WEB-CTR-006</code>, "Package signature or certificate checks turned off.", "Remove the option and fix the real problem."],
          [<code>WEB-CTR-007</code>, "An SSH server, sudo or network tools installed, port 22 offered, or setuid added.", "Keep tools out of production images."],
        ]}
      />
      <CodeBlock code={'# risky\nFROM node:latest\nRUN apt-get update\nCOPY .env /app/.env\nCMD ["node", "/app/server.js"]\n\n# fixed\nFROM node:20.11-alpine3.19\nRUN adduser -D app\nCOPY --chown=app src ./src\nUSER app\nHEALTHCHECK CMD wget -qO- http://localhost:3000/health || exit 1\nCMD ["node", "src/server.js"]'} />
      <p>A <b>Compose file</b> says how containers run together. Falcon Scan reads the settings that decide how much power each service gets.</p>
      <DataTable
        head={["Rule", "Finds"]}
        rows={[
          [<code>WEB-CLOUD-005</code>, <>A <code>privileged</code> service, powerful capabilities, the host's network or process list, or turned-off seccomp. High for privileged.</>],
          [<code>WEB-CTR-008</code>, <>The Docker socket (<code>/var/run/docker.sock</code>) or a system folder such as <code>/etc</code> given to a container. High: the container can take over the host.</>],
          [<code>WEB-CLOUD-001</code>, <>A database or remote-access port published on every address, such as <code>"5432:5432"</code>. Use <code>"127.0.0.1:5432:5432"</code>.</>],
          [<code>WEB-CTR-009</code>, <>No memory or CPU limit, a writable file system, or no <code>no-new-privileges</code>.</>],
        ]}
      />

      <Heading id="kubernetes">Kubernetes</Heading>
      <p>Kubernetes files describe what runs in a cluster and who may do what. Falcon Scan reads each risk of the OWASP list:</p>
      <DataTable
        head={["OWASP risk", "Rule", "Example in a file"]}
        rows={[
          ["K01 Insecure workload", <><code>WEB-CLOUD-005</code>, <code>WEB-K8S-008</code></>, <>A container with <code>privileged: true</code>, or one with no limits and no <code>readOnlyRootFilesystem</code>.</>],
          ["K02 Supply chain", <code>WEB-CLOUD-006</code>, <>An image such as <code>web:latest</code>.</>],
          ["K03 Too much permission", <><code>WEB-CLOUD-004</code>, <code>WEB-K8S-001</code></>, <>A role that can read all secrets or run commands in pods, or a binding to <code>system:unauthenticated</code>.</>],
          ["K04 No central policy", <code>WEB-K8S-002</code>, <>A namespace with no <code>pod-security.kubernetes.io/enforce</code> label.</>],
          ["K05 Logging", "none", "The cluster's audit policy is not in application files. Show it as other evidence."],
          ["K06 Authentication", <code>WEB-K8S-003</code>, "A pod on the default service account that still receives its token."],
          ["K07 Network", <><code>WEB-K8S-004</code>, <code>WEB-CLOUD-001</code></>, <>No NetworkPolicy in any file, or a database on a LoadBalancer.</>],
          ["K08 Secrets", <><code>WEB-K8S-005</code>, <code>WEB-SEC-001</code></>, <>A Secret object with its value in the file. Base64 is not encryption.</>],
          ["K09 Cluster parts", <code>WEB-K8S-006</code>, <>Anonymous access, <code>AlwaysAllow</code> or an open read-only port on the kubelet or API server.</>],
          ["K10 Old versions", <code>WEB-K8S-007</code>, <>An API version removed from current Kubernetes, such as <code>extensions/v1beta1</code>.</>],
        ]}
      />
      <Callout kind="tip" title="Network policies are judged for the whole project">The check for a missing NetworkPolicy looks at every Kubernetes file in the .zip. If a policy is in another folder, keep that folder in the zip. If policies live in another repository, record that as the reason when you accept the finding.</Callout>

      <Heading id="terraform">Terraform and Bicep</Heading>
      <p>The benchmarks for AWS and Azure list hundreds of settings. Falcon Scan checks the ones that a Terraform or Bicep file can show, in these groups:</p>
      <DataTable
        head={["Group", "Rule", "Example"]}
        rows={[
          ["Network and public access", <><code>WEB-CLOUD-001</code>, <code>002</code></>, <>An open firewall rule, a public bucket, a database with a public address.</>],
          ["Encryption", <code>WEB-CLOUD-003</code>, "Storage with encryption off, old TLS, a bucket with no plain-HTTP block."],
          ["Permissions", <code>WEB-CLOUD-004</code>, <>A policy with <code>"Action": "*"</code> on <code>"Resource": "*"</code>.</>],
          ["Passwords and keys", <><code>WEB-CLOUD-008</code>, <code>009</code></>, "A password policy shorter than 14 characters, shared keys on, long-lived access keys created in code."],
          ["Backup and deletion", <code>WEB-CLOUD-010</code>, "Deletion protection, backups, versioning or purge protection turned off."],
          ["Updates", <code>WEB-CLOUD-011</code>, "Automatic security updates off."],
          ["Audit logging", <code>WEB-CLOUD-012</code>, "CloudTrail in one region only or unsigned, no flow logs, SQL with no auditing, Defender on the free tier."],
          ["Key rotation", <code>WEB-CLOUD-013</code>, "A KMS key never rotated; a Key Vault secret with no expiry."],
          ["Instance metadata", <code>WEB-CLOUD-014</code>, <>A server that allows metadata version 1, which attackers use to steal cloud credentials.</>],
          ["Web apps", <code>WEB-CLOUD-015</code>, "Remote debugging on, or plain FTP allowed."],
        ]}
      />
      <Callout kind="warn" title="Only what is written plainly is judged">A setting that comes from a variable or a module is not followed, and a setting that is left out is not reported. Some checks look for a companion resource in the same file, such as a flow log for a VPC. If the companion is in another file of the project, keep it in the zip.</Callout>

      <Heading id="evidence">What no file can show</Heading>
      <p>Seven items need other evidence. Keep a short note for each in your report:</p>
      <ul>
        <li><b>Docker</b>: images are scanned and rebuilt for patches (show the scan in your pipeline); Content Trust is enabled (a setting of the Docker host).</li>
        <li><b>Kubernetes</b>: the cluster's audit policy and monitoring.</li>
        <li><b>Cloud</b>: root account multi-factor sign-in and root keys; identity provider settings such as guest access and administrator MFA; alarms for risky changes; activity log alerts.</li>
      </ul>

      <Heading id="practice">Practice: the whole set in one zip</Heading>
      <p>The zip holds a Dockerfile, a Compose file, a Kubernetes file, two Terraform files (AWS and Azure) and a Bicep file. They are made up, unsafe on purpose, and use fake values.</p>
      <Downloads files={[{ file: "panda-test-web-benchmarks-risky.zip", label: "Download the risky files" }, { file: "panda-test-web-benchmarks-fixed.zip", label: "Download the fixed files" }]} />
      <Callout kind="warn" title="Only scan these files">Do not build the image, apply the Terraform or deploy the Kubernetes file. Nothing here is ever contacted.</Callout>
      <ol>
        <li>Click <Key>Create a new application</Key>, choose <b>Web, Node or C#/.NET application</b> and click <Key>Next</Key>.</li>
        <li>In <b>Application name</b>, type <code>Panda Test Cloud Benchmarks</code>.</li>
        <li>Choose <code>panda-test-web-benchmarks-risky.zip</code>, leave the box for libraries empty and click <Key>Scan</Key>.</li>
        <li>Click <Key>Triage</Key>, then <Key>Findings</Key>.</li>
      </ol>
      <Callout kind="check" title="Check your result">You should see <b>68 findings</b>: 14 High, 35 Medium and 19 Low. Sort or filter by file to see how they spread:</Callout>
      <DataTable
        head={["File", "Findings", "Look for"]}
        rows={[
          [<code>docker/Dockerfile</code>, "9", "Root user, the copied .env and key, ADD from an address, turned-off package checks."],
          [<code>docker/docker-compose.yml</code>, "8", "A privileged service, the Docker socket, the database port on every address."],
          [<code>k8s/panda-test-app.yaml</code>, "13", "The binding for anyone not signed in, the Secret value, the kubelet settings, the old API version."],
          [<code>infra/aws.tf</code>, "15", "The password policy, CloudTrail, the KMS key, the instance metadata setting."],
          [<code>infra/azure.tf</code>, "14", "Shared keys, the open SQL firewall, Defender on the free tier, remote debugging."],
          [<code>infra/main.bicep</code>, "8", "Storage with HTTPS off, public blobs and a default network action of Allow."],
        ]}
      />
      <p>One more finding is not tied to a file: <code>WEB-K8S-004</code>, no network policy anywhere in the project.</p>
      <ol>
        <li>Open the finding for the Docker socket. Read why a container with the socket controls the host.</li>
        <li>Open the finding for CloudTrail. It names the three things missing: every region, log validation and encryption.</li>
        <li>Choose <b>Scan a web application</b>, pick the same application and use <code>panda-test-web-benchmarks-fixed.zip</code>. <b>Changes</b> should show <b>0 new, 68 fixed, 0 unchanged</b>.</li>
      </ol>

      <Callout kind="check" title="Check yourself">
        <Question ask="The scan of a Terraform project is clean. Is the cloud account secure?"><p>No. It means the written settings passed. Account settings such as root MFA and alarms are not in the files, and values from variables are not followed.</p></Question>
        <Question ask="A Compose file mounts the Docker socket. Why is that High?"><p>A container that can talk to the Docker socket can start any container, including one that mounts the whole host. It is as good as administrator access to the machine.</p></Question>
        <Question ask="Which Kubernetes risk can never be found from application files?"><p>K05, inadequate logging and monitoring of the cluster. Show the cluster's audit policy as separate evidence.</p></Question>
      </Callout>
    </>
  );
}
