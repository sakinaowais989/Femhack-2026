import { Link } from "react-router-dom";
import ThemeToggle from "./ThemeToggle";

export default function Navbar() {
  return (
    <nav className="navbar">
      <div className="nav-container">
        <Link className="nav-brand" to="/">
          <span className="logo-text">ResumeBuilder</span>
        </Link>
        <ThemeToggle />
      </div>
    </nav>
  );
}