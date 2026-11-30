import "./Figure.css";
import type { ReactNode } from "react";

/** A screenshot from public/img. A click opens the full-size picture in a new tab. */
export default function Figure({ image, alt, caption }: { image: string; alt: string; caption?: ReactNode }) {
  return (
    <figure className="shot">
      <a href={`./img/${image}`} target="_blank" rel="noopener" title="Open the full-size picture"><img src={`./img/${image}`} alt={alt} /></a>
      {caption && <figcaption>{caption}</figcaption>}
    </figure>
  );
}
