import { useEffect, useRef, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { ArrowLeft, Save } from "lucide-react";
import { useData } from "../context/DataContext";
import { dateKey, safeLink, STATUSES } from "../utils/helpers";

const initialForm = () => ({
  company: "",
  role: "",
  status: "Applied",
  appliedDate: dateKey(),
  location: "",
  source: "",
  link: "",
  interviewDate: "",
  followUpDate: "",
  notes: "",
});

export default function JobForm() {
  const { id } = useParams();
  const { jobs, saveJob, saving } = useData();
  const navigate = useNavigate();
  const job = jobs.find((item) => item.id === id);
  const [form, setForm] = useState(() => ({ ...initialForm(), ...job }));
  const [error, setError] = useState("");
  const companyRef = useRef(null);

  useEffect(() => {
    companyRef.current?.focus();
  }, []);

  function change(event) {
    const { name, value } = event.target;
    setForm((previous) => ({ ...previous, [name]: value }));
  }

  async function submit(event) {
    event.preventDefault();
    setError("");
    if (!form.company.trim() || !form.role.trim()) {
      setError("Please enter a company and role.");
      return;
    }
    if (form.link && !safeLink(form.link.trim())) {
      setError("Job link must use http:// or https://.");
      return;
    }
    const fields = Object.fromEntries(
      Object.entries(form).map(([key, value]) => [
        key,
        typeof value === "string" ? value.trim() : value,
      ]),
    );
    if (await saveJob(fields, id)) navigate("/applications");
  }

  if (id && !job)
    return (
      <section className="panel empty-state">
        <h2>Application not found</h2>
        <Link to="/applications" className="btn secondary">
          Back to applications
        </Link>
      </section>
    );

  return (
    <div className="page narrow-page">
      <Link className="text-link" to="/applications">
        <ArrowLeft size={17} /> Back to applications
      </Link>
      <div className="page-heading">
        <div>
          <h1>{id ? "Edit application" : "New application"}</h1>
          <p className="muted">Keep all the important details together.</p>
        </div>
      </div>
      <section className="panel">
        {error && (
          <p className="error-banner" role="alert">
            {error}
          </p>
        )}
        <form onSubmit={submit}>
          <h2>Opportunity details</h2>
          <div className="form-grid">
            <label>
              Company name *
              <input
                ref={companyRef}
                required
                maxLength={120}
                name="company"
                placeholder="e.g. PixelWorks"
                value={form.company}
                onChange={change}
              />
            </label>
            <label>
              Job role *
              <input
                required
                maxLength={120}
                name="role"
                placeholder="e.g. React Developer"
                value={form.role}
                onChange={change}
              />
            </label>
            <label>
              Status
              <select name="status" value={form.status} onChange={change}>
                {STATUSES.map((status) => (
                  <option key={status}>{status}</option>
                ))}
              </select>
            </label>
            <label>
              Application date *
              <input
                type="date"
                name="appliedDate"
                value={form.appliedDate}
                onChange={change}
                required
              />
            </label>
            <label>
              Location
              <input
                name="location"
                maxLength={120}
                placeholder="Remote / Gurugram"
                value={form.location}
                onChange={change}
              />
            </label>
            <label>
              Source
              <input
                name="source"
                maxLength={100}
                placeholder="LinkedIn, referral..."
                value={form.source}
                onChange={change}
              />
            </label>
            <label className="full-width">
              Job listing URL
              <input
                type="url"
                name="link"
                maxLength={500}
                placeholder="https://..."
                value={form.link}
                onChange={change}
              />
            </label>
          </div>
          <hr />
          <h2>Schedule & notes</h2>
          <div className="form-grid">
            <label>
              Interview date and time
              <input
                type="datetime-local"
                name="interviewDate"
                value={form.interviewDate}
                onChange={change}
              />
            </label>
            <label>
              Follow-up date
              <input
                type="date"
                name="followUpDate"
                value={form.followUpDate}
                onChange={change}
              />
            </label>
            <label className="full-width">
              Notes
              <textarea
                name="notes"
                rows="5"
                maxLength={2000}
                placeholder="Recruiter details, interview topics or next steps..."
                value={form.notes}
                onChange={change}
              />
            </label>
          </div>
          <div className="form-actions">
            <Link className="btn secondary" to="/applications">
              Cancel
            </Link>
            <button className="btn primary" disabled={saving}>
              <Save size={17} />
              {saving ? "Saving..." : "Save application"}
            </button>
          </div>
        </form>
      </section>
    </div>
  );
}
