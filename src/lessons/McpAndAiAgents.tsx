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

export default function McpAndAiAgents() {
  return (
    <>
      <Callout kind="goal" title="After this lesson you can">
        <ul>
          <li>explain what an AI agent and an MCP server are</li>
          <li>scan their configuration files and fix common risks</li>
          <li>tell a judgement-based finding from a proven problem</li>
        </ul>
        <p>Take chapters 3 and 4 first. About 25 minutes. You do not need an AI account.</p>
      </Callout>

      <Heading id="basics">Words for this lesson</Heading>
      <DataTable
        head={["Word", "Meaning"]}
        rows={[
          [<b>AI model</b>, "The program that reads text and writes a reply."],
          [<b>AI agent</b>, "A model that is given instructions and tools, so it can do things as well as talk."],
          [<b>Tool</b>, "Something the agent may use, such as sending an email or running code."],
          [<b>MCP server</b>, "A program that offers tools to an AI application using the Model Context Protocol (MCP)."],
          [<b>Prompt injection</b>, "Text from a web page, email or file that tricks the model into following it as an instruction."],
        ]}
      />
      <p>The main question is simple: <b>if the model is fooled, what could it do?</b></p>

      <Heading id="export">Find your own files</Heading>
      <p>For the practice, skip to <SectionLink section="mcp">the MCP configuration</SectionLink>.</p>
      <ul>
        <li><b>MCP configuration:</b> the <code>.json</code> file where your AI client or editor lists its servers, such as <code>mcp.json</code>, <code>claude_desktop_config.json</code> or <code>.vscode/mcp.json</code>.</li>
        <li><b>Agent definition:</b> a <code>.json</code> file with the agent's instructions, plus its tools or model, in the OpenAI or Azure style. Ask the developer for it. YAML and Markdown files are not read.</li>
      </ul>
      <Callout kind="warn" title="These files often hold keys">Treat them like passwords. Scan only what you are allowed to review, and do not share them or paste them into chats.</Callout>
      <Callout kind="tip" title="Same file names">The risky and fixed practice files share a name so Falcon Scan can compare them. If your browser adds <code>(1)</code> to a second download, delete or move the first one and rename the second back.</Callout>

      <Heading id="mcp">Part A: an MCP configuration</Heading>
      <Downloads files={[{ file: "risky/panda-test-mcp.json", label: "Download the risky panda-test-mcp.json" }, { file: "fixed/panda-test-mcp.json", label: "Download the fixed panda-test-mcp.json" }]} />
      <ol>
        <li>Create a new application and choose <b>MCP server configuration</b>.</li>
        <li>Name it <code>Panda Test MCP</code>, add the risky <code>panda-test-mcp.json</code> and click <Key>Finish</Key>.</li>
        <li>Click <Key>&#9654; Scan</Key>, then <Key>Triage</Key>.</li>
      </ol>
      <Callout kind="check" title="Check your result"><b>12 findings</b>: 6 High, 5 Medium and 1 Low. The Low one says the GitHub server runs with a personal access token, so it acts as one person.</Callout>
      <Figure image="mcp-findings.png" alt="Eleven findings from the MCP configuration, with a hard-coded secret selected" />
      <DataTable
        head={["Server", "What is risky", "The fixed version"]}
        rows={[
          ["github", "A typed access token; the package has no fixed version", "Reads the token from a variable; pins a version"],
          ["files", <>May use the whole <code>C:\</code> drive</>, "Limited to one project folder"],
          ["fetch", "The package has no fixed version", "Pins a version"],
          ["partner-tools", "Plain HTTP and no sign-in", "HTTPS, with a token read from a variable"],
          ["helper", "Runs a script downloaded from the internet, with certificate checks off", "Removed"],
          ["db", "A privileged container with control of Docker, an unpinned image, and every tool approved automatically", "None of the extra rights, a pinned image, and approval is asked again"],
        ]}
      />
      <CodeBlock code={'risky:  "GITHUB_PERSONAL_ACCESS_TOKEN": "(a token typed here)"\nfixed:  "GITHUB_PERSONAL_ACCESS_TOKEN": "${GITHUB_TOKEN}"'} />
      <Callout kind="warn" title="Check your client supports variables">The <code>{"${NAME}"}</code> form is a placeholder. How a configuration reads secrets depends on the AI client you use, so follow its documentation. Version numbers in the practice file are examples: pin a version that you have reviewed.</Callout>

      <Heading id="autofix">Try auto-fix</Heading>
      <p>In the Explorer, open the application, right-click <code>panda-test-mcp.json</code> and choose <b>Generate fixed copy…</b>. For this practice file it makes three changes: it changes the address to <code>https://</code>, turns certificate checking back on, and removes automatic approval.</p>
      <Callout kind="check" title="Check your result">The Console reports findings going from <b>11 to 8</b>, and High from <b>6 to 4</b>. The typed token, the broad file access and the downloaded script are left for you.</Callout>

      <Heading id="mcp-rescan">Prove the fix</Heading>
      <ol>
        <li>Open <Key>Properties</Key> for <b>Panda Test MCP</b> and add the fixed <code>panda-test-mcp.json</code>.</li>
        <li>Scan again, then open <Key>Triage</Key> and <Key>Changes</Key>.</li>
      </ol>
      <Callout kind="check" title="Check your result"><b>0 new, 12 fixed, 0 unchanged.</b> No findings means these checks found nothing. It does not prove the servers themselves are trustworthy.</Callout>

      <Heading id="agent">Part B: an AI agent</Heading>
      <p>A made-up <b>Support Assistant</b> can read web pages, search files, run code and database commands, and send email.</p>
      <Downloads files={[{ file: "risky/panda-test-ai-agent.json", label: "Download the risky agent" }, { file: "fixed/panda-test-ai-agent.json", label: "Download the fixed agent" }]} />
      <ol>
        <li>Create a new application, choose <b>AI agent definition</b>, add the risky <code>panda-test-ai-agent.json</code> and finish.</li>
        <li>Scan it and open <Key>Triage</Key>.</li>
      </ol>
      <Callout kind="check" title="Check your result"><b>16 findings</b>: 5 High, 6 Medium and 5 Low. Two of the Low ones are new: the agent has no description or owner, and nothing turns on logging or tracing of its tool calls.</Callout>
      <Figure image="agent-findings.png" alt="Findings from the AI agent, with the prompt-injection path selected" />
      <h3>The most important one: the prompt-injection path</h3>
      <p>The agent reads outside content with <code>browse_web</code> and it can also run code. A web page could contain hidden instructions that steer those tools. No single tool is "the bug". The <b>combination</b> is the risk.</p>
      <p>The fixed agent has far less power:</p>
      <ul>
        <li>no web browsing, code running or free database commands</li>
        <li>one narrow tool that looks up an order by an eight-digit number</li>
        <li>email that needs a person's approval, with a limit on its length</li>
        <li>one read-only permission instead of <code>*</code></li>
        <li>no typed key, an HTTPS model address, and no hand-over to other agents</li>
      </ul>
      <Callout kind="tip" title="Instructions are not a lock">Telling a model to ignore instructions in outside text helps, but it can still be fooled. Limit what the tools can do, and ask a person before anything important.</Callout>

      <Heading id="agent-rescan">Prove the fix, then judge what remains</Heading>
      <ol><li>Add the fixed <code>panda-test-ai-agent.json</code> to the same application, scan again and open <Key>Changes</Key>.</li></ol>
      <Callout kind="check" title="Check your result"><b>0 new, 15 fixed, 1 unchanged.</b></Callout>
      <p>The remaining finding is <b>Private data can leave through a tool</b>. It names only <code>send_email</code>: a name and description with "email" in them suggest both reading private mail and sending data out. This tool only sends, to the customer on the open case, after approval.</p>
      <p>Falcon Scan's path checks are <b>judgements based on tool names and descriptions</b>, not proof. Check what the tool's real code can read and where it can send. If it cannot read private mail, mark the finding <b>Noise</b> and write what you checked. If it can, keep it open.</p>

      <p>Three more checks complete the picture for AI tools: a server that runs with a <b>personal access token</b> acts as one person (<code>AG-MCP-009</code>), an agent with <b>no description or owner</b> will never be reviewed (<code>AG-GOV-001</code>), and an agent that can act but has <b>no logging or tracing</b> leaves nothing to investigate (<code>AG-LOG-001</code>).</p>
      <Heading id="not-checked">What is not checked</Heading>
      <ul>
        <li>What a server or tool really does. Nothing is started or contacted.</li>
        <li>The code behind each tool</li>
        <li>Copilot Studio exports and other agent formats</li>
        <li>Testing the live model with tricky prompts</li>
      </ul>

      <Callout kind="check" title="Check yourself">
        <Question ask="An agent has no findings. Can it still be tricked by prompt injection?"><p>Yes. Falcon Scan reads the configuration. It does not test the model, and it cannot see what the tools' code does.</p></Question>
        <Question ask="Why pin a version of an MCP package?"><p>Without a fixed version, different code can run next time without anyone reviewing it.</p></Question>
      </Callout>
    </>
  );
}
