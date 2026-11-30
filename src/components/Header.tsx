import "./Header.css";
import { Link } from "react-router-dom";
import { SITE } from "../data/chapters";

export default function Header({ menuOpen, onMenu }: { menuOpen: boolean; onMenu: () => void }) {
  return (
    <header className="header">
      <Link className="brand" to="/"><img src="./img/logo.png" alt="" width="34" height="34" /> {SITE.title}</Link>
      <button className="menu-button" aria-expanded={menuOpen} aria-controls="menu" onClick={onMenu}>Chapters</button>
    </header>
  );
}
