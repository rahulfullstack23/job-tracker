import { offsetDate } from "../utils/helpers.js";

function job(company, role, status, day, location, source, extra = {}) {
  return {
    company,
    role,
    status,
    appliedDate: offsetDate(day),
    location,
    source,
    interviewDate: "",
    followUpDate: "",
    link: "",
    notes: "",
    ...extra,
  };
}

// Fictional example applications. Dates adapt to the day the demo is opened.
export function createDemoData() {
  return {
    profile: {
      name: "Rahul",
      targetRole: "React Developer",
      location: "India",
    },
    jobs: {
      sample1: job(
        "PixelWorks",
        "React Developer",
        "Interviewing",
        -5,
        "Remote",
        "LinkedIn",
        {
          interviewDate: offsetDate(2) + "T11:00",
          notes: "Revise React hooks and explain my e-commerce project.",
        },
      ),
      sample2: job(
        "Northstar Labs",
        "Frontend Developer",
        "Shortlisted",
        -3,
        "Gurugram",
        "Company website",
        {
          followUpDate: offsetDate(0),
        },
      ),
      sample3: job(
        "Orbit Digital",
        "Junior Web Developer",
        "Applied",
        -1,
        "Delhi NCR",
        "Naukri",
      ),
      sample4: job(
        "Cloudberry Studio",
        "UI Developer",
        "Offer",
        -12,
        "Remote",
        "Referral",
      ),
      sample5: job(
        "Brightlane Tech",
        "React Intern",
        "Applied",
        -6,
        "Noida",
        "LinkedIn",
      ),
      sample6: job(
        "Bluepeak Systems",
        "Frontend Intern",
        "Rejected",
        -14,
        "Bengaluru",
        "Indeed",
      ),
      sample7: job(
        "Launchpad Software",
        "Junior React Developer",
        "Interviewing",
        -8,
        "Remote",
        "Referral",
        {
          interviewDate: offsetDate(5) + "T15:30",
        },
      ),
    },
    checklist: { resume: true, github: true },
    prepared: {},
  };
}

export const checklistItems = [
  ["resume", "Update my one-page resume"],
  ["github", "Add project README files to GitHub"],
  ["portfolio", "Publish my portfolio and live project links"],
  ["intro", "Practice my 60-second introduction"],
  ["projects", "Prepare explanations of two projects"],
  ["mock", "Complete a mock interview"],
  ["followup", "Send pending recruiter follow-ups"],
];
