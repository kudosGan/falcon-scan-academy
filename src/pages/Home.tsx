import "./Home.css";
import { useEffect } from "react";
import { Link } from "react-router-dom";
import Callout from "../components/Callout";
import ChapterCard from "../components/ChapterCard";
import { CHAPTERS, PARTS, READY, SITE } from "../data/chapters";

export default function Home() {
  useEffect(() => { document.title = SITE.title; window.scrollTo(0, 0); }, []);
  return (
    <>
      <div className="hero">
        <img src="./img/logo.png" alt="" width="96" height="96" />
        <div>
          <h1>{SITE.title}</h1>
          <p className="hero-tagline">{SITE.tagline}</p>
          <Link className="hero-button" to={`/${READY[0].slug}`}>Start with chapter 1</Link>
        </div>
      </div>
      <Callout kind="tip" title="New here?">Take chapters 1 to 4 in order. Then take the platform chapters you need (5 to 9), and continue with reports and teamwork.</Callout>
      <p>Pass the quiz at the end of a chapter to earn its badge. With all {READY.length} badges you can make a certificate of completion. <Link to="/progress">See my progress</Link>.</p>
      {PARTS.map((part) => (
        <section key={part.title}>
          <h2>{part.title}</h2>
          <div className="cards">{CHAPTERS.filter((c) => c.part === part.title).map((c) => <ChapterCard key={c.slug} chapter={c} />)}</div>
        </section>
      ))}
    </>
  );
}
