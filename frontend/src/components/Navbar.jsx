import { BookOpen, LayoutDashboard, Moon, Sun, StickyNote } from "lucide-react";
import { NavLink } from "react-router-dom";

export default function Navbar({ darkMode, onToggleTheme }) {
  return (
    <header className="topbar">
      <div className="topbar-inner">
        <NavLink className="brand" to="/" aria-label="Smart Student Notes Manager home">
          <span className="brand-mark"><BookOpen size={21} /></span>
          <span className="brand-copy">
            <strong>Smart Notes</strong>
            <small>YOUR NOTES, IN ONE PLACE</small>
          </span>
        </NavLink>

        <nav className="main-nav" aria-label="Main navigation">
          <NavLink to="/" end className={({ isActive }) => isActive ? "nav-link active" : "nav-link"}>
            <LayoutDashboard size={17} /> Overview
          </NavLink>
          <NavLink to="/notes" className={({ isActive }) => isActive ? "nav-link active" : "nav-link"}>
            <StickyNote size={17} /> My notes
          </NavLink>
        </nav>

        <div className="topbar-actions">
          <span className="semester-label"><span className="online-dot" /> Study mode</span>
          <button
            type="button"
            className="icon-button theme-toggle"
            onClick={onToggleTheme}
            aria-label={darkMode ? "Switch to light mode" : "Switch to dark mode"}
            title={darkMode ? "Switch to light mode" : "Switch to dark mode"}
          >
            {darkMode ? <Sun size={18} /> : <Moon size={18} />}
          </button>
        </div>
      </div>
    </header>
  );
}
