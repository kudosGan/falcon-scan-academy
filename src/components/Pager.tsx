import "./Pager.css";
import { Link } from "react-router-dom";
import type { NumberedChapter } from "../data/chapters";

export default function Pager({ previous, next }: { previous?: NumberedChapter; next?: NumberedChapter }) {
  return (
    <div className="pager">
      {previous ? <Link to={`/${previous.slug}`}>&larr; Previous: {previous.title}</Link> : <span />}
      <Link className="next" to={next ? `/${next.slug}` : "/"}>{next ? `Next: ${next.title}` : "Back to Home"} &rarr;</Link>
    </div>
  );
}
