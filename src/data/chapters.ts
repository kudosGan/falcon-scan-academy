/** The chapter list. Set `ready` when a lesson is written (and add it to src/lessons/index.ts). */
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
    chapter("power-automate", "Power Automate", "Cloud flows and solution files."),
    chapter("rpa", "UiPath, Automation Anywhere and Blue Prism", "Robotic process automation files."),
    chapter("n8n-and-make", "n8n and Make", "Workflow exports."),
    chapter("mcp-and-ai-agents", "MCP and AI agents", "AI tool and agent configuration files."),
  ] },
  { title: "Going further", chapters: [
    chapter("reports-and-controls", "Reports and control mapping", "SA&A report, POA&M and related controls."),
    chapter("release-checks", "Release checks and pipelines", "Stop risky releases."),
    chapter("team-features", "Users, schedules, tickets and custom rules", "Working as a team."),
    chapter("troubleshooting", "Troubleshooting and limits", "When something does not work."),
  ] },
];

export type NumberedChapter = Chapter & { number: number; part: string };
export const CHAPTERS: NumberedChapter[] = PARTS.flatMap((p) => p.chapters.map((c) => ({ ...c, part: p.title })))
  .map((c, i) => ({ ...c, number: i + 1 }));
export const READY = CHAPTERS.filter((c) => c.ready);
