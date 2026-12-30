import { useState } from "react";
import { Save, RotateCcw } from "lucide-react";
import { useData } from "../context/DataContext";
import { useAuth } from "../context/AuthContext";

export default function Profile() {
  const { user } = useAuth();
  const { profile, saving, saveProfile, resetDemo } = useData();
  const [form, setForm] = useState(profile);
  const [message, setMessage] = useState("");

  function change(event) {
    setMessage("");
    setForm({ ...form, [event.target.name]: event.target.value });
  }

  async function submit(event) {
    event.preventDefault();
    setMessage("");
    if (!form.name.trim()) {
      setMessage("Please enter your name.");
      return;
    }
    const cleaned = Object.fromEntries(
      Object.entries(form).map(([key, value]) => [key, value.trim()]),
    );
    if (await saveProfile(cleaned)) setMessage("Profile saved.");
  }

  return (
    <div className="page narrow-page">
      <div className="page-heading">
        <div>
          <h1>Your profile</h1>
          <p className="muted">Personalize your workspace.</p>
        </div>
      </div>
      <section className="panel">
        <div className="profile-header">
          <span className="avatar large">
            {(profile.name || user.email)[0].toUpperCase()}
          </span>
          <div>
            <h2>{profile.name}</h2>
            <p className="muted">{user.demo ? "Demo account" : user.email}</p>
          </div>
        </div>
        <hr />
        <form onSubmit={submit}>
          <div className="form-grid">
            <label>
              Full name
              <input
                name="name"
                value={form.name}
                onChange={change}
                required
                maxLength={80}
              />
            </label>
            <label>
              Target role
              <input
                name="targetRole"
                value={form.targetRole}
                onChange={change}
                maxLength={120}
              />
            </label>
            <label>
              Location
              <input
                name="location"
                value={form.location}
                onChange={change}
                maxLength={120}
              />
            </label>
            <label>
              Account email
              <input value={user.email} readOnly />
            </label>
          </div>
          <button className="btn primary" disabled={saving}>
            <Save size={17} /> {saving ? "Saving..." : "Save profile"}
          </button>
          {message && (
            <p className="feedback" role="status">
              {message}
            </p>
          )}
        </form>
      </section>
      {user.demo && (
        <section className="panel">
          <h2>Demo workspace</h2>
          <p className="muted">Reset the demo to its original sample data.</p>
          <button
            className="btn secondary"
            onClick={() => {
              if (window.confirm("Reset all local demo changes?")) {
                setForm(resetDemo());
                setMessage("Demo reset.");
              }
            }}
          >
            <RotateCcw size={17} /> Reset demo data
          </button>
        </section>
      )}
    </div>
  );
}
