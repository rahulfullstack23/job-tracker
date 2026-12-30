import { useState } from "react";
import { Link } from "react-router-dom";
import {
  ChevronLeft,
  ChevronRight,
  CalendarDays,
  Bell,
  ArrowUpRight,
} from "lucide-react";
import { useData } from "../context/DataContext";
import {
  dateKey,
  formatDate,
  formatDateTime,
  getFollowUps,
  getUpcoming,
} from "../utils/helpers";
import EmptyState from "../components/EmptyState";

export default function Calendar() {
  const { jobs } = useData();
  const [month, setMonth] = useState(
    () => new Date(new Date().getFullYear(), new Date().getMonth(), 1),
  );
  const [selected, setSelected] = useState(dateKey());
  const firstDay = (month.getDay() + 6) % 7; // Monday is the first column.
  const daysInMonth = new Date(
    month.getFullYear(),
    month.getMonth() + 1,
    0,
  ).getDate();
  const numberOfCells = Math.ceil((firstDay + daysInMonth) / 7) * 7;
  const activeJobs = jobs.filter(
    (job) => !["Rejected", "Offer"].includes(job.status),
  );
  const upcoming = getUpcoming(jobs);
  const due = getFollowUps(jobs);
  const events = activeJobs.flatMap((job) => [
    ...(job.interviewDate
      ? [
          {
            job,
            day: job.interviewDate.slice(0, 10),
            label: "Interview",
            time: formatDateTime(job.interviewDate),
          },
        ]
      : []),
    ...(job.followUpDate
      ? [
          {
            job,
            day: job.followUpDate,
            label: "Follow-up",
            time: formatDate(job.followUpDate),
          },
        ]
      : []),
  ]);
  const selectedEvents = events.filter((item) => item.day === selected);

  function moveMonth(amount) {
    const next = new Date(month.getFullYear(), month.getMonth() + amount, 1);
    setMonth(next);
    setSelected(dateKey(next));
  }

  return (
    <div className="page">
      <div className="page-heading">
        <div>
          <h1>Interview calendar</h1>
          <p className="muted">
            Never miss an interview or recruiter follow-up.
          </p>
        </div>
        <button
          className="btn secondary"
          onClick={() => {
            const now = new Date();
            setMonth(new Date(now.getFullYear(), now.getMonth(), 1));
            setSelected(dateKey(now));
          }}
        >
          Today
        </button>
      </div>
      <div className="calendar-layout">
        <section className="panel">
          <div className="panel-heading">
            <h2>
              {month.toLocaleDateString("en-IN", {
                month: "long",
                year: "numeric",
              })}
            </h2>
            <div className="row-actions">
              <button
                className="icon-btn"
                aria-label="Previous month"
                onClick={() => moveMonth(-1)}
              >
                <ChevronLeft />
              </button>
              <button
                className="icon-btn"
                aria-label="Next month"
                onClick={() => moveMonth(1)}
              >
                <ChevronRight />
              </button>
            </div>
          </div>
          <div className="calendar-grid">
            {["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"].map((day) => (
              <div className="calendar-weekday" key={day}>
                {day}
              </div>
            ))}
            {Array.from({ length: numberOfCells }, (_, index) => {
              const day = index - firstDay + 1;
              if (day < 1 || day > daysInMonth)
                return <div className="calendar-blank" key={index} />;
              const key = dateKey(
                new Date(month.getFullYear(), month.getMonth(), day),
              );
              const matching = events.filter((item) => item.day === key);
              return (
                <button
                  className={`calendar-day ${key === selected ? "selected" : ""} ${key === dateKey() ? "today" : ""}`}
                  aria-label={`${formatDate(key)}, ${matching.length} events`}
                  aria-pressed={key === selected}
                  onClick={() => setSelected(key)}
                  key={key}
                >
                  <span>{day}</span>
                  {matching.length > 0 && (
                    <small>
                      {matching.length}{" "}
                      <span className="event-word">
                        event{matching.length > 1 ? "s" : ""}
                      </span>
                    </small>
                  )}
                </button>
              );
            })}
          </div>
        </section>
        <section className="panel">
          <div className="panel-heading">
            <div>
              <h2>{formatDate(selected)}</h2>
              <p className="small muted">Scheduled events</p>
            </div>
          </div>
          {selectedEvents.length ? (
            <div className="agenda-list">
              {selectedEvents.map(({ job, label, time }) => (
                <Link
                  className="agenda-row"
                  key={job.id + label}
                  to={`/applications/${job.id}/edit`}
                >
                  <span
                    className={`agenda-icon ${label === "Interview" ? "purple" : "orange"}`}
                  >
                    {label === "Interview" ? (
                      <CalendarDays size={19} />
                    ) : (
                      <Bell size={19} />
                    )}
                  </span>
                  <div>
                    <strong>{job.company}</strong>
                    <p>
                      {label} · {time}
                    </p>
                  </div>
                  <ArrowUpRight size={16} />
                </Link>
              ))}
            </div>
          ) : (
            <EmptyState
              title="No events"
              description="Choose another day or set dates on an application."
            />
          )}
        </section>
      </div>
      <div className="dashboard-grid">
        <section className="panel">
          <div className="panel-heading">
            <h2>Upcoming interviews</h2>
            <span className="count-pill">{upcoming.length}</span>
          </div>
          {upcoming.length ? (
            <div className="agenda-list">
              {upcoming.map((job) => (
                <Link
                  className="agenda-row"
                  to={`/applications/${job.id}/edit`}
                  key={job.id}
                >
                  <span className="agenda-icon purple">
                    <CalendarDays size={18} />
                  </span>
                  <div>
                    <strong>{job.company}</strong>
                    <p>{formatDateTime(job.interviewDate)}</p>
                  </div>
                  <ArrowUpRight size={15} />
                </Link>
              ))}
            </div>
          ) : (
            <EmptyState title="No upcoming interviews" />
          )}
        </section>
        <section className="panel">
          <div className="panel-heading">
            <h2>Follow-ups due</h2>
            <span className="count-pill">{due.length}</span>
          </div>
          {due.length ? (
            <div className="agenda-list">
              {due.map((job) => (
                <Link
                  className="agenda-row"
                  to={`/applications/${job.id}/edit`}
                  key={job.id}
                >
                  <span className="agenda-icon orange">
                    <Bell size={18} />
                  </span>
                  <div>
                    <strong>{job.company}</strong>
                    <p>Due {formatDate(job.followUpDate)}</p>
                  </div>
                  <ArrowUpRight size={15} />
                </Link>
              ))}
            </div>
          ) : (
            <EmptyState title="No overdue follow-ups" />
          )}
        </section>
      </div>
    </div>
  );
}
