export const STATUSES = [
  "Applied",
  "Shortlisted",
  "Interviewing",
  "Offer",
  "Rejected",
];
export const STATUS_COLORS = {
  Applied: "#5278e8",
  Shortlisted: "#8b5cf6",
  Interviewing: "#c47a20",
  Offer: "#18976d",
  Rejected: "#d65b65",
};

export function dateKey(date = new Date()) {
  return [
    date.getFullYear(),
    String(date.getMonth() + 1).padStart(2, "0"),
    String(date.getDate()).padStart(2, "0"),
  ].join("-");
}

export function offsetDate(days) {
  const date = new Date();
  date.setDate(date.getDate() + days);
  return dateKey(date);
}

export function formatDate(value) {
  if (!value) return "—";
  const date = new Date(value.length === 10 ? value + "T00:00:00" : value);
  if (Number.isNaN(date.getTime())) return "—";
  return date.toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

export function formatDateTime(value) {
  if (!value) return "—";
  return (
    formatDate(value) +
    " · " +
    new Date(value).toLocaleTimeString("en-IN", {
      hour: "numeric",
      minute: "2-digit",
    })
  );
}

export function safeLink(value) {
  try {
    const url = new URL(value);
    return ["http:", "https:"].includes(url.protocol) ? url.href : "";
  } catch {
    return "";
  }
}

export function getStats(jobs) {
  return {
    total: jobs.length,
    shortlisted: jobs.filter((job) => job.status === "Shortlisted").length,
    interviews: jobs.filter((job) => job.status === "Interviewing").length,
    offers: jobs.filter((job) => job.status === "Offer").length,
    rejected: jobs.filter((job) => job.status === "Rejected").length,
  };
}

export function filterJobs(jobs, search, status) {
  const query = search.trim().toLowerCase();
  return jobs
    .filter(
      (job) =>
        (status === "All" || job.status === status) &&
        [job.company, job.role, job.location, job.source].some((value) =>
          (value || "").toLowerCase().includes(query),
        ),
    )
    .sort((a, b) => b.appliedDate.localeCompare(a.appliedDate));
}

export function getUpcoming(jobs, today = dateKey()) {
  return jobs
    .filter(
      (job) =>
        job.interviewDate &&
        job.interviewDate.slice(0, 10) >= today &&
        !["Rejected", "Offer"].includes(job.status),
    )
    .sort((a, b) => a.interviewDate.localeCompare(b.interviewDate));
}

export function getFollowUps(jobs, today = dateKey()) {
  return jobs
    .filter(
      (job) =>
        job.followUpDate &&
        job.followUpDate <= today &&
        !["Rejected", "Offer"].includes(job.status),
    )
    .sort((a, b) => a.followUpDate.localeCompare(b.followUpDate));
}

// Escape CSV fields and prevent spreadsheet formula injection.
function csvCell(value) {
  let text = String(value ?? "");
  if (/^\s*[=+@-]/.test(text)) text = "'" + text;
  return '"' + text.replaceAll('"', '""') + '"';
}

export function jobsToCSV(jobs) {
  const fields = [
    "company",
    "role",
    "status",
    "appliedDate",
    "interviewDate",
    "followUpDate",
    "location",
    "source",
    "link",
    "notes",
  ];
  return [
    fields.join(","),
    ...jobs.map((job) => fields.map((field) => csvCell(job[field])).join(",")),
  ].join("\r\n");
}

export function downloadCSV(jobs) {
  const url = URL.createObjectURL(
    new Blob(["\uFEFF", jobsToCSV(jobs)], { type: "text/csv;charset=utf-8" }),
  );
  const link = document.createElement("a");
  link.href = url;
  link.download = "jobtrack-applications.csv";
  link.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
