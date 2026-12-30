import test from "node:test";
import assert from "node:assert/strict";
import {
  dateKey,
  getStats,
  filterJobs,
  getUpcoming,
  getFollowUps,
  safeLink,
  jobsToCSV,
} from "../src/utils/helpers.js";
import { createDemoData } from "../src/data/sampleData.js";

const jobs = [
  {
    company: "Alpha",
    role: "React Developer",
    status: "Applied",
    appliedDate: "2026-12-01",
    followUpDate: "2026-12-25",
  },
  {
    company: "Beta",
    role: "Frontend Engineer",
    status: "Interviewing",
    appliedDate: "2026-12-02",
    interviewDate: "2026-12-29T11:30",
  },
  {
    company: "Gamma",
    role: "UI Intern",
    status: "Offer",
    appliedDate: "2026-12-03",
    interviewDate: "2026-12-29T15:00",
    followUpDate: "2026-12-24",
  },
  {
    company: "Delta",
    role: "React Intern",
    status: "Rejected",
    appliedDate: "2026-12-04",
  },
];

test("dates use local calendar date and YYYY-MM-DD format", () => {
  assert.equal(dateKey(new Date(2026, 11, 27, 23, 55)), "2026-12-27");
});

test("stats count current job stages", () => {
  assert.deepEqual(getStats(jobs), {
    total: 4,
    shortlisted: 0,
    interviews: 1,
    offers: 1,
    rejected: 1,
  });
});

test("filters match role or company and apply status", () => {
  assert.deepEqual(
    filterJobs(jobs, "react", "All").map((job) => job.company),
    ["Delta", "Alpha"],
  );
  assert.deepEqual(
    filterJobs(jobs, "REACT", "Applied").map((job) => job.company),
    ["Alpha"],
  );
  assert.equal(filterJobs(jobs, "unknown", "All").length, 0);
});

test("upcoming and overdue lists skip closed applications", () => {
  assert.deepEqual(
    getUpcoming(jobs, "2026-12-27").map((job) => job.company),
    ["Beta"],
  );
  assert.deepEqual(
    getFollowUps(jobs, "2026-12-27").map((job) => job.company),
    ["Alpha"],
  );
});

test("only http and https links are accepted", () => {
  assert.equal(safeLink("https://example.com/job"), "https://example.com/job");
  assert.equal(safeLink("javascript:alert(1)"), "");
  assert.equal(safeLink("not a URL"), "");
});

test("CSV escapes quotes and neutralizes formula text", () => {
  const csv = jobsToCSV([{ company: "=1+1", role: 'React, "Junior"' }]);
  assert(csv.includes('"\'=1+1"'));
  assert(csv.includes('"React, ""Junior"""'));
});

test("demo data provides seven fictional applications and dates", () => {
  const demo = createDemoData();
  assert.equal(Object.keys(demo.jobs).length, 7);
  assert.equal(demo.profile.name, "Rahul");
  assert.equal(getUpcoming(Object.values(demo.jobs)).length, 2);
});
