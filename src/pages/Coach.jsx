import { useState } from "react";
import { Sparkles, ArrowRight, Lightbulb, ClipboardList } from "lucide-react";
import { Link } from "react-router-dom";
import { useData } from "../context/DataContext";
import { getUpcoming, getFollowUps } from "../utils/helpers";

// Deterministic suggestions. No external AI service or API key is required.
function createPlan(role, goal, jobs) {
  const tips = [];
  const lower = role.toLowerCase();
  if (/react|frontend|front-end|web|ui/.test(lower)) {
    tips.push(
      "Revise props, state, Hooks, React Router and Context API. Explain when you used each one.",
    );
    tips.push(
      "Practice JavaScript arrays, promises, async/await, DOM events and CSS responsive layouts.",
    );
  } else if (/backend|full.stack|node/.test(lower)) {
    tips.push(
      "Practice REST APIs, HTTP methods, authentication, database design and error handling.",
    );
  } else {
    tips.push(
      "Review the job description and list three skills the employer expects. Prepare a real example for each.",
    );
  }
  if (goal === "HR interview") {
    tips.push(
      "Practice your one-minute introduction, why this role interests you, and a challenge you solved.",
    );
  } else if (goal === "Technical interview") {
    tips.push(
      "Code one small task without copying a tutorial. Explain your approach and test edge cases.",
    );
  } else {
    tips.push(
      "Review your resume, project README and deployed links. Tailor your resume to the role.",
    );
  }
  const interview = getUpcoming(jobs)[0];
  if (interview)
    tips.push(
      `Prepare specifically for your upcoming ${interview.role} interview at ${interview.company}.`,
    );
  if (getFollowUps(jobs).length)
    tips.push("Review your due recruiter follow-ups on the calendar.");
  tips.push(
    "Record a two-minute walkthrough of your project and practice answering follow-up questions.",
  );
  return tips;
}

export default function Coach() {
  const { jobs, profile } = useData();
  const [role, setRole] = useState(profile.targetRole || "React Developer");
  const [goal, setGoal] = useState("Technical interview");
  const [plan, setPlan] = useState([]);
  return (
    <div className="page narrow-page">
      <div className="page-heading">
        <div>
          <h1>Preparation coach</h1>
          <p className="muted">
            Make a practical plan tailored to your target role.
          </p>
        </div>
        <span className="stat-icon purple">
          <Sparkles size={24} />
        </span>
      </div>
      <section className="panel">
        <h2>Build a preparation plan</h2>
        <p className="muted small">
          This coach uses built-in rules and your application dates. It does not
          use an AI API or send your application data to another service.
        </p>
        <form
          onSubmit={(event) => {
            event.preventDefault();
            setPlan(createPlan(role.trim(), goal, jobs));
          }}
        >
          <div className="form-grid">
            <label>
              Target role
              <input
                required
                maxLength={120}
                value={role}
                onChange={(event) => setRole(event.target.value)}
                placeholder="React Developer"
              />
            </label>
            <label>
              What are you preparing for?
              <select
                value={goal}
                onChange={(event) => setGoal(event.target.value)}
              >
                <option>Technical interview</option>
                <option>HR interview</option>
                <option>Job application</option>
              </select>
            </label>
          </div>
          <button className="btn primary">
            <Sparkles size={18} /> Generate my plan
          </button>
        </form>
      </section>
      {plan.length > 0 && (
        <section className="panel">
          <div className="panel-heading">
            <h2>Your action plan</h2>
            <Lightbulb className="muted" size={21} />
          </div>
          <ol className="coach-list">
            {plan.map((tip, index) => (
              <li key={tip}>
                <span>{index + 1}</span>
                <p>{tip}</p>
              </li>
            ))}
          </ol>
          <Link className="btn secondary" to="/prepare">
            <ClipboardList size={17} /> Practice questions{" "}
            <ArrowRight size={17} />
          </Link>
        </section>
      )}
    </div>
  );
}
