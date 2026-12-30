import { useState } from "react";
import { NavLink, Outlet, useLocation, useNavigate } from "react-router-dom";
import {
  LayoutDashboard,
  BriefcaseBusiness,
  Columns3,
  CalendarDays,
  BookOpen,
  ListChecks,
  UserRound,
  Moon,
  Sun,
  LogOut,
  Menu,
  X,
  Plus,
  Bell,
  Sparkles,
  CircleAlert,
} from "lucide-react";
import { useAuth } from "../context/AuthContext";
import { useData } from "../context/DataContext";
import { useTheme } from "../context/ThemeContext";
import { getFollowUps } from "../utils/helpers";
import Brand from "./Brand";

const navigation = [
  ["/dashboard", "Overview", LayoutDashboard],
  ["/applications", "Applications", BriefcaseBusiness],
  ["/board", "Pipeline board", Columns3],
  ["/calendar", "Interviews", CalendarDays],
  ["/prepare", "Interview prep", BookOpen],
  ["/checklist", "Career checklist", ListChecks],
  ["/coach", "Preparation coach", Sparkles],
  ["/profile", "Profile", UserRound],
];

export default function Layout() {
  const [menuOpen, setMenuOpen] = useState(false);
  const { user, logout } = useAuth();
  const {
    profile,
    jobs,
    loading,
    saving,
    error,
    clearError,
    loadFailed,
    retry,
  } = useData();
  const { theme, toggleTheme } = useTheme();
  const location = useLocation();
  const navigate = useNavigate();
  const title =
    navigation.find(([path]) => location.pathname === path)?.[1] ||
    "Application";
  const due = getFollowUps(jobs).length;

  function signOut() {
    logout();
    navigate("/login", { replace: true });
  }

  return (
    <div className="shell">
      {menuOpen && (
        <button
          className="mobile-overlay"
          aria-label="Close menu"
          onClick={() => setMenuOpen(false)}
        />
      )}
      <aside className={`sidebar ${menuOpen ? "open" : ""}`}>
        <div className="sidebar-top">
          <Brand />
          <button
            className="icon-btn mobile-close"
            aria-label="Close navigation"
            onClick={() => setMenuOpen(false)}
          >
            <X />
          </button>
        </div>
        <div className="nav-caption">WORKSPACE</div>
        <nav>
          {navigation.map(([path, label, Icon]) => (
            <NavLink
              key={path}
              to={path}
              onClick={() => setMenuOpen(false)}
              className={({ isActive }) =>
                "nav-link" + (isActive ? " active" : "")
              }
            >
              <Icon size={18} />
              <span>{label}</span>
              {path === "/applications" && (
                <span className="nav-count">{jobs.length}</span>
              )}
            </NavLink>
          ))}
        </nav>
        <div className="sidebar-bottom">
          {user.demo && (
            <div className="demo-card">
              <span className="demo-dot" />
              Demo workspace<p>Explore safely with sample applications.</p>
            </div>
          )}
          <button className="nav-link" onClick={toggleTheme}>
            {theme === "dark" ? <Sun size={18} /> : <Moon size={18} />}{" "}
            {theme === "dark" ? "Light mode" : "Dark mode"}
          </button>
          <button className="nav-link" onClick={signOut}>
            <LogOut size={18} /> Sign out
          </button>
        </div>
      </aside>
      <div className="workspace">
        <header className="topbar">
          <div className="topbar-title">
            <button
              className="icon-btn mobile-menu"
              aria-label="Open navigation"
              onClick={() => setMenuOpen(true)}
            >
              <Menu />
            </button>
            <span>{title}</span>
          </div>
          <div className="topbar-actions">
            <button
              className="icon-btn notification"
              type="button"
              title="Follow-ups due"
              aria-label={`${due} follow-ups due`}
              onClick={() => navigate("/calendar")}
            >
              <Bell size={21} />
              {due > 0 && <span className="notification-dot" />}
            </button>
            <button
              className="avatar"
              title="Profile"
              aria-label="Open profile"
              onClick={() => navigate("/profile")}
            >
              {(profile.name || user.email)[0].toUpperCase()}
            </button>
            <button
              className="btn primary topbar-add"
              aria-label="Add application"
              onClick={() => navigate("/applications/new")}
              disabled={loading || saving || loadFailed}
            >
              <Plus size={18} /> <span>Add application</span>
            </button>
          </div>
        </header>
        <main className="main-content">
          {error && (
            <div role="alert" className="error-banner">
              <CircleAlert size={19} />
              <span>{error}</span>
              {!loadFailed && (
                <button
                  className="icon-btn"
                  aria-label="Dismiss error"
                  onClick={clearError}
                >
                  <X size={17} />
                </button>
              )}
            </div>
          )}
          {loading ? (
            <div className="loading" role="status">
              <span className="spinner" /> Loading your workspace...
            </div>
          ) : loadFailed ? (
            <div className="panel empty-state">
              <h3>We couldn't load your workspace.</h3>
              <p>Check your Firebase configuration and database rules.</p>
              <button className="btn primary" onClick={retry}>
                Try again
              </button>
            </div>
          ) : (
            <Outlet />
          )}
        </main>
      </div>
    </div>
  );
}
