import "./ChapterMenu.css";
import { NavLink } from "react-router-dom";
import { CHAPTERS, PARTS, READY } from "../data/chapters";
import { useProgress } from "../lib/progress";

export default function ChapterMenu() {
  const { badges } = useProgress();
  const count = READY.filter((c) => badges[c.slug]).length;
  return (
    <div className="chapter-menu">
      <NavLink end to="/" className={({ isActive }) => (isActive ? "home on" : "home")}>Home</NavLink>
      <NavLink to="/progress" className={({ isActive }) => (isActive ? "home on" : "home")}>My progress ({count} of {READY.length} badges)</NavLink>
      {PARTS.map((part) => (
        <section key={part.title}>
          <p>{part.title}</p>
          <ol>
            {CHAPTERS.filter((c) => c.part === part.title).map((c) => (
              <li key={c.slug}>
                {c.ready
                  ? <NavLink to={`/${c.slug}`} className={({ isActive }) => (isActive ? "item on" : "item")}><span>{c.number}</span>{c.title}{badges[c.slug] && <i className="earned" role="img" aria-label="badge earned"> ✓</i>}</NavLink>
                  : <div className="item soon"><span>{c.number}</span>{c.title} <em>coming soon</em></div>}
              </li>
            ))}
          </ol>
        </section>
      ))}
    </div>
  );
}
