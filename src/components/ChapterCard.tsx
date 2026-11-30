import "./ChapterCard.css";
import { Link } from "react-router-dom";
import type { NumberedChapter } from "../data/chapters";

export default function ChapterCard({ chapter }: { chapter: NumberedChapter }) {
  const inside = <><small>Chapter {chapter.number}</small><b>{chapter.title}</b><span>{chapter.summary}</span></>;
  return chapter.ready
    ? <Link className="chapter-card" to={`/${chapter.slug}`}>{inside}</Link>
    : <div className="chapter-card soon">{inside}<em>Coming soon</em></div>;
}
