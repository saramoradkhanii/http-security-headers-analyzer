import { Link, NavLink } from "react-router-dom";
import { ShieldCheck, ArrowUpRight, Moon } from "lucide-react";
import "./Header.css";

function toggleTheme() {
  const root = document.documentElement;
  root.dataset.theme = root.dataset.theme === "dark" ? "light" : "dark";
}

function Header() {
  return (
    <header className="site-header">
      <div className="site-header__inner">
        <Link to="/" className="site-header__link site-header__brand">
          <span className="site-header__logo">
            <ShieldCheck size={20} />
          </span>
          HTTP Security Headers Analyzer
        </Link>

        <nav className="site-header__nav">
          <NavLink to="/about" className="site-header__link">
            About
          </NavLink>
          <a
            className="site-header__link"
            href="https://github.com/"
            target="_blank"
            rel="noopener noreferrer"
          >
            GitHub <ArrowUpRight size={14} />
          </a>
          <button
            type="button"
            className="site-header__theme"
            onClick={toggleTheme}
            aria-label="Toggle dark mode"
          >
            <Moon size={16} />
          </button>
        </nav>
      </div>
    </header>
  );
}

export default Header;