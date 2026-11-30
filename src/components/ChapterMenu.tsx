import "./ChapterMenu.css";
import { NavLink } from "react-router-dom";
import { CHAPTERS, PARTS } from "../data/chapters";

export default function ChapterMenu() {
  return (
    <div className="chapter-menu">
      <NavLink end to="/" className={({ isActive }) => (isActive ? "home on" : "home")}>Home</NavLink>
      {PARTS.map((part) => (
        <section key={part.title}>
          <p>{part.title}</p>
          <ol>
            {CHAPTERS.filter((c) => c.part === part.title).map((c) => (
              <li key={c.slug}>
                {c.ready
                  ? <NavLink to={`/${c.slug}`} className={({ isActive }) => (isActive ? "item on" : "item")}><span>{c.number}</span>{c.title}</NavLink>
                  : <div className="item soon"><span>{c.number}</span>{c.title} <em>coming soon</em></div>}
              </li>
            ))}
          </ol>
        </section>
      ))}
    </div>
  );
}
