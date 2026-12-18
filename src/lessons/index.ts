import type { ComponentType } from "react";
import WhatIsFalconScan from "./WhatIsFalconScan";
import SignInAndTour from "./SignInAndTour";
import FirstScan from "./FirstScan";
import UnderstandingResults from "./UnderstandingResults";
import ModelDrivenApps from "./ModelDrivenApps";
import PowerAutomate from "./PowerAutomate";
import Rpa from "./Rpa";
import N8nAndMake from "./N8nAndMake";
import McpAndAiAgents from "./McpAndAiAgents";
import WebApps from "./WebApps";
import LibrariesAndParts from "./LibrariesAndParts";
import ApiAndCloudFiles from "./ApiAndCloudFiles";
import ReportsAndControls from "./ReportsAndControls";
import ReleaseChecks from "./ReleaseChecks";
import TeamFeatures from "./TeamFeatures";
import ClientQuestionnaire from "./ClientQuestionnaire";
import Troubleshooting from "./Troubleshooting";
import WebCodeLanguages from "./WebCodeLanguages";
import CloudBenchmarks from "./CloudBenchmarks";
import FullAndStandards from "./FullAndStandards";

/** The written lessons, by chapter slug (src/data/chapters.ts). */
export const LESSONS: Record<string, ComponentType> = {
  "what-is-falcon-scan": WhatIsFalconScan,
  "sign-in-and-tour": SignInAndTour,
  "first-scan": FirstScan,
  "understanding-results": UnderstandingResults,
  "model-driven-apps": ModelDrivenApps,
  "power-automate": PowerAutomate,
  "rpa": Rpa,
  "n8n-and-make": N8nAndMake,
  "mcp-and-ai-agents": McpAndAiAgents,
  "web-applications": WebApps,
  "libraries-and-parts-list": LibrariesAndParts,
  "api-and-cloud-files": ApiAndCloudFiles,
  "reports-and-controls": ReportsAndControls,
  "release-checks": ReleaseChecks,
  "team-features": TeamFeatures,
  "client-questionnaire": ClientQuestionnaire,
  "troubleshooting": Troubleshooting,
  "web-code-languages": WebCodeLanguages,
  "cloud-benchmarks": CloudBenchmarks,
  "full-and-standards": FullAndStandards,
};
