import "./SectionLink.css";
import type { ReactNode } from "react";
import { Link, useParams } from "react-router-dom";

/** A link to a section of the lesson being read. */
export default function SectionLink({ section, children }: { section: string; children: ReactNode }) {
  const { slug } = useParams();
  return <Link className="section-link" to={`/${slug}/${section}`}>{children}</Link>;
}
