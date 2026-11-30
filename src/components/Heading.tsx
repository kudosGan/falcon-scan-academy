import "./Heading.css";
import type { ReactNode } from "react";

/** A section heading. Its id gives it an address: #/<lesson>/<id>. */
export default function Heading({ id, children }: { id: string; children: ReactNode }) {
  return <h2 id={id} className="section-heading">{children}</h2>;
}
