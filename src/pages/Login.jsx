import { useState } from "react";
import { Link, Navigate, useNavigate, useLocation } from "react-router-dom";
import {
  ArrowRight,
  CalendarDays,
  CheckCircle2,
  BriefcaseBusiness,
  BarChart3,
  Eye,
  EyeOff,
} from "lucide-react";
import { useAuth } from "../context/AuthContext";
import { firebaseReady } from "../services/firebase";
import Brand from "../components/Brand";

export default function Login() {
  const { user, login, startDemo } = useAuth();
  const navigate = useNavigate();
  const signup = useLocation().pathname === "/signup";
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [show, setShow] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  if (user) return <Navigate to="/dashboard" replace />;

  async function handleSubmit(event) {
    event.preventDefault();
    setError("");
    setBusy(true);
    try {
      await login(email.trim(), password, signup);
      navigate("/dashboard", { replace: true });
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <main className="auth-layout">
      <section className="auth-info">
        <Brand />
        <div className="auth-story">
          <span className="auth-kicker">YOUR CAREER, ORGANIZED</span>
          <h1>Make your next move count.</h1>
          <p>
            One place to track every application, prepare for interviews and
            follow through with confidence.
          </p>
          <div className="preview-card">
            <div className="preview-header">
              <span className="preview-icon">
                <BriefcaseBusiness size={20} />
              </span>
              <div>
                <strong>Your job search</strong>
                <p>Every opportunity in focus</p>
              </div>
              <span className="preview-badge">In progress</span>
            </div>
            <div className="preview-numbers">
              <div>
                <strong>12</strong>
                <small>Applications</small>
              </div>
              <div>
                <strong>4</strong>
                <small>Interviews</small>
              </div>
              <div>
                <strong>2</strong>
                <small>Offers</small>
              </div>
            </div>
            <div className="preview-line">
              <CalendarDays size={16} /> Upcoming interview{" "}
              <span>Tomorrow</span>
            </div>
            <div className="preview-line">
              <CheckCircle2 size={16} /> Resume updated <span>Complete</span>
            </div>
          </div>
          <div className="auth-caption">
            <BarChart3 size={17} /> Built for focused, intentional job
            searching.
          </div>
        </div>
      </section>
      <section className="auth-form-wrap">
        <div className="auth-form">
          <h2>{signup ? "Create your account" : "Welcome back"}</h2>
          <p className="muted">
            {signup
              ? "Start building your career pipeline."
              : "Sign in to your JobTrack workspace."}
          </p>
          {!firebaseReady && (
            <div className="info-banner">
              Firebase isn't configured yet. Use the demo to explore all
              features, or add the two values from the README.
            </div>
          )}
          {error && (
            <p className="error-banner" role="alert">
              {error}
            </p>
          )}
          <form onSubmit={handleSubmit}>
            <label>
              Email address
              <input
                type="email"
                placeholder="you@example.com"
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                required
                autoComplete="email"
              />
            </label>
            <label>
              Password
              <div className="password-field">
                <input
                  type={show ? "text" : "password"}
                  placeholder="At least 6 characters"
                  value={password}
                  onChange={(event) => setPassword(event.target.value)}
                  required
                  minLength={6}
                  autoComplete={signup ? "new-password" : "current-password"}
                />
                <button
                  type="button"
                  className="icon-btn"
                  aria-label={show ? "Hide password" : "Show password"}
                  onClick={() => setShow(!show)}
                >
                  {show ? <EyeOff size={19} /> : <Eye size={19} />}
                </button>
              </div>
            </label>
            <button
              className="btn primary wide"
              disabled={busy || !firebaseReady}
            >
              {busy ? "Please wait..." : signup ? "Create account" : "Sign in"}
              <ArrowRight size={18} />
            </button>
          </form>
          <p className="auth-switch">
            {signup ? "Already have an account?" : "New to JobTrack?"}{" "}
            <Link to={signup ? "/login" : "/signup"}>
              {signup ? "Sign in" : "Create an account"}
            </Link>
          </p>
          <div className="auth-divider">
            <span />
            or explore first
            <span />
          </div>
          <button
            className="btn secondary wide"
            onClick={() => {
              startDemo();
              navigate("/dashboard", { replace: true });
            }}
            disabled={busy}
          >
            Try interactive demo <ArrowRight size={18} />
          </button>
          <p className="small muted centered">
            Demo changes stay on this browser. No Firebase account required.
          </p>
        </div>
      </section>
    </main>
  );
}
