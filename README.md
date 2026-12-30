# JobTrack — React.js Capstone Project

A personal job search organizer for freshers and job seekers. Track applications, organize interviews, remember recruiter follow-ups and practice interview questions in a single workspace.

This is an independently structured project starter designed to be understood and extended by a React fresher. Review the source code, customize the product and test it yourself before submitting it to your mentor.

## Problem and solution

When job seekers apply on several platforms, keeping track of statuses, interview dates and recruiter follow-ups becomes difficult. JobTrack combines these workflows into a personal dashboard.

## Features

- Email/password signup, login and logout using Firebase Authentication REST API.
- Protected routes and account-specific data using Firebase Realtime Database REST API.
- Local interactive demo with fictional applications (works without a Firebase project).
- Dashboard with status counts, pipeline chart, recent applications and upcoming events.
- Application CRUD: company, role, status, applied date, location, source, link, notes, interview and follow-up dates.
- Search, filter and CSV export.
- Kanban board with native drag-and-drop and a status menu for mobile and keyboard users.
- Monthly interview calendar and follow-up reminders inside the app.
- 20 frontend and HR interview questions, with saved reviewed status.
- Career readiness checklist and progress bar.
- Rule-based preparation coach that generates personalized suggestions (not a generative AI integration).
- Editable profile, dark/light mode, responsive layout, loading and error states.

## Technologies

React 18, Vite, JavaScript, CSS, React Router DOM, Context API, React Hooks, Lucide React, Firebase REST APIs, Git and Vercel/Netlify.

The project deliberately uses plain CSS and simple components rather than a large UI framework or complicated chart library. There is no Firebase SDK.

## 1. Run the project locally

Install a supported Node.js version (Node 22 or 24 LTS is recommended) and npm.

Extract the ZIP and open the **jobtrack** folder in VS Code. Open the terminal in that folder:

```bash
npm install
npm run dev
```

Open the URL shown in the terminal (normally http://localhost:5173).

Choose **Try interactive demo** to test the app immediately. It needs no API keys. Demo records are saved in localStorage on the current browser; a reset option is in Profile. Avoid entering real personal details in the demo on a shared computer.

## 2. Configure Firebase for real user accounts

**This configured ZIP already contains a private local .env with your Firebase Web API Key and database URL.** Do not commit the .env file; the included .gitignore excludes it. Complete the Authentication and Database Rules steps below in your own Firebase Console. If deploying, enter the same two values in the host environment settings. You do not need to create or overwrite .env for this copy unless changing Firebase projects.

Create a new project for this capstone at https://console.firebase.google.com/ rather than reusing an unrelated production database.

1. In Firebase Console, select your project.
2. Open Authentication → Sign-in method and enable **Email/Password**. If needed, click Get started first.
3. Open Realtime Database → Create Database. Choose a location and create the database in locked mode.
4. Open Project settings (gear icon) → General. Obtain the **Web API Key** from the project settings or registered web app configuration. If no web app exists, register a Web app via the web icon.
5. In Realtime Database → Data, copy the root database URL, such as `https://YOUR_PROJECT_ID-default-rtdb.firebaseio.com` (your actual region may use another hostname).
6. Copy `.env.example` to a new file named **.env** at the project root.

```env
VITE_FIREBASE_API_KEY=your_actual_web_api_key
VITE_FIREBASE_DATABASE_URL=https://your_actual_database_url
```

Use the exact values from your Firebase Console. Do not put quotes or a trailing `.json` after the database URL. Do not share Firebase service account credentials, private keys, or other server secrets. Vite variables beginning with VITE_ are visible in the built frontend; the Web API key identifies the Firebase project, and permissions are enforced by Firebase Authentication and database rules.

7. Open the project's included **database.rules.json** file. Copy its contents into Firebase Realtime Database → Rules, then click Publish. This rule set restricts each signed-in user to their own `users/{uid}` data and validates supported fields. Do not use public read/write rules.
8. Stop and restart the Vite development server after changing the environment file:

```bash
npm run dev
```

9. Go to Create an account, register a test email and password (at least six characters), and add an application. Firebase automatically creates the user record path on the first write; you do not have to create nodes manually.

If the form says Firebase isn't configured, confirm .env is in the same directory as package.json and restart Vite. If database access is denied, verify rules, the database URL and sign-in status. Use a test account and confirm a second account cannot read the first account's data. Do not change the rules to public access to resolve an error.

### Database structure

```text
users
  {firebase-auth-uid}
    profile
      name: "Rahul"
      targetRole: "React Developer"
      location: "India"
    jobs
      {generated-job-id}
        company: "Example Company"
        role: "Frontend Developer"
        status: "Applied"
        appliedDate: "2026-12-27"
        location: "Remote"
        source: "LinkedIn"
        link: ""
        interviewDate: ""
        followUpDate: ""
        notes: ""
    checklist
      resume: true
    prepared
      r1: true
```

The REST API appends `.json` to database paths and passes a Firebase ID token with the request. Auth credentials are not stored as plaintext. A browser session retains the Firebase session tokens in sessionStorage, and they are refreshed when needed. Sign out on shared devices. In a production-grade app, consider stricter session strategies, email verification, password reset flows, stronger validation, abuse prevention and server-side monitoring.

Official references:
- https://firebase.google.com/docs/reference/rest/auth
- https://firebase.google.com/docs/database/rest/auth
- https://firebase.google.com/docs/database/security

## 3. Project structure

```text
jobtrack/
  public/
    _redirects
  src/
    components/         # shared layout, status badge, empty state
    context/            # authentication, user data and theme
    data/               # fictional demo jobs, questions and checklist
    pages/              # one component for each route
    services/           # REST API functions (fetch)
    utils/              # filtering, dates, stats and CSV functions
    App.jsx             # routing and protected route
    main.jsx            # React entry point
    styles.css          # responsive styles and color themes
  tests/
    helpers.test.js
  .env.example
  .gitignore
  database.rules.json
  package.json
  package-lock.json
  vercel.json
  vite.config.js
```

## 4. Understand the project as a fresher

- **useState:** stores forms, search values, filter selection, modal/menu state and application data.
- **useEffect:** loads private Firebase data, persists local demo changes and applies the dark/light theme.
- **useRef:** focuses inputs and keeps the current authentication session available to the token refresh callback.
- **Context API:** AuthContext shares session information; DataContext shares applications and write methods; ThemeContext shares the selected theme.
- **React Router:** provides pages, dynamic edit routes using route parameters, and protected routes.
- **REST API:** POST creates/signs in an account, GET reads data, PUT saves a record, DELETE removes it. Firebase uses the user ID in the path and the ID token for authorization.
- **Derived state:** the dashboard calculates counts from applications; it does not store duplicate counts in Firebase.
- **Drag and drop:** native HTML drag events transfer the application ID; the drop handler updates status. The select control provides an alternative on touch/keyboard.
- **Security:** user-level database rules enforce permissions independently of the frontend's route guard.
- **Demo vs real data:** demo state remains in the browser; Firebase mode stores only the current account's data in the cloud.

Follow the flow: signup → login → dashboard → add application → save to database → Context update → UI rerender → edit status → analytics recalculate.

## 5. Test and build

```bash
npm test
npm run build
npm run preview
```

The unit tests cover dates, dashboard counts, search/status filters, upcoming interviews and follow-ups, safe links, CSV escaping and demo data.

Manual checks for the connected Firebase project:
- Register, sign in, create, edit and delete an application.
- Reload after changes, sign out then back in, and confirm records persist.
- Create a second account and confirm data isolation.
- Try an invalid password and observe the error UI.
- Change statuses on the board; check dashboard totals.
- Set interview and follow-up dates; inspect the calendar.
- Check progress persistence in the interview questions and checklist.
- Resize to mobile width and try the status menu.
- Verify your production domain and route refresh after deployment.

## 6. Push to GitHub

Create an empty repository on GitHub (e.g. jobtrack-capstone). Make sure you are in the project folder and that .env and node_modules are ignored.

```bash
git init
git add .
git commit -m "Build JobTrack React capstone"
git branch -M main
git remote add origin https://github.com/YOUR_USERNAME/YOUR_REPOSITORY.git
git push -u origin main
```

For originality, make your own meaningful improvements and real commits as you work. Update screenshots, project description and links in the README after deployment. Do not claim features you did not implement or test.

## 7. Deploy to Vercel

1. Push your project to GitHub and sign in to https://vercel.com/.
2. Choose Add New → Project and import the repository.
3. Select Vite as the framework preset. Build command: `npm run build`. Output directory: `dist`.
4. Add VITE_FIREBASE_API_KEY and VITE_FIREBASE_DATABASE_URL as environment variables for real authentication.
5. Deploy. The included vercel.json provides SPA route handling.
6. Open the deployment URL and confirm sign-in, CRUD, and route refresh work.

For Netlify, use build command `npm run build`, publish directory `dist`, and the same environment variables. The included public/_redirects file supports SPA navigation.

Demo-only deployment works without these values, but real signup/login will be unavailable.

## 8. Demo video script (3–5 minutes)

1. **Problem (20 seconds):** "Freshers apply to multiple jobs and struggle to manage applications, interviews and follow-ups."
2. **Access (30 seconds):** show signup/login and the demo option.
3. **Dashboard (30 seconds):** explain counts, pipeline visualization and upcoming events.
4. **CRUD (60 seconds):** add an application, search it, edit dates, change status and show the dashboard update.
5. **Board and calendar (45 seconds):** move a card, show scheduled interviews, show follow-up dates.
6. **Preparation (45 seconds):** review a question, check a task, generate a rule-based plan.
7. **Technical summary (30 seconds):** explain React Router, Context API, Firebase REST and private user rules.
8. **Finish (15 seconds):** show responsive layout, live link and repository.

Record your own functionality walkthrough after configuring and testing Firebase.

## 9. Resume description

**JobTrack | React.js, JavaScript, Context API, CSS, Firebase REST API**
- Built a responsive personal job-search tracker with authentication, CRUD, status filtering and a drag-and-drop application pipeline.
- Implemented interview scheduling, dashboard analytics and a career preparation checklist with per-user data persistence.
- Designed a local demo and rule-based preparation coach to help users organize their job search.

## 10. Submission links

- Live deployment: [Add your Vercel/Netlify link]
- GitHub repository: [Add your repository link]
- Demo video: [Add your recording link]

These links must be created by you or connected to your own accounts; no live deployment, public repository or video is included in the source ZIP.

## Known scope

The coach is rule-based, not generative AI. Reminders are shown in the app; email, push notifications, job-site scraping and AI API integration are not implemented. Firebase cloud flows require a real Firebase configuration and should be tested against your project before submitting.
