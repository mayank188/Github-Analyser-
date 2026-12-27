# 🎯 GitHub Recruiter AI — Complete Interview Guide

This document covers EVERYTHING about the project — tech stack, architecture, backend, frontend, data flow, scoring logic, and how to explain it in an interview.

---

## 1. PROJECT OVERVIEW (30-Second Elevator Pitch)

**"GitHub Recruiter AI"** is a **full-stack web application** that helps **recruiters automatically analyze, rank, and shortlist software developer candidates** using their GitHub profiles.

Instead of manually checking hundreds of GitHub profiles, a recruiter can:
1. Type a GitHub username → the app fetches their profile + repos from the GitHub API
2. The app computes a **Portfolio Score (0-100)** based on 6 weighted metrics
3. AI (OpenAI GPT) generates **insights, interview questions, and skill-gap analysis**
4. Recruiters can **bulk-upload** dozens of usernames, **rank them** in a table, **shortlist**, **move them through a hiring pipeline**, **add notes**, and **compare candidates side-by-side**
5. Recruiters can create **public submission links** so candidates can submit their GitHub username directly

**Target users:** Recruiters and Hiring Managers (primary), Candidates (secondary, self-analysis).

---

## 2. TECH STACK — "What did you use?"

### Frontend
| Technology | Version | Purpose |
|---|---|---|
| **React** | 19.2.5 | UI library (component-based SPA) |
| **Vite** | 8.0.10 | Build tool / dev server (faster than CRA) |
| **React Router** | 7.15.0 | Client-side routing (pages) |
| **Tailwind CSS** | 3.4.19 | Utility-first CSS framework for styling |
| **Zustand** | 5.0.13 | Lightweight state management (recruiter data) |
| **Context API** | (React built-in) | Auth state + Theme state |
| **Recharts** | 3.8.1 | Charts (Pie, Radar, Bar) |
| **Framer Motion** | 12.5.0 | Animations (page transitions, fade-ins) |

### "Backend" (Backend-as-a-Service — no custom server)
| Service | Purpose |
|---|---|
| **Firebase Auth** | Authentication — Email/Password + Google OAuth |
| **Firestore** | NoSQL cloud database — stores submission forms & submissions |
| **GitHub REST API** | Fetches user profiles, repos, languages (via `https://api.github.com`) |
| **OpenAI API** | AI analysis — `gpt-3.5-turbo` chat completions |

> **Important interview point:** There is **NO custom Node/Express/Python backend**. Instead, the app uses **Firebase (BaaS)** for auth + database and calls **external REST APIs** (GitHub, OpenAI) directly from the browser. Axios is a dependency but the code mostly uses the native `fetch()` API.

---

## 3. PROJECT STRUCTURE (Folder-by-Folder)

```
src/
├── main.jsx               → React entry point (mounts <App/>)
├── App.jsx                → Routes + Providers (Theme, Auth, BrowserRouter)
├── index.css              → Global styles + Tailwind + custom classes (glass, gradient-text)
├── firebase.js            → Firebase config + initialization (auth, googleProvider)
│
├── pages/                 → Screen-level components
│   ├── Landing.jsx                    → Marketing/home page
│   ├── AuthPage.jsx                   → Login/Register/Reset (fullscreen premium UI)
│   ├── CandidateDashboard.jsx         → Analyze any GitHub profile
│   ├── RecruiterDashboard.jsx         → Search, bulk upload, rank candidates
│   ├── Compare.jsx                    → Side-by-side AI comparison (2-4 candidates)
│   ├── GitHubSubmissionCreate.jsx     → Recruiter creates public submission link
│   └── GitHubSubmissionPublic.jsx     → Public page: candidate submits username
│
├── components/
│   ├── auth/ProtectedRoute.jsx        → Redirects unauthenticated users to /login
│   ├── common/Navbar.jsx              → Top navigation + theme toggle + user menu
│   ├── candidate/PortfolioScore.jsx   → Score circle + 6 metric bars
│   ├── recruiter/
│   │   ├── AIReport.jsx               → Tabs: Summary / Interview Q / Skill Gap (AI)
│   │   ├── BulkUpload.jsx             → Drag-drop TXT/CSV file or paste usernames
│   │   ├── CandidateCard.jsx          → Candidate card (score, level, actions, pipeline)
│   │   ├── RankingTable.jsx           → Sortable table + CSV export
│   │   └── RecruiterNotes.jsx         → Per-candidate internal notes
│   └── charts/
│       ├── LanguageChart.jsx          → Pie chart of language distribution
│       └── ComparisonChart.jsx        → Radar chart comparing candidates
│
├── services/             → 🔥 THE BUSINESS LOGIC (most important for interview)
│   ├── githubService.js       → GitHub API calls (with 5-min caching)
│   ├── scoringService.js      → Portfolio score engine (the "brain")
│   ├── aiService.js           → OpenAI calls + mock fallback
│   ├── firestoreService.js    → Firestore setup/export
│   └── submissionsService.js  → CRUD for submission forms & submissions
│
├── context/
│   ├── AuthContext.jsx        → Firebase auth state + login/register/logout methods
│   └── ThemeContext.jsx       → Dark/light theme
│
├── store/
│   └── recruiterStore.js      → Zustand store (candidates, shortlist, notes, pipeline, compare)
│
└── utils/
    └── helpers.js             → formatNumber, formatDate, language colors, CSV download
```

---

## 4. ROUTING TABLE (from App.jsx)

| Route | Page | Protected? | Purpose |
|---|---|---|---|
| `/` | Landing | No | Marketing home |
| `/login` | AuthPage | No | Sign in / Register / Reset password |
| `/candidate` | CandidateDashboard | ✅ Yes | Analyze any GitHub profile |
| `/candidate/:username` | CandidateDashboard | ✅ Yes | Pre-filled analysis for a user |
| `/recruiter` | RecruiterDashboard | ✅ Yes | Recruiter workspace |
| `/recruiter/submissions/create` | GitHubSubmissionCreate | ✅ Yes | Create public submission link |
| `/submit/:formId` | GitHubSubmissionPublic | **No** | Public candidate submission page |
| `/compare` | Compare | ✅ Yes | Compare selected candidates |

**ProtectedRoute logic:** waits for `authReady` (Firebase auth listener), if no user → `<Navigate to="/login" state={{from: location}}>`.

---

## 5. BACKEND / DATA FLOW — Deep Dive

### 5.1 Authentication (Firebase Auth) — AuthContext.jsx
- Listens to auth state via `onAuthStateChanged(auth, ...)` → sets `user` + `authReady`
- **Methods:** `loginWithEmail`, `registerWithEmail`, `signInWithGoogle` (popup), `resetPassword`, `signOutUser`
- Uses `setPersistence()` for "Remember me" (local vs session storage)
- Error messages cleaned: `error.code.replace('auth/','').replace(/-/g,' ')`

### 5.2 GitHub API Service — githubService.js
```js
BASE = 'https://api.github.com'
cache = new Map()   // in-memory cache
CACHE_DURATION = 5 minutes
```
- **fetchUser(username)** → GET `/users/{username}`
- **fetchRepos(username)** → GET `/users/{username}/repos?per_page=100&sort=updated`
- **fetchRepoLanguages / fetchRepoDetails / fetchCommits / fetchEvents** → additional endpoints
- Handles errors: 403 → `RATE_LIMIT`, 404 → `NOT_FOUND`, other → `FETCH_ERROR`
- Caching avoids hitting GitHub's rate limit (60 req/hr unauthenticated)

### 5.3 Scoring Engine — scoringService.js ⭐ (THE "BRAIN")
`calculatePortfolioScore(user, repos)` returns:

```js
{
  total: 0-100,          // weighted rounded score
  breakdown: {           // each 0-100
    activity, projects, consistency, diversity, community, documentation
  },
  grade: 'A+' | 'A' | 'B+' | 'B' | 'C' | 'D',
  label: 'Exceptional' | 'Strong' | 'Good' | 'Average' | 'Below Average' | 'Needs Improvement'
}
```

**Weights:**
| Metric | Weight | How it's calculated |
|---|---|---|
| Activity | 20% | % of repos updated within last 90 days |
| Projects | 30% | non-fork count, total stars, repos with description, repos with topics |
| Consistency | 15% | number of distinct months repos were created (×8) |
| Diversity | 15% | number of distinct languages (×14) |
| Community | 10% | followers + total forks + total stars |
| Documentation | 10% | % of repos with a description |

**Also exported:**
- `calculateTechStack(repos)` → `[{name, count, percentage}]` sorted by count
- `detectCommitSpam(repos)` → true if >3 repos with many forks but <2 stars
- `detectFakeProjects(repos)` → flags repos with generic names (test/demo/hello-world), no description, no stars
- `analyzeExpertiseLevel(repos, user)` → `'Senior' | 'Mid-Level' | 'Junior' | 'Beginner'` based on score, stars, languages, repo count

### 5.4 AI Service — aiService.js
- Reads `VITE_OPENAI_API_KEY` from env
- Calls `https://api.openai.com/v1/chat/completions` with `gpt-3.5-turbo`
- If **no API key** → returns **mock AI responses** (free demo mode)
- Functions: `generateCandidateInsights`, `generateRecruiterSummary`, `generateInterviewQuestions`, `generateSkillGapAnalysis`

### 5.5 Firestore (NoSQL DB) — submissionsService.js
Two collections:
- `submissionForms` — created by recruiter: `{ title, companyName, description, deadline, autoCloseAfterDeadline, recruiterId, createdAt }`
- `submissionSubmissions` — candidate entries: `{ formId, githubUsername, submissionTime, status: 'Pending Analysis', analysisStatus: 'Not Started', recruiterId, createdAt }`

Key functions:
- `createSubmissionForm({...})` → creates doc with **deterministic random 6-char ID** → returns `{ success, id, link: origin/submit/{id} }`
- `submitGitHubUsername({formId, githubUsername})` → **prevents duplicates** (query check), refreshes timestamp if already submitted
- `listSubmissionsForRecruiter`, `deleteSubmissionById`, `setSubmissionAnalysisResult`, `getSubmissionByUsernameAndForm`

---

## 6. FRONTEND FLOWS — How Pages Work

### 6.1 CandidateDashboard (Candidate analysis)
1. User enters GitHub username
2. `Promise.all([fetchUser(u), fetchRepos(u)])` → parallel API calls
3. Compute `portfolioScore`, `techStack`, `expertiseLevel`, `fakeDetect`
4. Display: profile header, score circle + bars (PortfolioScore), language pie chart, AI insights button, AI recruiter report (tabs), repo cards sorted by stars/forks/updated, recruiter notes
5. Clicking "Generate Insights" calls `generateCandidateInsights(user, repos, score)`

### 6.2 RecruiterDashboard
- **Single search:** analyze one username → creates candidate object:
```js
{ username, user, repos, score, level, totalStars, languages:[{name,count,percentage,color}], analyzedAt }
```
- **Bulk upload:** parse usernames from TXT/CSV → analyze max **10 at a time** with 500ms delay (rate-limit friendly)
- **Stats cards:** counts by pipeline status (All/Queue/Screening/Interview/Selected/Offered/Rejected) — clickable to filter
- **Filters:** status, language/skill, sort (score/experience)
- **Views:** Grid (CandidateCard) or Table (RankingTable)
- **Compare button** → navigates to `/compare` (needs ≥2 selected, max 4)

### 6.3 Compare Page (AI Comparison)
- **Heuristic AI** (computed client-side, NOT OpenAI): `candidateAIInsights(candidate)` computes:
  - `communication`, `technicalDepth`, `leadership`, `collaboration`, `teamFit`, `aiMatch`
  - Uses formulas like `Math.log10(followers+1) * 35 + ...` clamped 0-100
- **Ranks candidates BEST → WORST** by `aiMatch`
- Shows: Executive Hiring Summary, Final Candidate Ranking, Radar chart (ComparisonChart), Bar chart, per-candidate summary (strengths/weaknesses/role fit/seniority), **Hiring pipeline timeline**, **decision panel** (Hire/Shortlist/Hold/Reject), **recruiter notes**, **export** (download .txt report, copy summary, share)

### 6.4 GitHub Submission Links (Recruiter → Candidates)
**Create (GitHubSubmissionCreate):**
- Form: title (required), company, description, deadline, auto-close checkbox
- Calls `createSubmissionForm` → gets public URL `origin/submit/{id}`
- Shows generated link + **fake QR code** (deterministic grid, decorative)

**Public submit (GitHubSubmissionPublic):**
- Anyone with the link can view the form (no login needed)
- Candidate enters GitHub username
- App validates the user exists via GitHub API (`fetchUser` + `fetchRepos`)
- Calls `submitGitHubUsername` → stores in Firestore
- Shows success / duplicate / error messages

---

## 7. STATE MANAGEMENT

### Zustand Store (recruiterStore.js) — persisted to localStorage
- `candidates: []` — analyzed candidate objects
- `shortlisted: []` — usernames
- `notes: { username: [{id, text, createdAt}] }`
- `pipeline: { screening, interview, offered, rejected }`
- `compareCandidates: []` — max 4
- Actions: `addCandidate`, `removeCandidate`, `updateCandidate`, `toggleShortlist`, `addNote`, `deleteNote`, `moveToPipeline`, `addToCompare`, `removeFromCompare`, `clearCompare`, `toggleCompare`, `clearAll`
- Uses `persist` middleware → data survives page refresh (localStorage key `recruiter-storage`)

### Context API
- **AuthContext:** user, authReady, loading, error, notification + all auth methods
- **ThemeContext:** isDark boolean + toggle; toggles `class="dark"` on `<html>`; saves to localStorage

---

## 8. DESIGN SYSTEM / UI

- **Theme:** Dark mode default (very dark navy `#050816`), cyan (`#00d9ff`) / purple (`#a855f7`) / pink (`#ec4899`) neon accent
- **Tailwind dark mode:** `darkMode: 'class'` — components use `isDark ? '...' : '...'` conditionals
- **Custom Tailwind config:** custom colors (`primary`, `secondary`, `accent`, `dark-950→600`), animations (`fade-in-up`, `pulse-glow`, `float`), keyframes
- **Global CSS classes (index.css):** `.glass`, `.gradient-text`, `.glow-cyan`, `.card-hover`, `.animated-bg`, `.skeleton`, `.progress-bar`
- **Fonts:** Inter (body) + Fira Code (mono)

---

## 9. ENVIRONMENT VARIABLES (.env.example)

```
VITE_GITHUB_CLIENT_ID=your_github_client_id
VITE_OPENAI_API_KEY=your_openai_api_key
VITE_GITHUB_API=https://api.github.com
```

> `VITE_` prefix = exposed to browser. **Note:** putting an API key in a Vite env is NOT secure in production — it ships to the client. For real security you'd proxy through a backend. (Great discussion point in an interview!)

---

## 10. EMPTY / PLACEHOLDER FILES (know which are real!)

**Real & used:**
- pages: Landing, AuthPage, CandidateDashboard, RecruiterDashboard, Compare, GitHubSubmissionCreate, GitHubSubmissionPublic
- components: Navbar, ProtectedRoute, PortfolioScore, AIReport, BulkUpload, CandidateCard, RankingTable, RecruiterNotes, LanguageChart, ComparisonChart
- services: ALL 5 (github, scoring, ai, firestore, submissions)
- context: AuthContext, ThemeContext
- store: recruiterStore
- utils: helpers

**Empty (0 bytes — unused placeholders):**
- hooks/: useAI.js, useAuth.js, useGithub.js, useRecruiter.js
- store/: authStore.js, themeStore.js
- utils/: constants.js, scoring.js
- components/candidate/: AIInsights, ContributionGraph, ProfileOverview, RepoAnalysis, SkillRadar
- components/charts/: ActivityChart, SkillRadarChart
- components/common/: ErrorMessage, LoadingSkeleton, Sidebar, ThemeToggle
- components/recruiter/: CandidateSearch, CompareView, FilterPanel, HiringPipeline
- pages/: Auth.jsx, CandidateProfile.jsx

---

## 11. SCRIPT COMMANDS

```bash
npm run dev      # start Vite dev server
npm run build    # production build (outputs to /dist)
npm run preview  # preview the production build
npm run lint     # run ESLint
```

---

## 12. COMMON INTERVIEW QUESTIONS + ANSWERS

**Q: What is the purpose of this project?**
> It automates technical candidate screening. Recruiters paste a GitHub username (or upload hundreds) and the platform instantly analyzes their profile — computes a weighted portfolio score, identifies fake/low-quality projects, estimates seniority, generates AI insights/interview questions, lets you rank/compare/shortlist and move candidates through a hiring pipeline.

**Q: How does the scoring system work?**
> 6 weighted metrics: Activity (20%), Projects (30%), Consistency (15%), Diversity (15%), Community (10%), Documentation (10%). Each metric is normalized to 0-100 then multiplied by its weight and summed to give the total. Grades: ≥85 A+, ≥75 A, ≥65 B+, ≥55 B, ≥45 C, else D.

**Q: How is AI integrated?**
> Two layers:
> 1. **OpenAI GPT-3.5-turbo** for free-text insights (candidate insights, recruiter summary, interview questions, skill-gap analysis). Falls back to mock responses when no API key is set.
> 2. **Client-side heuristic "AI"** for the Compare page (computed scores for communication, technical depth, leadership, collaboration, team fit) — this works without any API key.

**Q: How does data flow when a candidate submits via a public link?**
> Recruiter creates a form → gets `/submit/{id}`. Candidate opens link → enters GitHub username → app validates it exists via GitHub API → writes a record to Firestore `submissionSubmissions` collection with status "Pending Analysis" → duplicate prevention via query on (formId + githubUsername).

**Q: Why Zustand instead of Redux/Context?**
> Zustand is minimal, has zero boilerplate, works outside React components, and includes a `persist` middleware for localStorage — ideal for candidate data that should survive refresh. Context is used for auth/theme because those are simpler and need frequent React re-renders.

**Q: How do you handle GitHub rate limits?**
> 1. In-memory cache with 5-minute TTL in `githubService.js`.
> 2. Bulk analysis limited to 10 candidates with 500ms delay between calls.
> 3. Friendly error messages (`RATE_LIMIT`).

**Q: What are the security considerations?**
> - Protected routes prevent unauthenticated access to recruiter/candidate pages.
> - Firebase Auth handles password hashing/Google OAuth.
> - Public submission pages are intentionally open (by design — candidates shouldn't log in).
> - **Caveat to mention:** OpenAI API key in a `VITE_` env var is exposed to the client — for production you'd move it to a serverless function (e.g., Firebase Functions) or proxy.

**Q: How is the app deployed?**
> Vite builds a static SPA (`dist/`). It can be hosted on Firebase Hosting, Netlify, Vercel, or any static host. Firestore + Auth are cloud-managed. (The project itself doesn't include deployment config, but it's ready for static hosting.)

**Q: What is the fake QR code?**
> A decorative, deterministic grid generated from the link string length — it's a visual placeholder, not a real scannable QR.

**Q: What would you improve next?**
> Ideas: add real QR, connect submission analysis to automatically run scoring on submit, serverless functions for AI key security, real backend with Node.js, more tests, TypeScript migration, PDF export, email notifications, pagination for large candidate lists.

---

## 13. QUICK FACTS CHEAT-SHEET

- **App type:** Client-side React SPA (no custom backend server)
- **Database:** Firebase Firestore (NoSQL, collections: `submissionForms`, `submissionSubmissions`)
- **Auth:** Firebase Auth (email/password + Google popup)
- **External APIs:** GitHub REST (`api.github.com`), OpenAI (`api.openai.com`)
- **Main state:** Zustand (persisted) + Context (auth, theme)
- **Charts:** Recharts (Pie, Radar, Bar)
- **Styling:** Tailwind CSS with custom dark theme, glassmorphism, gradient text
- **Build tool:** Vite (React plugin)
- **Package manager:** npm
- **Routing:** React Router v7 (BrowserRouter)
- **Animations:** Framer Motion
- **Core business logic:** `src/services/scoringService.js` (scoring), `src/services/githubService.js` (data fetching), `src/services/aiService.js` (AI), `src/store/recruiterStore.js` (state)

---

Good luck with your interview! You now know this project inside-out. 🚀

