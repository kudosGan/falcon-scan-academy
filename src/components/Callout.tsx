import "./Callout.css";
import type { ReactNode } from "react";

/** goal: what you will learn. tip: helpful advice. warn: be careful. check: test yourself or your result. */
export default function Callout({ kind, title, children }: { kind: "goal" | "tip" | "warn" | "check"; title: string; children: ReactNode }) {
  return (
    <div className={`callout ${kind}`}>
      <b className="callout-title">{title}</b>
      {children}
    </div>
  );
}
