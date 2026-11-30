import "./SearchBox.css";
import { useMemo } from "react";
import { Link } from "react-router-dom";
import { searchLessons } from "../lib/search";

/** Searches the text of the written lessons, in the browser. Nothing is sent anywhere. */
export default function SearchBox({ query, onQuery }: { query: string; onQuery: (q: string) => void }) {
  const found = useMemo(() => searchLessons(query), [query]);
  return (
    <div className="search">
      <input type="search" value={query} onChange={(e) => onQuery(e.target.value)} placeholder="Search the lessons" aria-label="Search the lessons" />
      {query.trim() && (
        <ul aria-live="polite">
          {found.map((r) => <li key={r.path}><Link to={r.path} onClick={() => onQuery("")}>{r.title}<small>{r.snippet}</small></Link></li>)}
          {found.length === 0 && <li className="none">Nothing found. Try a shorter word.</li>}
        </ul>
      )}
    </div>
  );
}
