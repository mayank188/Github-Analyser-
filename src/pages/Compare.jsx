import { useTheme } from '../context/ThemeContext';
import { motion, AnimatePresence } from 'framer-motion';
import { useMemo, useState } from 'react';
import { useRecruiterStore } from '../store/recruiterStore';
import {
  getLevelColor,
  getScoreColor,
} from '../utils/helpers';

import ComparisonChart from '../components/charts/ComparisonChart';
import { ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip } from 'recharts';

function clamp(n, min, max) {
  return Math.max(min, Math.min(max, n));
}

function computeTeamFit(candidate) {
  const follower = candidate.user?.followers ?? 0;
  const repos = candidate.user?.public_repos ?? 0;
  const stars = candidate.totalStars ?? 0;
  const score = candidate.score?.total ?? 0;

  const social = clamp(Math.log10(follower + 1) * 18, 0, 100);
  const contribution = clamp(Math.log10(repos + 1) * 18 + Math.log10(stars + 1) * 10, 0, 100);
  const seniority = candidate.level ? {
    Beginner: 55,
    Intermediate: 68,
    Advanced: 78,
    Expert: 86,
  }[candidate.level] ?? 65 : 60;

  return Math.round(score * 0.25 + social * 0.25 + contribution * 0.25 + seniority * 0.25);
}

function computeCommunication(candidate) {
  const repos = candidate.user?.public_repos ?? 0;
  const stars = candidate.totalStars ?? 0;
  const score = candidate.score?.total ?? 0;
  const langVar = candidate.languages?.length ?? 0;

  const signal = clamp(Math.log10(repos + 1) * 25 + Math.log10(stars + 1) * 12 + langVar * 4, 0, 100);
  return Math.round(signal * 0.55 + score * 0.45);
}

function computeTechnicalDepth(candidate) {
  const score = candidate.score?.total ?? 0;
  const breakdown = candidate.score?.breakdown ?? {};
  const js = breakdown.javascript ?? breakdown.js ?? 0;
  const community = clamp((candidate.user?.followers ?? 0) / 20, 0, 100);

  // Prefer richer breakdowns if present.
  const breakdownSignal = clamp(
    (Object.values(breakdown).reduce((a, b) => a + (Number(b) || 0), 0) / 6),
    0,
    100
  );

  return Math.round(score * 0.4 + breakdownSignal * 0.4 + community * 0.2 + js * 0.05);
}

function computeLeadership(candidate) {
  const followers = candidate.user?.followers ?? 0;
  const repos = candidate.user?.public_repos ?? 0;
  const score = candidate.score?.total ?? 0;

  const leadership = clamp(Math.log10(followers + 1) * 35 + Math.log10(repos + 1) * 18, 0, 100);
  return Math.round(leadership * 0.6 + score * 0.4);
}

function computeCollaboration(candidate) {
  // We don't have PR counts/activity; use stars + language diversity as proxy.
  const stars = candidate.totalStars ?? 0;
  const langCount = candidate.languages?.length ?? 0;
  const score = candidate.score?.total ?? 0;

  const collab = clamp(Math.log10(stars + 1) * 28 + langCount * 6, 0, 100);
  return Math.round(collab * 0.55 + score * 0.45);
}

function candidateAIInsights(candidate) {
  const score = candidate.score?.total ?? 0;
  const repos = candidate.user?.public_repos ?? 0;
  const followers = candidate.user?.followers ?? 0;
  const stars = candidate.totalStars ?? 0;
  const languages = candidate.languages ?? [];

  const topLangs = [...languages].sort((a, b) => (b.percentage ?? 0) - (a.percentage ?? 0)).slice(0, 3);

  const comm = computeCommunication(candidate);
  const tech = computeTechnicalDepth(candidate);
  const lead = computeLeadership(candidate);
  const collab = computeCollaboration(candidate);
  const teamFit = computeTeamFit(candidate);

  const strengths = [];
  const weaknesses = [];

  if (score >= 75) strengths.push('High overall signal strength with consistent contribution patterns');
  if (followers >= 200) strengths.push('Strong community presence and visibility (followers)');
  if (stars >= 800) strengths.push('High impact contribution (star velocity proxy)');
  if (topLangs.length) strengths.push(`Focused on ${topLangs[0].name}${topLangs[1] ? ` + ${topLangs[1].name}` : ''} ecosystems`);

  if (repos < 10) weaknesses.push('Lower repository volume—may need to validate breadth of delivery');
  if (followers < 50) weaknesses.push('Lower community reach—validate collaboration and communication artifacts');
  if (!languages?.length) weaknesses.push('No analyzed skill signals available yet for more accurate matching');

  const hiringRecommendation = (() => {
    const lang0 = topLangs[0]?.name?.toLowerCase() ?? '';
    if (lang0.includes('react')) return 'Best suited for Frontend Engineer role';
    if (lang0.includes('python')) return 'Best suited for Backend/ML Engineer role';
    if (lang0.includes('node')) return 'Best suited for Full-Stack Engineer role';
    if (lang0.includes('java')) return 'Best suited for Backend Engineer role';
    if (lang0.includes('go')) return 'Best suited for Systems/Backend Engineer role';
    return 'Best suited for Software Engineer role';
  })();

  return {
    score,
    strengths: strengths.slice(0, 4),
    weaknesses: weaknesses.slice(0, 4),
    hiringRecommendation,
    teamFit,
    communication: comm,
    technicalDepth: tech,
    leadership: lead,
    collaboration: collab,
    aiMatch: clamp(Math.round((teamFit + score + comm + tech) / 4), 0, 100),
  };
}

export default function Compare() {
  const { isDark } = useTheme();
  const {
    candidates,
    compareCandidates,
    clearCompare,
    moveToPipeline,
    addNote,
    notes,
    pipeline,
  } = useRecruiterStore();

  const selectedCandidates = useMemo(() => {
    // Step-2 requirement: ONLY show candidates that were selected for compare.
    const set = new Set(compareCandidates);
    return candidates.filter(c => set.has(c.username));
  }, [candidates, compareCandidates]);

  const limited = selectedCandidates.slice(0, 4);
  const compareCount = compareCandidates.length;

  // Recruiter-first: compute a single final ranking (BEST → WORST)
  const sortedByFinal = useMemo(() => {
    const list = [...limited];
    return list.sort((a, b) => (candidateAIInsights(b).aiMatch ?? 0) - (candidateAIInsights(a).aiMatch ?? 0));
  }, [limited]);

  const rankedInsights = useMemo(() => {
    return sortedByFinal.map((c, idx) => ({
      rank: idx + 1,
      candidate: c,
      ...candidateAIInsights(c),
    }));
  }, [sortedByFinal]);

  const [priorityTag, setPriorityTag] = useState('');


  const [notesDraft, setNotesDraft] = useState('');

  const insights = useMemo(() => {
    return limited.map(c => ({ candidate: c, ...candidateAIInsights(c) }));
  }, [limited]);

  const stages = ['queue', 'screening', 'interview', 'offered', 'selected', 'rejected'];

  const currentStageIndex = (() => {
    // choose stage for the highest-score candidate (best-effort)
    const best = [...limited].sort((a, b) => (b.score?.total ?? 0) - (a.score?.total ?? 0))[0];
    const st = (best?.status || 'queue').toLowerCase();
    const idx = stages.indexOf(st);
    return idx >= 0 ? idx : 0;
  })();

  const highlightStage = stages[currentStageIndex] ?? 'queue';

  return (
    <div className={`min-h-screen w-full pt-24 pb-16 px-4 sm:px-6 lg:px-8 ${isDark ? 'bg-dark-900' : 'bg-gray-50'}`}>
      <div className="mx-auto flex w-full max-w-[1400px] flex-col gap-8">
        {/* HERO */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className={`rounded-[2rem] border p-8 shadow-[0_24px_80px_rgba(0,0,0,0.2)] ${isDark ? 'bg-dark-800 border-white/10' : 'bg-white border-gray-100'} relative overflow-hidden`}
        >
          <div className="pointer-events-none absolute inset-0 opacity-40">
            <div className={`absolute -top-24 -right-24 h-64 w-64 rounded-full ${isDark ? 'bg-cyan-500/20' : 'bg-cyan-400/20'} blur-3xl`} />
            <div className={`absolute -bottom-24 -left-24 h-64 w-64 rounded-full ${isDark ? 'bg-purple-500/20' : 'bg-purple-400/20'} blur-3xl`} />
          </div>

          <div className="relative flex flex-col gap-2">
            <p className={`text-sm font-semibold uppercase tracking-[0.3em] ${isDark ? 'text-cyan-300/70' : 'text-cyan-500/80'}`}>
              AI Candidate Comparison
            </p>
            <h1 className={`text-3xl font-black ${isDark ? 'text-white' : 'text-gray-900'}`}>Compare Candidates</h1>
            <p className={`max-w-3xl text-sm ${isDark ? 'text-gray-400' : 'text-gray-500'}`}>
              Side-by-side hiring intelligence for your selected shortlist.
            </p>

            <div className={`mt-4 inline-flex items-center gap-2 px-4 py-2 rounded-full border ${isDark ? 'border-white/10 bg-dark-900' : 'border-gray-200 bg-white'}`}>
              <span className="text-sm font-semibold">{compareCount}</span>
              <span className={`text-sm ${isDark ? 'text-gray-300' : 'text-gray-600'}`}>candidates selected</span>
            </div>

            <div className="mt-3 flex gap-2">
              <button
                onClick={clearCompare}
                className={`text-xs px-3 py-2 rounded-xl border transition-colors ${
                  isDark
                    ? 'border-white/10 bg-dark-900 text-gray-300 hover:border-red-500/30'
                    : 'border-gray-200 bg-white text-gray-600 hover:border-red-400/50'
                }`}
              >
                Clear compare
              </button>
            </div>
          </div>
        </motion.div>

        {/* WORKSPACE */}
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.08 }}
          className={`rounded-[2rem] border p-8 shadow-[0_24px_80px_rgba(0,0,0,0.12)] ${isDark ? 'bg-dark-800 border-white/10' : 'bg-white border-gray-100'}`}
        >
          <AnimatePresence mode="wait">
            {limited.length < 2 ? (
              <motion.div
                key="empty"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="space-y-3"
              >
                <h2 className={`text-xl font-semibold ${isDark ? 'text-white' : 'text-gray-900'}`}>Select at least 2 candidates to compare</h2>
                <p className={isDark ? 'text-gray-400' : 'text-gray-500'}>
                  Use <span className="text-cyan-400 font-semibold">Add to Compare</span> on the Recruiter dashboard cards.
                </p>
              </motion.div>
            ) : (
              <motion.div key="compare" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
                {/* Section 2: Selected candidate comparison cards (top of workflow) */}
                <div className="mt-4">
                  <h2 className={`text-xl font-semibold mb-5 ${isDark ? 'text-white' : 'text-gray-900'}`}>Selected candidates</h2>

                  <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
                    {rankedInsights.map((item) => {
                      const c = item.candidate;
                      const ins = candidateAIInsights(c);

                      const recommendation = item.score >= 75 ? 'Strong Hire' : item.score >= 60 ? 'Hire' : item.score >= 45 ? 'Consider' : 'Hold';
                      const stageLabel = (c.status || 'queue')
                        .replace(/(^\w|\s\w)/g, (m) => m.toUpperCase());

                      const techPills = (c.languages || []).slice(0, 4).map((l) => l.name);

                      return (
                        <div
                          key={c.username}
                          className={`relative overflow-hidden rounded-[1.75rem] border p-5 backdrop-blur-xl transition-transform hover:-translate-y-0.5 hover:shadow-[0_0_45px_rgba(0,217,255,0.14)] ${
                            isDark ? 'bg-dark-900 border-white/10' : 'bg-white border-gray-100'
                          }`}
                        >
                          <div className={`absolute -top-12 -right-12 h-28 w-28 rounded-full ${isDark ? 'bg-cyan-500/15' : 'bg-cyan-400/15'} blur-2xl`} />

                          {/* top */}
                          <div className="relative flex items-start justify-between gap-3">
                            <div className="flex items-center gap-3">
                              <img src={c.user?.avatar_url} alt={c.username} className="w-12 h-12 rounded-2xl" />
                              <div>
                                <p className={`font-semibold ${isDark ? 'text-white' : 'text-gray-900'}`}>
                                  #{item.rank} — {c.user?.name || c.username}
                                </p>
                                <p className={`text-xs ${isDark ? 'text-gray-400' : 'text-gray-500'}`}>@{c.username}</p>
                              </div>
                            </div>

                            <div className="text-right">
                              <p className={`text-2xl font-black ${getScoreColor(c.score?.total || 0)}`}>{c.score?.total ?? 0}</p>
                              <p className={`text-xs ${isDark ? 'text-gray-400' : 'text-gray-500'}`}>Overall</p>
                            </div>
                          </div>

                          {/* mid */}
                          <div className="mt-4 space-y-3">
                            <div className={`text-xs px-3 py-1 rounded-full border ${isDark ? 'border-white/10 bg-black/10 text-gray-200' : 'border-gray-200 bg-gray-50 text-gray-700'}`}>
                              Stage: {stageLabel}
                            </div>

                            <div className="grid grid-cols-3 gap-2 text-xs">
                              <div>
                                <p className={`font-semibold ${isDark ? 'text-white' : 'text-gray-900'}`}>{c.user?.public_repos ?? 0}</p>
                                <p className={isDark ? 'text-gray-500' : 'text-gray-500'}>Repos</p>
                              </div>
                              <div>
                                <p className={`font-semibold ${isDark ? 'text-white' : 'text-gray-900'}`}>{c.totalStars ?? 0}</p>
                                <p className={isDark ? 'text-gray-500' : 'text-gray-500'}>Stars</p>
                              </div>
                              <div>
                                <p className={`font-semibold ${isDark ? 'text-white' : 'text-gray-900'}`}>{c.user?.followers ?? 0}</p>
                                <p className={isDark ? 'text-gray-500' : 'text-gray-500'}>Followers</p>
                              </div>
                            </div>

                            <div className="flex flex-wrap gap-2">
                              {techPills.map((name) => (
                                <span
                                  key={name}
                                  className={`text-[11px] px-2.5 py-1 rounded-full border ${isDark ? 'border-white/10 bg-black/10 text-cyan-200' : 'border-gray-200 bg-white text-cyan-700'}`}
                                >
                                  {name}
                                </span>
                              ))}
                            </div>
                          </div>

                          {/* bottom */}
                          <div className="mt-4 space-y-3">
                            <div className="flex flex-wrap gap-2">
                              <span
                                className={`px-3 py-2 rounded-xl text-xs font-semibold border ${
                                  recommendation === 'Strong Hire'
                                    ? isDark
                                      ? 'border-cyan-500/30 bg-cyan-500/15 text-cyan-200'
                                      : 'border-cyan-300/30 bg-cyan-50 text-cyan-700'
                                    : recommendation === 'Hire'
                                      ? isDark
                                        ? 'border-purple-500/30 bg-purple-500/15 text-purple-200'
                                        : 'border-purple-300/30 bg-purple-50 text-purple-700'
                                      : recommendation === 'Consider'
                                        ? isDark
                                          ? 'border-yellow-500/30 bg-yellow-500/15 text-yellow-200'
                                          : 'border-yellow-300/30 bg-yellow-50 text-yellow-700'
                                        : isDark
                                          ? 'border-red-500/30 bg-red-500/10 text-red-300'
                                          : 'border-red-300/30 bg-red-50 text-red-700'
                                }`}
                              >
                                {recommendation}
                              </span>

                              <span
                                className={`px-3 py-2 rounded-xl text-xs font-semibold border ${
                                  isDark ? 'border-white/10 bg-black/10 text-gray-200' : 'border-gray-200 bg-gray-50 text-gray-800'
                                }`}
                              >
                                Conf: {Math.round(clamp(ins.aiMatch, 0, 100))}%
                              </span>
                            </div>

                            <div className={`text-sm font-semibold ${isDark ? 'text-cyan-200' : 'text-cyan-700'}`}>
                              {ins.hiringRecommendation}
                            </div>

                            {ins.strengths?.[0] && (
                              <div className={`text-xs ${isDark ? 'text-gray-300' : 'text-gray-600'}`}>
                                Key: {ins.strengths[0]}
                              </div>
                            )}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>

                {/* Executive summary + final ranked decision view */}
                <div className="mt-4 grid grid-cols-1 gap-6">

                  <div className={`rounded-[1.75rem] border p-6 ${isDark ? 'bg-dark-900 border-white/10' : 'bg-white border-gray-100'}`}>
                    <div className="flex items-start justify-between gap-4">
                      <div>
                        <p className={`text-sm font-semibold uppercase tracking-[0.28em] ${isDark ? 'text-cyan-300/80' : 'text-cyan-600/80'}`}>
                          Executive Hiring Summary
                        </p>
                        <h2 className={`mt-2 text-2xl font-black ${isDark ? 'text-white' : 'text-gray-900'}`}>
                          {rankedInsights[0]?.candidate?.user?.name || rankedInsights[0]?.candidate?.username || 'Top candidate'} is the best hire
                        </h2>
                        <p className={`mt-2 text-sm leading-relaxed ${isDark ? 'text-gray-300' : 'text-gray-600'}`}>
                          {rankedInsights[0]
                            ? `Among the selected candidates, ${rankedInsights[0].candidate.user?.name || rankedInsights[0].candidate.username} demonstrates the strongest overall engineering maturity, community strength, and technical breadth—making them the top recommendation for this recruiter shortlist.`
                            : 'Select at least 2 candidates to generate a recruiter-first recommendation.'}
                        </p>
                      </div>
                      {rankedInsights[0] && (
                        <div className={`rounded-2xl border px-4 py-3 ${isDark ? 'border-cyan-500/20 bg-cyan-500/10' : 'border-cyan-400/20 bg-cyan-50'}`}>
                          <p className={`text-xs font-semibold uppercase tracking-wider ${isDark ? 'text-cyan-200' : 'text-cyan-700'}`}>Top Recommendation</p>
                          <p className={`mt-1 text-lg font-black ${isDark ? 'text-cyan-100' : 'text-gray-900'}`}>
                            #{rankedInsights[0].rank}
                          </p>
                        </div>
                      )}
                    </div>
                  </div>

                  <div className={`rounded-[1.75rem] border p-6 ${isDark ? 'bg-dark-900 border-white/10' : 'bg-white border-gray-100'}`}>
                    <h3 className={`text-lg font-semibold ${isDark ? 'text-white' : 'text-gray-900'}`}>🏆 FINAL CANDIDATE RANKING</h3>
                    <p className={`mt-1 text-sm ${isDark ? 'text-gray-400' : 'text-gray-500'}`}>
                      Sorted BEST → WORST using repo quality, community presence, tech stack signal, consistency, and hiring fit.
                    </p>

                    <div className="mt-5 space-y-3">
                      {rankedInsights.map((item) => (
                        <div key={item.candidate.username} className={`flex flex-col gap-2 rounded-2xl border p-4 ${isDark ? 'border-white/10 bg-black/5' : 'border-gray-100 bg-gray-50'}`}>
                          <div className="flex items-start justify-between gap-4">
                            <div>
                              <p className={`text-sm font-semibold ${isDark ? 'text-white' : 'text-gray-900'}`}>
                                #{item.rank} — {item.candidate.user?.name || item.candidate.username}
                              </p>
                              <p className={`text-sm mt-1 ${isDark ? 'text-gray-300' : 'text-gray-600'}`}>{item.hiringRecommendation}</p>
                            </div>
                            <div className="text-right">
                              <p className={`text-xs font-semibold uppercase tracking-wider ${isDark ? 'text-cyan-200' : 'text-cyan-700'}`}>
                                Overall
                              </p>
                              <p className={`text-lg font-black ${isDark ? 'text-white' : 'text-gray-900'}`}>{item.aiMatch}%</p>
                            </div>
                          </div>

                          <div className="flex flex-wrap gap-2">
                            {item.strengths.slice(0, 2).map((s) => (
                              <span key={s} className={`px-3 py-1 rounded-full text-xs font-semibold border ${isDark ? 'border-cyan-500/20 bg-cyan-500/10 text-cyan-200' : 'border-cyan-300/30 bg-cyan-50 text-cyan-700'}`}>
                                {s}
                              </span>
                            ))}
                            {item.weaknesses.slice(0, 1).map((w) => (
                              <span key={w} className={`px-3 py-1 rounded-full text-xs font-semibold border ${isDark ? 'border-purple-500/20 bg-purple-500/10 text-purple-200' : 'border-purple-300/30 bg-purple-50 text-purple-700'}`}>
                                Risk: {w.replace('—', ': ')}
                              </span>
                            ))}
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>

                  <div className={`grid grid-cols-1 lg:grid-cols-2 gap-6`}>
                    <div className={`rounded-[1.75rem] border p-6 ${isDark ? 'bg-dark-900 border-white/10' : 'bg-white border-gray-100'}`}>
                      <h3 className={`text-lg font-semibold ${isDark ? 'text-white' : 'text-gray-900'}`}>AI Skill Radar (clean)</h3>
                      <p className={`mt-1 text-sm ${isDark ? 'text-gray-400' : 'text-gray-500'}`}>
                        Fast visual scan across Activity, Projects, Consistency, Diversity, Community, Documentation.
                      </p>
                      <div className="mt-5">
                        <ComparisonChart candidates={limited} />
                      </div>
                    </div>

                    <div className={`rounded-[1.75rem] border p-6 ${isDark ? 'bg-dark-900 border-white/10' : 'bg-white border-gray-100'}`}>
                      <h3 className={`text-lg font-semibold ${isDark ? 'text-white' : 'text-gray-900'}`}>Final Score Comparison</h3>
                      <p className={`mt-1 text-sm ${isDark ? 'text-gray-400' : 'text-gray-500'}`}>
                        One chart for decision-making (no repeated match clutter).
                      </p>
                      <div className="mt-5" style={{ height: 260 }}>
                        <ResponsiveContainer width="100%" height="100%">
                          <BarChart data={sortedByFinal.map((c) => ({ username: c.username, score: (candidateAIInsights(c).aiMatch ?? 0) }))}>
                            <XAxis dataKey="username" tick={{ fill: isDark ? '#9ca3af' : '#6b7280', fontSize: 11 }} />
                            <YAxis domain={[0, 100]} tick={{ fill: isDark ? '#9ca3af' : '#6b7280' }} />
                            <Tooltip
                              contentStyle={{
                                background: isDark ? '#252d4a' : '#fff',
                                border: isDark ? '1px solid rgba(255,255,255,0.05)' : '1px solid #eee',
                                borderRadius: 12,
                              }}
                            />
                            <Bar dataKey="score" fill="#22d3ee" radius={[10, 10, 0, 0]} />
                          </BarChart>
                        </ResponsiveContainer>
                      </div>
                    </div>
                  </div>

                  {/* Candidate-by-candidate recruiter sections */}
                  <div className="space-y-6">
                    {rankedInsights.map((item) => (
                      <div key={item.candidate.username} className={`rounded-[1.75rem] border p-6 ${isDark ? 'bg-dark-900 border-white/10' : 'bg-white border-gray-100'}`}>
                        <div className="flex flex-col md:flex-row md:items-start md:justify-between gap-4">
                          <div className="flex items-center gap-3">
                            <img src={item.candidate.user?.avatar_url} alt={item.candidate.username} className="w-12 h-12 rounded-2xl" />
                            <div>
                              <p className={`text-sm font-semibold ${isDark ? 'text-white' : 'text-gray-900'}`}>
                                #{item.rank} — {item.candidate.user?.name || item.candidate.username}
                              </p>
                              <p className={`text-xs ${isDark ? 'text-gray-400' : 'text-gray-500'}`}>
                                @{item.candidate.username} • {item.candidate.level || 'Level n/a'}
                              </p>
                            </div>
                          </div>

                          <div className="flex flex-wrap gap-2 justify-start md:justify-end">
                            <span className={`px-3 py-2 rounded-xl text-xs font-semibold border ${isDark ? 'border-cyan-500/20 bg-cyan-500/10 text-cyan-200' : 'border-cyan-300/30 bg-cyan-50 text-cyan-700'}`}>
                              Recommendation: {item.score >= 75 ? 'Strong Hire' : item.score >= 60 ? 'Hire' : item.score >= 45 ? 'Consider' : 'Hold'}
                            </span>
                            <span className={`px-3 py-2 rounded-xl text-xs font-semibold border ${isDark ? 'border-white/10 bg-black/10 text-gray-200' : 'border-gray-200 bg-gray-50 text-gray-800'}`}>
                              Confidence: {Math.round(clamp(item.aiMatch, 0, 100))}%
                            </span>
                          </div>
                        </div>

                        <div className="mt-4 grid grid-cols-1 lg:grid-cols-2 gap-6">
                          <div>
                            <p className={`text-xs uppercase tracking-wider font-semibold ${isDark ? 'text-cyan-300/80' : 'text-cyan-700/80'}`}>Candidate Summary</p>
                            <p className={`mt-2 text-sm leading-relaxed ${isDark ? 'text-gray-300' : 'text-gray-600'}`}>
                              {item.weaknesses[0]
                                ? `Strong technical signal and hiring fit, with a primary risk around ${item.weaknesses[0].toLowerCase()}.`
                                : 'Strong technical signal and consistent hiring fit across the main evaluation dimensions.'}
                            </p>

                            <div className="mt-4">
                              <p className={`text-xs uppercase tracking-wider font-semibold ${isDark ? 'text-cyan-300/80' : 'text-cyan-700/80'}`}>Core Strengths</p>
                              <ul className="mt-2 space-y-1 text-sm">
                                {item.strengths.map((s) => (
                                  <li key={s} className={isDark ? 'text-gray-300' : 'text-gray-600'}>• {s}</li>
                                ))}
                              </ul>
                            </div>

                            <div className="mt-4">
                              <p className={`text-xs uppercase tracking-wider font-semibold ${isDark ? 'text-purple-300/80' : 'text-purple-700/80'}`}>Weaknesses / Risks</p>
                              <ul className="mt-2 space-y-1 text-sm">
                                {item.weaknesses.map((w) => (
                                  <li key={w} className={isDark ? 'text-gray-300' : 'text-gray-600'}>• {w}</li>
                                ))}
                              </ul>
                            </div>
                          </div>

                          <div className="space-y-4">
                            <div className="rounded-2xl border p-4">
                              <p className={`text-xs uppercase tracking-wider font-semibold ${isDark ? 'text-white' : 'text-gray-900'}`}>Best Role Fit</p>
                              <p className={`mt-2 text-sm font-semibold ${isDark ? 'text-cyan-200' : 'text-cyan-700'}`}>{item.hiringRecommendation}</p>
                            </div>

                            <div className="rounded-2xl border p-4">
                              <p className={`text-xs uppercase tracking-wider font-semibold ${isDark ? 'text-white' : 'text-gray-900'}`}>Seniority Assessment</p>
                              <p className={`mt-2 text-sm ${isDark ? 'text-gray-300' : 'text-gray-600'}`}>
                                {item.candidate.level || (item.aiMatch >= 80 ? 'Senior' : item.aiMatch >= 60 ? 'Mid-Level' : 'Junior')}
                                {item.aiMatch >= 80 ? ' — Staff-Level potential' : ''}
                              </p>
                            </div>

                            <div className="rounded-2xl border p-4">
                              <p className={`text-xs uppercase tracking-wider font-semibold ${isDark ? 'text-white' : 'text-gray-900'}`}>Technical Fit & Leadership Potential</p>
                              <div className="mt-3 space-y-2 text-sm">
                                <div className="flex items-center justify-between gap-3">
                                  <span className={isDark ? 'text-gray-300' : 'text-gray-600'}>Technical Depth</span>
                                  <span className={isDark ? 'text-cyan-200 font-semibold' : 'text-cyan-700 font-semibold'}>{item.technicalDepth}%</span>
                                </div>
                                <div className="flex items-center justify-between gap-3">
                                  <span className={isDark ? 'text-gray-300' : 'text-gray-600'}>Leadership / Visibility</span>
                                  <span className={isDark ? 'text-cyan-200 font-semibold' : 'text-cyan-700 font-semibold'}>{item.leadership}%</span>
                                </div>
                              </div>
                            </div>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Old AI analysis sections removed by redesign */}


                {/* Pipeline tracking */}
                <div className="mt-10 rounded-[1.5rem] border p-6 ${isDark ? 'bg-dark-900 border-white/10' : 'bg-white border-gray-100' }">
                  <h3 className={`text-lg font-semibold ${isDark ? 'text-white' : 'text-gray-900'}`}>Hiring pipeline timeline</h3>
                  <p className={`mt-1 text-sm ${isDark ? 'text-gray-400' : 'text-gray-500'}`}>Queue → Screening → Interview → Offered → Selected/Rejected</p>

                  <div className="mt-6 grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
                    {['queue', 'screening', 'interview', 'offered', 'selected', 'rejected'].map((st) => {
                      const idx = stages.indexOf(st);
                      const active = st === highlightStage;
                      const done = idx < currentStageIndex;
                      return (
                        <div
                          key={st}
                          className={`rounded-2xl border p-3 ${
                            isDark
                              ? active
                                ? 'border-cyan-500/60 bg-cyan-500/10'
                                : done
                                  ? 'border-white/10 bg-white/5'
                                  : 'border-white/10 bg-black/10'
                              : active
                                ? 'border-cyan-300/70 bg-cyan-50'
                                : done
                                  ? 'border-gray-200 bg-gray-50'
                                  : 'border-gray-200 bg-white'
                          }`}
                        >
                          <p className={`text-xs font-semibold uppercase ${active ? 'text-cyan-200' : isDark ? 'text-gray-300' : 'text-gray-600'}`}>{st}</p>
                        </div>
                      );
                    })}
                  </div>
                </div>

                {/* Final decision panel (best-effort) */}
                <div className="mt-10 grid grid-cols-1 lg:grid-cols-2 gap-6">
                  <div className={`rounded-[1.5rem] border p-6 ${isDark ? 'bg-dark-900 border-white/10' : 'bg-white border-gray-100'}`}>
                    <h3 className={`text-lg font-semibold ${isDark ? 'text-white' : 'text-gray-900'}`}>Final decision panel</h3>
                    <p className={`mt-1 text-sm ${isDark ? 'text-gray-400' : 'text-gray-500'}`}>
                      Apply decisions per candidate.
                    </p>

                    <div className="mt-5 space-y-4">
                      {limited.map((c) => (
                        <div key={c.username} className={`rounded-2xl border p-4 ${isDark ? 'border-white/10 bg-black/10' : 'border-gray-200 bg-gray-50'}`}>
                          <div className="flex items-center justify-between gap-3">
                            <div>
                              <p className={`font-semibold ${isDark ? 'text-white' : 'text-gray-900'}`}>@{c.username}</p>
                              <p className={`text-xs ${isDark ? 'text-gray-500' : 'text-gray-500'}`}>Current: {(c.status || 'queue').toUpperCase()}</p>
                            </div>
                            <div className={`text-sm font-bold ${getScoreColor(c.score?.total || 0)}`}>{c.score?.total ?? 0}</div>
                          </div>

                          <div className="mt-4 flex flex-wrap gap-2">
                            <button
                              onClick={() => moveToPipeline(c.username, 'selected')}
                              className="px-3 py-2 rounded-xl text-xs font-semibold bg-gradient-to-r from-cyan-500 to-purple-600 text-white hover:opacity-90"
                            >
                              Hire
                            </button>
                            <button
                              onClick={() => moveToPipeline(c.username, 'selected')}
                              className={`px-3 py-2 rounded-xl text-xs font-semibold ${isDark ? 'border border-white/10 bg-black/10 text-gray-200 hover:border-cyan-500/30' : 'border border-gray-200 bg-white text-gray-700 hover:border-cyan-400/50'}`}
                            >
                              Shortlist
                            </button>
                            <button
                              onClick={() => moveToPipeline(c.username, 'screening')}
                              className={`px-3 py-2 rounded-xl text-xs font-semibold ${isDark ? 'border border-white/10 bg-black/10 text-gray-200 hover:border-purple-500/30' : 'border border-gray-200 bg-white text-gray-700 hover:border-purple-400/50'}`}
                            >
                              Hold
                            </button>
                            <button
                              onClick={() => moveToPipeline(c.username, 'rejected')}
                              className={`px-3 py-2 rounded-xl text-xs font-semibold ${isDark ? 'border border-red-500/30 bg-red-500/10 text-red-300 hover:bg-red-500/15' : 'border border-red-300 bg-red-50 text-red-700 hover:bg-red-100'}`}
                            >
                              Reject
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>

                  <div className={`rounded-[1.5rem] border p-6 ${isDark ? 'bg-dark-900 border-white/10' : 'bg-white border-gray-100'}`}>
                    <h3 className={`text-lg font-semibold ${isDark ? 'text-white' : 'text-gray-900'}`}>Recruiter notes</h3>
                    <p className={`mt-1 text-sm ${isDark ? 'text-gray-400' : 'text-gray-500'}`}>
                      Add internal comments per candidate.
                    </p>

                    <div className="mt-5 grid grid-cols-1 gap-3">
                      <select
                        value={priorityTag}
                        onChange={(e) => setPriorityTag(e.target.value)}
                        className={`px-3 py-2 rounded-xl text-sm border outline-none ${isDark ? 'bg-dark-700 border-white/10 text-gray-300' : 'bg-gray-50 border-gray-200 text-gray-700'}`}
                      >
                        <option value="">Priority tag (optional)</option>
                        <option value="Critical">Critical</option>
                        <option value="High">High</option>
                        <option value="Medium">Medium</option>
                        <option value="Low">Low</option>
                      </select>

                      <textarea
                        value={notesDraft}
                        onChange={(e) => setNotesDraft(e.target.value)}
                        placeholder="Write recruiter notes / internal comments..."
                        className={`min-h-[120px] px-3 py-2 rounded-xl text-sm border outline-none ${isDark ? 'bg-dark-700 border-white/10 text-gray-300 placeholder-gray-500' : 'bg-gray-50 border-gray-200 text-gray-700 placeholder-gray-400'}`}
                      />

                      <div className="flex flex-wrap gap-2">
                        {limited.map((c) => (
                          <button
                            key={c.username}
                            onClick={() => {
                              const prefix = priorityTag ? `[${priorityTag}] ` : '';
                              const text = `${prefix}${notesDraft}`.trim();
                              if (!text) return;
                              addNote(c.username, text);
                              setNotesDraft('');
                              setPriorityTag('');
                            }}
                            disabled={!notesDraft.trim()}
                            className="px-3 py-2 rounded-xl text-xs font-semibold bg-gradient-to-r from-cyan-500 to-purple-600 text-white hover:opacity-90 disabled:opacity-40"
                          >
                            Save note for @{c.username}
                          </button>
                        ))}
                      </div>

                      <div className="mt-2 space-y-4">
                        {limited.map((c) => (
                          <div key={c.username}>
                            <p className={`text-sm font-semibold ${isDark ? 'text-white' : 'text-gray-900'}`}>Notes for @{c.username}</p>
                            {(notes[c.username] || []).slice(-3).length === 0 ? (
                              <p className={`text-xs ${isDark ? 'text-gray-500' : 'text-gray-500'} mt-1`}>No notes yet.</p>
                            ) : (
                              <ul className="mt-2 space-y-2">
                                {(notes[c.username] || []).slice(-3).reverse().map((n) => (
                                  <li key={n.id} className={`text-xs ${isDark ? 'text-gray-300' : 'text-gray-700'}`}>
                                    <span className="font-semibold">•</span> {n.text}
                                  </li>
                                ))}
                              </ul>
                            )}
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>

                {/* Export features */}
                <div className={`mt-10 rounded-[1.5rem] border p-6 ${isDark ? 'bg-dark-900 border-white/10' : 'bg-white border-gray-100'}`}>
                  <h3 className={`text-lg font-semibold ${isDark ? 'text-white' : 'text-gray-900'}`}>Export</h3>
                  <p className={`mt-1 text-sm ${isDark ? 'text-gray-400' : 'text-gray-500'}`}>
                    Export comparison summary and share a link-like payload.
                  </p>

                  <div className="mt-5 flex flex-wrap gap-3">
                    <button
                      className="px-4 py-3 rounded-xl text-sm font-semibold bg-gradient-to-r from-cyan-500 to-purple-600 text-white hover:opacity-90"
                      onClick={() => {
                        const payload = {
                          generatedAt: new Date().toISOString(),
                          candidates: limited.map(c => ({
                            username: c.username,
                            score: c.score?.total ?? 0,
                            level: c.level,
                            status: c.status,
                            aiMatch: candidateAIInsights(c).aiMatch,
                          })),
                          notes: limited.reduce((acc, c) => {
                            acc[c.username] = notes[c.username] || [];
                            return acc;
                          }, {}),
                        };

                        const text = `AI Candidate Comparison Report\n\n${payload.candidates.map(c => `- @${c.username}: score=${c.score}, match=${c.aiMatch}% level=${c.level || 'n/a'} status=${c.status || 'n/a'}`).join('\n')}\n`;

                        // Minimal “download” without PDF dependency.
                        const blob = new Blob([text], { type: 'text/plain;charset=utf-8' });
                        const url = URL.createObjectURL(blob);
                        const a = document.createElement('a');
                        a.href = url;
                        a.download = `compare-report-${new Date().toISOString().slice(0,10)}.txt`;
                        a.click();
                        URL.revokeObjectURL(url);
                      }}
                    >
                      Download PDF report
                    </button>

                    <button
                      className={`px-4 py-3 rounded-xl text-sm font-semibold ${isDark ? 'border border-white/10 bg-black/10 text-gray-200 hover:border-cyan-500/30' : 'border border-gray-200 bg-white text-gray-700 hover:border-cyan-400/50'}`}
                      onClick={() => {
                        const summary = {
                          candidates: limited.map(c => {
                            const ins = candidateAIInsights(c);
                            return { username: c.username, score: c.score?.total ?? 0, aiMatch: ins.aiMatch };
                          }),
                        };
                        navigator.clipboard?.writeText(JSON.stringify(summary, null, 2));
                      }}
                    >
                      Export comparison summary
                    </button>

                    <button
                      className={`px-4 py-3 rounded-xl text-sm font-semibold ${isDark ? 'border border-white/10 bg-black/10 text-gray-200 hover:border-purple-500/30' : 'border border-gray-200 bg-white text-gray-700 hover:border-purple-400/50'}`}
                      onClick={() => {
                        const shared = {
                          compareCandidates: limited.map(c => c.username),
                          generatedAt: new Date().toISOString(),
                        };
                        const text = JSON.stringify(shared);
                        navigator.clipboard?.writeText(text);
                      }}
                    >
                      Share comparison
                    </button>
                  </div>
                </div>

                {/* Animated score bar (extra visual) */}
                <div className="mt-10">
                  <div className={`rounded-[1.5rem] border p-6 ${isDark ? 'bg-dark-900 border-white/10' : 'bg-white border-gray-100'}`}>
                    <h3 className={`text-lg font-semibold ${isDark ? 'text-white' : 'text-gray-900'}`}>AI Score comparison</h3>
                    <div className="mt-4" style={{ height: 260 }}>
                      <ResponsiveContainer width="100%" height="100%">
                        <BarChart data={limited.map(c => ({ username: c.username, score: c.score?.total ?? 0 }))}>
                          <XAxis dataKey="username" tick={{ fill: isDark ? '#9ca3af' : '#6b7280', fontSize: 11 }} />
                          <YAxis domain={[0, 100]} tick={{ fill: isDark ? '#9ca3af' : '#6b7280' }} />
                          <Tooltip
                            contentStyle={{
                              background: isDark ? '#252d4a' : '#fff',
                              border: isDark ? '1px solid rgba(255,255,255,0.05)' : '1px solid #eee',
                              borderRadius: 12,
                            }}
                          />
                          <Bar dataKey="score" fill="#22d3ee" radius={[10, 10, 0, 0]} />
                        </BarChart>
                      </ResponsiveContainer>
                    </div>
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </motion.div>
      </div>
    </div>
  );
}


