import "./Layout.css";
import { useEffect, useState } from "react";
import { Outlet, useLocation } from "react-router-dom";
import ChapterMenu from "./ChapterMenu";
import Header from "./Header";
import SearchBox from "./SearchBox";

export default function Layout() {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const { pathname } = useLocation();
  useEffect(() => { setOpen(false); setQuery(""); }, [pathname]);   // a new page closes the phone menu and the search

  return (
    <>
      <button className="skip" onClick={() => document.getElementById("content")?.focus()}>Skip to the lesson</button>
      <Header menuOpen={open} onMenu={() => setOpen(!open)} />
      <div className="layout">
        <nav id="menu" className={open ? "sidebar open" : "sidebar"} aria-label="Chapters">
          <SearchBox query={query} onQuery={setQuery} />
          {!query.trim() && <ChapterMenu />}
        </nav>
        <main id="content" className="content" tabIndex={-1}><Outlet /></main>
      </div>
    </>
  );
}
