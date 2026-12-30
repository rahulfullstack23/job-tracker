import { useState } from "react";
import { Link } from "react-router-dom";
import { GripVertical, ArrowUpRight, Plus } from "lucide-react";
import { useData } from "../context/DataContext";
import { STATUSES, STATUS_COLORS, formatDate } from "../utils/helpers";

export default function Board() {
  const { jobs, updateStatus, saving } = useData();
  const [dragOver, setDragOver] = useState("");

  function drop(event, status) {
    event.preventDefault();
    setDragOver("");
    const job = jobs.find(
      (item) => item.id === event.dataTransfer.getData("text/plain"),
    );
    if (job && job.status !== status && !saving) updateStatus(job, status);
  }

  return (
    <div className="page">
      <div className="page-heading">
        <div>
          <h1>Pipeline board</h1>
          <p className="muted">
            Move applications through each stage. Drag a card or use its status
            menu.
          </p>
        </div>
        <Link className="btn primary" to="/applications/new">
          <Plus size={17} /> Add job
        </Link>
      </div>
      <div className="board-scroll">
        <div className="board">
          {STATUSES.map((status) => {
            const items = jobs.filter((job) => job.status === status);
            return (
              <section
                className={`board-column ${dragOver === status ? "drag-target" : ""}`}
                key={status}
                onDragOver={(event) => {
                  event.preventDefault();
                  setDragOver(status);
                }}
                onDragLeave={(event) => {
                  if (!event.currentTarget.contains(event.relatedTarget))
                    setDragOver("");
                }}
                onDrop={(event) => drop(event, status)}
              >
                <header>
                  <span
                    className="column-dot"
                    style={{ background: STATUS_COLORS[status] }}
                  />
                  <h2>{status}</h2>
                  <span className="nav-count">{items.length}</span>
                </header>
                {items.map((job) => (
                  <article
                    className="board-card"
                    key={job.id}
                    draggable={!saving}
                    onDragStart={(event) => {
                      event.dataTransfer.setData("text/plain", job.id);
                      event.dataTransfer.effectAllowed = "move";
                    }}
                    onDragEnd={() => setDragOver("")}
                  >
                    <div className="board-card-top">
                      <GripVertical size={18} className="muted" />
                      <Link
                        to={`/applications/${job.id}/edit`}
                        className="icon-btn"
                        aria-label={`Edit ${job.company}`}
                      >
                        <ArrowUpRight size={17} />
                      </Link>
                    </div>
                    <strong>{job.company}</strong>
                    <p>{job.role}</p>
                    <small>{formatDate(job.appliedDate)}</small>
                    <select
                      aria-label={`Change status for ${job.company}`}
                      value={job.status}
                      disabled={saving}
                      onChange={(event) =>
                        updateStatus(job, event.target.value)
                      }
                    >
                      {STATUSES.map((item) => (
                        <option key={item}>{item}</option>
                      ))}
                    </select>
                  </article>
                ))}
                {!items.length && (
                  <div className="board-empty">Drop applications here</div>
                )}
              </section>
            );
          })}
        </div>
      </div>
    </div>
  );
}
