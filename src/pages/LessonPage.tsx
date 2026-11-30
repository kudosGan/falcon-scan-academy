import "./LessonPage.css";
import { useEffect } from "react";
import { useParams } from "react-router-dom";
import Pager from "../components/Pager";
import Quiz from "../components/Quiz";
import VideoSlot from "../components/VideoSlot";
import { READY, SITE } from "../data/chapters";
import { LESSONS } from "../lessons";
import NotFound from "./NotFound";

export default function LessonPage() {
  const { slug, section } = useParams();
  const at = READY.findIndex((c) => c.slug === slug);
  const chapter = READY[at];
  const Lesson = chapter ? LESSONS[chapter.slug] : undefined;

  useEffect(() => {
    if (!chapter) return;
    document.title = `${chapter.title} | ${SITE.title}`;
    const target = section ? document.getElementById(section) : null;
    if (target) target.scrollIntoView(); else window.scrollTo(0, 0);
  }, [chapter, section]);

  if (!chapter || !Lesson) return <NotFound />;
  return (
    <article className="lesson">
      <p className="crumb">{chapter.part} &middot; Chapter {chapter.number}</p>
      <h1>{chapter.title}</h1>
      <p className="lead">{chapter.summary}</p>
      <VideoSlot id={chapter.video} title={chapter.title} />
      <Lesson />
      <Quiz key={chapter.slug} chapter={chapter} />
      <Pager previous={READY[at - 1]} next={READY[at + 1]} />
    </article>
  );
}
