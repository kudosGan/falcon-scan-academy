import type { ComponentType } from "react";
import WhatIsFalconScan from "./WhatIsFalconScan";
import SignInAndTour from "./SignInAndTour";
import FirstScan from "./FirstScan";
import UnderstandingResults from "./UnderstandingResults";
import ModelDrivenApps from "./ModelDrivenApps";

/** The written lessons, by chapter slug (src/data/chapters.ts). */
export const LESSONS: Record<string, ComponentType> = {
  "what-is-falcon-scan": WhatIsFalconScan,
  "sign-in-and-tour": SignInAndTour,
  "first-scan": FirstScan,
  "understanding-results": UnderstandingResults,
  "model-driven-apps": ModelDrivenApps,
};
