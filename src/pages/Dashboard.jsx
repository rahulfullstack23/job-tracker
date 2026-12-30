import { Link } from "react-router-dom";
import {
  BriefcaseBusiness,
  UsersRound,
  CalendarDays,
  Trophy,
  ArrowUpRight,
  ArrowRight,
  Bell,
  Plus,
} from "lucide-react";
import { useData } from "../context/DataContext";
import {
  formatDate,
  formatDateTime,
  getStats,
  getUpcoming,
  getFollowUps,
  STATUSES,
  STATUS_COLORS,
} from "../utils/helpers";
import Status from "../components/Status";
import EmptyState from "../components/EmptyState";

export default function Dashboard() {
  const { jobs, profile } = useData();
  const stats = getStats(jobs);
  const upcoming = getUpcoming(jobs);
  const due = getFollowUps(jobs);
  const recent = [...jobs]
    .sort((a, b) => b.appliedDate.localeCompare(a.appliedDate))
    .slice(0, 5);
  const cards = [
    ["Total applications", stats.total, BriefcaseBusiness, "blue"],
    ["Shortlisted", stats.shortlisted, UsersRound, "purple"],
    ["Interviewing", stats.interviews, CalendarDays, "orange"],
    ["Offers received", stats.offers, Trophy, "green"],
  ];

  return (
    <div className="page">
      <section className="page-heading">
        <div>
          <p className="eyebrow">
            {new Date().toLocaleDateString("en-IN", {
              weekday: "long",
              day: "numeric",
              month: "long",
            })}
          </p>
          <h1>Good to see you, {profile.name || "there"}.</h1>
          <p className="muted">Here's how your job search is progressing.</p>
        </div>
        <Link className="btn secondary" to="/board">
          View pipeline <ArrowUpRight size={16} />
        </Link>
      </section>
      <div className="stat-grid">
        {cards.map(([label, value, Icon, color]) => (
          <article className="panel stat-card" key={label}>
            <div className={`stat-icon ${color}`}>
              <Icon size={21} />
            </div>
            <p>{label}</p>
            <strong>{value}</strong>
          </article>
        ))}
      </div>
      <div className="dashboard-grid">
        <section className="panel">
          <div className="panel-heading">
            <div>
              <h2>Application pipeline</h2>
              <p className="muted small">Current status of all applications</p>
            </div>
            <Link to="/board" className="text-link">
              View board <ArrowRight size={15} />
            </Link>
          </div>
          <div className="pipeline-chart">
            {STATUSES.map((status) => {
              const count = jobs.filter((job) => job.status === status).length;
              const percent = jobs.length
                ? Math.round((count / jobs.length) * 100)
                : 0;
              return (
                <div className="chart-row" key={status}>
                  <span>{status}</span>
                  <div
                    className="bar-track"
                    role="meter"
                    aria-label={status}
                    aria-valuenow={count}
                    aria-valuemin={0}
                    aria-valuemax={Math.max(jobs.length, 1)}
                  >
                    <div
                      style={{
                        width: percent + "%",
                        background: STATUS_COLORS[status],
                      }}
                    />
                  </div>
                  <strong>{count}</strong>
                </div>
              );
            })}
          </div>
          <div className="chart-footer">
            <span>
              <strong>{stats.total}</strong> tracked applications
            </span>
            <span>
              <strong>
                {stats.total
                  ? Math.round((stats.offers / stats.total) * 100)
                  : 0}
                %
              </strong>{" "}
              offer rate
            </span>
          </div>
        </section>
        <section className="panel">
          <div className="panel-heading">
            <div>
              <h2>Coming up next</h2>
              <p className="muted small">Upcoming interviews and follow-ups</p>
            </div>
            <CalendarDays size={21} className="muted" />
          </div>
          {upcoming.length === 0 && due.length === 0 ? (
            <EmptyState
              title="You're all caught up"
              description="Upcoming appointments will appear here."
            />
          ) : (
            <div className="agenda-list">
              {upcoming.slice(0, 3).map((job) => (
                <Link
                  to={`/applications/${job.id}/edit`}
                  className="agenda-row"
                  key={job.id}
                >
                  <span className="agenda-icon purple">
                    <CalendarDays size={19} />
                  </span>
                  <div>
                    <strong>{job.company}</strong>
                    <p>{formatDateTime(job.interviewDate)}</p>
                  </div>
                  <ArrowUpRight size={16} />
                </Link>
              ))}
              {due.slice(0, 2).map((job) => (
                <Link
                  to={`/applications/${job.id}/edit`}
                  className="agenda-row"
                  key={"due" + job.id}
                >
                  <span className="agenda-icon orange">
                    <Bell size={19} />
                  </span>
                  <div>
                    <strong>Follow up · {job.company}</strong>
                    <p>Due {formatDate(job.followUpDate)}</p>
                  </div>
                  <ArrowUpRight size={16} />
                </Link>
              ))}
            </div>
          )}
          <Link to="/calendar" className="btn secondary wide">
            Open interview schedule <ArrowRight size={16} />
          </Link>
        </section>
      </div>
      <section className="panel">
        <div className="panel-heading">
          <div>
            <h2>Recent applications</h2>
            <p className="muted small">
              Your most recently applied opportunities
            </p>
          </div>
          <Link className="text-link" to="/applications">
            All applications <ArrowRight size={15} />
          </Link>
        </div>
        {recent.length ? (
          <div className="table-scroll">
            <table>
              <thead>
                <tr>
                  <th>Company / role</th>
                  <th>Status</th>
                  <th>Applied on</th>
                  <th>
                    <span className="sr-only">Edit</span>
                  </th>
                </tr>
              </thead>
              <tbody>
                {recent.map((job) => (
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
                    <td>
                      <Link
                        className="icon-btn"
                        aria-label={`Edit ${job.company} application`}
                        to={`/applications/${job.id}/edit`}
                      >
                        <ArrowUpRight size={18} />
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <EmptyState
            title="Start tracking your first job"
            description="Add an opportunity to see your progress here."
            action={
              <Link to="/applications/new" className="btn primary">
                <Plus size={17} /> Add application
              </Link>
            }
          />
        )}
      </section>
    </div>
  );
}
