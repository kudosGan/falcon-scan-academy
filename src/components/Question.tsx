import "./Question.css";
import type { ReactNode } from "react";

/** A question whose answer stays hidden until it is opened. */
export default function Question({ ask, children }: { ask: ReactNode; children: ReactNode }) {
  return (
    <details className="question">
      <summary>{ask}</summary>
      {children}
    </details>
  );
}
