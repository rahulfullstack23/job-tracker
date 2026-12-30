import { ListChecks } from "lucide-react";
import { checklistItems } from "../data/sampleData";
import { useData } from "../context/DataContext";

export default function Checklist() {
  const { checklist, toggleChecklist, saving } = useData();
  const done = checklistItems.filter(([id]) => checklist[id]).length;
  return (
    <div className="page narrow-page">
      <div className="page-heading">
        <div>
          <h1>Career checklist</h1>
          <p className="muted">
            Take the next step toward being interview-ready.
          </p>
        </div>
        <ListChecks size={32} className="muted" />
      </div>
      <section className="panel progress-panel">
        <div>
          <h2>Readiness progress</h2>
          <p className="muted">
            {done} of {checklistItems.length} tasks complete
          </p>
        </div>
        <strong>{Math.round((done / checklistItems.length) * 100)}%</strong>
        <div className="progress-track">
          <div style={{ width: (done / checklistItems.length) * 100 + "%" }} />
        </div>
      </section>
      <section className="panel checklist">
        {checklistItems.map(([id, label]) => (
          <label
            key={id}
            className={`checklist-item ${checklist[id] ? "completed" : ""}`}
          >
            <input
              type="checkbox"
              checked={Boolean(checklist[id])}
              disabled={saving}
              onChange={(event) => toggleChecklist(id, event.target.checked)}
            />
            <span>{label}</span>
          </label>
        ))}
      </section>
    </div>
  );
}
