/** The chapter list. A new chapter needs `ready`, a lesson in src/lessons/index.ts and a quiz in src/data/quizzes.ts. */
export type Chapter = {
  slug: string;
  title: string;
  summary: string;
  ready: boolean;
  /** Optional YouTube video id (11 characters). While empty, the lesson shows nothing in its place. */
  video: string;
};
export type Part = { title: string; chapters: Chapter[] };

export const SITE = {
  title: "Falcon Scan Academy",
  tagline: "Learn to check your automations and apps for security risks, one practical lesson at a time.",
};

const chapter = (slug: string, title: string, summary: string, ready = false, video = ""): Chapter => ({ slug, title, summary, ready, video });

export const PARTS: Part[] = [
  { title: "Basics", chapters: [
    chapter("what-is-falcon-scan", "What Falcon Scan does", "What it checks, what it cannot check, and the words you will meet.", true),
    chapter("sign-in-and-tour", "Signing in and finding your way around", "Accounts, roles and the parts of the screen.", true),
    chapter("first-scan", "Your first scan", "Scan a practice flow from start to finish.", true),
    chapter("understanding-results", "Understanding results and false alarms", "Severity, how to read a finding, and what to do with each one.", true),
  ] },
  { title: "Platforms", chapters: [
    chapter("model-driven-apps", "Model-driven apps", "Export a solution, scan a claims app, fix it and prove it with a second scan.", true),
    chapter("power-automate", "Power Automate", "Export cloud flows, fix two risky order flows, try auto-fix and prove the result.", true),
    chapter("rpa", "UiPath, Automation Anywhere and Blue Prism", "Scan and fix a UiPath robot, and know the limits for the other two.", true),
    chapter("n8n-and-make", "n8n and Make", "Open webhooks, typed keys and risky queries in workflow exports.", true),
    chapter("mcp-and-ai-agents", "MCP and AI agents", "Limit what an AI agent and its tools can do.", true),
    chapter("web-applications", "Web applications and .NET", "API, SQL injection, backdoor and pipeline checks, and safe website checks.", true),
    chapter("libraries-and-parts-list", "Libraries and the software parts list", "Check libraries for known weaknesses, see what is sent out, and make a parts list (SBOM).", true),
    chapter("api-and-cloud-files", "API description and cloud setup files", "Scan an OpenAPI file, Terraform and Kubernetes files, fix them and prove it.", true),
  ] },
  { title: "Going further", chapters: [
    chapter("reports-and-controls", "Reports and control mapping", "Choose, make and share reports, and use control numbers honestly.", true),
    chapter("release-checks", "Release checks and pipelines", "Release gate, waivers, exit codes and a pipeline example.", true),
    chapter("team-features", "Users, schedules, tickets and custom rules", "Accounts, audit log, schedules, scan settings and your own rules.", true),
    chapter("client-questionnaire", "Questionnaire for the client", "Send questions, upload the answers, let the planner set up the scans, and add notes to the report.", true),
    chapter("troubleshooting", "Troubleshooting and limits", "Common problems, asking for help safely and what scans cannot tell you.", true),
  ] },
  { title: "In depth", chapters: [
    chapter("web-code-languages", "Web code in six languages", "How Falcon Scan follows data, then scan Python, Java, PHP, Go, JavaScript and C# projects.", true),
    chapter("cloud-benchmarks", "Containers, Kubernetes and cloud benchmarks", "Scan Dockerfiles, Compose, Kubernetes, Terraform and Bicep against their public benchmarks.", true),
    chapter("full-and-standards", "Reading Full: the standards behind each card", "What Full promises, the standard for each card, and how to report coverage honestly.", true),
  ] },
];

export type NumberedChapter = Chapter & { number: number; part: string };
export const CHAPTERS: NumberedChapter[] = PARTS.flatMap((p) => p.chapters.map((c) => ({ ...c, part: p.title })))
  .map((c, i) => ({ ...c, number: i + 1 }));
export const READY = CHAPTERS.filter((c) => c.ready);
