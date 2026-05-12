# TODO - Compare Dashboard (recruiter-first redesign)

## Step 1 ✅
- Inspected `github-recruiter/src/pages/Compare.jsx`.
- Identified repeated “AI Match %” + data-heavy sections.

## Step 2 ⏳
- Refactor `Compare.jsx` layout:
  - Add “Executive Hiring Summary” at top.
  - Add “🏆 FINAL CANDIDATE RANKING” section (BEST → WORST).


## Step 3 ⏳
- Replace per-candidate UI blocks:
  - Remove repeated AI match percentages.
  - Add recruiter-friendly sections: Candidate Summary, Core Strengths, Weaknesses/Risks, Best Role Fit, Seniority Assessment, Hiring Recommendation badge (+ confidence/priority), Technical Fit/Leadership potential.

## Step 4 ⏳
- Simplify visuals:
  - Keep radar chart.
  - Keep one final score comparison chart.
  - Remove extra heat/proxy bars and animated extra score bar.

## Step 5 ⏳
- Improve pipeline visualization:
  - Show a clean stage progression with one active stage.

## Step 6 ⏳
- Update decision panel to match new recommendation badge.
  - Hire / Shortlist / Hold / Reject actions.

## Step 7 ⏳
- Run `npm run build` to confirm no build errors.


