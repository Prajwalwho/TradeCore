import { Link } from "react-router-dom";
import { APP_NAME } from "../brand";
import { useAuth } from "../context/AuthContext";
import { Logo } from "./Logo";
import { ThemeToggle } from "./ThemeToggle";

export function PublicNav() {
  const { isAuthenticated } = useAuth();
  return (
    <nav className="landing-nav">
      <Link to="/" className="brand">
        <Logo size={30} />
        <span>{APP_NAME}</span>
      </Link>
      <div className="landing-actions">
        <ThemeToggle />
        <Link to="/docs" className="btn btn-ghost">
          Docs
        </Link>
        <Link to="/blog" className="btn btn-ghost">
          Blog
        </Link>
        {isAuthenticated ? (
          <Link to="/dashboard" className="btn btn-primary">
            Open app
          </Link>
        ) : (
          <>
            <Link to="/login" className="btn btn-ghost">
              Log in
            </Link>
            <Link to="/register" className="btn btn-primary">
              <span className="hide-sm">Create free account</span>
              <span className="show-sm">Sign up</span>
            </Link>
          </>
        )}
      </div>
    </nav>
  );
}