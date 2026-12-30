import { useRef, useState } from "react";
import { Link } from "react-router-dom";
import {
  Search,
  Download,
  Plus,
  Pencil,
  Trash2,
  ExternalLink,
} from "lucide-react";
import { useData } from "../context/DataContext";
import {
  filterJobs,
  formatDate,
  safeLink,
  STATUSES,
  downloadCSV,
} from "../utils/helpers";
import Status from "../components/Status";
import EmptyState from "../components/EmptyState";

export default function Applications() {
  const { jobs, saving, deleteJob } = useData();
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("All");
  const searchRef = useRef(null);
  const filtered = filterJobs(jobs, search, status);

  function clearFilters() {
    setSearch("");
    setStatus("All");
    searchRef.current?.focus();
  }

  async function remove(job) {
    if (
      window.confirm(
        `Delete application for ${job.company}? This cannot be undone.`,
      )
    )
      await deleteJob(job.id);
  }

  return (
    <div className="page">
      <div className="page-heading">
        <div>
          <h1>Applications</h1>
          <p className="muted">Manage every opportunity in one place.</p>
        </div>
        <button
          className="btn secondary"
          onClick={() => downloadCSV(filtered)}
          disabled={!filtered.length}
        >
          <Download size={17} /> Export CSV
        </button>
      </div>
      <section className="panel">
        <div className="filters">
          <div className="search-field">
            <Search size={19} />
            <input
              ref={searchRef}
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Search company, role, location..."
              aria-label="Search applications"
            />
          </div>
          <select
            aria-label="Filter by status"
            value={status}
            onChange={(event) => setStatus(event.target.value)}
          >
            <option value="All">All statuses</option>
            {STATUSES.map((item) => (
              <option key={item}>{item}</option>
            ))}
          </select>
          <button className="btn quiet" onClick={clearFilters}>
            Clear
          </button>
        </div>
        <div className="results-caption">
          {filtered.length} of {jobs.length} applications
        </div>
        {!filtered.length ? (
          <EmptyState
            title={
              jobs.length ? "No matching applications" : "No applications yet"
            }
            description={
              jobs.length
                ? "Try another search or status."
                : "Add a job and start organizing your search."
            }
            action={
              jobs.length ? (
                <button className="btn secondary" onClick={clearFilters}>
                  Clear filters
                </button>
              ) : (
                <Link className="btn primary" to="/applications/new">
                  <Plus size={17} /> Add application
                </Link>
              )
            }
          />
        ) : (
          <div className="table-scroll">
            <table>
              <thead>
                <tr>
                  <th>Company / role</th>
                  <th>Status</th>
                  <th>Applied on</th>
                  <th>Location</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((job) => (
                  <tr key={job.id}>
                    <td>
                      <div className="company-cell">
                        <span className="company-logo">
                          {job.company[0].toUpperCase()}
                        </span>
                        <div>
                          <strong>{job.company}</strong>
                          <small>{job.role}</small>
                        </div>
                      </div>
                    </td>
                    <td>
                      <Status status={job.status} />
                    </td>
                    <td>{formatDate(job.appliedDate)}</td>
                    <td>{job.location || "—"}</td>
                    <td>
                      <div className="row-actions">
                        {safeLink(job.link) && (
                          <a
                            className="icon-btn"
                            href={safeLink(job.link)}
                            target="_blank"
                            rel="noreferrer"
                            aria-label={`Open job listing for ${job.company}`}
                          >
                            <ExternalLink size={17} />
                          </a>
                        )}
                        <Link
                          to={`/applications/${job.id}/edit`}
                          className="icon-btn"
                          aria-label={`Edit ${job.company}`}
                        >
                          <Pencil size={17} />
                        </Link>
                        <button
                          className="icon-btn danger-text"
                          disabled={saving}
                          aria-label={`Delete ${job.company}`}
                          onClick={() => remove(job)}
                        >
                          <Trash2 size={17} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}
